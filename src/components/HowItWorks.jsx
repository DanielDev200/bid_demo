import { useState } from "react";

const STEPS = [
  {
    num: "01",
    title: "User loads a page",
    color: "text-sky-400",
    border: "border-sky-500/30",
    bg: "bg-sky-500/5",
    body: "When a user's browser loads a webpage with ad slots, Prebid.js (or similar) fires simultaneously to all connected SSPs — this parallelism is the core advantage of header bidding over the old waterfall model.",
  },
  {
    num: "02",
    title: "SSPs receive the Bid Request",
    color: "text-violet-400",
    border: "border-violet-500/30",
    bg: "bg-violet-500/5",
    body: "Each SSP gets an OpenRTB 2.6 bid request containing the impression details (ad size, floor price, deal info), page context, and user data. The tmax field enforces a hard timeout — late responses are discarded.",
  },
  {
    num: "03",
    title: "SSPs run their internal auctions",
    color: "text-amber-400",
    border: "border-amber-500/30",
    bg: "bg-amber-500/5",
    body: "Each SSP queries its own demand partners (DSPs, trading desks) and returns a single bid response. Bids below the publisher's floor price are rejected. Deal type matters: PG deals win outright; PMP deals get price priority over open auction.",
  },
  {
    num: "04",
    title: "Header bidding wrapper picks the winner",
    color: "text-emerald-400",
    border: "border-emerald-500/30",
    bg: "bg-emerald-500/5",
    body: "The client-side wrapper (this simulator) applies first-price auction mechanics: highest valid bid wins. Deal hierarchy is applied: PG > PMP > Open Auction. The winning bid is then passed to the ad server.",
  },
  {
    num: "05",
    title: "Ad renders in the slot",
    color: "text-rose-400",
    border: "border-rose-500/30",
    bg: "bg-rose-500/5",
    body: "The ad server confirms the header bid beats any direct-sold line items, then calls the winning SSP to render the creative. The entire process typically completes in 150–400ms.",
  },
];

const GLOSSARY = [
  { term: "CPM", def: "Cost Per Mille — price per 1,000 impressions. Standard currency for display ads." },
  { term: "SSP", def: "Supply-Side Platform. Publisher's ad tech layer connecting to multiple DSP buyers." },
  { term: "DSP", def: "Demand-Side Platform. Advertiser's buying tool that evaluates and bids on impressions." },
  { term: "Floor Price", def: "Minimum acceptable bid. Any bid below this is automatically rejected." },
  { term: "PMP Deal", def: "Private Marketplace. Curated auction with pre-selected buyers, priced above open auction." },
  { term: "PG Deal", def: "Programmatic Guaranteed. Fixed price, guaranteed delivery — no auction needed." },
  { term: "OpenRTB", def: "IAB standard protocol (v2.6 here) for real-time bid request/response communication." },
  { term: "tmax", def: "Auction timeout in ms. SSPs responding after this value are excluded from the auction." },
];

export default function HowItWorks() {
  const [open, setOpen] = useState(false);

  return (
    <div className="card">
      <button
        type="button"
        className="w-full flex items-center justify-between"
        onClick={() => setOpen((v) => !v)}
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-slate-700/60 flex items-center justify-center">
            <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div className="text-left">
            <h2 className="font-semibold text-slate-100">How Header Bidding Works</h2>
            <p className="text-xs text-slate-500">Click to expand the auction flow explainer</p>
          </div>
        </div>
        <svg
          className={`w-5 h-5 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`}
          fill="none" viewBox="0 0 24 24" stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div className="mt-5 space-y-5 border-t border-slate-700/50 pt-5">
          <p className="text-sm text-slate-400 leading-relaxed">
            Header bidding lets publishers offer their ad inventory to multiple SSPs simultaneously — before calling the ad server. This creates genuine competition and increases yield compared to the old waterfall model where SSPs were called sequentially.
          </p>

          {/* Steps */}
          <div className="space-y-3">
            {STEPS.map((s) => (
              <div key={s.num} className={`rounded-lg border ${s.border} ${s.bg} p-4`}>
                <div className="flex items-start gap-3">
                  <div className={`text-2xl font-black ${s.color} font-mono leading-none flex-shrink-0`}>{s.num}</div>
                  <div>
                    <div className={`font-semibold text-sm ${s.color} mb-1`}>{s.title}</div>
                    <div className="text-xs text-slate-400 leading-relaxed">{s.body}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Glossary */}
          <div>
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Glossary</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {GLOSSARY.map(({ term, def }) => (
                <div key={term} className="rounded-lg bg-slate-800/40 border border-slate-700/30 p-3">
                  <div className="text-xs font-bold text-slate-200 mb-0.5">{term}</div>
                  <div className="text-xs text-slate-500">{def}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Deal priority callout */}
          <div className="rounded-lg border border-slate-600/40 bg-slate-800/30 p-4">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Deal Priority Hierarchy</div>
            <div className="flex items-center gap-2 text-xs flex-wrap">
              <span className="tag bg-sky-500/15 text-sky-400 border border-sky-500/30">PG (wins outright)</span>
              <svg className="w-4 h-4 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
              <span className="tag bg-violet-500/15 text-violet-400 border border-violet-500/30">PMP (price priority)</span>
              <svg className="w-4 h-4 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
              <span className="tag bg-slate-600/30 text-slate-400 border border-slate-600/50">Open Auction (highest bid)</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
