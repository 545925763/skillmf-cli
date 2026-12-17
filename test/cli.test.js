import { test } from 'node:test'
import assert from 'node:assert/strict'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { agentPaths, listAgents, normalizeAgentName, resolveAgentTarget } from '../lib/agents.js'
import { isValidInstallToken, isValidSlug, parseInstallArgs } from '../lib/args.js'

// ---------- slug 校验 ----------

test('isValidSlug 接受合法 slug', () => {
  assert.equal(isValidSlug('strike-launch-motion'), true)
  assert.equal(isValidSlug('a'), true)
  assert.equal(isValidSlug('abc123'), true)
})

test('isValidSlug 拒绝非法输入', () => {
  assert.equal(isValidSlug(''), false)
  assert.equal(isValidSlug('-leading-dash'), false)
  assert.equal(isValidSlug('UPPERCASE'), false)
  assert.equal(isValidSlug('has space'), false)
  assert.equal(isValidSlug('under_score'), false)
  assert.equal(isValidSlug('中文'), false)
  assert.equal(isValidSlug(null), false)
  assert.equal(isValidSlug(undefined), false)
  assert.equal(isValidSlug('../etc/passwd'), false)
})

// ---------- token 校验 ----------

test('isValidInstallToken 只接受 48 位小写 hex', () => {
  assert.equal(isValidInstallToken('a'.repeat(48)), true)
  assert.equal(isValidInstallToken('0123456789abcdef'.repeat(3)), true)
  assert.equal(isValidInstallToken('a'.repeat(47)), false)
  assert.equal(isValidInstallToken('a'.repeat(49)), false)
  assert.equal(isValidInstallToken('A'.repeat(48)), false)
  assert.equal(isValidInstallToken('g'.repeat(48)), false)
  assert.equal(isValidInstallToken(''), false)
  assert.equal(isValidInstallToken(null), false)
})

// ---------- parseInstallArgs ----------

test('parseInstallArgs 默认 agent 是 claude-code', () => {
  const result = parseInstallArgs(['my-skill'])
  assert.equal(result.slug, 'my-skill')
  assert.equal(result.agent, 'claude-code')
  assert.equal(result.target, '')
})

test('parseInstallArgs 解析 --agent 与 --target', () => {
  const result = parseInstallArgs(['my-skill', '--agent', 'workbuddy', '--target', '/tmp/x'])
  assert.equal(result.agent, 'workbuddy')
  assert.equal(result.target, '/tmp/x')
})

test('parseInstallArgs dsh 别名归一化为 deepseek-harness', () => {
  const result = parseInstallArgs(['my-skill', '--agent', 'dsh'])
  assert.equal(result.agent, 'deepseek-harness')
})

test('parseInstallArgs minimax 别名归一化为 minimax-code', () => {
  const result = parseInstallArgs(['my-skill', '--agent', 'minimax'])
  assert.equal(result.agent, 'minimax-code')
})

test('parseInstallArgs 拒绝未知 agent', () => {
  assert.throws(() => parseInstallArgs(['my-skill', '--agent', 'not-a-agent']), /unsupported agent/)
})

test('parseInstallArgs 拒绝缺失 slug 与非法 slug', () => {
  assert.throws(() => parseInstallArgs([]), /usage/)
  assert.throws(() => parseInstallArgs(['Bad Slug']), /usage/)
})

test('parseInstallArgs 拒绝未知参数与裸 --target', () => {
  assert.throws(() => parseInstallArgs(['my-skill', '--wat']), /unknown argument/)
  assert.throws(() => parseInstallArgs(['my-skill', '--target']), /--target requires/)
})

// ---------- agent 路径矩阵 ----------

test('十三个 agent 全部有路径解析器', () => {
  const expected = ['claude-code', 'kimi-code', 'workbuddy', 'codebuddy', 'cursor', 'trae', 'qoder', 'zcode', 'minimax-code', 'qwenwork', 'devin', 'antigravity', 'deepseek-harness']
  assert.deepEqual(listAgents().sort(), expected.sort())
  for (const name of expected) {
    assert.equal(typeof agentPaths[name], 'function', `${name} 缺 resolver`)
    assert.ok(resolveAgentTarget(name), `${name} 解析结果为空`)
  }
})

test('关键 agent 路径与官方文档一致', () => {
  const home = homedir()
  assert.equal(agentPaths['claude-code'](), join(home, '.claude', 'skills'))
  assert.equal(agentPaths.workbuddy(), join(home, '.workbuddy', 'skills'))
  assert.equal(agentPaths.codebuddy(), join(home, '.codebuddy', 'skills'))
  assert.equal(agentPaths.cursor(), join(home, '.cursor', 'skills'))
  assert.equal(agentPaths.zcode(), join(home, '.zcode', 'skills'))
  assert.equal(agentPaths['minimax-code'](), join(home, '.agents', 'skills'))
  assert.equal(agentPaths.qwenwork(), join(home, '.qwenwork', 'skills'))
  // antigravity 官方全局优先位
  assert.equal(agentPaths.antigravity(), join(home, '.gemini', 'config', 'skills'))
  // deepseek-harness 全局个人位 rank 400
  assert.equal(agentPaths['deepseek-harness'](), join(home, '.dsh', 'skills'))
})

test('normalizeAgentName 只归一化注册别名', () => {
  assert.equal(normalizeAgentName('dsh'), 'deepseek-harness')
  assert.equal(normalizeAgentName('minimax'), 'minimax-code')
  assert.equal(normalizeAgentName('workbuddy'), 'workbuddy')
})

test('resolveAgentTarget 对未知 agent 返回 null', () => {
  assert.equal(resolveAgentTarget('nonexistent'), null)
})
