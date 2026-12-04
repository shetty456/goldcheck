# GoldCheck: tell the truth about the number

## Problem

A first-time gold-loan borrower can see an attractive number in an app, take their jewellery to a branch, and hear a lower number after valuation. Some reduction is unavoidable: the branch measures net gold weight and purity, excludes stones, and uses a regulated reference price. But another reduction is created by the product itself when it presents the same maximum principal for two repayment structures. That mismatch can feel like a bait and switch.

GoldCheck is a fictional five-screen product prototype built end to end in Next.js. It shows an indicative range before a visit, compares repayment plans, books a visit, explains changes after valuation, and makes the post-disbursal obligations easy to find.

## The product decision

Show the number a borrower can reasonably expect, even when it is smaller than a more flattering headline. The estimate is a **range**: its lower end assumes 5% less eligible net weight and the bullet-loan limit; its upper end uses the entered weight and the monthly-interest limit. The 5% allowance is a design assumption to prompt a realistic conversation, not an RBI rule. The final amount remains subject to branch assay and disclosed loan terms.

The repayment choice is the core interaction. Under the RBI's 2025 directions, a bullet loan's LTV calculation includes the total amount repayable at maturity. The consumption-loan LTV limits are 85% for a total loan amount up to ₹2.5 lakh, 80% above ₹2.5 lakh through ₹5 lakh, and 75% above ₹5 lakh. Gold is valued using the lower of the preceding 30-day average and preceding day's closing price for the actual purity; only the intrinsic gold value counts. For bullet loans, the *total at maturity* determines the slab as well as the cap. [RBI directions](https://www.rbi.org.in/Scripts/BS_ViewMasDirections.aspx?id=12859)

At the illustrative 3 December 2026 IBJA PM close of ₹1,16,969 per 10 g of 22K gold, 20 g is worth ₹2,33,938. The 85% cap is ₹1,98,847. At the demo's 9.48% annual rate, a monthly-interest plan can disburse ₹1,98,847 of principal, while a 12-month bullet plan can disburse only ₹1,81,628: its ₹17,218 interest brings the maturity amount to ₹1,98,846. The bullet principal is ₹17,219 lower. These figures use the prototype's illustrative 30-day series, whose average is higher than the verified previous-day close. [IBJA daily report](https://www.ibja.co/Upload/IBJA_Bullion%20Daily%20Report%20-%2004-12-2026.pdf)

The implementation is concentrated in [`lib/loan.ts`](lib/loan.ts). `referencePrice` applies the lower-of-two-prices rule. `maximumSecuredAmount` evaluates each slab against the amount within that slab, avoiding a mistake at the ₹2.5 lakh boundary where simply applying a rate selected from collateral value would be wrong. `calculateLoan` returns principal, interest, total payable, monthly outflow, LTV, gold value, and cap. A rounding check keeps a bullet maturity amount within the cap. The three customer samples include a ₹4 lakh request that demonstrates the 80% slab.

## Trade-offs and operations

The monthly plan is interest-only with principal due in month 12. It is labelled **Pay interest monthly** in the interface rather than EMI, which often implies amortising principal. The schedule reconciles rounded monthly payments with the total interest. This keeps the comparison comprehensible while preserving accurate totals.

The original brief placed city in the estimate. The revised flow asks for city when booking a visit, because city changes branch choices but does not change this demo's national gold reference price. Each screen now asks only for information needed for its immediate result. The tracker also starts at **Booked** and uses explicit demo actions to advance through valuation, KYC, and transfer, so a completed status never appears simply because someone booked an appointment.

The brief proposed doorstep collection with sealing in front of the borrower. The RBI directions say pledged gold is assayed in the borrower's presence and handled only at lender branches by lender employees, with branch vault storage. GoldCheck therefore offers a doorstep **guidance** visit and a branch valuation and pledge. The safety panel states this plainly instead of promising a collection process that the prototype cannot substantiate. Partner branches, wait times, appointments, tracking, part-release, and disbursal are simulated. No AI or backend is required for the demo. [RBI directions](https://www.rbi.org.in/Scripts/BS_ViewMasDirections.aspx?id=12859)

The tracker starts at **Booked**. A clearly labelled demo action advances to a sample branch valuation; nothing is shown as completed at booking. The 7% lower valuation shows the old and revised values, gives possible drivers—purity, excluded stones, or price movement—and lets the borrower accept or cancel at no cost. Acceptance moves to KYC, and a second demo action advances to money sent. A real lender would replace those general drivers with the measured assay certificate and actual price movement. After disbursal, the app states the return rule: on the same day after full repayment where possible and no later than seven working days; lender-caused delay beyond that triggers ₹5,000 per day compensation. [RBI directions](https://www.rbi.org.in/Scripts/BS_ViewMasDirections.aspx?id=12859)

## Success measure

The primary metric is **visit-to-disbursal rate** for first-time borrowers. The guardrail is **cancellation after final valuation**. Together they test whether a more honest estimate improves qualified follow-through without hiding a worse branch experience. I would also inspect the absolute gap between initial range and final sanctioned principal, segmented by purity, item type, and repayment plan. An experiment should compare GoldCheck's transparent flow with the current estimate flow, with the same lending and operations policies.

## Four-minute walkthrough

1. Open the 20 g 22K estimate. “Borrowers lose trust when the branch number drops.” Show the range and the valuation explanation.
2. Open repayment. “Same gold, two different principal limits. Bullet interest has to fit inside the LTV cap.” Point to the side-by-side figures.
3. Book doorstep guidance. Show the safety panel and explain that the gold stays with the borrower until branch valuation.
4. Open the tracker at **Booked**, advance the demo to the 7% valuation change, and show the explanation and free exit. Accept the revised amount, advance through KYC and transfer, then show repayment and the gold return promise.
5. Close with visit-to-disbursal rate and cancellation-after-valuation as the guardrail.
