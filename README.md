# skillmf-cli

[![CI](https://github.com/545925763/skillmf-cli/actions/workflows/ci.yml/badge.svg)](https://github.com/545925763/skillmf-cli/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/skillmf-cli)](https://www.npmjs.com/package/skillmf-cli)
[![npm downloads](https://img.shields.io/npm/dm/skillmf-cli)](https://www.npmjs.com/package/skillmf-cli)
[![license](https://img.shields.io/npm/l/skillmf-cli)](https://github.com/545925763/skillmf-cli/blob/main/LICENSE)
[![node](https://img.shields.io/node/v/skillmf-cli)](https://www.npmjs.com/package/skillmf-cli)

The official CLI for installing [Miaofang Skills](https://skillmf.com) into AI coding agents — with OAuth-style device authorization, zero dependencies, and support for thirteen agents.

**中文说明见文末 / Chinese notes at the bottom.**

## Why

[SKILL.md](https://agentskills.io) is the emerging standard for packaging reusable agent capabilities. Miaofang publishes production-ready skills — video production, slide decks, webpages, images — and `skillmf-cli` installs them into your agent in one command:

```bash
npx --yes skillmf-cli@latest install strike-launch-motion --agent claude-code
```

- **Device authorization** — no API keys to copy. The CLI prints a verification URL and code; approve in the browser once and the token is stored at `~/.skillmf/credentials.json` with `0600` permissions.
- **Zero dependencies** — pure Node.js built-ins. Nothing in the supply chain to audit.
- **Thirteen agents** — the right skills directory for each agent, per their official docs.

## Usage

```bash
# Install a skill (first run walks you through device authorization)
npx --yes skillmf-cli@latest install <slug> --agent <agent>

# Install to a custom parent directory instead
npx --yes skillmf-cli@latest install <slug> --target <dir>

# Account management
npx --yes skillmf-cli@latest login
npx --yes skillmf-cli@latest whoami
npx --yes skillmf-cli@latest logout
```

Browse available skills at [skillmf.com](https://skillmf.com) — every skill page shows its exact install command.

## Supported agents

| Agent | Install directory |
| --- | --- |
| `claude-code` | `~/.claude/skills` |
| `workbuddy` | `~/.workbuddy/skills` |
| `codebuddy` | `~/.codebuddy/skills` |
| `cursor` | `~/.cursor/skills` |
| `kimi-code` | `$KIMI_CODE_HOME/skills` or `~/.kimi-code/skills` |
| `trae` | `~/.trae-cn/skills` |
| `qoder` | `~/.qoder/skills` |
| `zcode` | `~/.zcode/skills` |
| `minimax-code` (alias `minimax`) | `~/.agents/skills` |
| `qwenwork` | `~/.qwenwork/skills` |
| `devin` | `./.devin/skills` (project-local) |
| `antigravity` | `~/.gemini/config/skills` |
| `deepseek-harness` (alias `dsh`) | `~/.dsh/skills` |

Paths follow each agent's official documentation. If your agent is missing, [open an issue](https://github.com/545925763/skillmf-cli/issues).

Doubao Work is covered by the [Agent guide](https://skillmf.com/learn/agents/doubao-work): import the downloaded archive through the desktop app's local Skill upload flow. Its workspace path is profile-specific, so the CLI does not guess it; if you have confirmed the directory, pass it explicitly with `--target`.

## How device authorization works

1. The CLI requests a device code from `skillmf.com` and prints a verification URL plus a short user code.
2. It opens your browser automatically (disable with `SKILLMF_NO_OPEN=1`).
3. You log in, check the code matches, and approve.
4. The CLI polls until approved, then stores a scoped install token locally — it can download skill archives and nothing else.

If the agent invoking the CLI is unattended, it must surface the URL and code to you verbatim and wait; approval cannot complete without a browser.

## Environment variables

| Variable | Effect |
| --- | --- |
| `SKILLMF_API_ORIGIN` | Override the API origin (default `https://skillmf.com`) |
| `SKILLMF_NO_OPEN=1` | Never auto-open the browser |
| `SKILLMF_LANG` | Force CLI messages: `zh` or `en` (default follows `LANG`) |

## Requirements

- Node.js 18 or newer
- macOS / Linux: the `unzip` binary (preinstalled on most systems)
- Windows: PowerShell (preinstalled)
- A free [Miaofang account](https://skillmf.com)

## Development

```bash
npm test    # node:test suite, no dependencies
```

Zero runtime dependencies is a design constraint — keep it that way.

## 中文说明

妙方（[skillmf.com](https://skillmf.com)）是 AI Agent 技能商店，本 CLI 是官方安装工具。一条命令把技能装进你的 Agent：

```bash
npx --yes skillmf-cli@latest install <技能slug> --agent workbuddy
```

首次使用会进行设备授权：CLI 打印验证链接和授权码，浏览器里登录批准一次即可，凭证保存在 `~/.skillmf/credentials.json`（0600 权限）。支持 WorkBuddy、CodeBuddy、Claude Code、Cursor、Kimi Code、Trae、Qoder、ZCode、MiniMax Code、QwenWork、Devin、Antigravity、DeepSeek Harness 十三个 Agent，也可以 `--target` 装到任意目录。CLI 界面语言跟随系统（中文系统自动中文），可用 `SKILLMF_LANG=zh|en` 强制指定。

## License

[MIT](LICENSE) © Miaofang
