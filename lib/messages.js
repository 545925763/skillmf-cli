// 极简 i18n：中文环境用中文，其余英文。
// SKILLMF_LANG=zh|en 可强制覆盖（主要用于测试）。
// Windows 通常不设 LANG，回退用 ICU 系统区域（跟随 Windows 显示语言）。
function detectLang() {
  const env = (process.env.SKILLMF_LANG || process.env.LC_ALL || process.env.LANG || process.env.LANGUAGE || '').toLowerCase()
  if (env) return env
  try {
    return (Intl.DateTimeFormat().resolvedOptions().locale || '').toLowerCase()
  } catch {
    return ''
  }
}
const lang = detectLang()
const zh = lang.startsWith('zh')

const table = {
  openUrl: ['请在浏览器中打开', 'Open this URL in your browser'],
  userCode: ['授权码', 'Verification code'],
  approveHint: ['请核对授权码并批准请求，CLI 将在这里等待。', 'Check the code and approve the request. The CLI will wait here.'],
  authSuccess: ['授权成功，凭证已保存。', 'Authorized. Credentials saved.'],
  deviceCreateFail: ['无法创建授权请求', 'Failed to create the authorization request'],
  authExpiredUsed: ['授权已过期或已使用，请重新运行命令。', 'Authorization expired or already used. Run the command again.'],
  authDenied: ['授权已被拒绝，请重新运行命令并选择批准。', 'Authorization denied. Run the command again and choose approve.'],
  authFailed: ['授权失败', 'Authorization failed'],
  invalidToken: ['服务器返回了无效的安装令牌。', 'The server returned an invalid install token.'],
  authExpired: ['授权已过期，请重新运行命令。', 'Authorization expired. Run the command again.'],
  loggedOut: ['已删除本机的妙方登录凭证。', 'Miaofang credentials removed from this machine.'],
  notLoggedIn: ['尚未登录，请运行 skillmf login。', 'Not logged in. Run: skillmf login'],
  tokenExpired: ['登录凭证已失效，请运行 skillmf login。', 'Credentials expired. Run: skillmf login'],
  whoamiFail: ['无法读取账户', 'Failed to read the account'],
  networkFail: ['网络请求失败，已重试 2 次', 'Network request failed after 2 retries'],
  skillReadFail: ['无法读取 Skill', 'Failed to read the skill'],
  tokenInvalid: ['安装令牌无效或已过期，请运行 skillmf login 重新授权。', 'Install token invalid or expired. Run skillmf login to authorize again.'],
  downloadFail: ['下载失败', 'Download failed'],
  unzipMissing: ['找不到解压工具', 'Unzip tool not found'],
  unzipFail: ['解压失败，退出码', 'Extraction failed, exit code'],
  badPackage: ['安装包结构无效：未找到', 'Invalid package: missing'],
  installed: ['已安装', 'Installed'],
  installPath: ['安装路径', 'Installed to'],
}

export function t(key) {
  const pair = table[key]
  if (!pair) return key
  return zh ? pair[0] : pair[1]
}

export const isZh = zh
