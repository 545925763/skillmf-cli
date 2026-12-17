import { listAgents, normalizeAgentName } from './agents.js'

export const SLUG_PATTERN = /^[a-z0-9][a-z0-9-]*$/
export const TOKEN_PATTERN = /^[0-9a-f]{48}$/

export function isValidSlug(slug) {
  return typeof slug === 'string' && SLUG_PATTERN.test(slug)
}

export function isValidInstallToken(token) {
  return typeof token === 'string' && TOKEN_PATTERN.test(token)
}

export function parseInstallArgs(args) {
  const slug = args[0]
  if (!slug || !isValidSlug(slug)) {
    throw new Error('usage: skillmf install <slug> [--agent <agent>] [--target <dir>]')
  }
  let agent = 'claude-code'
  let target = ''
  for (let index = 1; index < args.length; index++) {
    const flag = args[index]
    if (flag === '--agent') {
      agent = normalizeAgentName(args[++index] || '')
      if (!listAgents().includes(agent)) {
        throw new Error(`unsupported agent: ${args[index]}. Available: ${listAgents().join(', ')}`)
      }
    } else if (flag === '--target') {
      target = args[++index]
      if (!target) throw new Error('--target requires a directory path')
    } else {
      throw new Error(`unknown argument: ${flag}`)
    }
  }
  return { slug, agent, target }
}
