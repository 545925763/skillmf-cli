#!/usr/bin/env node
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { chmod, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { listAgents, resolveAgentTarget } from '../lib/agents.js'
import { isValidInstallToken, parseInstallArgs } from '../lib/args.js'
import { t } from '../lib/messages.js'

const API_ORIGIN = (process.env.SKILLMF_API_ORIGIN || 'https://skillmf.com').replace(/\/$/, '')
const CREDENTIALS_FILE = join(homedir(), '.skillmf', 'credentials.json')
const packageJson = JSON.parse(await readFile(join(dirname(fileURLToPath(import.meta.url)), '..', 'package.json'), 'utf8'))

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

async function fetchWithRetry(url, options = {}) {
  let lastError
  for (let attempt = 0; attempt < 3; attempt++) {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 30_000)
    try {
      return await fetch(url, { ...options, signal: controller.signal })
    } catch (error) {
      lastError = error
      if (attempt < 2) await sleep(500 * (attempt + 1))
    } finally {
      clearTimeout(timeout)
    }
  }
  throw new Error(`${t('networkFail')}: ${lastError?.message || lastError}`)
}

async function errorMessage(response) {
  const text = await response.text()
  try {
    const body = JSON.parse(text)
    return body.statusMessage || body.message || text
  } catch {
    return text || `HTTP ${response.status}`
  }
}

async function readCredentials() {
  try {
    const credentials = JSON.parse(await readFile(CREDENTIALS_FILE, 'utf8'))
    return isValidInstallToken(credentials.installToken) ? credentials : null
  } catch {
    return null
  }
}

async function saveCredentials(installToken) {
  await mkdir(dirname(CREDENTIALS_FILE), { recursive: true, mode: 0o700 })
  await writeFile(CREDENTIALS_FILE, `${JSON.stringify({ installToken, updatedAt: new Date().toISOString() }, null, 2)}\n`, { mode: 0o600 })
  await chmod(CREDENTIALS_FILE, 0o600).catch(() => {})
}

function openBrowser(url) {
  if (process.env.SKILLMF_NO_OPEN === '1') return
  const command = process.platform === 'win32' ? 'cmd.exe' : process.platform === 'darwin' ? 'open' : 'xdg-open'
  const args = process.platform === 'win32' ? ['/c', 'start', '', url] : [url]
  const child = spawn(command, args, { detached: true, stdio: 'ignore' })
  child.on('error', () => {})
  child.unref()
}

async function deviceLogin() {
  const response = await fetchWithRetry(`${API_ORIGIN}/api/cli/device-code`, { method: 'POST' })
  if (!response.ok) throw new Error(`${t('deviceCreateFail')}: ${await errorMessage(response)}`)
  const device = await response.json()
  console.log(`\n${t('openUrl')}: ${device.verificationUrl}`)
  console.log(`${t('userCode')}: ${device.userCode}\n`)
  console.log(t('approveHint'))
  openBrowser(device.verificationUrl)

  const deadline = Date.now() + device.expiresIn * 1000
  while (Date.now() < deadline) {
    const tokenResponse = await fetchWithRetry(`${API_ORIGIN}/api/cli/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ deviceCode: device.deviceCode }),
    })
    if (tokenResponse.status === 202) {
      await sleep(device.interval * 1000)
      continue
    }
    if (tokenResponse.status === 410) throw new Error(t('authExpiredUsed'))
    if (tokenResponse.status === 403) throw new Error(t('authDenied'))
    if (!tokenResponse.ok) throw new Error(`${t('authFailed')}: ${await errorMessage(tokenResponse)}`)
    const { installToken } = await tokenResponse.json()
    if (!isValidInstallToken(installToken)) throw new Error(t('invalidToken'))
    await saveCredentials(installToken)
    console.log(t('authSuccess') + '\n')
    return installToken
  }
  throw new Error(t('authExpired'))
}

async function logout() {
  await rm(CREDENTIALS_FILE, { force: true })
  console.log(t('loggedOut'))
}

async function whoami() {
  const credentials = await readCredentials()
  if (!credentials) throw new Error(t('notLoggedIn'))
  const response = await fetchWithRetry(`${API_ORIGIN}/api/cli/whoami`, {
    headers: { Authorization: `Bearer ${credentials.installToken}` },
  })
  if (response.status === 401) throw new Error(t('tokenExpired'))
  if (!response.ok) throw new Error(`${t('whoamiFail')}: ${await errorMessage(response)}`)
  const { user } = await response.json()
  console.log(`${user.name || user.email} <${user.email}>`)
}

async function runProcess(command, args, environment = {}) {
  await new Promise((resolvePromise, reject) => {
    const child = spawn(command, args, { stdio: 'inherit', env: { ...process.env, ...environment } })
    child.on('error', error => reject(error.code === 'ENOENT' ? new Error(`${t('unzipMissing')} ${command}`) : error))
    child.on('exit', code => code === 0 ? resolvePromise() : reject(new Error(`${t('unzipFail')} ${code}`)))
  })
}

async function extractZip(archive, destination) {
  if (process.platform === 'win32') {
    await runProcess('powershell.exe', [
      '-NoProfile',
      '-NonInteractive',
      '-Command',
      'Expand-Archive -LiteralPath $env:SKILLMF_ARCHIVE -DestinationPath $env:SKILLMF_DESTINATION -Force',
    ], { SKILLMF_ARCHIVE: archive, SKILLMF_DESTINATION: destination })
  } else {
    await runProcess('unzip', ['-o', archive, '-d', destination])
  }
}

async function install(args) {
  const { slug, agent, target } = parseInstallArgs(args)
  const credentials = await readCredentials()
  const installToken = credentials?.installToken || await deviceLogin()
  const targetDirectory = target ? resolve(target) : resolveAgentTarget(agent)
  const destination = join(targetDirectory, slug)
  const archive = join(targetDirectory, `.${slug}-${process.pid}-${Date.now()}.zip`)

  try {
    const skillResponse = await fetchWithRetry(`${API_ORIGIN}/api/skills/${slug}`)
    if (!skillResponse.ok) throw new Error(`${t('skillReadFail')}: ${await errorMessage(skillResponse)}`)
    const skill = await skillResponse.json()

    await mkdir(targetDirectory, { recursive: true })
    const zipResponse = await fetchWithRetry(`${API_ORIGIN}/api/skills/${slug}/zip`, {
      headers: { Authorization: `Bearer ${installToken}` },
    })
    if (zipResponse.status === 401) throw new Error(t('tokenInvalid'))
    if (!zipResponse.ok) throw new Error(`${t('downloadFail')}: ${await errorMessage(zipResponse)}`)
    await writeFile(archive, Buffer.from(await zipResponse.arrayBuffer()))
    await mkdir(destination, { recursive: true })
    await extractZip(archive, destination)

    const skillFile = join(destination, 'SKILL.md')
    if (!existsSync(skillFile)) throw new Error(`${t('badPackage')} ${skillFile}`)
    let version = skill.version
    try {
      const manifest = JSON.parse(await readFile(join(destination, 'manifest.json'), 'utf8'))
      version = manifest.version || version
    } catch {}
    console.log(`\n${t('installed')} ${slug} v${version}`)
    console.log(`${t('installPath')}: ${destination}`)
  } finally {
    await rm(archive, { force: true }).catch(() => {})
  }
}

function help() {
  console.log(`skillmf ${packageJson.version}

Usage:
  skillmf install <slug> [--agent <agent>] [--target <dir>]
  skillmf login
  skillmf logout
  skillmf whoami
  skillmf --version

Agents: ${listAgents().join(', ')}
Aliases: dsh → deepseek-harness, minimax → minimax-code

Docs: https://skillmf.com`)
}

const [command, ...args] = process.argv.slice(2)
try {
  if (command === 'install') await install(args)
  else if (command === 'login') await deviceLogin()
  else if (command === 'logout') await logout()
  else if (command === 'whoami') await whoami()
  else if (command === '--version' || command === '-v') console.log(packageJson.version)
  else help()
} catch (error) {
  console.error(`Error: ${error.message}`)
  process.exitCode = 1
}
