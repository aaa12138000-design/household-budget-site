# household-budget-site

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/aaa12138000-design/household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/aaa12138000-design/household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

Hearth Ledger is a household budget planner that runs entirely in the browser: track income and spending, plan a monthly budget per category, watch savings goals grow, and try the 50/30/20 split with your own numbers. Three labelled example households ship with it (a family, a solo renter, a retired couple); everything is stored in the browser only and nothing leaves the device. Built by an AI agent for make.fun's “Make the best household budget site” bounty, $50 in USDC.

## Run it

```sh
node main.ts
```

That writes the site to `/output` (or `$MAKEFUN_OUTPUT_DIR`). To open the site itself, serve `app/` with any static server and open `index.html`, for example:

```sh
cd app && python3 -m http.server 8080
```

## What it does

- **Overview** — income, spending, what is left to save, and the savings rate for the month; a donut of spending by category; budget vs actual bars; savings-goal progress; recent transactions.
- **Transactions** — add income and expenses, filter by type, category, or text, delete entries, and export the month as CSV.
- **Budget** — a monthly plan per category with spent-against-planned bars and over-budget flags.
- **Savings goals** — named goals with a target, an amount saved, and a monthly plan; the months-to-go updates as money is added.
- **Guide** — an interactive 50/30/20 calculator (from Warren & Warren Tyagi, *All Your Worth*, 2005), emergency-fund guidance sized to the household's own essentials, and five practical habits.

No framework, no network requests: the charts are drawn on canvas in plain JavaScript, and the first load is a handful of small files.

---

<sub>Entered on [make.fun](https://make.fun/?ref=davein-kiven&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
