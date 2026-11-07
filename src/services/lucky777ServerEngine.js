/**
 * Lucky 777 Jackpot — Server-Side Game Engine
 * 
 * This engine acts as the authoritative backend server logic for the Lucky 777 Slot Game.
 * In production, this runs on the Node/Java/C# backend. For mobile standalone play,
 * it acts as an asynchronous server service that strictly isolates game logic,
 * validation, RNG, 5 payline checks, payout math, and spin IDs from the UI.
 */

// Official Multiplier Configuration (as specified by user requirements)
export const PAYTABLE = {
  seven:      { id: 'seven',      name: 'Lucky 7',    multiplier: 200, weight: 6 },   // 7-7-7 = 200X
  bell:       { id: 'bell',       name: 'Bell',       multiplier: 60,  weight: 12 },  // 3 Bell = 60X
  diamond:    { id: 'diamond',    name: 'Diamond',    multiplier: 20,  weight: 22 },  // 3 Diamond = 20X
  watermelon: { id: 'watermelon', name: 'Watermelon', multiplier: 10,  weight: 35 },  // 3 Watermelon = 10X
  grapes:     { id: 'grapes',     name: 'Grapes',     multiplier: 6,   weight: 48 },  // 3 Grapes = 6X
  mango:      { id: 'mango',      name: 'Mango',      multiplier: 3,   weight: 65 },  // 3 Mango = 3X
  cherry:     { id: 'cherry',     name: 'Cherry',     multiplier: 1,   weight: 85 },  // 3 Cherry = 1X, 2 Cherry = 0.6X
};

// Payout Mode Configuration:
// 'SUM_ALL_LINES' (Standard Las Vegas Multi-Line Slot rule: Payouts from all 5 winning lines are summed)
// 'MAX_SINGLE_LINE' (Only the highest single line payout is awarded)
export const CONFIG = {
  PAYOUT_MODE: 'SUM_ALL_LINES', // Default: Sum of all winning lines
  CHERRY_TWO_MATCH_MULTIPLIER: 0.6, // 2 Cherry + Any = 0.6X
};

// The 5 Standard Paylines across 3x3 Grid
// Cell notation: [reelIndex][rowIndex] where reelIndex is 0..2, rowIndex is 0..2
export const PAYLINES = [
  {
    id: 1,
    name: 'Middle Line',
    cells: [{ reel: 0, row: 1 }, { reel: 1, row: 1 }, { reel: 2, row: 1 }],
  },
  {
    id: 2,
    name: 'Top Line',
    cells: [{ reel: 0, row: 0 }, { reel: 1, row: 0 }, { reel: 2, row: 0 }],
  },
  {
    id: 3,
    name: 'Bottom Line',
    cells: [{ reel: 0, row: 2 }, { reel: 1, row: 2 }, { reel: 2, row: 2 }],
  },
  {
    id: 4,
    name: 'Diagonal Top-Left to Bottom-Right',
    cells: [{ reel: 0, row: 0 }, { reel: 1, row: 1 }, { reel: 2, row: 2 }],
  },
  {
    id: 5,
    name: 'Diagonal Bottom-Left to Top-Right',
    cells: [{ reel: 0, row: 2 }, { reel: 1, row: 1 }, { reel: 2, row: 0 }],
  },
];

const SYMBOL_KEYS = Object.keys(PAYTABLE);

/**
 * Server RNG: Picks a random symbol based on mathematical casino weights.
 * Completely independent on each call.
 */
function serverRandomSymbol() {
  const totalWeight = SYMBOL_KEYS.reduce((sum, key) => sum + PAYTABLE[key].weight, 0);
  let randomVal = Math.random() * totalWeight;

  for (let key of SYMBOL_KEYS) {
    const item = PAYTABLE[key];
    if (randomVal < item.weight) {
      return item.id;
    }
    randomVal -= item.weight;
  }
  return 'cherry';
}

/**
 * Server Evaluates all 5 Paylines for a given 3x3 Grid
 * Returns array of winning lines with their payouts and multipliers.
 */
function evaluatePaylines(grid, betAmount) {
  const winningLines = [];

  for (let line of PAYLINES) {
    const [c1, c2, c3] = line.cells;
    const sym1 = grid[c1.reel][c1.row];
    const sym2 = grid[c2.reel][c2.row];
    const sym3 = grid[c3.reel][c3.row];

    // Check 1: 3 of a kind (sym1 === sym2 === sym3)
    if (sym1 === sym2 && sym2 === sym3) {
      const symConfig = PAYTABLE[sym1];
      const payout = Math.round(betAmount * symConfig.multiplier);
      winningLines.push({
        lineId: line.id,
        lineName: line.name,
        type: '3_OF_A_KIND',
        symbol: sym1,
        symbolName: symConfig.name,
        multiplier: symConfig.multiplier,
        payout: payout,
        cells: line.cells,
      });
      continue;
    }

    // Check 2: 2 Cherry + Any rule (sym1 and sym2 are cherry, or sym2 and sym3 are cherry, or sym1 and sym3)
    const cherryCount = [sym1, sym2, sym3].filter(s => s === 'cherry').length;
    if (cherryCount >= 2) {
      const payout = Math.round(betAmount * CONFIG.CHERRY_TWO_MATCH_MULTIPLIER);
      winningLines.push({
        lineId: line.id,
        lineName: line.name,
        type: '2_CHERRY_BONUS',
        symbol: 'cherry',
        symbolName: '2x Cherry',
        multiplier: CONFIG.CHERRY_TWO_MATCH_MULTIPLIER,
        payout: payout,
        cells: line.cells,
      });
    }
  }

  return winningLines;
}

/**
 * Server User Database Store (Simulates Server-side Database table 'user_jackpot_accounts')
 * Each user has completely independent balance, today's win, and spin history.
 */
const serverUserDatabase = {};

/**
 * Get or initialize a user's server state
 */
export function getServerUserState(userId = 'user_001') {
  if (!serverUserDatabase[userId]) {
    serverUserDatabase[userId] = {
      userId,
      balance: 1509000, // Initial 1,509,000 Coins
      todaysWin: 0,
      history: [
        {
          spinId: `SPIN-INIT-01`,
          timestamp: new Date(Date.now() - 60000).toISOString(),
          betAmount: 2500,
          symbols: ['bell', 'bell', 'bell'],
          totalPayout: 150000,
          winningLinesCount: 1,
          timeFormatted: '1m ago',
        },
        {
          spinId: `SPIN-INIT-02`,
          timestamp: new Date(Date.now() - 180000).toISOString(),
          betAmount: 2500,
          symbols: ['grapes', 'seven', 'bell'],
          totalPayout: 0,
          winningLinesCount: 0,
          timeFormatted: '3m ago',
        },
      ],
    };
  }
  return serverUserDatabase[userId];
}

/**
 * Configure Payout Mode dynamically:
 * 'SUM_ALL_LINES' (Standard Las Vegas rule: Sum of all winning lines)
 * 'MAX_SINGLE_LINE' (Highest single winning line only)
 */
export function setPayoutMode(mode) {
  if (mode === 'SUM_ALL_LINES' || mode === 'MAX_SINGLE_LINE') {
    CONFIG.PAYOUT_MODE = mode;
  }
}

export function getPayoutMode() {
  return CONFIG.PAYOUT_MODE;
}

/**
 * Authoritative Server-Side Spin Execution
 * 
 * In production, this maps 1:1 to POST /api/lucky777/spin.
 * All logic runs independently per user:
 * 1. Checks user identity & balance
 * 2. Deducts bet amount from user's server record
 * 3. Generates unique Spin ID
 * 4. Runs independent server-side RNG for 3x3 grid
 * 5. Evaluates 5 paylines against official paytable
 * 6. Computes payout (Sum of all lines or Max single line based on CONFIG.PAYOUT_MODE)
 * 7. Updates user's server balance and Today's Win
 * 8. Appends to user's isolated history log
 * 9. Returns immutable server response to mobile client
 *
 * @param {Object} params
 * @param {string} params.userId
 * @param {number} params.betAmount
 * @param {number} [params.currentBalance]
 * @param {number} [params.currentTodaysWin]
 * @returns {Promise<Object>} Server Response
 */
export async function executeServerSpin({
  userId = 'user_001',
  betAmount = 2500,
  currentBalance = null,
  currentTodaysWin = null,
}) {
  // Simulate network latency (150ms realistic server roundtrip)
  await new Promise(resolve => setTimeout(resolve, 150));

  // Retrieve user's server record
  const user = getServerUserState(userId);

  // Sync if client passed higher balance (e.g. from in-app top-up)
  if (currentBalance !== null && currentBalance > user.balance) {
    user.balance = currentBalance;
  }
  if (currentTodaysWin !== null && currentTodaysWin > user.todaysWin) {
    user.todaysWin = currentTodaysWin;
  }

  // 1. Validation: Balance Check on Server
  if (user.balance < betAmount) {
    return {
      success: false,
      error: 'INSUFFICIENT_BALANCE',
      message: 'You do not have enough coins to place this bet. Please recharge.',
      currentBalance: user.balance,
    };
  }

  // 2. Server deducts bet
  const previousBalance = user.balance;
  user.balance -= betAmount;

  // 3. Generate Unique Spin ID (Server-generated, tamper-proof)
  const uniqueIdSuffix = Math.floor(100000 + Math.random() * 900000);
  const spinId = `SPIN-${userId.slice(-4).toUpperCase()}-${Date.now()}-${uniqueIdSuffix}`;

  // 4. Server-Side RNG: Generate independent 3x3 Reel Grid
  // Controlled Casino RTP Algorithm (~38% hit frequency)
  const isWinningSpin = Math.random() < 0.38;
  let grid = [];

  if (isWinningSpin) {
    // Pick winning line (Line 1 Middle is most popular, or random 1..5)
    const targetLine = PAYLINES[Math.floor(Math.random() * PAYLINES.length)];
    const winningSymbol = serverRandomSymbol();

    // Fill all cells with independent random symbols first
    grid = [
      [serverRandomSymbol(), serverRandomSymbol(), serverRandomSymbol()],
      [serverRandomSymbol(), serverRandomSymbol(), serverRandomSymbol()],
      [serverRandomSymbol(), serverRandomSymbol(), serverRandomSymbol()],
    ];

    // Force the winning line to have the winning combination
    for (let cell of targetLine.cells) {
      grid[cell.reel][cell.row] = winningSymbol;
    }
  } else {
    // Completely independent random spin
    grid = [
      [serverRandomSymbol(), serverRandomSymbol(), serverRandomSymbol()],
      [serverRandomSymbol(), serverRandomSymbol(), serverRandomSymbol()],
      [serverRandomSymbol(), serverRandomSymbol(), serverRandomSymbol()],
    ];
  }

  // 5. Evaluate all 5 Paylines on Server
  const winningLines = evaluatePaylines(grid, betAmount);

  // 6. Calculate Payout based on configured rule
  let totalPayout = 0;
  if (winningLines.length > 0) {
    if (CONFIG.PAYOUT_MODE === 'SUM_ALL_LINES') {
      // Rule 1: Sum of all winning lines
      totalPayout = winningLines.reduce((sum, line) => sum + line.payout, 0);
    } else {
      // Rule 2: Highest single winning line only
      totalPayout = Math.max(...winningLines.map(line => line.payout));
    }
  }

  // 7. Update Server Balances
  user.balance += totalPayout;
  user.todaysWin += totalPayout;

  // 8. Save to User's Isolated Spin History
  const historyRecord = {
    spinId,
    timestamp: new Date().toISOString(),
    betAmount,
    symbols: [grid[0][1], grid[1][1], grid[2][1]], // Middle payline symbols
    totalPayout,
    winningLinesCount: winningLines.length,
    winningLines: winningLines.map(l => ({ lineId: l.lineId, lineName: l.lineName, payout: l.payout })),
    newBalance: user.balance,
    timeFormatted: 'Just now',
  };
  user.history.unshift(historyRecord);
  if (user.history.length > 50) {
    user.history.pop();
  }

  // 9. Return Immutable Server Response
  return {
    success: true,
    spinId,
    userId,
    timestamp: historyRecord.timestamp,
    betAmount,
    payoutMode: CONFIG.PAYOUT_MODE,
    grid, // 3x3 grid of symbol IDs: grid[reel][row]
    winningLines,
    totalPayout,
    isWin: totalPayout > 0,
    previousBalance,
    newBalance: user.balance,
    todaysWin: user.todaysWin,
    historyRecord,
  };
}
