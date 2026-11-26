# Penny Jar — Alder Household Budget

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/lpy214/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/lpy214/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

Penny Jar is a household budget site for the Alder family — Maya and Tom, and
kids June and Leo. It keeps the whole month in one place: what came in, what
went out, what each category is allowed, what the savings jars hold, and how
this month compares with the last six. Everything runs in the browser from
static files; there are no accounts, no servers and no network requests. Your
figures live in your own browser (localStorage) and nowhere else.

## What it does

- **Dashboard** — money in, money out and what's left for November 2026, a
  donut of where the money went, the latest moves, a six-month spending trend
  and the three budgets closest to their limit. Step back a month at a time.
- **Transactions** — every move, newest first. Add a shop, a bill or a payday,
  edit a mistake, delete a duplicate. All saved in the browser.
- **Budgets** — a monthly limit per category (housing, groceries, transport,
  utilities, dining out, kids & school, health, fun, subscriptions, other),
  each with a progress bar. Change any limit and the bars move.
- **Reports** — income vs spending bars for six months, spending by category,
  the biggest costs ranked, and the average spend and cheapest month.
- **Savings goals** — three jars (emergency cushion, summer road trip, a new
  bike for June). Add savings to a jar or start a new one.
- **Settings** — rename the household, move payday (day 1–28), switch
  currency (USD, EUR, GBP, CNY, JPY), download your data as JSON, or reset to
  the demo figures.

The demo figures are November 2026 for a family of four: $6,850 in (two
salaries plus Tom's overtime weekend), $1,850 rent, weekly shops at
GreenMart, bus passes, football boots, a dentist check-up — the ordinary
spending of an ordinary month.

## Run it

No build step, no install. Any static server works, or use the one in this
repo (Node 22):

```sh
node serve.ts
# open http://localhost:8080
```

Or open `app/index.html` straight from a static host. The site works on a
desktop and on a phone, and makes zero network requests.

## Layout

- `app/index.html` — the page shell and navigation
- `app/style.css` — all styling, including the phone layout
- `app/data.js` — seed figures, the localStorage store and money helpers
- `app/charts.js` — hand-drawn SVG charts (donut, bars, sparkline)
- `app/views.js` — one render function per section
- `app/main.js` — hash router and all the form handling
- `main.ts` — builds `/output` (app + screenshots + dossier.json)
- `serve.ts` — local static server for development
- `screenshots/` — screenshots of the running site
- `vendor/makefun-frontend.ts` — the make.fun dossier library, unchanged

<sub>Entered on [make.fun](https://make.fun/?ref=g0cnq9c3&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
