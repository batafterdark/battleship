export default class Ship {
    constructor(size) {
        this.size = size;
        this.hitNum = 0;
        this.sunk = false;
    }
    hit() {
        this.hitNum++;
        this.sunk = this.isSunk();
    }
    isSunk() {
        if (this.hitNum === this.size) {
            return true;
        }
        return false;
    }
}
