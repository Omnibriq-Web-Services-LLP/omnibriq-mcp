# Omnibriq connector

Run your business on WhatsApp from Claude, ChatGPT, Cursor, VS Code or any app that supports the Model Context Protocol (MCP).

Omnibriq is a workspace for restaurants, online stores and service teams that serve customers on WhatsApp. Once connected, your AI app can read customer chats, follow up leads, check orders, update a menu, write templates, prepare campaigns, build bots and report on results.

**Server address:** `https://mcp.omnibriq.com/mcp` (Streamable HTTP, OAuth sign-in, nothing to install)

## Connect

### Claude (web, desktop, mobile)

Open **Settings → Connectors → Add custom connector** and paste the server address.

### Claude Code

The plugin includes the connector and five skills:

```
/plugin marketplace add Omnibriq-Web-Services-LLP/omnibriq-mcp
/plugin install omnibriq@omnibriq
```

Or add only the connector:

```
claude mcp add --transport http omnibriq https://mcp.omnibriq.com/mcp
```

### Cursor

Add this to `~/.cursor/mcp.json`:

```json
{ "mcpServers": { "omnibriq": { "url": "https://mcp.omnibriq.com/mcp" } } }
```

### VS Code

Add this to `.vscode/mcp.json`:

```json
{ "servers": { "omnibriq": { "type": "http", "url": "https://mcp.omnibriq.com/mcp" } } }
```

### Other apps

Any MCP client that supports Streamable HTTP and OAuth can use the server address above.

## Try it

- "What is left to set up in my Omnibriq workspace?"
- "Which leads should I follow up today?"
- "How did we do in the last 7 days, and what sold best?"

The first question about your account opens Omnibriq's sign-in window.

## Security and privacy

- You sign in on Omnibriq's own page. Passwords and one-time codes never go through the chat.
- You choose the permissions, and the AI app can never do more than your own role allows.
- Every tool is marked as read-only or as making a change, so your app can ask before anything changes.
- AI apps cannot invite teammates, change roles or create API keys.
- Changes made by an AI app are recorded in your audit log. Disconnect any time under **Settings → AI apps**.

See the [privacy policy](https://omnibriq.com/privacy/) and [terms](https://omnibriq.com/terms/).

## What is in this repository

| Path | Contents |
|---|---|
| `claude/omnibriq` | Plugin for Claude |
| `chatgpt/omnibriq` | Plugin for ChatGPT and Codex |
| `.claude-plugin/marketplace.json` | Lets Claude Code install the plugin from this repository |
| `server.json` | Entry for the MCP Registry |
| `scripts/check.mjs` | Checks both packages before a release |
| `scripts/guard.mjs` | Blocks unsafe changes: a new server address, hooks, scripts or credentials |

The plugins hold instructions and the server address only. The server itself is a hosted service and its code is not here.

## Help

Email support@omnibriq.com, or read the [connection guide](https://omnibriq.com/mcp/). Report security problems as described in the [security policy](SECURITY.md), not in a public issue.

The files in this repository are under the [MIT licence](LICENSE). The Omnibriq name and logo are trademarks of Omnibriq Web Services LLP and are not covered by it. Omnibriq is not affiliated with or endorsed by Meta. WhatsApp is a trademark of Meta Platforms, Inc.
