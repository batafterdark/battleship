export default function populateGrids(divID) {
    const div = document.getElementById(divID);
    for (let i = 0; i < 10; i++) {
        for (let j = 0; j < 10; j++) {
            const cell = document.createElement("div");
            cell.classList.add("gridCell");
            div.appendChild(cell);
            cell.id = `[${i},${j}]`;
        }
    }
}
