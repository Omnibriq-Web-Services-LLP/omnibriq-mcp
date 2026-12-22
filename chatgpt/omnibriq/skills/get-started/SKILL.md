---
name: get-started
description: Set up an Omnibriq workspace step by step. Use when someone has just connected Omnibriq, asks what is left to set up, or asks what Omnibriq can do for their business.
---

# Get started with Omnibriq

1. Call `get_account`. If the person is not signed in, the app opens Omnibriq's sign-in window. Sign-in happens there, so never ask for a password or one-time code in the chat.
2. Call `get_setup_status`. It lists the setup steps in order, what is done, and where each one is completed.
3. Tell the person what is done and what comes next. Take one step at a time.
   - Steps marked `dashboard`: give the link from the result. Connecting a WhatsApp Business number is always done there, in Meta's own window.
   - Steps marked `ai`: offer to do it here, and say what will change before changing it.
4. After each step, call `get_setup_status` again and report the new state.

If a step is refused, pass on the reason in the result. A missing permission is fixed by reconnecting Omnibriq and allowing it; a role limit is fixed by a workspace owner.
