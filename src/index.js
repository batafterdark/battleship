import "./styles.css";
import Player from "./Player.js";
import populateGrids from "./populateGrids.js";
import {
    createComputerAI,
    resolveModeSelection,
    shouldUnlockBattle,
} from "./computerAI.js";
import hoverAndStuff, {
    applyAttack,
    attachBattleControls,
    clearPlacementHighlights,
    resolveAttackTarget,
    setBoardState,
} from "./uiControls.js";

const player1 = new Player();
const player2 = new Player();
const ships = [
    { name: "Carrier", size: 5 },
    { name: "Battleship", size: 4 },
    { name: "Cruiser", size: 3 },
    { name: "Submarine", size: 3 },
    { name: "Destroyer", size: 2 },
];

let activePlayer = "player1";
let battleStarted = false;
let battleReady = false;
let placedPlayers = 0;
const modePrompt = window.prompt(
    "Play against computer or real player? Type 'c' for computer or 'p' for player",
    "p",
);
const computerMode = resolveModeSelection(modePrompt);
const computerAI = computerMode ? createComputerAI() : null;

const placeComputerShips = (gameboard, fleet) => {
    fleet.forEach((ship) => {
        let placed = false;
        while (!placed) {
            const row = Math.floor(Math.random() * 10);
            const col = Math.floor(Math.random() * 10);
            const axis = Math.random() > 0.5 ? "x" : "y";
            if (gameboard.isAvailable([row, col], ship.size, axis)) {
                gameboard.placeShip([row, col], ship.size, axis);
                placed = true;
            }
        }
    });
};

populateGrids("userBoard");
populateGrids("oppBoard");

const advancePlacement = () => {
    placedPlayers += 1;

    if (placedPlayers === 1 && !computerMode) {
        setBoardState("userBoard", false);
        setBoardState("oppBoard", true);
        return;
    }

    if (!shouldUnlockBattle({ placedPlayers, computerMode })) {
        return;
    }

    battleReady = true;
    setBoardState("userBoard", false);
    setBoardState("oppBoard", false);
    document.getElementById("engage")?.classList.add("ready");
};

setBoardState("userBoard", true);
setBoardState("oppBoard", false);
document.getElementById("oppBoard").dataset.phase = "placement";
document.getElementById("userBoard").dataset.phase = "placement";

const clearBoardPreview = (boardID) => {
    const board = document.getElementById(boardID);
    board?.querySelectorAll(".justHovered").forEach((cell) => {
        cell.classList.remove("justHovered");
    });
};

clearBoardPreview("userBoard");
clearBoardPreview("oppBoard");

hoverAndStuff(ships, "userBoard", player1.gameboard, advancePlacement, true);
hoverAndStuff(ships, "oppBoard", player2.gameboard, advancePlacement, false);

if (computerMode) {
    placeComputerShips(player2.gameboard, ships);
}

document.getElementById("engage")?.addEventListener("click", () => {
    if (!battleReady) return;
    battleStarted = true;
    document.getElementById("oppBoard").dataset.phase = "battle";
    document.getElementById("userBoard").dataset.phase = "battle";
    clearPlacementHighlights("userBoard");
    clearPlacementHighlights("oppBoard");
    setBoardState("userBoard", false);
    setBoardState("oppBoard", true);
    document.getElementById("engage")?.classList.remove("ready");
    document.getElementById("rest").textContent = computerMode
        ? "Your turn"
        : "Player 1 turn";
});

document.getElementById("newGameButton")?.addEventListener("click", () => {
    window.location.reload();
});

const getBattleContext = () =>
    resolveAttackTarget(activePlayer, player1.gameboard, player2.gameboard);

const handleGameOver = () => {
    battleStarted = false;
    setBoardState("userBoard", false);
    setBoardState("oppBoard", false);
    const winnerName = activePlayer === "player1" ? "Player 1" : "Player 2";
    document.getElementById("rest").textContent = `${winnerName} wins!`;

    const overlay = document.getElementById("gameOverOverlay");
    const message = document.getElementById("gameOverMessage");
    if (overlay && message) {
        message.textContent = `${winnerName} wins!`;
        overlay.classList.remove("hidden");
    }
};

const handleTurnChange = () => {
    if (!battleStarted) return;

    activePlayer = activePlayer === "player1" ? "player2" : "player1";

    const isComputerTurn = computerMode && activePlayer === "player2";
    setBoardState("userBoard", activePlayer === "player2" && !isComputerTurn);
    setBoardState("oppBoard", activePlayer === "player1" || isComputerTurn);
    document.getElementById("oppBoard").dataset.phase = "battle";
    document.getElementById("userBoard").dataset.phase = "battle";

    if (computerMode && activePlayer === "player2") {
        window.setTimeout(() => {
            const [row, col] = computerAI.getNextTarget();
            const result = applyAttack({
                targetGridID: "userBoard",
                targetBoard: player1.gameboard,
                row,
                col,
                onTurnChange: handleTurnChange,
                onGameOver: handleGameOver,
            });
            computerAI.recordResult([row, col], result);
            document.getElementById("rest").textContent = "Computer turn";
        }, 600);
        document.getElementById("rest").textContent = "Computer turn";
        return;
    }

    document.getElementById("rest").textContent =
        activePlayer === "player1"
            ? computerMode
                ? "Your turn"
                : "Player 1 turn"
            : computerMode
              ? "Computer turn"
              : "Player 2 turn";
};

["oppBoard", "userBoard"].forEach((gridID) => {
    attachBattleControls({
        attackingGridID: gridID,
        getAttackContext: () => getBattleContext(),
        onTurnChange: handleTurnChange,
        onGameOver: handleGameOver,
    });
});
