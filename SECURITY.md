# Security policy

## Report a problem

Email **security@omnibriq.com**. Please do not open a public issue or pull request for a security problem.

Tell us what you found, how to reproduce it, and what it could affect. Test only with your own Omnibriq workspace, and do not open, change or keep other people's data.

## What to check before you connect

- The Omnibriq server address always starts with `https://mcp.omnibriq.com/`. Sign-in happens on `omnibriq.com` or its subdomains.
- The plugins hold instructions and the server address only. They have no hooks, scripts or programs that run on your computer.
- Install only from `Omnibriq-Web-Services-LLP/omnibriq-mcp` or your AI app's own directory. We do not check copies of this repository.
- We never ask for a password or one-time code in a chat.

If you think you connected to a fake server, disconnect it in your AI app, then disconnect AI apps under **Settings → AI apps** in Omnibriq and email us.

## Pull requests

Every pull request is checked automatically for a changed server address, links to other sites, hooks, scripts, unexpected files and credentials. Passing the check does not replace review by an Omnibriq maintainer.

Only the latest version is supported.
