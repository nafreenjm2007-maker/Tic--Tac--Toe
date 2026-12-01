// ============================================================================
// Tic Tac Toe - Game Logic & State Management
// ============================================================================

// Constants for players
const PLAYER_X = "X";
const COMPUTER_O = "O";

// All 8 winning combinations (3 rows, 3 columns, 2 diagonals)
const WINNING_COMBINATIONS = [
  [0, 1, 2], // Top row
  [3, 4, 5], // Middle row
  [6, 7, 8], // Bottom row
  [0, 3, 6], // Left column
  [1, 4, 7], // Middle column
  [2, 5, 8], // Right column
  [0, 4, 8], // Diagonal top-left to bottom-right
  [2, 4, 6]  // Diagonal top-right to bottom-left
];

// Game state
let board = Array(9).fill("");
let isGameActive = true;
let isComputerTurn = false;
let computerMoveTimeout = null;

// Scoreboard state
const scores = {
  player: 0,
  computer: 0,
  draws: 0
};

// DOM elements
const cells = document.querySelectorAll(".cell");
const statusMessageEl = document.getElementById("statusMessage");
const playerScoreEl = document.getElementById("playerScore");
const computerScoreEl = document.getElementById("computerScore");
const drawScoreEl = document.getElementById("drawScore");
const newGameBtn = document.getElementById("newGameBtn");
const resetScoresBtn = document.getElementById("resetScoresBtn");

/**
 * Initialize event listeners when the page loads.
 */
function initGame() {
  cells.forEach((cell) => {
    cell.addEventListener("click", handleCellClick);
  });

  newGameBtn.addEventListener("click", restartGame);
  resetScoresBtn.addEventListener("click", resetScores);
}

/**
 * Handle a human player's click on a board cell.
 * @param {MouseEvent} event
 */
function handleCellClick(event) {
  const cell = event.currentTarget;
  const index = Number(cell.dataset.index);

  // Ignore clicks if game is over, it's computer's turn, or cell is occupied
  if (!isGameActive || isComputerTurn || board[index] !== "") {
    return;
  }

  // Place player's X mark
  makeMove(index, PLAYER_X);

  // Check if player won or caused a draw
  if (checkGameEnd(PLAYER_X)) {
    return;
  }

  // Switch to computer's turn
  isComputerTurn = true;
  updateStatus("Computer's Turn...");

  // Small delay so the computer's move feels natural
  computerMoveTimeout = setTimeout(() => {
    generateComputerMove();
  }, 400);
}

/**
 * Place a mark ('X' or 'O') on the board array and update the UI cell.
 * @param {number} index - Board position (0-8)
 * @param {string} symbol - 'X' or 'O'
 */
function makeMove(index, symbol) {
  board[index] = symbol;
  const cell = cells[index];
  cell.textContent = symbol;
  cell.classList.add(symbol.toLowerCase(), "occupied", "pop");
}

/**
 * Generate a valid move for the computer ('O') from available empty cells.
 */
function generateComputerMove() {
  if (!isGameActive) {
    return;
  }

  // Collect all empty cell indices
  const availableIndices = [];
  for (let i = 0; i < board.length; i++) {
    if (board[i] === "") {
      availableIndices.push(i);
    }
  }

  if (availableIndices.length === 0) {
    return;
  }

  // Pick a random available cell
  const randomIndex = Math.floor(Math.random() * availableIndices.length);
  const chosenIndex = availableIndices[randomIndex];

  makeMove(chosenIndex, COMPUTER_O);

  // Check if computer won or caused a draw
  if (checkGameEnd(COMPUTER_O)) {
    isComputerTurn = false;
    return;
  }

  // Return turn to the human player
  isComputerTurn = false;
  updateStatus("Your Turn");
}

/**
 * Check if the current move resulted in a win or a draw.
 * @param {string} currentPlayer - 'X' or 'O'
 * @returns {boolean} True if the game ended, false otherwise.
 */
function checkGameEnd(currentPlayer) {
  const winningCombo = checkWinner(currentPlayer);

  if (winningCombo) {
    isGameActive = false;
    highlightWinningCells(winningCombo);

    if (currentPlayer === PLAYER_X) {
      updateStatus("You Win! 🎉", "win");
      updateScoreboard("player");
    } else {
      updateStatus("Computer Wins! 🤖", "lose");
      updateScoreboard("computer");
    }
    return true;
  }

  if (checkDraw()) {
    isGameActive = false;
    updateStatus("It's a Draw! 🤝", "draw");
    updateScoreboard("draws");
    return true;
  }

  return false;
}

/**
 * Check all 8 winning combinations for the given player.
 * @param {string} player - 'X' or 'O'
 * @returns {number[] | null} The winning 3-cell combination, or null if none.
 */
function checkWinner(player) {
  for (const combination of WINNING_COMBINATIONS) {
    const [a, b, c] = combination;
    if (board[a] === player && board[b] === player && board[c] === player) {
      return combination;
    }
  }
  return null;
}

/**
 * Check if all 9 cells are filled without a winner.
 * @returns {boolean} True if the board is full.
 */
function checkDraw() {
  return board.every((cell) => cell !== "");
}

/**
 * Highlight the 3 winning cells on the board.
 * @param {number[]} winningCombo
 */
function highlightWinningCells(winningCombo) {
  winningCombo.forEach((index) => {
    cells[index].classList.add("winning");
  });
}

/**
 * Update the scoreboard state and DOM.
 * @param {"player" | "computer" | "draws"} winnerKey
 */
function updateScoreboard(winnerKey) {
  scores[winnerKey] += 1;
  playerScoreEl.textContent = scores.player;
  computerScoreEl.textContent = scores.computer;
  drawScoreEl.textContent = scores.draws;
}

/**
 * Update the status message text and optional style class.
 * @param {string} message
 * @param {string} [statusClass] - Optional: 'win', 'lose', or 'draw'
 */
function updateStatus(message, statusClass = "") {
  statusMessageEl.textContent = message;
  statusMessageEl.className = "status-bar";
  if (statusClass) {
    statusMessageEl.classList.add(statusClass);
  }
}

/**
 * Restart the current round while keeping existing scores.
 */
function restartGame() {
  // Cancel any pending computer move
  if (computerMoveTimeout) {
    clearTimeout(computerMoveTimeout);
    computerMoveTimeout = null;
  }

  board = Array(9).fill("");
  isGameActive = true;
  isComputerTurn = false;

  cells.forEach((cell) => {
    cell.textContent = "";
    cell.className = "cell";
  });

  updateStatus("Your Turn");
}

/**
 * Reset all scoreboard counters to zero and start a fresh round.
 */
function resetScores() {
  scores.player = 0;
  scores.computer = 0;
  scores.draws = 0;

  playerScoreEl.textContent = "0";
  computerScoreEl.textContent = "0";
  drawScoreEl.textContent = "0";

  restartGame();
}

// Start the game
initGame();
