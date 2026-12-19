function shuffle(array) {
    const result = [...array];

    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [result[i], result[j]] = [result[j], result[i]];
    }

    return result;
}

function createWall(wallData) {
    return {
        ...wallData,
        clues: shuffle(
            wallData.groups.flatMap(group => group.clues)
        ),
        selectedClues: new Set(),
        solvedGroups: new Set()
    };
}

function setsEqual(a, b) {
    return a.size == b.size
        && [...a].every(value => b.has(value));
}

function selectClue(wall, i) {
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
    if (wall.selectedClues.size < 4) {
        return;
    }

    const matchIdx = identifyMatchingGroup(wall);
    if (matchIdx !== -1) {
        wall.solvedGroups.add(matchIdx);
        wall.clues = wall.clues.filter(clue =>
            // identifies clues that are NOT in the group
            !wall.groups[matchIdx].clues.includes(clue)
        )
    }
    wall.selectedClues.clear();
}

function isWallSolved(wall) {
    return (wall.solvedGroups.size === wall.groups.length);
}

export {
    shuffle,
    createWall,
    setsEqual,
    selectClue,
    identifyMatchingGroup,
    handleClueSelection,
    isWallSolved
};