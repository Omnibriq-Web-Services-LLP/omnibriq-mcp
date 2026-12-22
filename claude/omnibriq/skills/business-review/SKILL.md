---
name: business-review
description: Summarise how a business is doing from its Omnibriq data, including orders, WhatsApp messages, campaigns and team follow-ups. Use when someone asks for a daily, weekly or monthly report, or what needs attention.
---

# Business review

1. Agree the date range. Use the last 7 days if none was given, and say so.
2. Collect only what fits the business:
   - Orders, revenue and top items: `get_restaurant_analytics`
   - WhatsApp delivery and spend: `get_message_analytics`
   - Campaigns: `list_campaigns`, then `get_campaign_stats` for the ones in range
   - Unpaid online-store orders: `get_store_orders` with `financialStatus: "pending"`
   - Team calls and missed follow-ups: `get_agent_report`
3. For a comparison, fetch the same-length period just before it.
4. Lead with what needs attention, then the numbers. Keep it to one screen.

Report only figures the tools return. WhatsApp spend is an estimate from the workspace's rate card, not Meta's invoice, so label it that way. If a source is empty or refused, say it was left out.
