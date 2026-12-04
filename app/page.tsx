"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, BadgeCheck, CalendarDays, Check, ChevronDown, CircleHelp, Clock3, Gem, Home, Landmark, LockKeyhole, MapPin, ShieldCheck, Sparkles, Wallet, X } from "lucide-react";
import { ANNUAL_RATE, calculateLoan, estimateRange, inr, referencePrice, type Plan, type Purity } from "@/lib/loan";
import { branches, jewelleryItems, PRICE_AS_OF, PRICE_SOURCE_URL, pricePoints, sampleCustomers } from "@/lib/demo-data";

type Step = 1 | 2 | 3 | 4 | 5;
type Visit = "branch" | "doorstep";
const stepNames = ["Estimate", "Repayment", "Visit", "Track", "Your loan"];
const itemIcons = { Chain: "〰", Bangle: "◯", Ring: "◇", Coin: "◉" };

export default function HomePage() {
  const [step, setStep] = useState<Step>(1);
  const [type, setType] = useState<keyof typeof itemIcons>("Chain");
  const [weight, setWeight] = useState("20");
  const [purity, setPurity] = useState<Purity>("22K");
  const [city, setCity] = useState<keyof typeof branches>("Bengaluru");
  const [valuationOpen, setValuationOpen] = useState(false);
  const [plan, setPlan] = useState<Plan>("monthly");
  const [visit, setVisit] = useState<Visit>("doorstep");
  const [slot, setSlot] = useState("Tomorrow · 10:00–11:00 AM");
  const [address, setAddress] = useState("");
  const [branch, setBranch] = useState("Indiranagar");
  const [booked, setBooked] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [cancelled, setCancelled] = useState(false);
  const [showDrop, setShowDrop] = useState(true);
  const [releaseRequested, setReleaseRequested] = useState(false);
  const [error, setError] = useState("");

  const grams = Number(weight) || 0;
  const range = useMemo(() => grams > 0 ? estimateRange(grams, purity, pricePoints) : null, [grams, purity]);
  const monthly = useMemo(() => calculateLoan(grams, purity, pricePoints, "monthly"), [grams, purity]);
  const bullet = useMemo(() => calculateLoan(grams, purity, pricePoints, "bullet"), [grams, purity]);
  const chosen = plan === "monthly" ? monthly : bullet;
  const finalValue = Math.round(chosen.collateralValue * (showDrop ? 0.93 : 1));
  const finalLoan = calculateLoan(grams * (showDrop ? 0.93 : 1), purity, pricePoints, plan);
  const drop = chosen.principal ? Math.round((1 - finalLoan.principal / chosen.principal) * 100) : 0;
  const maturity = new Date(); maturity.setMonth(maturity.getMonth() + 12);
  const maturityLabel = maturity.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

  function chooseSample(id: string) {
    const customer = sampleCustomers.find(c => c.id === id);
    if (!customer) return;
    const item = jewelleryItems.find(i => i.id === customer.itemId)!;
    setType(item.type); setWeight(String(item.weight)); setPurity(item.purity);
    setStep(1); setBooked(false); setAccepted(false); setCancelled(false);
  }
  function nextFromEstimate() { if (grams <= 0 || grams > 1000) { setError("Enter a weight between 0 and 1,000 g."); return; } if (type === "Coin" && grams > 50) { setError("Gold coins are limited to 50 g per borrower."); return; } setError(""); setStep(2); }
  function book() {
    if (visit === "doorstep" && address.trim().length < 8) { setError("Add a full address for your guidance visit."); return; }
    setError(""); setBooked(true); setStep(4);
  }
  function reset() { setStep(1); setBooked(false); setAccepted(false); setCancelled(false); setAddress(""); setReleaseRequested(false); }

  return <main className="shell">
    <div className="desktop-note"><span className="note-dot" /> A clearer number from the very first step <span className="note-right">GoldCheck · Portfolio prototype</span></div>
    <div className="app-frame">
      <header className="topbar">
        <button className="brand" onClick={reset} aria-label="GoldCheck home"><span className="brand-mark"><Gem size={18} strokeWidth={2.2}/></span><span>gold<span className="brand-light">check</span><small>HONEST GOLD LOANS</small></span></button>
        <div className="header-right"><span className="secure"><LockKeyhole size={12}/> PRIVATE & SECURE</span><button className="help" title="About this demo" onClick={() => setValuationOpen(v => !v)}><CircleHelp size={19}/></button></div>
      </header>
      <div className="progress-wrap"><div className="progress-head"><span>YOUR JOURNEY</span><span>{String(step).padStart(2,"0")} / 05</span></div><div className="progress-track"><div style={{ width: `${step * 20}%` }} /></div><div className="step-row">{stepNames.map((name,i) => <button key={name} className={step === i+1 ? "step-label active" : step > i+1 ? "step-label done" : "step-label"} onClick={() => { if (i < 3 || (i === 3 && booked) || (i === 4 && accepted)) setStep((i+1) as Step); }}>{name}</button>)}</div></div>
      <div className="content">
        {step === 1 && <section className="screen">
          <div className="eyebrow"><span className="eyebrow-line"/> STEP 01 — THE ESTIMATE</div>
          <h1>Your gold has value.<br/><em>Let’s find the real number.</em></h1>
          <p className="lead">Tell us what you have. We’ll show a thoughtful range before you make any plans.</p><div className="sample-row"><span>TRY A DEMO</span><button onClick={() => { setType("Chain"); setWeight("20"); setPurity("22K"); }}>20 g example</button>{sampleCustomers.map(c => <button key={c.id} onClick={() => chooseSample(c.id)}>{c.name} · {inr(c.requested)}</button>)}</div>
          <div className="form-section"><div className="section-head"><span>01</span><h2>Tell us about your gold</h2></div>
            <label className="field-label">WHAT KIND OF ITEM?</label><div className="item-grid">{(Object.keys(itemIcons) as Array<keyof typeof itemIcons>).map(item => <button key={item} className={type === item ? "item-option selected" : "item-option"} onClick={() => setType(item)}><span>{itemIcons[item]}</span>{item}</button>)}</div>
            <div className="two-fields"><div><label className="field-label" htmlFor="weight">APPROXIMATE WEIGHT</label><div className="input-with-unit"><input id="weight" type="number" min="0" max="1000" step="0.1" value={weight} onChange={e => setWeight(e.target.value)} placeholder="e.g. 20"/><span>grams</span></div></div><div><label className="field-label" htmlFor="purity">PURITY</label><div className="select-wrap"><select id="purity" value={purity} onChange={e => setPurity(e.target.value as Purity)}><option>18K</option><option>22K</option><option>24K</option></select><ChevronDown size={17}/></div></div></div>
            <label className="field-label" htmlFor="city">YOUR CITY</label><div className="select-wrap city-select"><MapPin size={16}/><select id="city" value={city} onChange={e => { const c=e.target.value as keyof typeof branches; setCity(c); setBranch(branches[c][0].name); }}><option>Bengaluru</option><option>Mumbai</option><option>Delhi</option></select><ChevronDown size={17}/></div>
          </div>
          {grams > 0 && range ? <div className="estimate-card"><div className="estimate-top"><span className="estimate-kicker"><Sparkles size={14}/> YOUR INDICATIVE LOAN RANGE</span><span className="estimate-date">Demo data · {PRICE_AS_OF}</span></div><div className="estimate-number">{inr(range.low)} <span>to</span> {inr(range.high)}</div><p>Your final amount depends on the in-person check of net gold weight and purity. We show a range so there are fewer surprises later.</p><button className="text-link" onClick={() => setValuationOpen(v => !v)}>How we value your gold <ArrowRight size={14}/></button>{valuationOpen && <div className="explain-box">We use the lower of the previous day’s price and the preceding 30-day average for your gold’s purity. Only the gold content counts; stones and making charges do not. The 29 earlier prices are illustrative; the previous-day 22K and 24K closes are from IBJA, and 18K is proportionately adjusted. <a href={PRICE_SOURCE_URL} target="_blank" rel="noreferrer">View rate source</a>.</div>}</div> : <div className="hallmark-card"><div className="hallmark-icon"><Gem size={24}/></div><div><strong>Not sure of the weight?</strong><p>Check your purchase bill, or bring the jewellery for an exact in-person weigh-in. Look for the BIS mark, purity code (22K916, for example), and six-character HUID.</p><div className="hallmark-visual"><span>BIS</span><span>22K916</span><span>ABC123</span></div><small>Illustrative hallmark guide · no photo needed</small></div></div>}
          {error && <p className="form-error">{error}</p>}<button className="primary-button" onClick={nextFromEstimate}>Explore repayment options <ArrowRight size={18}/></button><p className="fine-print">An estimate, not a loan offer. No credit check or commitment.</p>
        </section>}
        {step === 2 && <section className="screen"><Back onClick={() => setStep(1)}/><div className="eyebrow"><span className="eyebrow-line"/> STEP 02 — YOUR REPAYMENT</div><h1>Same gold.<br/><em>Two honest numbers.</em></h1><p className="lead">Choose how you’d like to repay. The amount you can take home changes with your plan.</p>
          <div className="context-strip"><span><Gem size={16}/> {weight} g of {purity} {type.toLowerCase()}</span><span>Gold value {inr(monthly.collateralValue)}</span></div>
          <div className="plan-grid"><PlanCard selected={plan === "monthly"} onClick={() => setPlan("monthly")} title="Pay interest monthly" badge="MORE UPFRONT" icon={<CalendarDays size={21}/>} result={monthly} monthly /><PlanCard selected={plan === "bullet"} onClick={() => setPlan("bullet")} title="Pay at the end" badge="NO MONTHLY PAYMENT" icon={<Wallet size={21}/>} result={bullet} /></div>
          <div className="insight-card"><span className="insight-icon">i</span><p><strong>Why is the bullet amount lower?</strong> The rules count the interest due at the end within the gold-backed loan limit. For this gold, that leaves {inr(monthly.principal - bullet.principal)} less to borrow today.</p></div>
          <div className="detail-line"><span>Rate used in this demo</span><strong>{(ANNUAL_RATE*100).toFixed(2)}% p.a. · 12 months</strong></div><div className="detail-line"><span>LTV slab used</span><strong>{Math.round(chosen.ltv*100)}% of gold value</strong></div>
          <button className="primary-button" onClick={() => setStep(3)}>Continue with {plan === "monthly" ? "monthly interest" : "pay at the end"} <ArrowRight size={18}/></button><p className="fine-print">Figures exclude fees, if any. A lender must disclose all charges in its Key Fact Statement before sanction.</p>
        </section>}
        {step === 3 && <section className="screen"><Back onClick={() => setStep(2)}/><div className="eyebrow"><span className="eyebrow-line"/> STEP 03 — YOUR VISIT</div><h1>Take the next step<br/><em>on your terms.</em></h1><p className="lead">Book a branch valuation, or a doorstep guidance visit before you bring your gold to a branch.</p>
          <div className="toggle-row"><button className={visit === "doorstep" ? "toggle active" : "toggle"} onClick={() => setVisit("doorstep")}><Home size={19}/> Doorstep guidance</button><button className={visit === "branch" ? "toggle active" : "toggle"} onClick={() => setVisit("branch")}><Landmark size={19}/> Partner branch</button></div>
          {visit === "doorstep" ? <><div className="booking-card"><label className="field-label" htmlFor="slot">CHOOSE A TIME</label><div className="select-wrap"><Clock3 size={17}/><select id="slot" value={slot} onChange={e => setSlot(e.target.value)}><option>Tomorrow · 10:00–11:00 AM</option><option>Tomorrow · 2:00–3:00 PM</option><option>Day after · 11:00 AM–12:00 PM</option></select><ChevronDown size={17}/></div><label className="field-label" htmlFor="address">YOUR ADDRESS</label><textarea id="address" value={address} onChange={e => setAddress(e.target.value)} placeholder="Flat / house, street, area, PIN code" rows={3}/></div><div className="safety-panel"><div className="safety-title"><ShieldCheck size={20}/> Your gold stays in your hands</div><p>This doorstep appointment is for guidance only. Bring your gold to a partner branch for valuation and pledging in your presence. A lender employee handles it there and stores it in the branch vault.</p></div></> : <div className="booking-card"><div className="branch-heading"><strong>Branches near {city}</strong><span>Illustrative locations & wait times</span></div><div className="branch-list">{branches[city].map(b => <button key={b.name} className={branch === b.name ? "branch-option selected" : "branch-option"} onClick={() => setBranch(b.name)}><span className="radio"/><span className="branch-copy"><strong>{b.name}</strong><small>{b.address}</small></span><span className="wait">{b.wait} wait</span></button>)}</div><label className="field-label" htmlFor="branch-slot">CHOOSE A TIME</label><div className="select-wrap"><CalendarDays size={17}/><select id="branch-slot" value={slot} onChange={e => setSlot(e.target.value)}><option>Tomorrow · 10:00–11:00 AM</option><option>Tomorrow · 2:00–3:00 PM</option><option>Day after · 11:00 AM–12:00 PM</option></select><ChevronDown size={17}/></div></div>}
          <div className="bring-card"><strong>What to bring to the branch</strong><div><span><Check size={14}/> PAN</span><span><Check size={14}/> Aadhaar</span><span><Check size={14}/> Your jewellery</span></div></div>{error && <p className="form-error">{error}</p>}<button className="primary-button" onClick={book}>Book {visit === "doorstep" ? "guidance visit" : "branch visit"} <ArrowRight size={18}/></button><p className="fine-print">No payment to book. Your final valuation and loan terms are confirmed at the branch.</p>
        </section>}
        {step === 4 && <section className="screen"><Back onClick={() => setStep(3)}/><div className="eyebrow"><span className="eyebrow-line"/> STEP 04 — LOAN TRACKER</div><h1>Know where<br/><em>things stand.</em></h1><p className="lead">Every stage is visible. If the final number changes, you get a clear explanation and a choice.</p>
          <div className="booking-summary"><span className="summary-icon"><CalendarDays size={21}/></span><div><strong>{cancelled ? "Visit cancelled" : booked ? "Visit booked" : "Demo visit"}</strong><small>{visit === "doorstep" ? `Doorstep guidance · ${slot}` : `${branch} branch · ${slot}`}</small></div><span className="summary-tag">DEMO</span></div>
          <div className="timeline">{["Booked", "Agent assigned", "Valuation done", "KYC done", "Money sent"].map((label,i) => <div key={label} className={i < (accepted ? 5 : cancelled ? 2 : 3) ? "timeline-item complete" : "timeline-item"}><span className="timeline-dot">{i < (accepted ? 5 : cancelled ? 2 : 3) ? <Check size={13}/> : i+1}</span><div><strong>{label}</strong><small>{i === 0 ? "Your appointment is confirmed" : i === 1 ? "A GoldCheck guide is ready" : i === 2 ? "In-person check at partner branch" : i === 3 ? "Documents verified at branch" : "Transfer to your bank account"}</small></div></div>)}</div>
          {!accepted && !cancelled && <div className="change-card"><div className="change-title"><span>!</span><strong>Final valuation changed by {drop}%</strong></div><p>We estimated {inr(chosen.collateralValue)} from the weight you entered. The in-person gold value is {inr(finalValue)}. That changes your estimated principal from {inr(chosen.principal)} to {inr(finalLoan.principal)}.</p><div className="reason-list"><span>Purity checked</span><span>Stones excluded</span><span>Price may move</span></div><p className="change-note">Demo scenario: a 7% lower gold valuation. We explain the measured reason before you accept any loan.</p><div className="change-actions"><button className="primary-button" onClick={() => setAccepted(true)}>Accept revised amount <ArrowRight size={16}/></button><button className="secondary-button" onClick={() => setCancelled(true)}>Cancel at no cost</button></div></div>}
          {accepted && <><div className="success-card"><BadgeCheck size={22}/><div><strong>Money sent</strong><p>{inr(finalLoan.principal)} is shown as disbursed to your bank account in this demo.</p></div></div><button className="primary-button" onClick={() => setStep(5)}>View your loan <ArrowRight size={18}/></button></>}
          {cancelled && <div className="success-card"><ShieldCheck size={22}/><div><strong>Cancelled at no cost</strong><p>You did not accept the revised amount. You can begin a new estimate whenever you’re ready.</p><button className="text-link" onClick={reset}>Start again <ArrowRight size={14}/></button></div></div>}
          <button className="demo-toggle" onClick={() => setShowDrop(v => !v)}>Demo control: {showDrop ? "show unchanged valuation" : "show 7% valuation drop"}</button>
        </section>}
        {step === 5 && <section className="screen"><Back onClick={() => setStep(4)}/><div className="eyebrow"><span className="eyebrow-line"/> STEP 05 — AFTER DISBURSAL</div><h1>Your loan,<br/><em>clearly in view.</em></h1><p className="lead">Payments, dates and your gold return promise, all in one place.</p>
          <div className="loan-hero"><span>DISBURSED PRINCIPAL</span><strong>{inr(finalLoan.principal)}</strong><div><span>{plan === "monthly" ? "Monthly interest" : "Pay at the end"}</span><span>{(ANNUAL_RATE*100).toFixed(2)}% p.a.</span></div></div>
          <div className="schedule-card"><div className="section-head"><span>01</span><h2>Repayment schedule</h2></div>{plan === "monthly" ? <><div className="schedule-row"><span>Months 1–11</span><strong>{inr(finalLoan.monthlyOutflow)} / month</strong></div><div className="schedule-row"><span>Month 12 · principal + interest</span><strong>{inr(finalLoan.totalPayable - 11 * finalLoan.monthlyOutflow)}</strong></div></> : <><div className="schedule-row"><span>Months 1–11</span><strong>₹0 due</strong></div><div className="schedule-row"><span>At maturity · principal + interest</span><strong>{inr(finalLoan.totalPayable)}</strong></div></>}<div className="schedule-row muted"><span>Maturity date</span><strong>{maturityLabel}</strong></div><p className="schedule-note">Illustrative 12-month schedule; exact dates and amounts are set out in your agreement.</p></div>
          <div className="release-card"><div className="release-icon"><Gem size={23}/></div><div><strong>Need part of your gold back?</strong><p>Ask about part-release after reducing your balance. The lender confirms eligibility and the remaining loan limit.</p><button className="text-link" onClick={() => setReleaseRequested(true)}>{releaseRequested ? "Request noted for this demo ✓" : "Request part-release"} {!releaseRequested && <ArrowRight size={14}/>}</button></div></div>
          <div className="promise-card"><ShieldCheck size={21}/><div><strong>The gold return promise</strong><p>Your pledged gold should be returned the same day after full repayment, and in any case within 7 working days. If a lender-caused delay exceeds that limit, compensation is ₹5,000 for each day of delay.</p></div></div><button className="secondary-button full" onClick={reset}>Start a new estimate</button>
        </section>}
      </div>
      <footer className="app-footer"><span><ShieldCheck size={14}/> Built around clear numbers</span><span>GoldCheck is a fictional prototype</span></footer>
    </div>
    <aside className="desktop-side"><div className="side-top">THE GOLD STANDARD, RECONSIDERED</div><div className="side-line"/><h2>A number<br/>you can <i>trust.</i></h2><p>When the final offer changes at the branch, trust breaks. GoldCheck shows the range, the rule, and your choice from the start.</p><div className="side-stat"><span>THE PRODUCT DECISION</span><strong>Clarity over a bigger headline.</strong></div><div className="side-bottom">01 / 05 <span>Explore the interactive prototype →</span></div></aside>
  </main>;
}

function Back({ onClick }: { onClick: () => void }) { return <button className="back-button" onClick={onClick}><ArrowLeft size={15}/> Back</button>; }
function PlanCard({ selected, onClick, title, badge, icon, result, monthly }: { selected: boolean; onClick: () => void; title: string; badge: string; icon: React.ReactNode; result: ReturnType<typeof calculateLoan>; monthly?: boolean }) { return <button className={selected ? "plan-card selected" : "plan-card"} onClick={onClick}><span className="plan-select">{selected && <Check size={12}/>}</span><span className="plan-icon">{icon}</span><span className="plan-badge">{badge}</span><strong className="plan-title">{title}</strong><span className="plan-sub">{monthly ? "Pay interest every month. Return principal at the end." : "Pay principal and interest together in 12 months."}</span><span className="plan-divider"/><span className="plan-label">MAXIMUM YOU CAN BORROW</span><strong className="plan-amount">{inr(result.principal)}</strong><span className="plan-metric"><span>Monthly outflow</span><strong>{monthly ? inr(result.monthlyOutflow) : "₹0"}</strong></span><span className="plan-metric"><span>Total payable</span><strong>{inr(result.totalPayable)}</strong></span></button>; }
