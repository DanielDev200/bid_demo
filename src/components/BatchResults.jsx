import { SSP_CONFIGS, SSP_NAMES } from "../engine/sspConfig";

export default function BatchResults({ batchResult }) {
  if (!batchResult) return null;

  const { stats, count, params } = batchResult;

  const maxWins = Math.max(...Object.values(stats).map((s) => s.wins), 1);

  return (
    <div className="card space-y-5">
      <div className="flex items-center gap-3 border-b border-slate-700/50 pb-4">
        <div className="w-8 h-8 rounded-lg bg-amber-500/20 flex items-center justify-center">
          <svg className="w-4 h-4 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
          </svg>
        </div>
        <div>
          <h2 className="font-semibold text-slate-100">Batch Results — {count} Auctions</h2>
          <p className="text-xs text-slate-500">
            {params.adSlot.size} · ${params.floorPrice.toFixed(2)} floor ·{" "}
            {params.dealType.toUpperCase()} · {params.timeout}ms timeout
          </p>
        </div>
      </div>

      {/* Win Rate Chart */}
      <div>
        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Win Rate</div>
        <div className="space-y-3">
          {SSP_NAMES.map((name) => {
            const s = stats[name];
            const pct = (s.wins / maxWins) * 100;
            const cfg = SSP_CONFIGS[name];
            return (
              <div key={name} className="flex items-center gap-3 text-sm">
                <div className="w-28 text-right text-xs text-slate-400 flex-shrink-0 font-medium">{name.split(" ")[0]}</div>
                <div className="flex-1 flex items-center gap-2">
                  <div className="flex-1 h-6 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${pct}%`, backgroundColor: cfg.color }}
                    />
                  </div>
                  <div className="text-xs font-semibold w-10 text-right" style={{ color: cfg.color }}>
                    {s.winRate}%
                  </div>
                  <div className="text-xs text-slate-500 w-12">{s.wins}/{count} wins</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Stats Table */}
      <div>
        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">CPM Performance</div>
        <div className="rounded-lg overflow-hidden border border-slate-700/50">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-slate-800/60 text-slate-400">
                <th className="text-left px-3 py-2 font-semibold">SSP</th>
                <th className="text-right px-3 py-2 font-semibold">Wins</th>
                <th className="text-right px-3 py-2 font-semibold">Win Rate</th>
                <th className="text-right px-3 py-2 font-semibold">Avg Bid CPM</th>
                <th className="text-right px-3 py-2 font-semibold">Avg Win CPM</th>
                <th className="text-right px-3 py-2 font-semibold">Total Bids</th>
              </tr>
            </thead>
            <tbody>
              {SSP_NAMES.map((name, i) => {
                const s = stats[name];
                const cfg = SSP_CONFIGS[name];
                const isTopWinner = s.wins === maxWins && s.wins > 0;
                return (
                  <tr
                    key={name}
                    className={`border-t border-slate-700/30 ${isTopWinner ? "bg-amber-500/5" : i % 2 === 0 ? "" : "bg-slate-800/20"}`}
                  >
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-1.5">
                        <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: cfg.color }} />
                        <span className={`font-medium ${isTopWinner ? "text-amber-300" : "text-slate-300"}`}>{name}</span>
                        {isTopWinner && <span className="text-amber-400 text-xs">★</span>}
                      </div>
                    </td>
                    <td className="px-3 py-2 text-right font-mono text-slate-200">{s.wins}</td>
                    <td className="px-3 py-2 text-right font-mono" style={{ color: cfg.color }}>{s.winRate}%</td>
                    <td className="px-3 py-2 text-right font-mono text-slate-300">
                      {s.avgBid !== "—" ? `$${s.avgBid}` : <span className="text-slate-600">—</span>}
                    </td>
                    <td className="px-3 py-2 text-right font-mono text-slate-300">
                      {s.avgWinCpm !== "—" ? `$${s.avgWinCpm}` : <span className="text-slate-600">—</span>}
                    </td>
                    <td className="px-3 py-2 text-right font-mono text-slate-400">{s.totalBids}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* No winner stat */}
      {(() => {
        const noWinner = batchResult.results.filter((r) => !r.winner).length;
        return noWinner > 0 ? (
          <div className="text-xs text-slate-500 text-center">
            {noWinner} auction{noWinner !== 1 ? "s" : ""} had no winner (all bids below floor or timed out)
          </div>
        ) : null;
      })()}
    </div>
  );
}
