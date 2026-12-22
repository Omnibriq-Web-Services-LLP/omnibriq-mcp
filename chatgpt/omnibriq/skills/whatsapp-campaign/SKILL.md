---
name: whatsapp-campaign
description: Prepare a WhatsApp campaign in Omnibriq, from message template to campaign draft. Use when someone wants to announce an offer, event or update to many customers on WhatsApp, or asks how a campaign performed.
---

# Prepare a WhatsApp campaign

WhatsApp only lets a business message customers first with a template that Meta has approved.

## Prepare

1. Ask what the message is for, who should get it, and when, if the person has not said.
2. Call `list_templates` and look for an APPROVED template that fits. If there is one, skip to step 5.
3. Otherwise draft one with `create_template`, then show the result of `preview_template`. Name variables clearly, such as `{{customer_name}}`.
4. When the person approves the exact wording, call `submit_template_for_review`. An approved template cannot be edited. Check the verdict with `check_template_status`; if Meta rejects it, explain the reason and suggest a fix.
5. Before creating the campaign, state the template, the audience and the timing. With no audience filter it goes to every opted-in contact. Opted-out contacts are always excluded.
6. Call `create_campaign`.
   - Without `scheduledFor` it is saved as a draft, and a person launches it from the Omnibriq dashboard.
   - With `scheduledFor` it **sends by itself** at that time. Only set it when the person has confirmed the date, time and audience.

## Report results

Use `list_campaigns` to find the campaign and `get_campaign_stats` for sent, delivered, read and failed counts. If many messages failed, say so before anything else.
