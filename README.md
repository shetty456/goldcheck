# GoldCheck

A five-screen, mobile-first first-loan prototype built with Next.js. GoldCheck is a fictional brand. The product decision is simple: show a range and explain why a bullet loan offers less principal for the same gold.

The interface uses a restrained Material-inspired system: familiar form controls, 48 px or larger tap targets, plain-language screen titles, and one primary action per step. Supporting explanations stay beside the decision they clarify.

## Run locally

Requires Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. Run `npm test`, `npm run typecheck`, and `npm run build` before sharing. The build uses webpack for reliable local builds.

### If you are using the original project folder

This workspace could not reach the npm registry, so its local `node_modules` is temporarily linked to packages already installed on this Mac. In that folder, skip `npm install` and run `npm run dev` from your regular macOS Terminal. If port 3000 is busy, run `npm run dev -- -p 3001` and open `http://localhost:3001`.

If you later want a clean install when npm is reachable, run `unlink node_modules` in this folder, then `npm install`. The symlink is ignored by Git and is not part of a clone.

## Demo path

1. The estimate opens on a 20 g, 22K chain. Clear the weight to see the hallmark guide. Open **How we value your gold** to see the lower-of-two-prices rule.
2. Compare **Pay interest monthly** and **Pay at the end**. The latter includes maturity interest in its LTV cap.
3. Book a doorstep *guidance* appointment or select a fictional partner branch. The valuation and pledge happen at the branch in the borrower's presence.
4. The tracker first confirms the booking. Use **Preview a sample valuation** to advance the demo to its 7% lower branch value. Accept the revised amount or cancel at no cost. After acceptance, preview KYC and transfer.
5. Once the tracker shows **Money sent**, view the repayment schedule, part-release request, and gold return promise.

The three sample customer chips on the first screen show ₹60,000, ₹2.2 lakh, and ₹4 lakh requests. The third crosses into the 80% LTV slab. All bookings, status changes, addresses, and disbursals are local demo state. No personal information is sent to a server.

The matching [native Google Sheet](https://docs.google.com/spreadsheets/d/149aJGbgs7csQnB7tGdsmDEQreSPHM9RgA7vbARRxJ7Y/edit) contains the 30 price rows, 10 jewellery samples, and three customer scenarios.

## Calculation

[`lib/loan.ts`](lib/loan.ts) holds the single calculation function and its helpers. It values net gold weight at the lower of the preceding 30-day average and the preceding day's price for the chosen purity. It then finds the largest permitted secured amount across the 85%, 80%, and 75% consumption-loan slabs. For bullet repayment, it divides that amount by `1 + annual interest rate` and checks rounding so principal plus maturity interest stays within the cap. The slab check uses the full maturity amount for bullet loans.

The 9.48% annual rate and 12-month term are illustrative. The low end of the estimate applies a 5% net-weight allowance and the bullet limit; the high end uses entered weight and monthly-interest limit. This range is a product assumption, not an RBI-prescribed range. Fees are excluded from the demo and must be disclosed in a real Key Fact Statement.

`data/illustrative-prices.csv` contains 30 calendar-day demo rows. The 3 December 2026 PM close is from [IBJA's 4 December report](https://www.ibja.co/Upload/IBJA_Bullion%20Daily%20Report%20-%2004-12-2026.pdf); the other 29 prices are synthetic. The source and illustrative status are shown in the app and sheet. Replace this dataset with a verified daily price feed before any real lending use. The sample jewellery and customer files are in `data/`.

## Regulatory basis

The [RBI Lending Against Gold and Silver Collateral Directions, 2025](https://www.rbi.org.in/Scripts/BS_ViewMasDirections.aspx?id=12859) specify the valuation method, LTV slabs, bullet treatment, branch assaying and handling, return timeline, and lender-caused delay compensation. This prototype represents those rules in an educational flow; it is not a loan offer or a lender operating system.

See [`WRITEUP.md`](WRITEUP.md) for the product rationale, trade-off, metric, and demo script.
