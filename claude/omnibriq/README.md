# Omnibriq for Claude

Run your business on WhatsApp from Claude. Omnibriq is a workspace for restaurants, online stores and service teams that serve customers on WhatsApp. This plugin connects Claude to your workspace and adds skills for the jobs people do most.

## Install in Claude Code

```
/plugin install omnibriq --marketplace Omnibriq-Web-Services-LLP/omnibriq-mcp
```

## What you can ask

- "Which leads should I follow up today?"
- "How did we do in the last 7 days, and what needs attention?"
- "Change these prices on our menu. Show me the difference first."
- "Draft a WhatsApp template for our weekend offer and preview it."
- "What is left to set up in my workspace?"

## Skills

| Skill | What it does |
|---|---|
| `get-started` | Walks through workspace setup, one step at a time |
| `whatsapp-campaign` | Takes a campaign from template to draft, and reports results |
| `lead-follow-up` | Builds today's call and message list, and records outcomes |
| `menu-update` | Reviews menu and price changes before they go live |
| `business-review` | Summarises orders, messages, campaigns and follow-ups |

## Before you start

You need an Omnibriq account. You can sign up in the window that opens the first time Claude needs your workspace. Connecting a WhatsApp Business number is done in the Omnibriq dashboard, because Meta requires its own sign-in window.

## What it connects to

The plugin contains instructions and one remote server address: `https://mcp.omnibriq.com/mcp`, run by Omnibriq. It has no hooks or scripts and runs no code on your computer.

- **Sign-in:** OAuth, on Omnibriq's own page. Passwords and one-time codes never go through the chat.
- **Permissions:** you choose what Claude may do: view, message customers, change data, configure settings, manage your plan. It can never do more than your own role allows.
- **What is sent:** the inputs of each tool Claude calls, such as a message to send or a date range. Your wider conversation is not sent.
- **What comes back:** data from your workspace, which can include customer names, phone numbers and messages.
- **Changes:** every tool that changes something is marked, so Claude can ask you first. Messages reach real customers and cannot be recalled.
- **Payments:** Claude can create a payment link for an Omnibriq plan or AI credits. Nothing is charged unless you open the link and pay.
- **Disconnect:** Settings → AI apps in the Omnibriq dashboard, at any time.

## Troubleshooting

| Problem | Fix |
|---|---|
| Claude says a permission is missing | Reconnect Omnibriq and allow that permission |
| The sign-in window expired | Ask Claude again to open a new one |
| A message was refused | The customer's 24-hour window has closed. Send an approved template instead |
| A tool is refused for your role | Ask a workspace owner |

## Help and policies

- Guide: https://omnibriq.com/mcp/
- Support: support@omnibriq.com
- Security reports: security@omnibriq.com
- Privacy policy: https://omnibriq.com/privacy/
- Terms: https://omnibriq.com/terms/

Omnibriq is not affiliated with or endorsed by Meta. WhatsApp is a trademark of Meta Platforms, Inc.
