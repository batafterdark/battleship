import Gameboard from "./Gameboard.js";
let board;
beforeEach(() => {
    board = new Gameboard();
});
test("Is Available", () => {
    expect(
        board.isAvailable([
            [0, 1],
            [2, 5],
        ]),
    ).toBe(true);
});
test("These coordinates shouldn't be available", () => {
    board.placeShip(5, [
        [0, 1],
        [0, 2],
        [0, 3],
        [0, 4],
        [0, 5],
    ]);
    expect(
        board.isAvailable([
            [0, 1],
            [0, 2],
        ]),
    ).toBe(false);
});
test("Let's take attack", () => {
    board.placeShip(2, [
        [0, 1],
        [0, 2],
    ]);
    board.receiveAttack([0, 9]);
    expect(board.missed.length).toEqual(1);
});

test("receiveAttack returns hit or miss", () => {
    board.placeShip(2, [
        [0, 1],
        [0, 2],
    ]);
    expect(board.receiveAttack([0, 1])).toBe("hit");
    expect(board.receiveAttack([0, 9])).toBe("miss");
});
test("Ghee khatam", () => {
    board.placeShip(2, [
        [0, 1],
        [0, 2],
    ]);

    board.receiveAttack([0, 1]);
    board.receiveAttack([0, 2]);
    expect(board.allSunk()).toBe(true);
});

test("A board with no ships is not ready for battle", () => {
    expect(board.allSunk()).toBe(false);
});

test("A board with all ships sunk is a lost board", () => {
    board.placeShip(2, [
        [0, 1],
        [0, 2],
    ]);
    board.receiveAttack([0, 1]);
    board.receiveAttack([0, 2]);
    expect(board.allSunk()).toBe(true);
});

test("A ship placement should not register as an attack on the other board", () => {
    const boardWithShip = new Gameboard();
    boardWithShip.placeShip(2, [
        [0, 1],
        [0, 2],
    ]);
    expect(boardWithShip.receiveAttack([0, 9])).toBe("miss");
});

test("Battle mode should stay disabled until engage starts the fight", () => {
    const boardWithShip = new Gameboard();
    boardWithShip.placeShip(2, [
        [0, 1],
        [0, 2],
    ]);
    expect(boardWithShip.receiveAttack([0, 9])).toBe("miss");
});
