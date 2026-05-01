import { useState } from "react";
import { SSP_CONFIGS } from "../engine/sspConfig";

const AD_SIZES = ["300x250", "728x90", "320x50", "300x600", "160x600", "970x250"];
const POSITIONS = [
  { value: "above-fold", label: "Above the Fold (pos=1)" },
  { value: "below-fold", label: "Below the Fold (pos=3)" },
];
const DEAL_TYPES = [
  { value: "open", label: "Open Auction", desc: "All SSPs compete on price" },
  { value: "pmp", label: "Private Marketplace (PMP)", desc: "Curated buyers, price priority" },
  { value: "pg", label: "Programmatic Guaranteed (PG)", desc: "Pre-negotiated, always wins" },
];

const DEFAULT_PARAMS = {
  adSlot: { size: "300x250", position: "above-fold" },
  floorPrice: 1.50,
  dealType: "open",
  dealId: "",
  timeout: 300,
};

export default function BidRequestForm({ onRunAuction, onRunBatch, running }) {
  const [params, setParams] = useState(DEFAULT_PARAMS);

  function set(path, value) {
    setParams((prev) => {
      const next = { ...prev };
      if (path.includes(".")) {
        const [k, sub] = path.split(".");
        next[k] = { ...prev[k], [sub]: value };
      } else {
        next[path] = value;
      }
      return next;
    });
  }

  const selectedDeal = DEAL_TYPES.find((d) => d.value === params.dealType);

  return (
    <div className="card space-y-5">
      <div className="flex items-center gap-3 border-b border-slate-700/50 pb-4">
        <div className="w-8 h-8 rounded-lg bg-brand-500/20 flex items-center justify-center">
          <svg className="w-4 h-4 text-brand-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
          </svg>
        </div>
        <div>
          <h2 className="font-semibold text-slate-100">Bid Request Configuration</h2>
          <p className="text-xs text-slate-500">Configure auction parameters before each run</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Ad Size */}
        <div>
          <label className="label">Ad Size</label>
          <select
            className="select"
            value={params.adSlot.size}
            onChange={(e) => set("adSlot.size", e.target.value)}
          >
            {AD_SIZES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        {/* Position */}
        <div>
          <label className="label">Position</label>
          <select
            className="select"
            value={params.adSlot.position}
            onChange={(e) => set("adSlot.position", e.target.value)}
          >
            {POSITIONS.map((p) => (
              <option key={p.value} value={p.value}>{p.label}</option>
            ))}
          </select>
        </div>

        {/* Floor Price */}
        <div>
          <label className="label">Floor Price (USD CPM)</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">$</span>
            <input
              type="number"
              className="input pl-7"
              min="0.01"
              step="0.10"
              value={params.floorPrice}
              onChange={(e) => set("floorPrice", parseFloat(e.target.value) || 0)}
            />
          </div>
        </div>

        {/* Timeout */}
        <div>
          <label className="label">Auction Timeout</label>
          <div className="relative">
            <input
              type="number"
              className="input pr-12"
              min="50"
              max="2000"
              step="50"
              value={params.timeout}
              onChange={(e) => set("timeout", parseInt(e.target.value) || 300)}
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">ms</span>
          </div>
        </div>
      </div>

      {/* Deal Type */}
      <div>
        <label className="label">Deal Type</label>
        <div className="grid grid-cols-3 gap-2">
          {DEAL_TYPES.map((d) => (
            <button
              key={d.value}
              type="button"
              onClick={() => set("dealType", d.value)}
              className={`rounded-lg border p-3 text-left transition ${
                params.dealType === d.value
                  ? "border-brand-500 bg-brand-500/10 text-brand-400"
                  : "border-slate-700 hover:border-slate-500 text-slate-400 hover:text-slate-300"
              }`}
            >
              <div className="font-semibold text-xs">{d.label}</div>
              <div className="text-xs mt-0.5 opacity-70">{d.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Deal ID (PMP/PG only) */}
      {params.dealType !== "open" && (
        <div>
          <label className="label">Deal ID (optional)</label>
          <input
            type="text"
            className="input font-mono"
            placeholder={`Auto-generated ${params.dealType.toUpperCase()} deal ID`}
            value={params.dealId}
            onChange={(e) => set("dealId", e.target.value)}
          />
        </div>
      )}

      {/* SSP Legend */}
      <div className="rounded-lg border border-slate-700/50 p-3">
        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Participating SSPs</div>
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(SSP_CONFIGS).map(([name, cfg]) => (
            <div key={name} className="flex items-start gap-2">
              <div className="w-2 h-2 rounded-full mt-1 flex-shrink-0" style={{ backgroundColor: cfg.color }} />
              <div>
                <div className="text-xs font-medium text-slate-300">{name}</div>
                <div className="text-xs text-slate-500">{cfg.description}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-1">
        <button
          className="btn-primary flex-1"
          onClick={() => onRunAuction(params)}
          disabled={running}
        >
          {running ? (
            <>
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Running...
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Run Auction
            </>
          )}
        </button>
        <button
          className="btn-secondary"
          onClick={() => onRunBatch(params)}
          disabled={running}
          title="Run 10 auctions and show aggregate stats"
        >
          Run ×10
        </button>
      </div>
    </div>
  );
}
