# Security Policy

## Reporting a vulnerability

Please report security issues privately rather than opening a public issue. Include:

- a description of the issue and its impact,
- steps to reproduce,
- affected versions.

We aim to acknowledge reports within a few days.

## Scope notes

- The CLI stores a scoped **install token** at `~/.skillmf/credentials.json` with `0600` permissions. That token can download skill archives and nothing else.
- Device authorization happens in the browser only. The CLI never asks for a password, and there is no API key to copy.
- Report a vulnerability if you can make the CLI write files outside the resolved agent skills directory, leak the install token to a third party, or make it execute untrusted code during install.
