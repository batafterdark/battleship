export default function hoverAndStuff(
    ships,
    divID,
    gameboard,
    onPlacementComplete,
    isPlacementActive = divID === "userBoard",
) {
    const grid = document.getElementById(divID);
    if (!grid) return;

    let axis = "x";
    let currentShipIndex = 0;
    const status = document.getElementById("rest");

    const getCurrentShip = () => ships[currentShipIndex];

    const setThisBoardState = (isActive) => {
        grid.classList.toggle("activeBoard", isActive);
        grid.classList.toggle("inactiveBoard", !isActive);
    };

    const clearPreview = () => {
        grid.querySelectorAll(".justHovered").forEach((cell) => {
            cell.classList.remove("justHovered");
        });
    };

    const isActiveBoard = () => grid.classList.contains("activeBoard");

    const getCellByPosition = (row, col) => {
        return grid.querySelector(`[id="[${row},${col}]"]`);
    };

    const updateStatus = () => {
        if (!status) return;
        const ship = getCurrentShip();
        if (!ship) {
            status.textContent = "Fleet deployed";
            return;
        }
        status.textContent = `Deploy the ${ship.name}`;
    };

    const renderPreview = (row, col) => {
        const ship = getCurrentShip();
        if (!ship) return;
        if (gameboard.isAvailable([row, col], ship.size, axis) === false) {
            return;
        }
        for (let i = 0; i < ship.size; i++) {
            const targetCell =
                axis === "y"
                    ? getCellByPosition(row + i, col)
                    : getCellByPosition(row, col + i);

            targetCell?.classList.add("justHovered");
        }
    };

    setThisBoardState(isPlacementActive);

    grid.addEventListener("mouseover", (event) => {
        if (!shouldProcessPlacement(grid)) return;
        clearPreview();
        const cell = event.target.closest(".gridCell");
        if (!cell) return;
        const [row, col] = JSON.parse(cell.id);
        renderPreview(row, col);
    });

    grid.addEventListener("click", (event) => {
        if (!shouldProcessPlacement(grid)) return;

        const ship = getCurrentShip();
        if (!ship) return;

        const cell = event.target.closest(".gridCell");
        if (!cell) return;
        const [row, col] = JSON.parse(cell.id);
        if (gameboard.isAvailable([row, col], ship.size, axis) === false) {
            return;
        }

        gameboard.placeShip([row, col], ship.size, axis);
        for (let i = 0; i < ship.size; i++) {
            const targetCell =
                axis === "y"
                    ? getCellByPosition(row + i, col)
                    : getCellByPosition(row, col + i);

            targetCell?.classList.add("clickedCell");
        }

        clearPreview();
        currentShipIndex += 1;
        if (currentShipIndex >= ships.length) {
            setThisBoardState(false);
            clearPlacementHighlights(divID);
            onPlacementComplete?.();
        }
        updateStatus();
    });

    const axisChange = document.getElementById("rotate");
    axisChange?.addEventListener("click", () => {
        axis = axis === "x" ? "y" : "x";
        clearPreview();
    });

    updateStatus();
}
export function setBoardState(gridOrID, isActive) {
    const grid =
        typeof gridOrID === "string"
            ? document.getElementById(gridOrID)
            : gridOrID;
    if (!grid) return;
    grid.classList.toggle("activeBoard", isActive);
    grid.classList.toggle("inactiveBoard", !isActive);
}

export function shouldProcessPlacement(grid) {
    if (!grid) return false;
    return (
        grid.dataset?.phase !== "battle" &&
        grid.classList.contains("activeBoard")
    );
}

export function clearBoardHighlights(divID) {
    const grid = document.getElementById(divID);
    if (!grid) return;

    [".justHovered", ".clickedCell", ".hitShot", ".missedShot"].forEach(
        (className) => {
            grid.querySelectorAll(className).forEach((cell) => {
                cell.classList.remove(...className.split(".").filter(Boolean));
            });
        },
    );
}

export function clearPlacementHighlights(divID) {
    const grid = document.getElementById(divID);
    if (!grid) return;

    grid.querySelectorAll(".clickedCell").forEach((cell) => {
        cell.classList.remove("clickedCell");
        cell.classList.add("placementCell");
    });
}

export function canAttackCell(cell) {
    if (!cell) return false;
    return (
        !cell.classList.contains("hitShot") &&
        !cell.classList.contains("missedShot")
    );
}

export function resolveAttackTarget(activePlayer, player1Board, player2Board) {
    if (activePlayer === "player1") {
        return {
            attackingGridID: "oppBoard",
            targetGridID: "oppBoard",
            targetBoard: player2Board,
        };
    }

    return {
        attackingGridID: "userBoard",
        targetGridID: "userBoard",
        targetBoard: player1Board,
    };
}

export function applyAttack({
    targetGridID,
    targetBoard,
    row,
    col,
    onTurnChange,
    onGameOver,
}) {
    const targetGrid = document.getElementById(targetGridID);
    const targetCell = targetGrid?.querySelector(`[id="[${row},${col}]"`);

    if (!canAttackCell(targetCell)) {
        return null;
    }

    const result = targetBoard.receiveAttack([row, col]);
    targetCell?.classList.remove("placementCell");
    targetCell?.style.removeProperty("background-color");

    if (result === "miss") {
        targetCell?.classList.add("missedShot");
    } else if (result === "hit") {
        targetCell?.classList.add("hitShot");
    }

    if (targetBoard.allSunk()) {
        onGameOver?.();
        return result;
    }

    onTurnChange?.();
    return result;
}

export function attachBattleControls({
    attackingGridID,
    targetGridID,
    targetBoard,
    getAttackContext,
    onTurnChange,
    onGameOver,
}) {
    const attackingGrid = document.getElementById(attackingGridID);
    if (!attackingGrid) return;

    const makeAttack = (row, col) => {
        const context = getAttackContext?.() ?? {
            targetGridID,
            targetBoard,
        };
        const {
            targetGridID: currentTargetGridID,
            targetBoard: currentTargetBoard,
        } = context;

        applyAttack({
            targetGridID: currentTargetGridID,
            targetBoard: currentTargetBoard,
            row,
            col,
            onTurnChange,
            onGameOver,
        });
    };

    attackingGrid.addEventListener("click", (event) => {
        if (!attackingGrid.classList.contains("activeBoard")) return;
        if (attackingGrid.dataset.phase !== "battle") return;

        const cell = event.target.closest(".gridCell");
        if (!cell) return;
        if (!canAttackCell(cell)) return;
        const [row, col] = JSON.parse(cell.id);
        makeAttack(row, col);
    });
}
export function renderMissed(missedShots, divID) {
    const grid = document.getElementById(divID);
    if (!grid) return;

    missedShots.forEach((shot) => {
        const [row, col] = Array.isArray(shot) ? shot : JSON.parse(shot);
        const targetCell = grid.querySelector(`[id="[${row},${col}]"]`);
        targetCell?.classList.add("missedShot");
    });
}
