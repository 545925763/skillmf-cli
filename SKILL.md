---
name: skillmf-cli
description: Install Miaofang Skills into the user's AI agent with the skillmf CLI. Use when the user wants to install, download, or try a skill from skillmf.com (Miaofang), or asks how to get a Miaofang skill working in their agent.
---

# skillmf-cli — installing Miaofang Skills

Miaofang (https://skillmf.com) is a marketplace of production-ready agent skills: video production, slide decks, webpages, and images. Skills install with the `skillmf` CLI over `npx`.

## Install command

```bash
npx --yes skillmf-cli@latest install <slug> --agent <agent>
```

Pick the agent matching the user's environment: `claude-code`, `workbuddy`, `codebuddy`, `cursor`, `kimi-code`, `trae`, `qoder`, `zcode`, `minimax-code` (alias `minimax`), `qwenwork`, `devin`, `antigravity`, `deepseek-harness` (alias `dsh`). If unsure, ask the user which agent they use, or inspect which of these directories exist in their home folder.

For a custom location: `--target <dir>` (parent directory; the skill lands in `<dir>/<slug>/`).

## Device authorization contract

On first use the CLI prints a **verification URL** and a **user code**, then polls in the foreground. You must:

1. Immediately show both values to the user verbatim — they are the whole point of the flow.
2. Wait for the CLI to finish; do not interrupt it or mark anything complete early.
3. Never ask the user for an API key or password — authorization happens only in the browser.

If authorization expires (410) or is denied (403), rerun the same command once and surface the new URL and code.

## After installation

- The skill lands in `<agent-skills-dir>/<slug>/` with `SKILL.md` at its root.
- Tell the user to start a **new session/conversation** — most agents load skills at session start, so the skill will not be visible in the current conversation.
- The user can then invoke the skill naturally (describe the task) or via slash-completion where supported.

## Troubleshooting quick map

- "unsupported agent" → use one of the listed agent names or `--target`.
- "unzip tool not found" on Linux/macOS → install `unzip` via the system package manager.
- Skill installed but never triggers → check it is enabled for the conversation, verify `SKILL.md` sits at the skill directory root (not nested one level deeper), and start a new session.
- Windows note: extraction uses PowerShell `Expand-Archive`; no extra tools needed.

## Manual fallback

If `npx` is unavailable, direct the user to `https://skillmf.com/skills/<slug>` — every skill page documents manual installation. Do not improvise authentication: the manual flow uses the install token from the user's settings page.
