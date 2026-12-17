import { homedir } from 'node:os'
import { join, resolve } from 'node:path'

// 每个 Agent 的全局 skills 安装目录。
// 路径依据各官方文档考证（妙坊安装系列文章有完整出处）。
export const agentPaths = {
  'claude-code': () => join(homedir(), '.claude', 'skills'),
  'kimi-code': () => process.env.KIMI_CODE_HOME ? join(process.env.KIMI_CODE_HOME, 'skills') : join(homedir(), '.kimi-code', 'skills'),
  workbuddy: () => join(homedir(), '.workbuddy', 'skills'),
  codebuddy: () => join(homedir(), '.codebuddy', 'skills'),
  cursor: () => join(homedir(), '.cursor', 'skills'),
  trae: () => join(homedir(), '.trae-cn', 'skills'),
  qoder: () => join(homedir(), '.qoder', 'skills'),
  zcode: () => join(homedir(), '.zcode', 'skills'),
  // MiniMax Code 官方读取的跨项目目录；它也会扫描 ~/.claude/skills 与 ~/.codex/skills。
  'minimax-code': () => join(homedir(), '.agents', 'skills'),
  // QwenWork（千问办公）当前只有用户级 Skill 目录。
  qwenwork: () => join(homedir(), '.qwenwork', 'skills'),
  devin: () => resolve(process.cwd(), '.devin', 'skills'),
  // Antigravity 官方推荐的全局优先位；同名时压过 ~/.agents/skills
  antigravity: () => join(homedir(), '.gemini', 'config', 'skills'),
  // DeepSeek Harness 全局个人位（rank 400）；dsh 是别名
  'deepseek-harness': () => join(homedir(), '.dsh', 'skills'),
}

export const agentAliases = {
  dsh: 'deepseek-harness',
  minimax: 'minimax-code',
}

export function normalizeAgentName(name) {
  return agentAliases[name] || name
}

export function resolveAgentTarget(agent) {
  const normalized = normalizeAgentName(agent)
  const resolver = agentPaths[normalized]
  return resolver ? resolver() : null
}

export function listAgents() {
  return Object.keys(agentPaths)
}
