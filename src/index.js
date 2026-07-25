import "./styles.css";
import Player from "./Player.js";
import populateGrids from "./populateGrids.js";
import hoverAndStuff, {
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

populateGrids("userBoard");
populateGrids("oppBoard");

const advancePlacement = () => {
    placedPlayers += 1;

    if (placedPlayers === 1) {
        setBoardState("userBoard", false);
        setBoardState("oppBoard", true);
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
    document.getElementById("rest").textContent = "Player 1 turn";
});

document.getElementById("newGameButton")?.addEventListener("click", () => {
    window.location.reload();
});

const getBattleContext = () =>
    resolveAttackTarget(activePlayer, player1.gameboard, player2.gameboard);

["oppBoard", "userBoard"].forEach((gridID) => {
    attachBattleControls({
        attackingGridID: gridID,
        getAttackContext: () => getBattleContext(),
        onTurnChange: () => {
            if (!battleStarted) return;
            activePlayer = activePlayer === "player1" ? "player2" : "player1";
            setBoardState("userBoard", activePlayer === "player2");
            setBoardState("oppBoard", activePlayer === "player1");
            document.getElementById("oppBoard").dataset.phase = "battle";
            document.getElementById("userBoard").dataset.phase = "battle";
            document.getElementById("rest").textContent =
                `${activePlayer === "player1" ? "Player 1" : "Player 2"} turn`;
        },
        onGameOver: () => {
            battleStarted = false;
            setBoardState("userBoard", false);
            setBoardState("oppBoard", false);
            const winnerName =
                activePlayer === "player1" ? "Player 1" : "Player 2";
            document.getElementById("rest").textContent = `${winnerName} wins!`;

            const overlay = document.getElementById("gameOverOverlay");
            const message = document.getElementById("gameOverMessage");
            if (overlay && message) {
                message.textContent = `${winnerName} wins!`;
                overlay.classList.remove("hidden");
            }
        },
    });
});
