export const CARO_SIZE = 13;

export function createEmptyBoard(size = CARO_SIZE) {
  return Array.from({ length: size }, () => Array(size).fill(null));
}

const DIRECTIONS = [
  [0, 1],
  [1, 0],
  [1, 1],
  [1, -1]
];

export function checkWin(board, row, col, player) {
  const n = board.length;
  for (const [dr, dc] of DIRECTIONS) {
    const line = [[row, col]];
    for (let step = 1; step < 5; step++) {
      const r = row + dr * step;
      const c = col + dc * step;
      if (r < 0 || r >= n || c < 0 || c >= n || board[r][c] !== player) break;
      line.push([r, c]);
    }
    for (let step = 1; step < 5; step++) {
      const r = row - dr * step;
      const c = col - dc * step;
      if (r < 0 || r >= n || c < 0 || c >= n || board[r][c] !== player) break;
      line.unshift([r, c]);
    }
    if (line.length >= 5) {
      return line;
    }
  }
  return null;
}

export function isBoardFull(board) {
  return board.every((row) => row.every((cell) => cell !== null));
}

function evaluateLineForPlayer(board, r, c, dr, dc, player) {
  const n = board.length;
  let count = 1;
  let openEnds = 0;

  let step = 1;
  while (true) {
    const nr = r + dr * step;
    const nc = c + dc * step;
    if (nr < 0 || nr >= n || nc < 0 || nc >= n) break;
    if (board[nr][nc] === player) {
      count++;
      step++;
    } else {
      if (board[nr][nc] === null) openEnds++;
      break;
    }
  }

  step = 1;
  while (true) {
    const nr = r - dr * step;
    const nc = c - dc * step;
    if (nr < 0 || nr >= n || nc < 0 || nc >= n) break;
    if (board[nr][nc] === player) {
      count++;
      step++;
    } else {
      if (board[nr][nc] === null) openEnds++;
      break;
    }
  }

  if (count >= 5) return 100000;
  if (count === 4) return openEnds === 2 ? 20000 : (openEnds === 1 ? 4500 : 0);
  if (count === 3) return openEnds === 2 ? 2200 : (openEnds === 1 ? 350 : 0);
  if (count === 2) return openEnds === 2 ? 220 : (openEnds === 1 ? 40 : 0);
  return openEnds === 2 ? 12 : 2;
}

function scoreCell(board, r, c, aiPlayer, humanPlayer) {
  let attack = 0;
  let defense = 0;
  for (const [dr, dc] of DIRECTIONS) {
    attack += evaluateLineForPlayer(board, r, c, dr, dc, aiPlayer);
    defense += evaluateLineForPlayer(board, r, c, dr, dc, humanPlayer);
  }
  const center = (board.length - 1) / 2;
  const distCenter = Math.abs(r - center) + Math.abs(c - center);
  // Slightly favor blocking dangerous threats and staying near the action
  return attack * 1.08 + defense + Math.max(0, 12 - distCenter);
}

/**
 * Compute smart AI move for Gomoku (5-in-a-row).
 */
export function pickBestAiMove(board, aiPlayer = 'O', humanPlayer = 'X') {
  const n = board.length;
  const center = Math.floor(n / 2);

  // Check if board is empty
  let hasStone = false;
  for (let r = 0; r < n && !hasStone; r++) {
    for (let c = 0; c < n; c++) {
      if (board[r][c] !== null) {
        hasStone = true;
        break;
      }
    }
  }
  if (!hasStone) return { r: center, c: center };

  // Collect candidate empty cells within 2 steps of existing stones
  const candidates = [];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (board[r][c] !== null) continue;
      let near = false;
      for (let dr = -2; dr <= 2 && !near; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < n && nc >= 0 && nc < n && board[nr][nc] !== null) {
            near = true;
            break;
          }
        }
      }
      if (near) candidates.push({ r, c });
    }
  }

  let bestMove = candidates[0] || { r: center, c: center };
  let bestScore = -1;

  for (const { r, c } of candidates) {
    // Immediate win check
    board[r][c] = aiPlayer;
    if (checkWin(board, r, c, aiPlayer)) {
      board[r][c] = null;
      return { r, c };
    }
    board[r][c] = null;

    // Immediate block check
    board[r][c] = humanPlayer;
    if (checkWin(board, r, c, humanPlayer)) {
      board[r][c] = null;
      return { r, c };
    }
    board[r][c] = null;

    const s = scoreCell(board, r, c, aiPlayer, humanPlayer);
    if (s > bestScore) {
      bestScore = s;
      bestMove = { r, c };
    }
  }

  return bestMove;
}
