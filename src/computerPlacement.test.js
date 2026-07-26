import Gameboard from "./Gameboard.js";
import { shouldUnlockBattle } from "./computerAI.js";

function placeComputerShips(gameboard, ships, random = Math.random) {
    ships.forEach((ship) => {
        let placed = false;
        while (!placed) {
            const row = Math.floor(random() * 10);
            const col = Math.floor(random() * 10);
            const axis = random() > 0.5 ? "x" : "y";
            if (gameboard.isAvailable([row, col], ship.size, axis)) {
                gameboard.placeShip([row, col], ship.size, axis);
                placed = true;
            }
        }
    });
}

describe("computer random placement", () => {
    test("computer mode unlocks battle after the first placement", () => {
        expect(
            shouldUnlockBattle({ placedPlayers: 1, computerMode: true }),
        ).toBe(true);
    });

    test("player mode unlocks battle after the second placement", () => {
        expect(
            shouldUnlockBattle({ placedPlayers: 2, computerMode: false }),
        ).toBe(true);
    });

    test("places every ship on the board", () => {
        const board = new Gameboard();
        const ships = [
            { name: "Carrier", size: 5 },
            { name: "Battleship", size: 4 },
            { name: "Cruiser", size: 3 },
            { name: "Submarine", size: 3 },
            { name: "Destroyer", size: 2 },
        ];

        placeComputerShips(board, ships, () => 0.1);

        expect(Object.keys(board.ships)).toHaveLength(5);
    });
});
