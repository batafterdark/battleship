import Ship from "./Battleship.js";
export default class Gameboard {
    shipNum = 1;
    ships = {};
    board = [
        [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    ];
    missed = [];

    normalizePlacementInput(coordinates, size, axis) {
        if (typeof coordinates === "number") {
            return {
                coordinates: size,
                size: coordinates,
                axis: axis ?? "x",
            };
        }

        if (Array.isArray(coordinates) && Array.isArray(coordinates[0])) {
            return {
                coordinates,
                size: size ?? coordinates.length,
                axis: axis ?? "x",
            };
        }

        return { coordinates, size, axis: axis ?? "x" };
    }

    isAvailable(coordinates, size, axis) {
        const {
            coordinates: placement,
            size: placementSize,
            axis: placementAxis,
        } = this.normalizePlacementInput(coordinates, size, axis);

        if (Array.isArray(placement[0])) {
            for (const [row, col] of placement) {
                if (row < 0 || row >= 10 || col < 0 || col >= 10) {
                    return false;
                }
                if (this.board[row][col] !== 0) {
                    return false;
                }
            }
            return true;
        }

        const [row, col] = placement;
        if (placementAxis === "y") {
            if (row + placementSize > 10) {
                return false;
            }
        } else {
            if (col + placementSize > 10) {
                return false;
            }
        }
        for (let i = 0; i < placementSize; i++) {
            const cell =
                placementAxis === "y"
                    ? this.board[row + i][col]
                    : this.board[row][col + i];

            if (cell !== 0) {
                return false;
            }
        }
        return true;
    }

    placeShip(coordinates, size, axis) {
        const {
            coordinates: placement,
            size: placementSize,
            axis: placementAxis,
        } = this.normalizePlacementInput(coordinates, size, axis);
        const ship = new Ship(placementSize);
        this.ships[this.shipNum] = ship;

        if (Array.isArray(placement[0])) {
            placement.forEach(([row, col]) => {
                this.board[row][col] = this.shipNum;
            });
        } else {
            let [row, col] = placement;
            for (let i = 0; i < placementSize; i++) {
                if (placementAxis === "y") {
                    this.board[row + i][col] = this.shipNum;
                } else {
                    this.board[row][col + i] = this.shipNum;
                }
            }
        }
        this.shipNum++;
    }

    receiveAttack(coordinate) {
        const [row, col] = coordinate;
        if (this.board[row][col] === 0) {
            this.missed.push(coordinate);
            return "miss";
        }
        const shipNumber = this.board[row][col];
        const shipToHit = this.ships[shipNumber];
        shipToHit.hit();
        return "hit";
    }

    allSunk() {
        const arr = Object.values(this.ships);
        if (arr.length === 0) {
            return false;
        }
        for (const ship of arr) {
            if (ship.sunk != true) {
                return false;
            }
        }
        return true;
    }
}
