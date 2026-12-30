# Checkpoint Bot

A Node.js Slack bot using Bolt, the Events API and Socket Mode. It greets the caller of `/hello` privately in French and writes one JSON line per received public channel message to stdout. It also logs edits. Logs include message text, user and channel IDs, and timestamps. Use a test channel and keep logs private.

## Setup

1. Install Node.js 24 and run `npm ci`. On Windows, if your network uses a trusted corporate CA, run `$env:NODE_OPTIONS='--use-system-ca'` in PowerShell before installing.
2. In [Slack Apps](https://api.slack.com/apps), create an app with **Paste a manifest** and paste [manifest.json](manifest.json). The manifest enables Socket Mode, subscribes to `message.channels` and requests `channels:history`, `chat:write` and `commands`.
3. Install the app under **OAuth & Permissions**. Under **Basic Information**, generate an app-level token with `connections:write`.
4. If missing, copy `.env.example` to `.env`. Set `SLACK_BOT_TOKEN` to the bot token (xoxb-) and `SLACK_APP_TOKEN` to the app token (xapp-). Never commit or share these values.
5. Invite Checkpoint Bot to a public test channel via the channel's Integrations menu.

## Run and verify

- Run `npm test` for offline listener and manifest tests.
- Run `npm start` (equivalent to `node --use-system-ca bot.js`). Keep one instance running. Stop it with Ctrl+C.
- Type `/hello` in Slack. Only the caller should see the greeting.
- Send a normal text message in the test channel. Check the terminal for its JSON log. Slash commands are delivered separately from ordinary messages.

Socket Mode uses an outbound connection. No public HTTP endpoint is required.
