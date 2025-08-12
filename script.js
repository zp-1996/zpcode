document.addEventListener('DOMContentLoaded', () => {
    const gridContainer = document.getElementById('grid-container');
    const tileContainer = document.getElementById('tile-container');
    const scoreElement = document.getElementById('score');
    const gameOverElement = document.getElementById('game-over');
    const restartButton = document.getElementById('restart-button');
    const gridSize = 4;
    let grid = [];
    let score = 0;
    let isGameOver = false;

    // --- Game Initialization ---
    function startGame() {
        grid = Array.from({ length: gridSize }, () => Array(gridSize).fill(0));
        score = 0;
        isGameOver = false;
        gameOverElement.style.display = 'none';
        setupGrid();
        addRandomTile();
        addRandomTile();
        updateDisplay();
    }

    function setupGrid() {
        gridContainer.innerHTML = '';
        for (let i = 0; i < gridSize * gridSize; i++) {
            const cell = document.createElement('div');
            cell.classList.add('grid-cell');
            gridContainer.appendChild(cell);
        }
    }

    // --- Update Display ---
    function updateDisplay() {
        tileContainer.innerHTML = '';
        for (let r = 0; r < gridSize; r++) {
            for (let c = 0; c < gridSize; c++) {
                if (grid[r][c] !== 0) {
                    const tile = document.createElement('div');
                    const tileValue = grid[r][c];
                    tile.classList.add('tile');
                    tile.classList.add(`tile-${tileValue > 2048 ? 'super' : tileValue}`);
                    tile.textContent = tileValue;
                    tile.style.top = `${r * 115 + 15}px`;
                    tile.style.left = `${c * 115 + 15}px`;
                    tileContainer.appendChild(tile);
                }
            }
        }
        scoreElement.textContent = score;
    }

    // --- Game Logic ---
    function addRandomTile() {
        const emptyCells = [];
        for (let r = 0; r < gridSize; r++) {
            for (let c = 0; c < gridSize; c++) {
                if (grid[r][c] === 0) {
                    emptyCells.push({ r, c });
                }
            }
        }
        if (emptyCells.length > 0) {
            const { r, c } = emptyCells[Math.floor(Math.random() * emptyCells.length)];
            grid[r][c] = Math.random() < 0.9 ? 2 : 4;
        }
    }

    // --- Movement Logic ---
    function handleInput(e) {
        if (isGameOver) return;

        let moved = false;
        switch (e.key) {
            case 'ArrowUp':
                moved = moveUp();
                break;
            case 'ArrowDown':
                moved = moveDown();
                break;
            case 'ArrowLeft':
                moved = moveLeft();
                break;
            case 'ArrowRight':
                moved = moveRight();
                break;
            default:
                return;
        }

        if (moved) {
            addRandomTile();
            updateDisplay();
            if (checkGameOver()) {
                endGame();
            }
        }
    }

    function slide(row) {
        let arr = row.filter(val => val);
        let missing = gridSize - arr.length;
        let zeros = Array(missing).fill(0);
        return arr.concat(zeros);
    }

    function combine(row) {
        for (let i = 0; i < gridSize - 1; i++) {
            if (row[i] !== 0 && row[i] === row[i + 1]) {
                row[i] *= 2;
                score += row[i];
                row[i + 1] = 0;
            }
        }
        return row;
    }

    function moveLeft() {
        let moved = false;
        for (let r = 0; r < gridSize; r++) {
            const originalRow = [...grid[r]];
            let row = slide(grid[r]);
            row = combine(row);
            row = slide(row);
            grid[r] = row;
            if (JSON.stringify(originalRow) !== JSON.stringify(grid[r])) {
                moved = true;
            }
        }
        return moved;
    }

    function moveRight() {
        let moved = false;
        for (let r = 0; r < gridSize; r++) {
            const originalRow = [...grid[r]];
            let row = grid[r].reverse();
            row = slide(row);
            row = combine(row);
            row = slide(row);
            grid[r] = row.reverse();
            if (JSON.stringify(originalRow) !== JSON.stringify(grid[r])) {
                moved = true;
            }
        }
        return moved;
    }

    // Transpose grid to reuse left/right logic for up/down
    function transpose() {
        const newGrid = Array.from({ length: gridSize }, () => Array(gridSize).fill(0));
        for (let r = 0; r < gridSize; r++) {
            for (let c = 0; c < gridSize; c++) {
                newGrid[c][r] = grid[r][c];
            }
        }
        grid = newGrid;
    }

    function moveUp() {
        transpose();
        const moved = moveLeft();
        transpose();
        return moved;
    }

    function moveDown() {
        transpose();
        const moved = moveRight();
        transpose();
        return moved;
    }

    // --- Game Over Logic ---
    function canMove() {
        for (let r = 0; r < gridSize; r++) {
            for (let c = 0; c < gridSize; c++) {
                if (grid[r][c] === 0) return true; // Empty cell
                if (r < gridSize - 1 && grid[r][c] === grid[r + 1][c]) return true; // Vertical merge
                if (c < gridSize - 1 && grid[r][c] === grid[r][c + 1]) return true; // Horizontal merge
            }
        }
        return false;
    }

    function checkGameOver() {
        return !canMove();
    }

    function endGame() {
        isGameOver = true;
        gameOverElement.style.display = 'flex';
    }

    // --- Event Listeners ---
    document.addEventListener('keydown', handleInput);
    restartButton.addEventListener('click', startGame);

    // --- Start Game ---
    startGame();
});
