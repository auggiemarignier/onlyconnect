import {
    getVisibleGroups,
    isWallSolved,
    hasNoMoreLives,
    hasNoTimeRemaining
} from "./wall.js"

import {
    formatTime
} from "./timer.js"

export function displayWall(wall, onClueSelect) {
    const wallContainer = document.getElementById("wall");
    wallContainer.replaceChildren();

    displayGroups(wall, wallContainer);

    if (wall.phase == "solving" || wall.phase == "frozen") {
        displayRemainingClues(wall, wallContainer, onClueSelect);
    }

    document.getElementById("finishWallQuestion").hidden = (wall.phase !== "solving" && !wall.pointsAssigned);
    document.getElementById("solveWall").hidden = wall.phase !== "frozen"
    document.getElementById("revealWallConnection").hidden = wall.phase !== "connections";
    
    disableOpposingTeamPointsAssignment(wall);
    
    displayLives(wall);
    displayWallMessage(wall);
    displayRemainingTime(wall);
}

function displayGroups(wall, container) {
    const solvedColours = [
        "#561c12",
        "#549855",
        "#d9d31f",
        "#8b8ee0"
    ]
    const groups = getVisibleGroups(wall);
    groups.forEach(groupIdx => {
        const group = wall.groups[groupIdx];
        for (const clue of group.clues) {
            const tile = document.createElement("button");
            tile.disabled = true;
            tile.className = "wallTile";
            tile.textContent = clue;
            tile.classList.toggle("solved", true);
            tile.style.background = solvedColours[groupIdx];
            container.appendChild(tile);
        }
    });
}

function displayRemainingClues(wall, container, onClueSelect) {
    for (const [clueIdx, clue] of wall.clues.entries()) {
        const tile = document.createElement("button");
        tile.disabled = false;
        tile.className = "wallTile";
        tile.textContent = clue;
        tile.addEventListener("click", () => {
            onClueSelect(clueIdx);
        });
        tile.classList.toggle("selected", wall.selectedClues.has(clue));
        container.appendChild(tile);
    }
}

function displayLives(wall) {
    document.getElementById("lives").textContent = `Lives: ${wall.lives}/3`
}

function displayWallMessage(wall) {
    let message;
    if (isWallSolved(wall)) {
        message = "Wall Solved!";
    } else if (hasNoMoreLives(wall)) {
        message = "Wall Frozen: No More Lives...";
    } else if (hasNoTimeRemaining(wall)) {
        message = "Wall Frozen: Out Of Time...";
    } else if (wall.phase === "frozen") {  // e.g. manually
        message = "Wall Frozen...";
    } else if (wall.phase === "connections") {
        message = "Connections";
    } else if (wall.phase === "complete") {
        message = "Wall Complete";
    } else {
        message = `Select ${4 - wall.selectedClues.size} clues`;
    }
    document.getElementById("wallMessage").textContent = message;
}

function displayRemainingTime(wall) {
    document.getElementById("time").textContent = `Time Remaining: ${formatTime(wall.timeRemaining)}`;
}

export function revealNextAnswer(wall) {
    if (wall.phase !== "connections") {
        return;
    }
    
    document.getElementById("revealWallConnection").hidden = true;
    document.getElementById("wallConnectionAnswer").hidden = false;
    const groupInds = getVisibleGroups(wall);
    const answer = wall.groups[groupInds[wall.nRevealed]].answer
    document.getElementById("wallConnection").textContent = `${answer}`;

}

function disableOpposingTeamPointsAssignment(wall) {
    /** TBD: This gets overwritten by disableAssignPointsButtons immediately. */
    const buttons = document.querySelectorAll(".assignPointsButton");
    for (const button of buttons) {
        if (!button.id.includes(wall.team)) {
                button.disabled = true;
            }
        }
}