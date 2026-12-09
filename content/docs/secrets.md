+++
title = "Secrets"
description = "Keep API keys and tokens in a 1Password Environment, and let Poppet read only the ones you name."
+++

# Secrets

Poppet can read API keys and tokens from a [1Password Environment](https://developer.1password.com/docs/environments/) instead of files in your data directory. It reads them through a service account and the `op` command, and only reads the names you list. Values never go into `config.json`, your conversations, logs, prompts, or command output.

You can use secrets for:

- provider and command reviewer API keys
- Discord, Slack, and Telegram tokens
- [MCP server](mcp.md#give-a-server-a-secret) environment variables, headers, and OAuth client secrets
- [shell commands](commands.md#give-a-command-a-secret) that you allow

## Before you start

1. Install the [1Password CLI](https://developer.1password.com/docs/cli/) version 2.42 or later.
2. Create a 1Password Environment and add your secrets to it. Copy the Environment's ID.
3. Create a service account with read access to that one Environment, and copy its token.

## Save the service account token

```sh
poppet secrets login
```

Paste the token when asked. Poppet hides it as you type and saves it in a protected file in your data directory. To use a token without saving it, set `POPPET_OP_SERVICE_ACCOUNT_TOKEN` instead. The background worker cannot see variables from your shell, so save the token for scheduled tasks and messaging.

`poppet secrets logout` deletes the saved token. It does not revoke the token in 1Password.

## Configure secrets

Add a `secrets` section to `config.json`:

```json
"secrets": {
  "onePassword": {
    "environment": "6ijsqfxvdxlwjcpsx7yrzs3tka",
    "executable": "/opt/homebrew/bin/op"
  },
  "names": ["GITHUB_TOKEN", "OPENROUTER_API_KEY", "DISCORD_TOKEN"],
  "apiKeys": { "openrouter": "OPENROUTER_API_KEY" },
  "gatewayTokens": { "discord": "DISCORD_TOKEN" },
  "bash": { "GITHUB_TOKEN": { "scheduled": true } }
}
```

| Setting | What it does |
| ------- | ------------ |
| `onePassword.environment` | The Environment's ID. Use the ID, not its name. |
| `onePassword.executable` | Full path to `op`. Optional, but the installed worker usually needs it because it does not use your shell's `PATH`. |
| `names` | Up to 64 secret names Poppet may read. It ignores everything else in the Environment. |
| `apiKeys` | Maps a provider ID, `jev`, or `gemini` to a name |
| `gatewayTokens` | Maps `discord`, `slack`, `slack-app`, or `telegram` to a name |
| `bash` | Names shell commands may request. Add `"scheduled": true` to allow one in scheduled tasks. |

Every name in `apiKeys`, `gatewayTokens`, `bash`, and MCP settings must also be in `names`. Check the file and restart the worker:

```sh
poppet secrets status
poppet worker restart
```

`poppet secrets status` shows the Environment ID, the `op` path, where the token came from, and the names. It never contacts 1Password or prints values. [Doctor](doctor.md) checks that `op` exists and a token is present.

## API keys

A key mapped in `apiKeys` is used before the saved key file. An environment variable such as `POPPET_OPENROUTER_API_KEY` still comes first. If Poppet cannot read a mapped key, the request fails rather than falling back to the saved file. `poppet provider status` reports the key's source as `secret`.

## Gateway tokens

The worker reads mapped gateway tokens when it starts a gateway. Discord and Slack keep their other settings in `config.json`, so with all their tokens mapped you no longer need their files under `channels/`. Telegram keeps its IDs in `channels/telegram.json`, so that file must stay. If a mapped token cannot be read, only that gateway fails to start.

Setup still saves tokens to `channels/`. Delete those files yourself once the mapped tokens work.

## Caching and limits

Poppet reads the whole Environment at once and reuses it for five minutes, because service accounts have hourly and daily rate limits. Change this with [`timeouts.secretsCacheSeconds`](configuration.md#timeouts-and-limits). Set it to `0` to read every time. Reading gives up after 15 seconds, set with `timeouts.secretsReadSeconds`.
