// SSP behavioral profiles — controls bidding personality, not pure randomness
export const SSP_CONFIGS = {
  "Index Exchange": {
    id: "ix",
    color: "#06b6d4",   // cyan
    baseAgression: 0.82, // tendency to bid near floor vs. walk away
    floorMultiplierRange: [1.0, 2.4],
    responseTimeRange: [40, 140],   // ms — fast
    dealSupport: { pmp: true, pg: true },
    seatId: "seat-ix-001",
    preferredSizes: ["300x250", "728x90", "320x50"],
    description: "Fast, consistent bidder. Strong on standard IAB sizes.",
  },
  Magnite: {
    id: "magnite",
    color: "#f59e0b",   // amber
    baseAgression: 0.90,
    floorMultiplierRange: [1.05, 3.1],
    responseTimeRange: [60, 220],   // moderate
    dealSupport: { pmp: true, pg: true },
    seatId: "seat-magnite-002",
    preferredSizes: ["300x250", "300x600", "160x600"],
    description: "Aggressive bidder. Excellent PMP/PG deal coverage.",
  },
  PubMatic: {
    id: "pubmatic",
    color: "#8b5cf6",   // violet
    baseAgression: 0.70,
    floorMultiplierRange: [1.0, 1.9],
    responseTimeRange: [80, 280],   // slower
    dealSupport: { pmp: true, pg: false },
    seatId: "seat-pubmatic-003",
    preferredSizes: ["300x250", "728x90", "970x250"],
    description: "Conservative bidder. Strong video and display. No PG.",
  },
  Xandr: {
    id: "xandr",
    color: "#10b981",   // emerald
    baseAgression: 0.75,
    floorMultiplierRange: [1.0, 2.1],
    responseTimeRange: [30, 110],   // very fast
    dealSupport: { pmp: true, pg: true },
    seatId: "seat-xandr-004",
    preferredSizes: ["300x250", "320x50", "160x600"],
    description: "Very fast response times. Reliable floor compliance.",
  },
};

export const SSP_NAMES = Object.keys(SSP_CONFIGS);
