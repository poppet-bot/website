+++
title = "Getting started"
description = "Install Poppet, connect a model provider, and send your first message."
+++

# Getting started

You can install Poppet as a standalone binary on Apple Silicon macOS or Linux, or run it from source with Git and Bun 1.4.5. You also need an account with one of the supported providers.

Every message you send uses your provider account's quota. If you already pay for ChatGPT, start with ChatGPT. It needs no API key. Gemini, OpenRouter, OpenCode, and OpenCode Go use an API key instead. See [providers](providers/_index.md) to compare them.

## 1. Install Poppet

Run the installer to download the latest release binary for your platform:

```sh
curl -fsSL https://poppet.bot/install.sh | sh
```

The installer detects your platform, downloads the matching archive from GitHub Releases, verifies its SHA-256 checksum against `SHA256SUMS`, and installs `poppet` to `~/.local/bin/poppet`. Standalone binaries are published for Apple Silicon macOS (`darwin-arm64`), Linux x64 (`linux-x64-glibc`), and Linux arm64 (`linux-arm64-glibc` and `linux-arm64-musl`). On Alpine/musl, install `libgcc` and `libstdc++` (`apk add libgcc libstdc++`).

To install a specific release or choose a different folder, pass options to the script or set `POPPET_VERSION` and `POPPET_INSTALL_DIR`:

```sh
curl -fsSL https://poppet.bot/install.sh | sh -s -- --version v0.1.0 --dir "$HOME/bin"
```

If your terminal says it cannot find `poppet`, add `~/.local/bin` to your `PATH`:

{{< shell >}}
```bash
# Add this line to ~/.zshrc or ~/.bashrc, then open a new terminal
export PATH="$HOME/.local/bin:$PATH"
```

```fish
fish_add_path ~/.local/bin
```
{{< /shell >}}

Check that the command works:

```sh
poppet --version
poppet --help
```

### Install from source

If you want to build from source or use a platform without a prebuilt binary, install Git and Bun 1.4.5, then clone Poppet:

```sh
git clone https://github.com/poppet-bot/poppet.git
cd poppet
```

If you use [mise](https://mise.jdx.dev/), run `mise install` in this folder to get the right Bun version. Otherwise, follow [Bun's installation guide](https://bun.sh/docs/installation).

Install Poppet's dependencies and add the `poppet` command:

```sh
bun install --frozen-lockfile
bun link
```

If your terminal cannot find `poppet`, add Bun's command folder to your `PATH`:

{{< shell >}}
```bash
# Add this line to ~/.zshrc or ~/.bashrc, then open a new terminal
export PATH="$(bun pm bin -g):$PATH"
```

```fish
fish_add_path (bun pm bin -g)
```
{{< /shell >}}

The linked `poppet` command runs from the folder you downloaded, so leave that folder where it is.

## 2. Run setup

```sh
poppet setup
```

On a fresh setup, `poppet setup` walks you through choosing a provider, signing in, and picking a default model so you can start chatting in your terminal right away. [Messaging gateways](gateways/_index.md) and the [background worker](worker.md) are optional for terminal chat.

Setup shows your current settings, then numbered steps. After you choose a model, it offers a short test request that uses some of your provider quota. You can skip the test. If the test fails, keep the model or choose another. If sign-in or the model list fails, retry, pick another provider, or quit.

Before saving, review your pending changes. You can change your answers or cancel. Poppet saves sign-ins at once, even if you cancel. It saves other choices after you approve the review. If setup stops later, completed saves remain.

### Add gateways or the background worker

Once you have a model saved, running `poppet setup` again lets you revisit your provider and model, change only the model, connect messaging gateways, set up the background worker, run every step, or keep your current setup. You can also go straight to one part:

```sh
poppet setup provider
poppet setup model
poppet setup gateways
poppet setup worker
```

In gateway setup, choose the gateways you want from one list. Setup checks their tokens and offers accounts, servers, or channels it can find, or lets you type IDs yourself. If a token check fails, retry, continue with an unchecked token, or skip that gateway. Unselected configured gateways stay connected unless you confirm removal of their settings and tokens. If setup cannot read a gateway's saved settings, it marks them unreadable and lets you replace or remove them.

When two or more gateways remain configured, setup asks which [home gateway](configuration.md#home-gateway) should receive approval prompts for tasks without a destination. It also lets you keep a saved home gateway from an external package.

On macOS, and on Linux with systemd, `poppet setup worker` offers to install, start, or restart the [worker](worker.md) each time you log in. Restarting can interrupt active answers. On other systems it shows the foreground command `poppet worker run`. Run `poppet setup worker` after provider or gateway changes if you want to restart an existing worker with the new settings.

After the worker step or choosing to keep the current setup, setup finishes with [doctor](doctor.md) checks. A worker that just started can show as not responding for a moment. Check again with `poppet doctor`.

Setup needs an interactive terminal. If you would rather edit the settings yourself, follow step 3 instead.

## 3. Connect a provider without setup

For ChatGPT, sign in through your browser, then list the models your account can use:

```sh
poppet provider login openai-chatgpt
poppet provider models openai-chatgpt
poppet provider status openai-chatgpt
```

In the browser, pick your account and approve access to your plan, then return to the terminal. The [ChatGPT guide](providers/openai-chatgpt.md) covers what you approve and how to sign out.

For an API key, follow the [Gemini](providers/gemini.md), [OpenRouter](providers/openrouter.md), [OpenCode](providers/opencode.md), or [OpenCode Go](providers/opencode-go.md) guide.

Then save the provider and a model ID from the list in `~/.config/poppet/config.json`:

```json
{
  "provider": "openai-chatgpt",
  "model": "replace-with-model-id"
}
```

Never put passwords or API keys in this file. Check that Poppet reads it correctly:

```sh
poppet config
```

## 4. Send a message

```sh
poppet chat new "Help me plan a small TypeScript project"
```

Poppet prints a `Session:` line with the session ID, then writes the answer as it arrives. It saves the session under that ID. To continue it, copy the ID:

{{< shell >}}
```bash
session_id='paste-session-id-here'
poppet chat send $session_id "What should I build first?"
```

```fish
set session_id 'paste-session-id-here'
poppet chat send $session_id "What should I build first?"
```
{{< /shell >}}

For a back-and-forth session, run `poppet chat`. Press Enter to send and type `/exit` to leave. See [chat](chat.md#interactive-prompt) for more.

If a message fails, see [troubleshooting](troubleshooting.md).

## 5. Update and roll back

Standalone binaries can update themselves from GitHub Releases:

```sh
poppet update --check
poppet update
```

`poppet update --check` compares your installed version with the latest release for your platform and shows whether a rollback snapshot is saved. `poppet update` installs the latest stable release (`vX.Y.Z`). Pass `--pre` to include prereleases (`vX.Y.Z-*`), or `--version <tag>` to install a specific release. Installs already running a prerelease follow prereleases until a newer stable release arrives.

Before replacing the executable, Poppet verifies the archive against `SHA256SUMS`, runs a `--version` smoke check on the new binary, saves your previous binary and a database snapshot under `~/.config/poppet/updates/previous/`, and stops an active background worker unless you pass `--no-restart`. After swapping the binary, it restarts the worker and checks that it starts cleanly. If startup fails, Poppet automatically restores the previous binary (and the database snapshot if migrations ran) and restarts the worker.

To revert manually to the previously installed version:

```sh
poppet update rollback
```

If no database migrations ran after the update, rollback leaves your live data untouched. If a newer version migrated the database forward, rollback refuses until you pass `--restore-store`, which copies the newer database aside before restoring the pre-update snapshot.

Source checkouts linked with `bun link` can run `poppet update --check`, but self-update and rollback require a standalone binary.

## Next guides

Terminal chat works without anything else. When you need more:

- [Providers](providers/_index.md) compares ChatGPT, Gemini, OpenRouter, OpenCode, and OpenCode Go.
- [Worker](worker.md) keeps Poppet running for web chat, scheduled tasks, and messaging.
- [Chat](chat.md) and [web chat](web-chat.md) cover sessions in the terminal or a browser.
- [Memory](memory.md) keeps facts about you between sessions.
- [Skills](skills.md) let you reuse a procedure in a chat or task.
- [Run commands](commands.md) explains how Poppet runs shell commands with your approval.
- [Read web pages](web.md) you link, or connect [MCP tools](mcp.md) from other services.
- [Scheduled tasks](tasks.md) run a prompt later, and [messaging](gateways/_index.md) connects Discord, Slack, or Telegram.
