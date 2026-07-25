import Ship from "./Battleship.js";
const ship = new Ship(5);
test("testing the sunk function", () => {
    expect(ship.isSunk()).toBe(false);
});
ship.hit();
test("testing size and shi", () => {
    expect(ship.hitNum).toEqual(1);
});
