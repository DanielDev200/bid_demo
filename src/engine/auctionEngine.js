import { v4 as uuidv4 } from "uuid";
import { SSP_CONFIGS, SSP_NAMES } from "./sspConfig";

// ── helpers ──────────────────────────────────────────────────────────────────

function rand(min, max) {
  return Math.random() * (max - min) + min;
}

function randInt(min, max) {
  return Math.floor(rand(min, max + 1));
}

// Seeded-ish jitter so SSPs feel distinct across runs
function jitter(value, pct) {
  return value * (1 + (Math.random() - 0.5) * pct);
}

// ── OpenRTB 2.6 Bid Request builder ─────────────────────────────────────────

export function buildBidRequest(params) {
  const { adSlot, floorPrice, dealType, dealId, timeout } = params;
  const [w, h] = adSlot.size.split("x").map(Number);

  const imp = {
    id: "1",
    banner: {
      format: [{ w, h }],
      w,
      h,
      pos: adSlot.position === "above-fold" ? 1 : 3,
    },
    bidfloor: floorPrice,
    bidfloorcur: "USD",
    ...(dealType === "pmp" && {
      pmp: {
        private_auction: 1,
        deals: [
          {
            id: dealId || `pmp-${uuidv4().slice(0, 8)}`,
            bidfloor: floorPrice,
            bidfloorcur: "USD",
            at: 1,
          },
        ],
      },
    }),
    ...(dealType === "pg" && {
      pmp: {
        private_auction: 1,
        deals: [
          {
            id: dealId || `pg-${uuidv4().slice(0, 8)}`,
            bidfloor: floorPrice,
            bidfloorcur: "USD",
            at: 1,
            ext: { deal_type: "programmatic_guaranteed" },
          },
        ],
      },
    }),
  };

  return {
    id: uuidv4(),
    imp: [imp],
    site: {
      id: "site-demo-001",
      name: "Header Bidding Demo",
      domain: "hb-demo.example.com",
      page: "https://hb-demo.example.com/article",
      publisher: { id: "pub-001", name: "Demo Publisher" },
      cat: ["IAB12", "IAB19"],
    },
    device: {
      ua: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
      language: "en",
      dnt: 0,
    },
    user: { id: `user-${uuidv4().slice(0, 12)}` },
    at: 1, // first-price
    tmax: timeout,
    cur: ["USD"],
    ext: { prebid: { targeting: { pricegranularity: "medium" } } },
  };
}

// ── Per-SSP bid simulation ───────────────────────────────────────────────────

function simulateBid(sspName, bidRequest, params) {
  const cfg = SSP_CONFIGS[sspName];
  const { dealType, floorPrice, timeout } = params;
  const imp = bidRequest.imp[0];

  // Response time — simulate async network + decisioning delay
  const responseTime = randInt(...cfg.responseTimeRange);

  // PG deal: only bidders with PG support participate, and they bid at floor+premium
  if (dealType === "pg") {
    if (!cfg.dealSupport.pg) {
      return {
        sspName,
        status: "no_bid",
        reason: "SSP does not support PG deals",
        responseTime,
        color: cfg.color,
      };
    }
    // PG: guaranteed delivery, bid is always at or slightly above floor
    const price = parseFloat((floorPrice * rand(1.0, 1.05)).toFixed(4));
    return buildWinningBidResponse(sspName, cfg, bidRequest, price, responseTime, dealType, imp);
  }

  // PMP deal: preferred SSPs bid more aggressively
  if (dealType === "pmp" && !cfg.dealSupport.pmp) {
    return {
      sspName,
      status: "no_bid",
      reason: "SSP does not support PMP deals",
      responseTime,
      color: cfg.color,
    };
  }

  // SSPs have a realistic max bid ceiling — no DSP pays more than ~$150 CPM for display
  const MAX_REALISTIC_CPM = 150;
  if (floorPrice > MAX_REALISTIC_CPM) {
    return {
      sspName,
      status: "no_bid",
      reason: `Floor $${floorPrice.toFixed(2)} exceeds max demand (~$${MAX_REALISTIC_CPM} CPM)`,
      responseTime,
      color: cfg.color,
    };
  }

  // Fill rate drops as floor approaches the realistic ceiling
  const floorPressure = floorPrice / MAX_REALISTIC_CPM; // 0–1
  const adjustedAggression = cfg.baseAgression * (1 - floorPressure * 0.85);

  // Decide whether to bid at all (based on aggression)
  const willBid = Math.random() < adjustedAggression;
  if (!willBid) {
    return {
      sspName,
      status: "no_bid",
      reason: "SSP passed — no fill at this CPM",
      responseTime,
      color: cfg.color,
    };
  }

  // Generate raw bid price — capped at realistic ceiling
  const [minMult, maxMult] = cfg.floorMultiplierRange;
  let rawPrice = Math.min(floorPrice * rand(minMult, maxMult), MAX_REALISTIC_CPM);

  // PMP gets a small premium from supporting SSPs
  if (dealType === "pmp" && cfg.dealSupport.pmp) {
    rawPrice *= rand(1.05, 1.20);
  }

  const price = parseFloat(rawPrice.toFixed(4));

  // Floor check
  if (price < floorPrice) {
    return {
      sspName,
      status: "rejected",
      reason: `Below floor (bid $${price.toFixed(2)} < floor $${floorPrice.toFixed(2)})`,
      bidPrice: price,
      responseTime,
      color: cfg.color,
    };
  }

  // Timeout check
  if (responseTime > timeout) {
    return {
      sspName,
      status: "timeout",
      reason: `Response at ${responseTime}ms exceeded timeout (${timeout}ms)`,
      bidPrice: price,
      responseTime,
      color: cfg.color,
    };
  }

  return buildWinningBidResponse(sspName, cfg, bidRequest, price, responseTime, dealType, imp);
}

function buildWinningBidResponse(sspName, cfg, bidRequest, price, responseTime, dealType, imp) {
  const bidId = uuidv4();
  const adId = `ad-${cfg.id}-${uuidv4().slice(0, 8)}`;
  const dealId = imp.pmp?.deals?.[0]?.id;

  const bidResponse = {
    id: bidRequest.id,
    bidid: bidId,
    cur: "USD",
    seatbid: [
      {
        seat: cfg.seatId,
        bid: [
          {
            id: uuidv4(),
            impid: imp.id,
            price,
            adid: adId,
            adm: `<!-- ${sspName} creative: ${adId} -->`,
            adomain: [`${cfg.id}.example.com`],
            crid: `cr-${cfg.id}-${randInt(1000, 9999)}`,
            w: imp.banner.w,
            h: imp.banner.h,
            ...(dealId && { dealid: dealId }),
            ext: { prebid: { targeting: { hb_pb: price.toFixed(2), hb_bidder: sspName } } },
          },
        ],
      },
    ],
  };

  return {
    sspName,
    status: "bid",
    bidPrice: price,
    responseTime,
    bidResponse,
    color: cfg.color,
    dealType,
  };
}

// ── Winner determination ─────────────────────────────────────────────────────

function determineWinner(bids, params) {
  const { dealType, floorPrice } = params;
  const validBids = bids.filter((b) => b.status === "bid");

  if (validBids.length === 0) return null;

  // PG wins outright — no auction needed
  if (dealType === "pg") {
    const pgBid = validBids[0];
    return {
      ...pgBid,
      clearingPrice: pgBid.bidPrice,
      winReason: "Programmatic Guaranteed — pre-negotiated deal, no auction",
    };
  }

  // Sort by price descending
  const sorted = [...validBids].sort((a, b) => b.bidPrice - a.bidPrice);

  // PMP beats open auction at equal price: already sorted by price, PMP has premium baked in
  const winner = sorted[0];

  let winReason = `Highest bid in first-price auction ($${winner.bidPrice.toFixed(2)} CPM)`;
  if (dealType === "pmp") {
    winReason += " — PMP deal priority applied";
  }

  return { ...winner, clearingPrice: winner.bidPrice, winReason };
}

// ── Main auction runner ───────────────────────────────────────────────────────

export function runAuction(params) {
  const bidRequest = buildBidRequest(params);

  const allBids = SSP_NAMES.map((name) => simulateBid(name, bidRequest, params));

  const winner = determineWinner(allBids, params);

  const receivedBids = allBids.filter((b) => b.status === "bid");
  const rejectedBids = allBids.filter((b) => b.status === "rejected");
  const timedOutBids = allBids.filter((b) => b.status === "timeout");
  const noBids = allBids.filter((b) => b.status === "no_bid");

  return {
    bidRequest,
    allBids,
    receivedBids,
    rejectedBids,
    timedOutBids,
    noBids,
    winner,
    auctionId: bidRequest.id,
    timestamp: new Date().toISOString(),
    params,
  };
}

// ── Batch auction runner ──────────────────────────────────────────────────────

export function runBatchAuctions(params, count = 10) {
  const results = Array.from({ length: count }, () => runAuction(params));

  // Aggregate stats per SSP
  const stats = {};
  SSP_NAMES.forEach((name) => {
    const wins = results.filter((r) => r.winner?.sspName === name);
    const validBids = results.flatMap((r) => r.allBids).filter((b) => b.sspName === name && b.status === "bid");
    stats[name] = {
      wins: wins.length,
      winRate: ((wins.length / count) * 100).toFixed(1),
      avgBid:
        validBids.length > 0
          ? (validBids.reduce((s, b) => s + b.bidPrice, 0) / validBids.length).toFixed(2)
          : "—",
      avgWinCpm:
        wins.length > 0
          ? (wins.reduce((s, r) => s + r.winner.clearingPrice, 0) / wins.length).toFixed(2)
          : "—",
      totalBids: validBids.length,
      color: SSP_CONFIGS[name].color,
    };
  });

  return { results, stats, count, params };
}
