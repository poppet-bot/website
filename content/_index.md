+++
title = "Your own little AI assistant"
heading = "Your own little AI assistant."
status = "In early development"
note = "Runs from source with Bun 1.4.4. Poppet is in early development, so commands and storage formats may change."

[[features]]
title = "Saved chats"
description = "Chat in your terminal, reopen an older chat, and search past replies."
guide = "docs/chat/"
label = "Terminal"
code = """poppet chat sessions
poppet chat search "project TypeScript"
poppet chat $session_id"""

[[features]]
title = "Memory and skills"
description = "Save facts you want Poppet to keep across chats. Write markdown skills for repeatable work and pass one to any chat or task."
guide = "docs/memory/"
label = "Terminal"
code = """poppet memory set answer.style "Keep answers concise"
poppet memory list
poppet chat new --skill weekly-review "Review my Acorn project\""""

[[features]]
title = "Scheduled tasks"
description = "Run a prompt once at a set time or on a cron schedule. Read the output in your terminal or send it to Discord, Slack, or Telegram."
guide = "docs/tasks/"
label = "Terminal"
code = """poppet tasks add daily-summary --cron "0 9 * * *" --tz Europe/London "Summarize my recent chats"
poppet tasks list
poppet tasks pause $task_id"""

[[features]]
title = "Discord, Slack, and Telegram"
description = "Message Poppet from Discord, Slack, or Telegram. Only your account can talk to the bot, and scheduled tasks can post to a channel you pick."
guide = "docs/gateways/"
label = "Discord thread"
thread = [
  { who = "You", text = "@Poppet Every Friday at 09:00 Europe/London, summarize my recent chats and post the result here." },
  { who = "Poppet", text = "Done. The first summary will arrive here on Friday at 09:00." },
]

[[tools]]
title = "Read web pages"
guide = "docs/web/"

[[tools]]
title = "Shell commands, reviewed first"
guide = "docs/commands/"

[[tools]]
title = "MCP servers"
guide = "docs/mcp/"

[[providers]]
title = "ChatGPT"
description = "Sign in with your existing ChatGPT plan."
guide = "docs/providers/openai-chatgpt/"

[[providers]]
title = "Gemini"
description = "Use Google models with an AI Studio API key."
guide = "docs/providers/gemini/"

[[providers]]
title = "OpenRouter"
description = "Access models from multiple vendors with one API key."
guide = "docs/providers/openrouter/"

[[providers]]
title = "OpenCode"
description = "Use paid models with OpenCode workspace credits."
guide = "docs/providers/opencode/"

[[providers]]
title = "OpenCode Go"
description = "Use models included in your OpenCode Go subscription."
guide = "docs/providers/opencode-go/"
+++

Talk to Poppet in your terminal, in a browser, or in Discord, Slack, and Telegram. It runs on your computer and saves your history locally. Each message goes directly to the provider you pick.
