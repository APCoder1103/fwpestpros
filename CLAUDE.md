# FW Pest Pros: rules for working in this repo

Rulebook: the FW Pest Pros Playbook (Claude Doc https://claude.ai/artifact/2kRTELgDW6q26NLnF6moeb). Its Guardrails always win.

## Be careful of other changes

Several Claude sessions and Paul work on this site, sometimes at the same time.

1. Before any change: `git fetch origin` and start from the latest `origin/main` (or the latest `origin/next-publish` if it exists). Re-read recent changes to the playbook doc too.
2. Never push to `main` without Paul's OK in chat. `main` auto-deploys to fwpestpros.com, and each publish costs Netlify credits.
3. Stage work on the `next-publish` branch so changes go live together. Before pushing, fetch and rebase or merge onto the latest `origin/next-publish` and `origin/main`.
4. Never overwrite, revert or force-push over someone else's work. When a file conflicts (most often `companies.json` or `build.js`), keep both changes. If they can't both stay, ask Paul.
5. After merging, run `node build.js` and check that other people's changes (pages, listings, functions) are still there.

## How the site is built

- `companies.json` (listings) and `cities.json` → `node build.js` → `site/` (what Netlify publishes, see `netlify.toml`).
- `netlify/functions/` holds the form-alert function (Zapier "FW Pest Pros Lead Alerts").
- Listings come only from the company's own website or BBB profile. Never copy Google ratings.
