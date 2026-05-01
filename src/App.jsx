import { useState, useCallback } from "react";
import BidRequestForm from "./components/BidRequestForm";
import AuctionResults from "./components/AuctionResults";
import BidStreamLog from "./components/BidStreamLog";
import BatchResults from "./components/BatchResults";
import HowItWorks from "./components/HowItWorks";
import { runAuction, runBatchAuctions } from "./engine/auctionEngine";

export default function App() {
  const [result, setResult] = useState(null);
  const [batchResult, setBatchResult] = useState(null);
  const [mode, setMode] = useState("single"); // "single" | "batch"
  const [running, setRunning] = useState(false);
  const [auctionCount, setAuctionCount] = useState(0);

  const handleRunAuction = useCallback((params) => {
    setRunning(true);
    setBatchResult(null);
    setMode("single");
    // Small delay to show spinner + simulate async
    setTimeout(() => {
      const r = runAuction(params);
      setResult(r);
      setAuctionCount((c) => c + 1);
      setRunning(false);
    }, 80);
  }, []);

  const handleRunBatch = useCallback((params) => {
    setRunning(true);
    setResult(null);
    setMode("batch");
    setTimeout(() => {
      const r = runBatchAuctions(params, 10);
      setBatchResult(r);
      setAuctionCount((c) => c + 10);
      setRunning(false);
    }, 120);
  }, []);

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Top Nav */}
      <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full bg-brand-500" />
              <div className="w-3 h-3 rounded-full bg-emerald-500" />
              <div className="w-3 h-3 rounded-full bg-amber-500" />
            </div>
            <span className="font-bold text-slate-100 text-sm tracking-tight">
              Header Bidding Simulator
            </span>
            <span className="hidden sm:inline text-xs text-slate-600 border border-slate-700 rounded px-1.5 py-0.5">
              OpenRTB 2.6
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-500">
            {auctionCount > 0 && (
              <span className="font-mono bg-slate-800 border border-slate-700 rounded px-2 py-1">
                {auctionCount} auction{auctionCount !== 1 ? "s" : ""} run
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <div className="border-b border-slate-800 bg-gradient-to-b from-slate-900 to-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-400 bg-brand-500/10 border border-brand-500/20 rounded-full px-3 py-1 mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-pulse" />
              Interactive Programmatic Auction Simulator
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-100 leading-tight mb-3">
              Header Bidding Auction
              <span className="text-brand-500"> Simulator</span>
            </h1>
            <p className="text-slate-400 text-base leading-relaxed">
              Simulate real-time header bidding auctions with OpenRTB 2.6 mechanics. Configure ad slots, floor prices, and deal types — then watch Index Exchange, Magnite, PubMatic, and Xandr compete in a first-price auction.
            </p>
          </div>
        </div>
      </div>

      {/* Main layout */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-6 items-start">
          {/* Left column — config */}
          <div className="space-y-6">
            <BidRequestForm
              onRunAuction={handleRunAuction}
              onRunBatch={handleRunBatch}
              running={running}
            />
            <HowItWorks />
          </div>

          {/* Right column — results */}
          <div className="space-y-6">
            {/* Empty state */}
            {!result && !batchResult && !running && (
              <div className="card flex flex-col items-center justify-center py-20 text-center">
                <div className="w-16 h-16 rounded-2xl bg-slate-800 flex items-center justify-center mb-4">
                  <svg className="w-8 h-8 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="font-semibold text-slate-400 mb-1">Ready to run</h3>
                <p className="text-sm text-slate-600 max-w-xs">
                  Configure your auction parameters on the left, then click <strong className="text-slate-500">Run Auction</strong> to simulate a header bidding event.
                </p>
              </div>
            )}

            {/* Loading state */}
            {running && (
              <div className="card flex flex-col items-center justify-center py-20">
                <div className="relative w-12 h-12 mb-4">
                  <div className="absolute inset-0 rounded-full border-2 border-brand-500/20" />
                  <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-brand-500 animate-spin" />
                </div>
                <p className="text-slate-400 text-sm">
                  {mode === "batch" ? "Running 10 auctions..." : "Collecting bids..."}
                </p>
              </div>
            )}

            {/* Single auction results */}
            {!running && mode === "single" && result && (
              <>
                <AuctionResults result={result} />
                <BidStreamLog result={result} />
              </>
            )}

            {/* Batch results */}
            {!running && mode === "batch" && batchResult && (
              <BatchResults batchResult={batchResult} />
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-slate-600">
            Built to demonstrate programmatic auction mechanics. All data is simulated client-side.
          </p>
          <div className="flex items-center gap-3 text-xs text-slate-600">
            <span>OpenRTB 2.6</span>
            <span>·</span>
            <span>First-Price Auction</span>
            <span>·</span>
            <span>Prebid-compatible bid fields</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
