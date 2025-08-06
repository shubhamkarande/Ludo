// Firebase configuration - Replace with your own config
const firebaseConfig = {
  apiKey: "AIzaSyDs95hlnXQu1OuiTdN7HwBDWL3_aKmPDKk",
  authDomain: "ludo-072025.firebaseapp.com",
  projectId: "ludo-072025",
  storageBucket: "ludo-072025.firebasestorage.app",
  messagingSenderId: "177202556006",
  appId: "1:177202556006:web:af2e81bd59475f859551a7",
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const database = firebase.database();

// Game state
const gameState = {
  mode: null, // 'pvc', 'pvp', 'online'
  currentPlayer: 0,
  players: [],
  gameStarted: false,
  cells: [],
  tokens: [],
  diceValue: 1,
  roomId: null,
  isMyTurn: false,
  isHost: false,
};

// DOM Elements
const menuScreen = document.getElementById("menuScreen");
const gameScreen = document.getElementById("gameScreen");
const onlineScreen = document.getElementById("onlineScreen");
const winnerScreen = document.getElementById("winnerScreen");
const gameBoard = document.getElementById("gameBoard");
const rollBtn = document.getElementById("rollBtn");
const endTurnBtn = document.getElementById("endTurnBtn");

// Menu buttons
document
  .getElementById("pvcBtn")
  .addEventListener("click", () => startGame("pvc"));
document
  .getElementById("pvpBtn")
  .addEventListener("click", () => startGame("pvp"));
document
  .getElementById("onlineBtn")
  .addEventListener("click", showOnlineScreen);
document.getElementById("backBtn").addEventListener("click", backToMenu);
document.getElementById("createRoomBtn").addEventListener("click", createRoom);
document
  .getElementById("joinRoomBtn")
  .addEventListener("click", showJoinRoomForm);
document.getElementById("joinGameBtn").addEventListener("click", joinRoom);
document.getElementById("copyBtn").addEventListener("click", copyRoomId);
document
  .getElementById("startOnlineBtn")
  .addEventListener("click", startOnlineGame);
document.getElementById("playAgainBtn").addEventListener("click", resetGame);
document.getElementById("backToMenuBtn").addEventListener("click", backToMenu);

// Initialize game
function initGame() {
  createBoard();
  setupEventListeners();
}

function createBoard() {
  gameBoard.innerHTML = "";
  gameState.cells = [];

  // Create 15x15 grid for exact Ludo board from image
  for (let row = 0; row < 15; row++) {
    for (let col = 0; col < 15; col++) {
      const cell = document.createElement("div");
      cell.className = "cell";
      cell.dataset.row = row;
      cell.dataset.col = col;

      // Define the exact layout from the image

      // Green home area (top-left)
      if (row < 6 && col < 6) {
        cell.classList.add("green-home");
        // White inner area with pieces
        if (row >= 1 && row <= 4 && col >= 1 && col <= 4) {
          cell.classList.add("green-home-inner");
        }
      }
      // Yellow home area (top-right)
      else if (row < 6 && col > 8) {
        cell.classList.add("yellow-home");
        // White inner area with pieces
        if (row >= 1 && row <= 4 && col >= 10 && col <= 13) {
          cell.classList.add("yellow-home-inner");
        }
      }
      // Red home area (bottom-left)
      else if (row > 8 && col < 6) {
        cell.classList.add("red-home");
        // White inner area with pieces
        if (row >= 10 && row <= 13 && col >= 1 && col <= 4) {
          cell.classList.add("red-home-inner");
        }
      }
      // Blue home area (bottom-right)
      else if (row > 8 && col > 8) {
        cell.classList.add("blue-home");
        // White inner area with pieces
        if (row >= 10 && row <= 13 && col >= 10 && col <= 13) {
          cell.classList.add("blue-home-inner");
        }
      }
      // Path areas - the cross shape
      else {
        cell.classList.add("path-cell");

        // Vertical paths (columns 6, 7, 8)
        if (col >= 6 && col <= 8) {
          // Green column path (column 6) - going down
          if (col === 6 && row < 6) {
            cell.classList.add("path-green");
          }
          // Blue column path (column 8) - going up
          else if (col === 8 && row > 8) {
            cell.classList.add("path-blue");
          }
          // Center area - triangular sections
          else if (row >= 6 && row <= 8) {
            // Center triangle - Yellow (top)
            if (row === 6 && col === 7) {
              cell.classList.add("center-triangle-yellow");
            }
            // Center triangle - Blue (bottom)
            else if (row === 8 && col === 7) {
              cell.classList.add("center-triangle-blue");
            }
            // Center triangle - Green (left)
            else if (row === 7 && col === 6) {
              cell.classList.add("center-triangle-green");
            }
            // Center triangle - Red (right)
            else if (row === 7 && col === 8) {
              cell.classList.add("center-triangle-red");
            }
            // Center star
            else if (row === 7 && col === 7) {
              cell.style.backgroundColor = "#ffffff";
              cell.innerHTML = "★";
              cell.style.fontSize = "14px";
              cell.style.color = "#000";
            }
          }
        }
        // Horizontal paths (rows 6, 7, 8)
        else if (row >= 6 && row <= 8) {
          // Yellow row path (row 6) - going right
          if (row === 6 && col > 8) {
            cell.classList.add("path-yellow");
          }
          // Red row path (row 8) - going left
          else if (row === 8 && col < 6) {
            cell.classList.add("path-red");
          }
        }

        // Add star markers on special squares
        if (
          (row === 2 && col === 6) ||
          (row === 6 && col === 12) ||
          (row === 12 && col === 8) ||
          (row === 8 && col === 2)
        ) {
          cell.innerHTML = "★";
          cell.style.fontSize = "12px";
          cell.style.color = "#666";
        }

        // Add arrows on paths showing direction
        if (row === 1 && col === 7) {
          cell.innerHTML = "▼";
          cell.style.fontSize = "12px";
          cell.style.color = "#000";
        }
        if (row === 7 && col === 13) {
          cell.innerHTML = "◄";
          cell.style.fontSize = "12px";
          cell.style.color = "#000";
        }
        if (row === 13 && col === 7) {
          cell.innerHTML = "▲";
          cell.style.fontSize = "12px";
          cell.style.color = "#000";
        }
        if (row === 7 && col === 1) {
          cell.innerHTML = "►";
          cell.style.fontSize = "12px";
          cell.style.color = "#000";
        }
      }

      gameBoard.appendChild(cell);
      gameState.cells.push({
        element: cell,
        row,
        col,
        tokens: [],
        isPath: cell.classList.contains("path-cell"),
        isHome:
          cell.classList.contains("blue-home") ||
          cell.classList.contains("red-home") ||
          cell.classList.contains("green-home") ||
          cell.classList.contains("yellow-home"),
        color: cell.classList.contains("blue-home")
          ? "blue"
          : cell.classList.contains("red-home")
          ? "red"
          : cell.classList.contains("green-home")
          ? "green"
          : cell.classList.contains("yellow-home")
          ? "yellow"
          : null,
      });
    }
  }
}

function setupEventListeners() {
  rollBtn.addEventListener("click", rollDice);
  endTurnBtn.addEventListener("click", endTurn);
}

function startGame(mode) {
  gameState.mode = mode;
  gameState.gameStarted = true;
  gameState.currentPlayer = 0;

  // Setup players based on mode
  if (mode === "pvc") {
    gameState.players = [
      { id: 0, name: "Player 1", color: "red", isAI: false },
      { id: 1, name: "Computer", color: "blue", isAI: true },
    ];
    document.getElementById("gameTitle").textContent = "Player vs Computer";
  } else if (mode === "pvp") {
    gameState.players = [
      { id: 0, name: "Player 1", color: "red", isAI: false },
      { id: 1, name: "Player 2", color: "blue", isAI: false },
    ];
    document.getElementById("gameTitle").textContent = "Player vs Player";
  }

  // Show player cards
  updatePlayerCards();

  // Hide menu, show game
  menuScreen.classList.add("hidden");
  gameScreen.classList.remove("hidden");

  // Initialize tokens
  initializeTokens();

  // Highlight current player
  highlightCurrentPlayer();
}

function initializeTokens() {
  gameState.tokens = [];

  // Define home positions for each color matching the exact image layout
  const homePositions = {
    green: [
      { row: 2, col: 2 },
      { row: 2, col: 3 },
      { row: 3, col: 2 },
      { row: 3, col: 3 },
    ],
    yellow: [
      { row: 2, col: 11 },
      { row: 2, col: 12 },
      { row: 3, col: 11 },
      { row: 3, col: 12 },
    ],
    red: [
      { row: 11, col: 2 },
      { row: 11, col: 3 },
      { row: 12, col: 2 },
      { row: 12, col: 3 },
    ],
    blue: [
      { row: 11, col: 11 },
      { row: 11, col: 12 },
      { row: 12, col: 11 },
      { row: 12, col: 12 },
    ],
  };

  // Define the actual path for each color (proper Ludo paths)
  gameState.paths = {
    red: [
      { row: 6, col: 13 },
      { row: 6, col: 12 },
      { row: 6, col: 11 },
      { row: 6, col: 10 },
      { row: 6, col: 9 },
      { row: 5, col: 8 },
      { row: 4, col: 8 },
      { row: 3, col: 8 },
      { row: 2, col: 8 },
      { row: 1, col: 8 },
      { row: 0, col: 8 },
      { row: 0, col: 7 },
      { row: 0, col: 6 },
      { row: 1, col: 6 },
      { row: 2, col: 6 },
      { row: 3, col: 6 },
      { row: 4, col: 6 },
      { row: 5, col: 6 },
      { row: 6, col: 5 },
      { row: 6, col: 4 },
      { row: 6, col: 3 },
      { row: 6, col: 2 },
      { row: 6, col: 1 },
      { row: 6, col: 0 },
      { row: 7, col: 0 },
      { row: 8, col: 0 },
      { row: 8, col: 1 },
      { row: 8, col: 2 },
      { row: 8, col: 3 },
      { row: 8, col: 4 },
      { row: 8, col: 5 },
      { row: 9, col: 6 },
      { row: 10, col: 6 },
      { row: 11, col: 6 },
      { row: 12, col: 6 },
      { row: 13, col: 6 },
      { row: 14, col: 6 },
      { row: 14, col: 7 },
      { row: 14, col: 8 },
      { row: 13, col: 8 },
      { row: 12, col: 8 },
      { row: 11, col: 8 },
      { row: 10, col: 8 },
      { row: 9, col: 8 },
      { row: 8, col: 9 },
      { row: 8, col: 10 },
      { row: 8, col: 11 },
      { row: 8, col: 12 },
      { row: 8, col: 13 },
      { row: 8, col: 14 },
      { row: 7, col: 14 },
      { row: 6, col: 14 },
      // Home stretch
      { row: 6, col: 13 },
      { row: 6, col: 12 },
      { row: 6, col: 11 },
      { row: 6, col: 10 },
      { row: 6, col: 9 },
      { row: 6, col: 8 },
    ],
  };

  // Create tokens for each player (4 tokens each)
  gameState.players.forEach((player) => {
    for (let i = 0; i < 4; i++) {
      const token = {
        id: `${player.color}-${i}`,
        playerId: player.id,
        color: player.color,
        position: -1, // -1 means in home
        steps: 0,
        homePosition: homePositions[player.color][i],
        isInHome: true,
      };

      gameState.tokens.push(token);

      // Create token element
      const tokenElement = document.createElement("div");
      tokenElement.className = `token ${player.color}`;
      tokenElement.dataset.id = token.id;
      tokenElement.textContent = "";

      // Place in specific home position
      const homeCell = gameState.cells.find(
        (cell) =>
          cell.row === token.homePosition.row &&
          cell.col === token.homePosition.col
      );

      if (homeCell) {
        homeCell.element.appendChild(tokenElement);
        homeCell.tokens.push(token);
        token.currentCell = homeCell;
      }

      token.element = tokenElement;

      // Add click event for token movement
      tokenElement.addEventListener("click", () => selectToken(token));
    }
  });
}

function updatePlayerCards() {
  // Hide all player cards first
  document.getElementById("player1Card").classList.add("hidden");
  document.getElementById("player2Card").classList.add("hidden");
  document.getElementById("player3Card").classList.add("hidden");
  document.getElementById("player4Card").classList.add("hidden");

  // Show only relevant player cards
  gameState.players.forEach((player, index) => {
    const card = document.getElementById(`player${index + 1}Card`);
    if (card) {
      card.classList.remove("hidden");
      card.querySelector(".player-name").textContent = player.name;

      // Set player color indicator
      const colorIndicator = card.querySelector(".player-color");
      if (colorIndicator) {
        colorIndicator.className = `player-color ${player.color}`;
      }
    }
  });
}

function highlightCurrentPlayer() {
  // Remove active class from all player cards
  document.querySelectorAll(".player-card").forEach((card) => {
    card.classList.remove("active");
  });

  // Add active class to current player
  const currentPlayerCard = document.getElementById(
    `player${gameState.currentPlayer + 1}Card`
  );
  if (currentPlayerCard) {
    currentPlayerCard.classList.add("active");
  }
}

function rollDice() {
  const dice = document.getElementById(`dice${gameState.currentPlayer + 1}`);
  const value = Math.floor(Math.random() * 6) + 1;
  const currentPlayer = gameState.players[gameState.currentPlayer];

  // Disable roll button during animation
  rollBtn.disabled = true;

  // Animate dice roll
  dice.textContent = "🎲";
  dice.classList.add("rolling");

  setTimeout(() => {
    dice.textContent = value;
    dice.classList.remove("rolling");
    gameState.diceValue = value;

    // Show dice result popup
    showDiceResult(currentPlayer.name, value);

    // Enable roll button
    rollBtn.disabled = false;

    // Enable end turn button
    endTurnBtn.classList.remove("hidden");

    // Check if player has valid moves
    const validMoves = getValidMoves(gameState.currentPlayer);
    if (validMoves.length === 0) {
      setTimeout(() => {
        endTurn();
      }, 2000);
    }

    // If AI turn, make AI move
    if (gameState.players[gameState.currentPlayer].isAI) {
      setTimeout(() => {
        makeAIMove();
      }, 1500);
    }
  }, 800);
}

function showDiceResult(playerName, value) {
  // Remove any existing popup
  const existingPopup = document.querySelector(".dice-result-popup");
  if (existingPopup) {
    existingPopup.remove();
  }

  // Create new popup
  const popup = document.createElement("div");
  popup.className = "dice-result-popup";
  popup.innerHTML = `
        <div style="text-align: center;">
            <div style="font-size: 1.2rem; margin-bottom: 10px;">${playerName} rolled:</div>
            <div style="font-size: 3rem; color: #f7c948;">🎲 ${value}</div>
        </div>
    `;

  document.body.appendChild(popup);

  // Remove popup after animation
  setTimeout(() => {
    if (popup.parentNode) {
      popup.remove();
    }
  }, 1500);
}

function getValidMoves(playerId) {
  // Simplified: return all tokens that can move
  return gameState.tokens.filter(
    (token) =>
      token.playerId === playerId &&
      ((token.position === -1 && gameState.diceValue === 6) ||
        (token.position >= 0 && token.position < 51))
  );
}

function selectToken(token) {
  if (token.playerId !== gameState.currentPlayer) return;

  // Check if this token can be moved
  const validMoves = getValidMoves(gameState.currentPlayer);
  if (!validMoves.includes(token)) return;

  moveToken(token);
}

function moveToken(token) {
  if (token.position === -1 && gameState.diceValue === 6) {
    // Move out of home
    token.position = getStartingPosition(token.color);
    token.steps = 0;
  } else if (token.position >= 0) {
    // Move token forward
    token.position = (token.position + gameState.diceValue) % 52;
    token.steps += gameState.diceValue;
  }

  // Update token position on board
  updateTokenPosition(token);

  // Check for win
  if (token.steps >= 51) {
    showWinner(gameState.players[token.playerId]);
    return;
  }

  // Check for captures
  checkForCaptures(token);

  // End turn after move
  setTimeout(() => {
    endTurn();
  }, 500);
}

function updateTokenPosition(token) {
  // Remove token from its current cell
  if (token.currentCell) {
    token.currentCell.tokens = token.currentCell.tokens.filter(
      (t) => t.id !== token.id
    );
  }

  // Find new cell based on position
  const cell = getCellByPosition(token.position);
  if (cell) {
    cell.tokens.push(token);
    token.currentCell = cell;

    // Update DOM position
    cell.element.appendChild(token.element);
  }
}

function getCellByPosition(position) {
  // Simplified: return cell based on position index
  if (position < 0 || position >= 52) return null;

  // This is a simplified mapping - in a real game you'd have a proper path
  const pathCells = gameState.cells.filter((cell) =>
    cell.element.classList.contains("path-cell")
  );
  return pathCells[position % pathCells.length];
}

function getStartingPosition(color) {
  // Return starting position based on color
  const positions = {
    red: 0,
    green: 13,
    blue: 26,
    yellow: 39,
  };
  return positions[color] || 0;
}

function checkForCaptures(token) {
  // Simplified: if another token is on the same position, send it home
  const cell = getCellByPosition(token.position);
  if (cell) {
    cell.tokens.forEach((t) => {
      if (t.id !== token.id && t.color !== token.color) {
        // Token captured - send it home
        t.position = -1;
        t.steps = 0;

        // Update token position
        const homeArea = document.querySelector(`.${t.color}-home`);
        if (homeArea) {
          homeArea.appendChild(t.element);
        }
      }
    });
  }
}

function endTurn() {
  // Move to next player
  gameState.currentPlayer =
    (gameState.currentPlayer + 1) % gameState.players.length;

  // Reset dice
  gameState.diceValue = 1;
  document.getElementById(`dice${gameState.currentPlayer + 1}`).textContent =
    "1";

  // Hide end turn button
  endTurnBtn.classList.add("hidden");

  // Highlight current player
  highlightCurrentPlayer();

  // If AI turn, let AI roll
  if (gameState.players[gameState.currentPlayer].isAI) {
    setTimeout(() => {
      rollDice();
    }, 1000);
  }
}

function makeAIMove() {
  // Simple AI: choose a random valid move
  const validMoves = getValidMoves(gameState.currentPlayer);
  if (validMoves.length > 0) {
    const randomIndex = Math.floor(Math.random() * validMoves.length);
    const tokenToMove = validMoves[randomIndex];
    moveToken(tokenToMove);
  }
}

function showWinner(player) {
  document.getElementById("winnerTitle").textContent = `${player.name} Wins!`;
  winnerScreen.classList.remove("hidden");
}

function backToMenu() {
  // Reset game state
  gameState.gameStarted = false;
  gameState.currentPlayer = 0;
  gameState.players = [];

  // Show menu, hide others
  menuScreen.classList.remove("hidden");
  gameScreen.classList.add("hidden");
  onlineScreen.classList.add("hidden");
  winnerScreen.classList.add("hidden");
}

function resetGame() {
  winnerScreen.classList.add("hidden");

  if (gameState.mode === "online") {
    // Reset online game
    resetOnlineGame();
  } else {
    // Reset local game
    startGame(gameState.mode);
  }
}

// Online multiplayer functions
function showOnlineScreen() {
  menuScreen.classList.add("hidden");
  onlineScreen.classList.remove("hidden");
}

function createRoom() {
  // Generate a random room ID
  gameState.roomId = Math.random().toString(36).substring(2, 8).toUpperCase();
  gameState.isHost = true;

  // Create room in Firebase
  const roomRef = database.ref(`rooms/${gameState.roomId}`);
  roomRef.set({
    createdAt: firebase.database.ServerValue.TIMESTAMP,
    host: "Player 1",
    players: {
      0: { name: "Player 1", color: "red", ready: true },
    },
    gameStarted: false,
  });

  // Show room info
  document.getElementById("roomId").textContent = gameState.roomId;
  document.getElementById("roomInfo").classList.remove("hidden");

  // Listen for players joining
  roomRef.child("players").on("value", (snapshot) => {
    updatePlayersList(snapshot.val());
  });

  // Listen for game start
  roomRef.child("gameStarted").on("value", (snapshot) => {
    if (snapshot.val() === true) {
      startOnlineGame();
    }
  });
}

function joinRoom() {
  const roomId = document.getElementById("roomIdInput").value.toUpperCase();
  if (!roomId) return;

  gameState.roomId = roomId;
  gameState.isHost = false;

  // Check if room exists
  const roomRef = database.ref(`rooms/${roomId}`);
  roomRef.once("value", (snapshot) => {
    if (snapshot.exists()) {
      // Add player to room
      const players = snapshot.val().players || {};
      const playerId = Object.keys(players).length;

      roomRef.child(`players/${playerId}`).set({
        name: `Player ${playerId + 1}`,
        color: ["blue", "green", "yellow"][playerId - 1] || "blue",
        ready: true,
      });

      // Show game screen
      document.getElementById("joinRoomForm").classList.add("hidden");
      onlineScreen.classList.add("hidden");
      gameScreen.classList.remove("hidden");

      // Setup players
      gameState.players = Object.values(players).map((p, index) => ({
        id: index,
        name: p.name,
        color: p.color,
        isAI: false,
      }));

      // Add current player
      gameState.players.push({
        id: playerId,
        name: `Player ${playerId + 1}`,
        color: ["blue", "green", "yellow"][playerId - 1] || "blue",
        isAI: false,
      });

      updatePlayerCards();
      initializeTokens();
      highlightCurrentPlayer();

      // Listen for game state changes
      roomRef.child("gameState").on("value", (snapshot) => {
        if (snapshot.exists()) {
          updateGameState(snapshot.val());
        }
      });
    } else {
      alert("Room not found!");
    }
  });
}

function startOnlineGame() {
  if (gameState.isHost) {
    const roomRef = database.ref(`rooms/${gameState.roomId}`);
    roomRef.update({
      gameStarted: true,
      gameState: {
        currentPlayer: 0,
        diceValue: 1,
      },
    });
  }

  onlineScreen.classList.add("hidden");
  gameScreen.classList.remove("hidden");

  // Initialize game
  gameState.mode = "online";
  gameState.gameStarted = true;
  gameState.currentPlayer = 0;

  updatePlayerCards();
  initializeTokens();
  highlightCurrentPlayer();
}

function updatePlayersList(players) {
  const playersUL = document.getElementById("playersUL");
  playersUL.innerHTML = "";

  Object.values(players).forEach((player) => {
    const li = document.createElement("li");
    li.textContent = player.name;
    playersUL.appendChild(li);
  });
}

function copyRoomId() {
  const roomId = document.getElementById("roomId").textContent;
  navigator.clipboard.writeText(roomId).then(() => {
    alert("Room ID copied to clipboard!");
  });
}

function showJoinRoomForm() {
  document.getElementById("joinRoomForm").classList.remove("hidden");
}

function updateGameState(state) {
  if (gameState.mode !== "online") return;

  gameState.currentPlayer = state.currentPlayer;
  gameState.diceValue = state.diceValue;

  // Update dice display
  document.getElementById(`dice${gameState.currentPlayer + 1}`).textContent =
    gameState.diceValue;

  // Update token positions
  if (state.tokens) {
    state.tokens.forEach((tokenState) => {
      const token = gameState.tokens.find((t) => t.id === tokenState.id);
      if (token) {
        token.position = tokenState.position;
        token.steps = tokenState.steps;
        updateTokenPosition(token);
      }
    });
  }

  highlightCurrentPlayer();
}

function resetOnlineGame() {
  if (gameState.roomId) {
    const roomRef = database.ref(`rooms/${gameState.roomId}`);
    roomRef.remove();
  }

  backToMenu();
}

// Initialize the game when the page loads
window.addEventListener("DOMContentLoaded", initGame);
