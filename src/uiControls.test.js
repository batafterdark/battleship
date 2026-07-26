import Gameboard from "./Gameboard.js";
import {
    canAttackCell,
    resolveAttackTarget,
    shouldProcessPlacement,
} from "./uiControls.js";

describe("placement and battle phase behavior", () => {
    test("placement should not trigger attacks on the opponent board", () => {
        const playerBoard = new Gameboard();
        const opponentBoard = new Gameboard();

        playerBoard.placeShip(2, [
            [0, 1],
            [0, 2],
        ]);

        expect(playerBoard.receiveAttack([0, 9])).toBe("miss");
        expect(opponentBoard.receiveAttack([0, 9])).toBe("miss");
    });

    test("battle should target the opponent board and report hit or miss", () => {
        const playerBoard = new Gameboard();
        const opponentBoard = new Gameboard();

        opponentBoard.placeShip(2, [
            [0, 1],
            [0, 2],
        ]);

        expect(opponentBoard.receiveAttack([0, 1])).toBe("hit");
        expect(playerBoard.receiveAttack([0, 1])).toBe("miss");
    });

    test("a full fleet should end the game only after battle has started", () => {
        const playerBoard = new Gameboard();
        const opponentBoard = new Gameboard();

        opponentBoard.placeShip(2, [
            [0, 1],
            [0, 2],
        ]);

        expect(opponentBoard.allSunk()).toBe(false);
        opponentBoard.receiveAttack([0, 1]);
        opponentBoard.receiveAttack([0, 2]);
        expect(opponentBoard.allSunk()).toBe(true);
        expect(playerBoard.allSunk()).toBe(false);
    });

    test("battle should resolve attacks against the opponent board for the active player", () => {
        const player1Board = { name: "player1" };
        const player2Board = { name: "player2" };

        expect(
            resolveAttackTarget("player1", player1Board, player2Board),
        ).toEqual({
            attackingGridID: "oppBoard",
            targetGridID: "oppBoard",
            targetBoard: player2Board,
        });

        expect(
            resolveAttackTarget("player2", player1Board, player2Board),
        ).toEqual({
            attackingGridID: "userBoard",
            targetGridID: "userBoard",
            targetBoard: player1Board,
        });
    });

    test("battle phase should block placement logic on active grids", () => {
        const battleGrid = {
            dataset: { phase: "battle" },
            classList: {
                contains: (className) => className === "activeBoard",
            },
        };
        const placementGrid = {
            dataset: { phase: "placement" },
            classList: {
                contains: (className) => className === "activeBoard",
            },
        };

        expect(shouldProcessPlacement(battleGrid)).toBe(false);
        expect(shouldProcessPlacement(placementGrid)).toBe(true);
    });

    test("already-targeted cells should not accept another attack", () => {
        const hitCell = {
            classList: {
                contains: (className) => className === "hitShot",
            },
        };
        const missCell = {
            classList: {
                contains: (className) => className === "missedShot",
            },
        };
        const freshCell = {
            classList: {
                contains: () => false,
            },
        };

        expect(canAttackCell(hitCell)).toBe(false);
        expect(canAttackCell(missCell)).toBe(false);
        expect(canAttackCell(freshCell)).toBe(true);
    });
});
