
    const PLAYERS = {
        X: 'X',
        O: 'O'
    };
    
    const GAME_STATES = {
        PLAYING: 'playing',
        ENDED: 'ended'
    };
    
    // DOM elements - cached for better performance
    const elements = {
        board: document.getElementById("board"),
        status: document.getElementById("status"),
        scoreX: document.getElementById("scoreX"),
        scoreO: document.getElementById("scoreO"),
        scoreDraw: document.getElementById("scoreDraw")
    };
    
    // Game state
    let gameState = {
        board: Array(9).fill(""),
        humanPlayer: PLAYERS.X,
        aiPlayer: PLAYERS.O,
        isPlayerTurn: true,
        status: GAME_STATES.PLAYING,
        scores: { X: 0, O: 0, draws: 0 }
    };
    
    // Win conditions - more readable format
    const WINNING_COMBINATIONS = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
        [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
        [0, 4, 8], [2, 4, 6]             // Diagonals
    ];
    
    /**
     * Handles cell click events (human player moves)
     * @param {number} index - The index of the clicked cell
     */
    function handleCellClick(index) {
        // Guard clause - only allow moves on player's turn and empty cells
        if (gameState.board[index] || 
            gameState.status !== GAME_STATES.PLAYING || 
            !gameState.isPlayerTurn) {
            return;
        }
        
        // Make human move
        makeMove(index, gameState.humanPlayer);
        
        // Check for game end after human move
        const result = checkGameResult();
        if (result) {
            handleGameEnd(result);
            return;
        }
        
        // Switch to AI turn
        gameState.isPlayerTurn = false;
        elements.status.textContent = "AI is thinking...";
        
        // AI makes move after short delay for better UX
        setTimeout(() => {
            if (gameState.status === GAME_STATES.PLAYING) {
                makeAIMove();
            }
        }, 500);
    }
    
    /**
     * Makes a move on the board
     * @param {number} index - The cell index
     * @param {string} player - The player making the move
     */
    function makeMove(index, player) {
        gameState.board[index] = player;
        renderBoard();
    }
    
    /**
     * Makes an AI move using minimax algorithm
     */
    function makeAIMove() {
        const bestMove = getBestMove();
        makeMove(bestMove, gameState.aiPlayer);
        
        // Check for game end after AI move
        const result = checkGameResult();
        if (result) {
            handleGameEnd(result);
        } else {
            // Switch back to player
            gameState.isPlayerTurn = true;
            elements.status.textContent = "Your turn - click a cell!";
        }
    }
    
    /**
     * Gets the best move for AI using minimax algorithm
     * @returns {number} The best move index
     */
    function getBestMove() {
        let bestScore = -Infinity;
        let bestMove = 0;
        
        for (let i = 0; i < gameState.board.length; i++) {
            if (gameState.board[i] === '') {
                // Try this move
                gameState.board[i] = gameState.aiPlayer;
                let score = minimax(gameState.board, 0, false);
                gameState.board[i] = ''; // Undo move
                
                if (score > bestScore) {
                    bestScore = score;
                    bestMove = i;
                }
            }
        }
        
        return bestMove;
    }
    
    /**
     * Minimax algorithm for AI decision making
     * @param {Array} board - Current board state
     * @param {number} depth - Current depth in game tree
     * @param {boolean} isMaximizing - Whether AI is maximizing or minimizing
     * @returns {number} The score for this board state
     */
    function minimax(board, depth, isMaximizing) {
        const result = checkGameResultForBoard(board);
        
        if (result) {
            if (result.type === 'win') {
                return result.player === gameState.aiPlayer ? 10 - depth : depth - 10;
            }
            return 0; // Draw
        }
        
        if (isMaximizing) {
            let bestScore = -Infinity;
            for (let i = 0; i < board.length; i++) {
                if (board[i] === '') {
                    board[i] = gameState.aiPlayer;
                    let score = minimax(board, depth + 1, false);
                    board[i] = '';
                    bestScore = Math.max(score, bestScore);
                }
            }
            return bestScore;
        } else {
            let bestScore = Infinity;
            for (let i = 0; i < board.length; i++) {
                if (board[i] === '') {
                    board[i] = gameState.humanPlayer;
                    let score = minimax(board, depth + 1, true);
                    board[i] = '';
                    bestScore = Math.min(score, bestScore);
                }
            }
            return bestScore;
        }
    }
    
    /**
     * Checks game result for a given board state (used by minimax)
     * @param {Array} board - The board to check
     * @returns {Object|null} Result object or null if game continues
     */
    function checkGameResultForBoard(board) {
        // Check for wins
        for (const combination of WINNING_COMBINATIONS) {
            const [a, b, c] = combination;
            const cells = [board[a], board[b], board[c]];
            
            if (cells[0] && cells.every(cell => cell === cells[0])) {
                return {
                    type: 'win',
                    player: cells[0],
                    combination: combination
                };
            }
        }
        
        // Check for draw
        if (board.every(cell => cell)) {
            return { type: 'draw' };
        }
        
        return null;
    }
    
    /**
     * Renders the game board
     */
    function renderBoard() {
        elements.board.innerHTML = "";
        
        gameState.board.forEach((cellValue, index) => {
            const cell = createCellElement(cellValue, index);
            elements.board.appendChild(cell);
        });
    }
    
    /**
     * Creates a cell element
     * @param {string} value - The cell value (X, O, or empty)
     * @param {number} index - The cell index
     * @returns {HTMLElement} The cell element
     */
    function createCellElement(value, index) {
        const cell = document.createElement("div");
        cell.classList.add("cell");
        
        if (value) {
            cell.classList.add("taken", value.toLowerCase());
            cell.textContent = value;
        }
        
        // Add click listener with proper binding
        cell.addEventListener("click", () => handleCellClick(index));
        
        return cell;
    }
    
    /**
     * Checks for game result (win or draw)
     * @returns {Object|null} Result object or null if game continues
     */
    function checkGameResult() {
        // Check for wins
        for (const combination of WINNING_COMBINATIONS) {
            const [a, b, c] = combination;
            const cells = [gameState.board[a], gameState.board[b], gameState.board[c]];
            
            if (cells[0] && cells.every(cell => cell === cells[0])) {
                return {
                    type: 'win',
                    player: cells[0],
                    combination: combination
                };
            }
        }
        
        // Check for draw
        if (gameState.board.every(cell => cell)) {
            return { type: 'draw' };
        }
        
        return null;
    }
    
    /**
     * Handles game end scenarios
     * @param {Object} result - The game result
     */
    function handleGameEnd(result) {
        gameState.status = GAME_STATES.ENDED;
        
        if (result.type === 'win') {
            if (result.player === gameState.humanPlayer) {
                elements.status.textContent = "You Win! 🎉 Great job!";
            } else {
                elements.status.textContent = "AI Wins! 🤖 Try again!";
            }
            gameState.scores[result.player]++;
            highlightWinningCells(result.combination);
        } else {
            elements.status.textContent = "It's a Draw! 🤝 Well played!";
            gameState.scores.draws++;
        }
        
        updateScoreDisplay();
        
        // Auto-restart after delay for better UX
        setTimeout(() => {
            if (confirm("Play another round?")) {
                resetGame();
            }
        }, 2000);
    }
    
    /**
     * Highlights the winning combination
     * @param {Array} combination - The winning cell indices
     */
    function highlightWinningCells(combination) {
        const cells = elements.board.children;
        combination.forEach(index => {
            cells[index].classList.add('winning');
        });
    }
    
    /**
     * Updates the score display
     */
    function updateScoreDisplay() {
        elements.scoreX.textContent = gameState.scores.X;
        elements.scoreO.textContent = gameState.scores.O;
        elements.scoreDraw.textContent = gameState.scores.draws;
    }
    
    /**
     * Resets the game to initial state
     */
    function resetGame() {
        gameState.board = Array(9).fill("");
        gameState.isPlayerTurn = true;
        gameState.status = GAME_STATES.PLAYING;
        elements.status.textContent = "Your turn - click a cell!";
        renderBoard();
    }
    
    /**
     * Resets all scores
     */
    function resetScores() {
        if (confirm("Are you sure you want to reset all scores?")) {
            gameState.scores = { X: 0, O: 0, draws: 0 };
            updateScoreDisplay();
        }
    }
    
    // Initialize the game
    renderBoard();
    updateScoreDisplay();
