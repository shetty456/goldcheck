"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, BadgeCheck, CalendarDays, Check, ChevronDown, CircleHelp, Clock3, Gem, Home, Landmark, MapPin, ShieldCheck, Wallet } from "lucide-react";
import { ANNUAL_RATE, calculateLoan, estimateRange, inr, type Plan, type Purity } from "@/lib/loan";
import { branches, jewelleryItems, PRICE_AS_OF, PRICE_SOURCE_URL, pricePoints, sampleCustomers } from "@/lib/demo-data";

type Step = 1 | 2 | 3 | 4 | 5;
type Visit = "branch" | "doorstep";
type Item = "Chain" | "Bangle" | "Ring" | "Coin";
type TrackerPhase = "booked" | "valuation" | "accepted" | "sent" | "cancelled";
const steps = ["Estimate", "Repayment", "Visit", "Tracker", "Your loan"];
const items: Item[] = ["Chain", "Bangle", "Ring", "Coin"];
const slots = ["Tomorrow, 10:00–11:00 AM", "Tomorrow, 2:00–3:00 PM", "Day after, 11:00 AM–12:00 PM"];

export default function GoldCheckFlow() {
  const [step, setStep] = useState<Step>(1);
  const [item, setItem] = useState<Item>("Chain");
  const [weight, setWeight] = useState("20");
  const [purity, setPurity] = useState<Purity>("22K");
  const [city, setCity] = useState<keyof typeof branches>("Bengaluru");
  const [plan, setPlan] = useState<Plan>("monthly");
  const [visit, setVisit] = useState<Visit>("branch");
  const [branch, setBranch] = useState("Indiranagar");
  const [slot, setSlot] = useState(slots[0]);
  const [address, setAddress] = useState("");
  const [valuationOpen, setValuationOpen] = useState(false);
  const [booked, setBooked] = useState(false);
  const [trackerPhase, setTrackerPhase] = useState<TrackerPhase>("booked");
  const [showDrop, setShowDrop] = useState(true);
  const [releaseRequested, setReleaseRequested] = useState(false);
  const [error, setError] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [step, trackerPhase]);

  const grams = Number(weight) || 0;
  const range = grams > 0 ? estimateRange(grams, purity, pricePoints) : null;
  const monthly = calculateLoan(grams, purity, pricePoints, "monthly");
  const bullet = calculateLoan(grams, purity, pricePoints, "bullet");
  const chosen = plan === "monthly" ? monthly : bullet;
  const finalLoan = calculateLoan(grams * (showDrop ? 0.93 : 1), purity, pricePoints, plan);
  const finalValue = Math.round(chosen.collateralValue * (showDrop ? 0.93 : 1));
  const maturity = new Date();
  maturity.setMonth(maturity.getMonth() + 12);
  const maturityLabel = maturity.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

  function go(next: Step) { setError(""); setStep(next); }
  function reset() { setBooked(false); setTrackerPhase("booked"); setShowDrop(true); setValuationOpen(false); setReleaseRequested(false); go(1); }
  function loadSample(id: string) {
    if (id === "base") { setItem("Chain"); setWeight("20"); setPurity("22K"); return; }
    const customer = sampleCustomers.find(c => c.id === id);
    const sample = jewelleryItems.find(i => i.id === customer?.itemId);
    if (sample) { setItem(sample.type); setWeight(String(sample.weight)); setPurity(sample.purity); }
  }
  function continueEstimate() {
    if (!Number.isFinite(grams) || grams <= 0 || grams > 1000) { setError("Enter a weight between 0 and 1,000 g."); return; }
    if (item === "Coin" && grams > 50) { setError("Gold coins are limited to 50 g per borrower."); return; }
    go(2);
  }
  function bookVisit() {
    if (visit === "doorstep" && address.trim().length < 8) { setError("Enter your full address for the guidance visit."); return; }
    setBooked(true); setShowDrop(true); setTrackerPhase("booked"); go(4);
  }
  function accept() { setTrackerPhase("accepted"); }

  return <div className="site-shell">
    <div className="brand-bar"><div className="brand-lockup"><span className="brand-gem"><Gem size={20} strokeWidth={2}/></span><span>GoldCheck</span></div><span className="prototype-tag">Interactive demo</span></div>
    <main className="app-shell">
      <header className="app-header">
        <div className="header-top"><button className="back-control" onClick={() => step > 1 ? go((step - 1) as Step) : reset()} aria-label={step > 1 ? "Go back" : "GoldCheck home"}>{step > 1 ? <ArrowLeft size={21}/> : <Gem size={20}/>}</button><span className="header-title">GoldCheck</span><span className="step-count">{step} of 5</span></div>
        <div className="progress-bar" role="progressbar" aria-valuemin={1} aria-valuemax={5} aria-valuenow={step} aria-label="Loan journey progress"><span style={{ width: `${step * 20}%` }}/></div>
        <span className="current-step">{steps[step - 1]}</span>
      </header>

      {step === 1 && <section className="screen-body" aria-labelledby="screen-title">
        <h1 id="screen-title" ref={headingRef} tabIndex={-1}>Estimate your loan</h1>
        <p className="screen-subtitle">Tell us about your gold to see an indicative range.</p>

        <div className="field-group"><span className="field-heading">What are you bringing?</span><div className="item-options" role="group" aria-label="Jewellery type">{items.map(name => <button key={name} type="button" className={`item-chip ${item === name ? "is-selected" : ""}`} aria-pressed={item === name} onClick={() => setItem(name)}>{name}</button>)}</div></div>
        <div className="field-pair"><label className="field-group" htmlFor="weight"><span className="field-heading">Weight</span><span className="input-unit"><input id="weight" inputMode="decimal" type="number" min="0" max="1000" step="0.1" value={weight} onChange={e => setWeight(e.target.value)} placeholder="e.g. 20"/><span>g</span></span></label><label className="field-group" htmlFor="purity"><span className="field-heading">Purity</span><span className="input-select"><select id="purity" value={purity} onChange={e => setPurity(e.target.value as Purity)}><option>18K</option><option>22K</option><option>24K</option></select><ChevronDown size={17}/></span><small className="field-hint">Look for 18K750, 22K916 or 24K999 on the hallmark.</small></label></div>
        {range ? <div className="range-card" aria-live="polite"><span className="result-label">Your estimated loan range</span><strong className="range-value">{inr(range.low)}<span>–</span>{inr(range.high)}</strong><p>Final amount depends on the in-person gold check.</p><button className="inline-link" type="button" aria-expanded={valuationOpen} onClick={() => setValuationOpen(v => !v)}>How we value your gold <ChevronDown className={valuationOpen ? "rotate" : ""} size={17}/></button>{valuationOpen && <div className="disclosure"><p>We use the lower of the previous day’s price and the preceding 30-day average for your gold’s purity. Stones and making charges are excluded.</p><p>This demo uses 29 illustrative prices and the {PRICE_AS_OF} IBJA close. <a href={PRICE_SOURCE_URL} target="_blank" rel="noreferrer">See the rate source</a>.</p></div>}</div> : <div className="help-card"><CircleHelp size={21}/><div><strong>Not sure of the weight?</strong><p>Check your purchase bill, or bring the gold to a branch for weighing.</p><div className="hallmark-example"><span>BIS</span><span>22K916</span><span>ABC123</span></div><small>A hallmark shows the purity code and HUID.</small></div></div>}

        <details className="demo-samples"><summary>Try sample cases</summary><div>{[{ id: "base", label: "20 g example" }, ...sampleCustomers.map(c => ({ id: c.id, label: `${c.name} · ${inr(c.requested)} request` }))].map(s => <button key={s.id} type="button" onClick={() => loadSample(s.id)}>{s.label}</button>)}</div></details>
        {error && <p className="field-error" role="alert">{error}</p>}
        <PrimaryAction onClick={continueEstimate} disabled={grams <= 0}>{grams > 0 ? "Compare repayment options" : "Enter weight to continue"}</PrimaryAction><p className="under-action">Estimate only. No credit check or commitment.</p>
      </section>}

      {step === 2 && <section className="screen-body" aria-labelledby="screen-title">
        <h1 id="screen-title" ref={headingRef} tabIndex={-1}>How would you like to pay?</h1><p className="screen-subtitle">Compare what you receive today and what you pay later.</p>
        <div className="context-pill"><Gem size={17}/><span>{weight} g · {purity} {item.toLowerCase()}</span><strong>Gold value {inr(monthly.collateralValue)}</strong></div>
        <div className="plan-compare" role="radiogroup" aria-label="Repayment plan">
          <PlanOption selected={plan === "monthly"} onClick={() => setPlan("monthly")} name="Pay monthly interest" icon={<CalendarDays size={21}/>} principal={monthly.principal} outflow={inr(monthly.monthlyOutflow)} total={monthly.totalPayable} description="Interest each month; principal at the end."/>
          <PlanOption selected={plan === "bullet"} onClick={() => setPlan("bullet")} name="Pay once at the end" icon={<Wallet size={21}/>} principal={bullet.principal} outflow="₹0" total={bullet.totalPayable} description="Principal and interest together in 12 months."/>
        </div>
        <div className="reason-callout"><CircleHelp size={20}/><p>The end-payment option gives you {inr(monthly.principal - bullet.principal)} less today because its future interest must also fit inside the loan limit.</p></div>
        <details className="small-disclosure calculation-details"><summary>How were these amounts calculated?</summary><div className="key-values"><div><span>Interest rate</span><strong>{(ANNUAL_RATE * 100).toFixed(2)}% a year</strong></div><div><span>Loan term</span><strong>12 months</strong></div><div><span>Gold-backed limit for selected plan</span><strong>{Math.round(chosen.ltv * 100)}%</strong></div></div><p>Any fees will be disclosed before you accept a loan.</p></details>
        <PrimaryAction onClick={() => go(3)}>Choose {plan === "monthly" ? "monthly interest" : "end payment"}</PrimaryAction>
      </section>}

      {step === 3 && <section className="screen-body" aria-labelledby="screen-title">
        <h1 id="screen-title" ref={headingRef} tabIndex={-1}>Where should we meet?</h1><p className="screen-subtitle">Your gold is valued at a branch. You can get guidance at home first.</p>
        <label className="field-group" htmlFor="city"><span className="field-heading">City for your visit</span><span className="input-select city-field"><MapPin size={18}/><select id="city" value={city} onChange={e => { const next = e.target.value as keyof typeof branches; setCity(next); setBranch(branches[next][0].name); }}><option>Bengaluru</option><option>Mumbai</option><option>Delhi</option></select><ChevronDown size={17}/></span></label>
        <div className="visit-tabs" role="group" aria-label="Visit type"><button aria-pressed={visit === "branch"} className={visit === "branch" ? "active" : ""} onClick={() => setVisit("branch")}><Landmark size={19}/> Branch</button><button aria-pressed={visit === "doorstep"} className={visit === "doorstep" ? "active" : ""} onClick={() => setVisit("doorstep")}><Home size={19}/> Doorstep guidance</button></div>
        {visit === "branch" ? <div className="visit-panel"><h2>Pick a branch near {city}</h2><div className="branch-options" role="radiogroup" aria-label="Partner branch">{branches[city].map(b => <button role="radio" aria-checked={branch === b.name} key={b.name} onClick={() => setBranch(b.name)} className={branch === b.name ? "branch-row selected" : "branch-row"}><span className="selection-dot"/><span><strong>{b.name}</strong><small>{b.address}</small></span><em>{b.wait} wait</em></button>)}</div></div> : <div className="visit-panel"><h2>We’ll guide you at home</h2><p className="panel-help">Keep your gold with you. Valuation and pledging take place later at a partner branch.</p><label className="field-group" htmlFor="address"><span className="field-heading">Your address</span><textarea id="address" rows={3} value={address} onChange={e => setAddress(e.target.value)} placeholder="House / flat, street, area and PIN code"/></label></div>}
        <label className="field-group slot-field" htmlFor="slot"><span className="field-heading">Time slot</span><span className="input-select"><Clock3 size={18}/><select id="slot" value={slot} onChange={e => setSlot(e.target.value)}>{slots.map(s => <option key={s}>{s}</option>)}</select><ChevronDown size={17}/></span></label>
        <div className="safety-card"><ShieldCheck size={21}/><div><strong>Your gold stays protected</strong><ul><li>Valued at a branch in your presence</li><li>Handled by lender staff and stored in a branch vault</li><li>Insurance terms shared before pledging</li></ul></div></div>
        <div className="bring-line"><strong>Bring to the branch</strong><span>PAN · Aadhaar · Your jewellery</span></div>
        {error && <p className="field-error" role="alert">{error}</p>}
        <PrimaryAction onClick={bookVisit}>Book {visit === "branch" ? "branch valuation" : "home guidance"}</PrimaryAction><p className="under-action">{visit === "branch" ? "Booking is free. Final terms are confirmed at the branch." : "Booking is free. You will still need a branch visit for valuation and pledging."}</p>
      </section>}

      {step === 4 && <section className="screen-body" aria-labelledby="screen-title">
        <h1 id="screen-title" ref={headingRef} tabIndex={-1}>{trackerPhase === "booked" ? "Your visit is booked" : trackerPhase === "valuation" ? "Review your valuation" : trackerPhase === "accepted" ? "Amount accepted" : trackerPhase === "sent" ? "Money sent" : "Loan request cancelled"}</h1>
        <p className="screen-subtitle">{trackerPhase === "booked" ? "Here is what happens next." : trackerPhase === "valuation" ? "Check the revised amount before you decide." : trackerPhase === "accepted" ? "The branch will complete KYC before transfer." : trackerPhase === "sent" ? "Your loan is ready to track." : "You can start over at any time."}</p>
        <div className="appointment-strip"><CalendarDays size={20}/><div><strong>{visit === "branch" ? `${branch} branch valuation` : "Home guidance visit"}</strong><span>{slot}</span></div></div>
        {trackerPhase === "booked" && <div className="next-step-card"><strong>Next: branch valuation</strong><p>{visit === "branch" ? "Bring your gold, PAN and Aadhaar. A lender employee will check the gold in your presence." : "Keep your gold with you during the home visit. Bring it to a partner branch later for valuation and pledging."}</p><PrimaryAction onClick={() => setTrackerPhase("valuation")}>Preview a sample valuation</PrimaryAction><small>This demo skips ahead to the branch check.</small></div>}
        {trackerPhase === "valuation" && (showDrop ? <div className="review-card"><span className="review-kicker">Branch valuation · demo</span><h2>Your gold value is 7% lower</h2><div className="comparison-row"><div><span>Initial gold value</span><strong>{inr(chosen.collateralValue)}</strong></div><ArrowRight size={19}/><div><span>After branch check</span><strong>{inr(finalValue)}</strong></div></div><p>Your available loan changes from <strong>{inr(chosen.principal)}</strong> to <strong>{inr(finalLoan.principal)}</strong>.</p><details className="small-disclosure"><summary>Why did the amount change?</summary><p>The branch checks net gold weight and purity. Stones are excluded, and the reference price can move. A real offer would show the measured reason.</p></details><PrimaryAction onClick={accept}>Accept {inr(finalLoan.principal)}</PrimaryAction><button className="quiet-action" onClick={() => setTrackerPhase("cancelled")}>Cancel at no cost</button></div> : <div className="review-card"><span className="review-kicker">Branch valuation · demo</span><h2>Your estimate is unchanged</h2><p>The branch value matches the earlier estimate in this demo scenario.</p><PrimaryAction onClick={accept}>Accept {inr(finalLoan.principal)}</PrimaryAction><button className="quiet-action" onClick={() => setTrackerPhase("cancelled")}>Cancel at no cost</button></div>)}
        {trackerPhase === "accepted" && <><div className="state-card success"><BadgeCheck size={24}/><div><strong>Revised amount accepted</strong><p>KYC and the transfer are the next steps. No money has been sent yet.</p></div></div><PrimaryAction onClick={() => setTrackerPhase("sent")}>Preview KYC and transfer</PrimaryAction><p className="under-action">This demo skips ahead to disbursal.</p></>}
        {trackerPhase === "sent" && <><div className="state-card success"><BadgeCheck size={24}/><div><strong>{inr(finalLoan.principal)} sent</strong><p>Shown as transferred to your bank account in this demo.</p></div></div><PrimaryAction onClick={() => go(5)}>View repayment schedule</PrimaryAction></>}
        {trackerPhase === "cancelled" && <div className="state-card"><ShieldCheck size={24}/><div><strong>Cancelled at no cost</strong><p>You did not accept the revised amount.</p><button className="inline-link" onClick={reset}>Start a new estimate <ArrowRight size={16}/></button></div></div>}
        <div className="tracker-progress"><h2>Loan progress</h2><ol className="status-list">{["Booked", "Agent assigned", "Valuation done", "KYC done", "Money sent"].map((name, index) => { const doneCount = trackerPhase === "sent" ? 5 : trackerPhase === "valuation" || trackerPhase === "accepted" || trackerPhase === "cancelled" ? 3 : 1; const complete = index < doneCount; return <li className={complete ? "complete" : ""} key={name}><span className="status-mark">{complete ? <Check size={14}/> : index + 1}</span><span>{name}</span>{index === doneCount && trackerPhase !== "sent" && trackerPhase !== "cancelled" && <em>Next</em>}</li>; })}</ol></div>
        {trackerPhase === "valuation" && <details className="demo-control"><summary>Change demo outcome</summary><button onClick={() => setShowDrop(v => !v)}>{showDrop ? "Show unchanged valuation" : "Show 7% lower valuation"}</button></details>}
      </section>}

      {step === 5 && <section className="screen-body" aria-labelledby="screen-title">
        <h1 id="screen-title" ref={headingRef} tabIndex={-1}>Your loan</h1><p className="screen-subtitle">Your repayment and gold return details in one place.</p>
        <div className="disbursed-card"><span>Amount disbursed</span><strong>{inr(finalLoan.principal)}</strong><small>{plan === "monthly" ? "Monthly interest" : "Pay at the end"} · {(ANNUAL_RATE * 100).toFixed(2)}% a year</small></div>
        <div className="detail-section"><h2>Repayment schedule</h2>{plan === "monthly" ? <><div className="detail-row"><span>Months 1–11</span><strong>{inr(finalLoan.monthlyOutflow)} / month</strong></div><div className="detail-row"><span>Month 12</span><strong>{inr(finalLoan.totalPayable - 11 * finalLoan.monthlyOutflow)}</strong></div></> : <><div className="detail-row"><span>Months 1–11</span><strong>₹0</strong></div><div className="detail-row"><span>At maturity</span><strong>{inr(finalLoan.totalPayable)}</strong></div></>}<div className="detail-row"><span>Maturity date</span><strong>{maturityLabel}</strong></div><p className="section-note">Illustrative schedule. Your agreement will confirm exact dates and amounts.</p></div>
        <div className="detail-section part-release"><div className="section-icon"><Gem size={20}/></div><div><h2>Part-release</h2><p>Ask to collect part of your gold after reducing your balance. The lender confirms eligibility.</p><button className="inline-link" onClick={() => setReleaseRequested(true)}>{releaseRequested ? "Request noted for this demo" : "Request part-release"} {!releaseRequested && <ArrowRight size={16}/>}</button></div></div>
        <div className="return-card"><ShieldCheck size={22}/><div><h2>Your gold return promise</h2><p>After full repayment, your gold should be returned the same day, and no later than 7 working days. If a lender-caused delay passes that limit, compensation is ₹5,000 per day.</p></div></div>
        <button className="secondary-action" onClick={reset}>Start a new estimate</button>
      </section>}
      <footer className="app-footer">GoldCheck is a fictional portfolio prototype.</footer>
    </main>
  </div>;
}

function PrimaryAction({ children, onClick, disabled = false }: { children: React.ReactNode; onClick: () => void; disabled?: boolean }) { return <button className="primary-action" type="button" onClick={onClick} disabled={disabled}>{children}{!disabled && <ArrowRight size={19}/>}</button>; }

function PlanOption({ selected, onClick, name, icon, principal, outflow, total, description }: { selected: boolean; onClick: () => void; name: string; icon: React.ReactNode; principal: number; outflow: string; total: number; description: string }) {
  return <button type="button" role="radio" aria-checked={selected} className={`plan-option ${selected ? "selected" : ""}`} onClick={onClick}><span className="plan-top"><span className="plan-icon">{icon}</span><span className="selection-dot"/></span><span className="plan-name">{name}</span><span className="plan-description">{description}</span><span className="plan-amount-label">Receive today</span><strong className="plan-amount">{inr(principal)}</strong><span className="plan-facts"><span>Pay each month</span><strong>{outflow}</strong></span><span className="plan-facts"><span>Pay in all</span><strong>{inr(total)}</strong></span></button>;
}
