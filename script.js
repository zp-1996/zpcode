document.addEventListener('DOMContentLoaded', () => {
    const gridContainer = document.getElementById('grid-container');
    const tileContainer = document.getElementById('tile-container');
    const scoreElement = document.getElementById('score');
    const gameOverElement = document.getElementById('game-over');
    const newGameButton = document.getElementById('new-game-button');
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
        const newTile1 = addRandomTile();
        const newTile2 = addRandomTile();
        updateDisplay({ newTiles: [newTile1, newTile2] });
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
    function updateDisplay(animationData = {}) {
        const { newTiles = [], mergedTiles = [] } = animationData;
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

                    // Add animation classes
                    if (newTiles.some(pos => pos.r === r && pos.c === c)) {
                        tile.classList.add('tile-new');
                    }
                    if (mergedTiles.some(pos => pos.r === r && pos.c === c)) {
                        tile.classList.add('tile-merged');
                    }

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
            const pos = emptyCells[Math.floor(Math.random() * emptyCells.length)];
            grid[pos.r][pos.c] = Math.random() < 0.9 ? 2 : 4;
            return pos;
        }
        return null;
    }

    // --- Movement Logic ---
    async function handleInput(e) {
        if (isGameOver) return;

        let moved = false;
        let animationData = { mergedTiles: [] };

        switch (e.key) {
            case 'ArrowUp':
                ({ moved, mergedTiles: animationData.mergedTiles } = moveUp());
                break;
            case 'ArrowDown':
                ({ moved, mergedTiles: animationData.mergedTiles } = moveDown());
                break;
            case 'ArrowLeft':
                ({ moved, mergedTiles: animationData.mergedTiles } = moveLeft());
                break;
            case 'ArrowRight':
                ({ moved, mergedTiles: animationData.mergedTiles } = moveRight());
                break;
            default:
                return;
        }

        if (moved) {
            const newTile = addRandomTile();
            if (newTile) {
                animationData.newTiles = [newTile];
            }
            updateDisplay(animationData);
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
        const mergedTilesInRow = [];
        for (let i = 0; i < gridSize - 1; i++) {
            if (row[i] !== 0 && row[i] === row[i + 1]) {
                row[i] *= 2;
                score += row[i];
                row[i + 1] = 0;
                mergedTilesInRow.push(i);
            }
        }
        return { row, mergedTilesInRow };
    }

    function moveLeft() {
        let moved = false;
        const mergedTiles = [];
        for (let r = 0; r < gridSize; r++) {
            const originalRow = [...grid[r]];
            let row = slide(grid[r]);
            const { row: combinedRow, mergedTilesInRow } = combine(row);
            row = slide(combinedRow);

            mergedTilesInRow.forEach(c => mergedTiles.push({ r, c }));

            grid[r] = row;
            if (JSON.stringify(originalRow) !== JSON.stringify(grid[r])) {
                moved = true;
            }
        }
        return { moved, mergedTiles };
    }

    function moveRight() {
        let moved = false;
        const mergedTiles = [];
        for (let r = 0; r < gridSize; r++) {
            const originalRow = [...grid[r]];
            let row = grid[r].reverse();
            row = slide(row);
            const { row: combinedRow, mergedTilesInRow } = combine(row);
            row = slide(combinedRow);

            mergedTilesInRow.forEach(c => mergedTiles.push({ r, c: gridSize - 1 - c }));

            grid[r] = row.reverse();
            if (JSON.stringify(originalRow) !== JSON.stringify(grid[r])) {
                moved = true;
            }
        }
        return { moved, mergedTiles };
    }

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
        let { moved, mergedTiles } = moveLeft();
        transpose();
        // Remap coordinates after transpose
        mergedTiles = mergedTiles.map(({r, c}) => ({ r: c, c: r }));
        return { moved, mergedTiles };
    }

    function moveDown() {
        transpose();
        let { moved, mergedTiles } = moveRight();
        transpose();
        // Remap coordinates after transpose
        mergedTiles = mergedTiles.map(({r, c}) => ({ r: c, c: r }));
        return { moved, mergedTiles };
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
    newGameButton.addEventListener('click', startGame);

    // --- Start Game ---
    startGame();
});
