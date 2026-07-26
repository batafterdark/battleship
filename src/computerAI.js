export function resolveModeSelection(value) {
    if (typeof value !== "string") return false;
    const normalized = value.trim().toLowerCase();
    if (normalized === "c" || normalized === "computer") return true;
    if (normalized === "p" || normalized === "player") return false;
    return false;
}

export function shouldUnlockBattle({ placedPlayers, computerMode }) {
    if (computerMode) {
        return placedPlayers >= 1;
    }
    return placedPlayers >= 2;
}

export function createComputerAI(options = {}) {
    const { random = Math.random } = options;
    const visited = new Set();
    const queue = [];
    const neighbors = [
        [0, -1],
        [0, 1],
        [-1, 0],
        [1, 0],
    ];

    const inBounds = (row, col) => row >= 0 && row < 10 && col >= 0 && col < 10;

    const generateRandomTarget = () => {
        let row = Math.floor(random() * 10);
        let col = Math.floor(random() * 10);

        while (visited.has(`${row},${col}`)) {
            row = Math.floor(random() * 10);
            col = Math.floor(random() * 10);
        }

        visited.add(`${row},${col}`);
        return [row, col];
    };

    const enqueueNeighbors = (row, col) => {
        neighbors.forEach(([deltaRow, deltaCol]) => {
            const nextRow = row + deltaRow;
            const nextCol = col + deltaCol;
            const key = `${nextRow},${nextCol}`;
            if (!inBounds(nextRow, nextCol) || visited.has(key)) return;
            visited.add(key);
            queue.push([nextRow, nextCol]);
        });
    };

    return {
        getNextTarget() {
            if (queue.length > 0) {
                return queue.shift();
            }
            return generateRandomTarget();
        },
        recordResult(coordinate, result) {
            const [row, col] = coordinate;
            if (result === "hit") {
                enqueueNeighbors(row, col);
            }
        },
        markTargeted(coordinate) {
            visited.add(`${coordinate[0]},${coordinate[1]}`);
        },
    };
}
