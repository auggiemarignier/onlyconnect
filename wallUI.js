import {
    isWallSolved
} from "./wall.js"


export function displayWall(wall, onClueSelect) {
    const solvedColours = [
        "#561c12",
        "#549855",
        "#d9d31f",
        "#8b8ee0"
    ]
    const wallContainer = document.getElementById("wall");
    wallContainer.replaceChildren();

    wall.solvedGroups.forEach(groupIdx => {
        const group = wall.groups[groupIdx];
        for (const clue of group.clues) {
            const tile = document.createElement("button");
            tile.disabled = true;
            tile.className = "wallTile";
            tile.textContent = clue;
            tile.classList.toggle("solved", true);
            tile.style.background = solvedColours[groupIdx];
            wallContainer.appendChild(tile);
        }
    });
    for (const [clueIdx, clue] of wall.clues.entries()) {
        const tile = document.createElement("button");
        tile.disabled = false;
        tile.className = "wallTile";
        tile.textContent = clue;
        tile.addEventListener("click", () => {
            onClueSelect(clueIdx);
        });
        tile.classList.toggle("selected", wall.selectedClues.has(clue));
        wallContainer.appendChild(tile);
    }

    const wallMessage = document.getElementById("wallMessage");
    wallMessage.textContent = isWallSolved(wall) ? "Wall Solved!" : `Select ${4 - wall.selectedClues.size} clues`;
}
