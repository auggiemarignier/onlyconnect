function shuffle(array) {
    const result = [...array];

    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [result[i], result[j]] = [result[j], result[i]];
    }

    return result;
}

function createWall(wallData, teamId) {
    return {
        ...wallData,
        team: teamId,
        clues: shuffle(
            wallData.groups.flatMap(group => group.clues)
        ),
        selectedClues: new Set(),
        solvedGroups: new Set(),
        lives: 3,
        timeRemaining: 180,
        phase: "solving",
        nRevealed: 0,
        connectionsFound: 0,
        pointsAssigned: false
    };
}

function setsEqual(a, b) {
    return a.size == b.size
        && [...a].every(value => b.has(value));
}

function selectClue(wall, i) {
    if (wall.phase !== "solving") {
        return;
    }
    if (i > wall.clues.length - 1) {
        return;
    }
    const clue = wall.clues[i];
    if (wall.selectedClues.has(clue)) {
        wall.selectedClues.delete(clue);
    } else {
        wall.selectedClues.add(clue);
    }
}

function identifyMatchingGroup(wall) {
    const selected = wall.selectedClues;
    return wall.groups.findIndex(
        group => setsEqual(new Set(group.clues), selected)
    );
}

function handleClueSelection(wall) {
    if (wall.phase !== "solving") {
        return;
    }
    if (wall.selectedClues.size < 4) {
        return;
    }

    const matchIdx = identifyMatchingGroup(wall);
    if (matchIdx !== -1) {
        handleMatch(wall, matchIdx);
    } else {
        handleMismatch(wall);
    }
    updatePhase(wall);
    wall.selectedClues.clear();
}

function handleMatch(wall, matchIdx) {
    wall.solvedGroups.add(matchIdx);
    wall.clues = wall.clues.filter(clue =>
        // identifies clues that are NOT in the group
        !wall.groups[matchIdx].clues.includes(clue)
    )

    if (wall.solvedGroups.size === 3) {
        const lastGroupIdx = getRemainingGroupIndices(wall)[0];
        handleMatch(wall, lastGroupIdx);
    }
}

function handleMismatch(wall) {
    if (wall.solvedGroups.size < 2) {
        return;
    }
    wall.lives -= 1;
}

function isWallSolved(wall) {
    return (wall.solvedGroups.size === wall.groups.length);
}

function hasNoMoreLives(wall) {
    return (wall.lives === 0);
}

function hasNoTimeRemaining(wall) {
    return (wall.timeRemaining <= 0);
}

function shouldFreezeWall(wall) {
    return (isWallSolved(wall) || hasNoMoreLives(wall) || hasNoTimeRemaining(wall));
}

function calculateScore(groupsFound, connectionsIdentified) {
    let score = groupsFound + connectionsIdentified;
    if (groupsFound === 4 && connectionsIdentified === 4) {
        score += 2;
    }
    return score;
}

function updatePhase(wall) {
    if (wall.phase === "solving" && shouldFreezeWall(wall)) {
        wall.phase = "frozen";
    }
};

function getRemainingGroupIndices(wall) {
    return wall.groups.map((_, i) => i).filter(i => !wall.solvedGroups.has(i));
}

function getVisibleGroups(wall) {
    if (wall.phase === "connections" || wall.phase === "complete") {
        return [
            ...wall.solvedGroups,
            ...getRemainingGroupIndices(wall)
        ];
    }

    return [...wall.solvedGroups];
}

function startWallConnectionsPhase(wall) {
    if (wall.phase !== "frozen") {
        return;
    }

    wall.phase = "connections";
}

function assessConnection(wall, isCorrect) {
    if (wall.phase !== "connections") {
        return;
    }

    if (isCorrect) {
        wall.connectionsFound++;
    }
    wall.nRevealed++;

    if (wall.nRevealed >= wall.groups.length) {
        wall.phase = "complete";
    }
}

function getWallPoints(wall) {
    return calculateScore(wall.solvedGroups.size, wall.connectionsFound);
}


export {
    shuffle,
    createWall,
    setsEqual,
    selectClue,
    identifyMatchingGroup,
    handleClueSelection,
    isWallSolved,
    hasNoMoreLives,
    hasNoTimeRemaining,
    shouldFreezeWall,
    calculateScore,
    updatePhase,
    getRemainingGroupIndices,
    getVisibleGroups,
    startWallConnectionsPhase,
    assessConnection,
    getWallPoints,
};