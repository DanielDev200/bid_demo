import { SSP_CONFIGS } from "../engine/sspConfig";

function StatusTag({ status }) {
  const styles = {
    bid: "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30",
    rejected: "bg-red-500/15 text-red-400 border border-red-500/30",
    timeout: "bg-amber-500/15 text-amber-400 border border-amber-500/30",
    no_bid: "bg-slate-500/15 text-slate-400 border border-slate-500/30",
  };
  const labels = { bid: "BID", rejected: "REJECTED", timeout: "TIMEOUT", no_bid: "NO BID" };
  return (
    <span className={`tag ${styles[status] || styles.no_bid}`}>{labels[status] || status}</span>
  );
}

function DealTag({ dealType }) {
  if (!dealType || dealType === "open") return null;
  const styles = {
    pmp: "bg-violet-500/15 text-violet-400 border border-violet-500/30",
    pg: "bg-sky-500/15 text-sky-400 border border-sky-500/30",
  };
  const labels = { pmp: "PMP", pg: "PG" };
  return (
    <span className={`tag ml-1 ${styles[dealType]}`}>{labels[dealType]}</span>
  );
}

export default function AuctionResults({ result }) {
  if (!result) return null;

  const { allBids, winner, params } = result;
  const maxBid = Math.max(...allBids.filter((b) => b.bidPrice).map((b) => b.bidPrice), params.floorPrice);

  return (
    <div className="card space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-slate-700/50 pb-4">
        <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center">
          <svg className="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        </div>
        <div>
          <h2 className="font-semibold text-slate-100">Auction Results</h2>
          <p className="text-xs text-slate-500 font-mono">{result.auctionId}</p>
        </div>
      </div>

      {/* Winner Banner */}
      {winner ? (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4">
          <div className="flex items-start justify-between">
            <div>
              <div className="text-xs font-semibold text-emerald-500 uppercase tracking-wider mb-1">Winner</div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: SSP_CONFIGS[winner.sspName]?.color }} />
                <span className="text-lg font-bold text-slate-100">{winner.sspName}</span>
                <DealTag dealType={winner.dealType} />
              </div>
              <div className="text-xs text-slate-400 mt-1">{winner.winReason}</div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-emerald-400">${winner.clearingPrice.toFixed(2)}</div>
              <div className="text-xs text-slate-500">clearing CPM</div>
              <div className="text-xs text-slate-500 mt-0.5">{winner.responseTime}ms response</div>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-700 bg-slate-800/50 p-4 text-center text-slate-400 text-sm">
          No winner — all bids rejected or timed out
        </div>
      )}

      {/* Bid Comparison Chart */}
      <div>
        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Bid Comparison</div>
        <div className="space-y-2">
          {/* Floor price line */}
          <div className="flex items-center gap-3 text-xs">
            <div className="w-24 text-slate-500 text-right flex-shrink-0">Floor</div>
            <div className="flex-1 relative h-5 flex items-center">
              <div className="absolute inset-y-0 left-0 border-l-2 border-dashed border-red-500/60 z-10" />
              <div className="w-full h-px bg-slate-700" />
              <span className="ml-2 text-red-400/80 text-xs whitespace-nowrap">${params.floorPrice.toFixed(2)}</span>
            </div>
          </div>

          {allBids.map((bid) => {
            const pct = bid.bidPrice ? Math.min((bid.bidPrice / maxBid) * 100, 100) : 0;
            const floorPct = (params.floorPrice / maxBid) * 100;
            const isWinner = winner?.sspName === bid.sspName;
            const cfg = SSP_CONFIGS[bid.sspName];

            return (
              <div key={bid.sspName} className="flex items-center gap-3 text-xs">
                <div className="w-24 text-right flex-shrink-0">
                  <span className={`font-medium ${isWinner ? "text-slate-100" : "text-slate-400"}`}>
                    {bid.sspName.split(" ")[0]}
                  </span>
                </div>
                <div className="flex-1 relative h-6 flex items-center">
                  {/* Bar */}
                  {bid.status === "bid" ? (
                    <>
                      <div
                        className="h-5 rounded-r-md transition-all duration-500 relative flex items-center"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: cfg.color,
                          opacity: isWinner ? 1 : 0.55,
                        }}
                      >
                        {isWinner && (
                          <span className="absolute right-1.5 text-white text-xs font-bold">★</span>
                        )}
                      </div>
                      {/* Floor indicator */}
                      <div
                        className="absolute top-0 bottom-0 border-l border-dashed border-red-500/50 z-10"
                        style={{ left: `${floorPct}%` }}
                      />
                      <span className="ml-2 font-mono" style={{ color: cfg.color }}>
                        ${bid.bidPrice.toFixed(2)}
                      </span>
                      <span className="ml-1 text-slate-500">{bid.responseTime}ms</span>
                    </>
                  ) : (
                    <div className="flex items-center gap-2">
                      <div className="h-5 w-2 rounded-r-sm bg-slate-700" />
                      <StatusTag status={bid.status} />
                      <span className="text-slate-500 truncate max-w-xs">{bid.reason}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bid Table */}
      <div>
        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">All Bid Activity</div>
        <div className="rounded-lg overflow-hidden border border-slate-700/50">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-slate-800/60 text-slate-400">
                <th className="text-left px-3 py-2 font-semibold">SSP</th>
                <th className="text-left px-3 py-2 font-semibold">Status</th>
                <th className="text-right px-3 py-2 font-semibold">Bid CPM</th>
                <th className="text-right px-3 py-2 font-semibold">Response</th>
                <th className="text-left px-3 py-2 font-semibold">Note</th>
              </tr>
            </thead>
            <tbody>
              {allBids.map((bid, i) => {
                const isWinner = winner?.sspName === bid.sspName;
                return (
                  <tr
                    key={bid.sspName}
                    className={`border-t border-slate-700/30 ${isWinner ? "bg-emerald-500/5" : i % 2 === 0 ? "" : "bg-slate-800/20"}`}
                  >
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-1.5">
                        <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: SSP_CONFIGS[bid.sspName]?.color }} />
                        <span className={`font-medium ${isWinner ? "text-emerald-300" : "text-slate-300"}`}>{bid.sspName}</span>
                        {isWinner && <span className="text-emerald-400 text-xs">★</span>}
                      </div>
                    </td>
                    <td className="px-3 py-2"><StatusTag status={bid.status} /></td>
                    <td className="px-3 py-2 text-right font-mono">
                      {bid.bidPrice ? <span className="text-slate-200">${bid.bidPrice.toFixed(2)}</span> : <span className="text-slate-600">—</span>}
                    </td>
                    <td className="px-3 py-2 text-right font-mono text-slate-400">{bid.responseTime}ms</td>
                    <td className="px-3 py-2 text-slate-500 max-w-xs truncate">{bid.reason || (bid.status === "bid" ? "Valid bid" : "")}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
