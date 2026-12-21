import { test } from "node:test";
import assert from "node:assert/strict";

import {
    setsEqual,
    shuffle,
    createWall,
    selectClue,
    identifyMatchingGroup,
    isWallSolved,
    handleClueSelection,
    shouldFreezeWall,
    calculateScore,
    updatePhase,
    getRemainingGroupIndices,
    getVisibleGroups,
    assessConnection,
} from "../wall.js";


const wallData = {
    id: 1,
    groups: [
        {
            clues: ["Mercury", "Venus", "Earth", "Mars"],
            answer: "Planets"
        },
        {
            clues: ["Fender", "Gibson", "Ibanez", "Yamaha"],
            answer: "Guitar manufacturers"
        },
        {
            clues: ["Hamlet", "Macbeth", "Othello", "King Lear"],
            answer: "Shakespeare tragedies"
        },
        {
            clues: ["North", "South", "East", "West"],
            answer: "Compass points"
        }
    ]
};

test("Sets with identical elements are equal", () => {
    const a = new Set(["a", "b"]);
    const b = new Set(["a", "b"]);

    assert.equal(setsEqual(a, b), true);
});

test("Sets with different elements are not equal", () => {
    const a = new Set(["a", "b"]);
    const b = new Set(["a", "c"]);

    assert.equal(setsEqual(a, b), false);
});

test("Sets with different sizes are not equal", () => {
    const a = new Set(["a", "b"]);
    const b = new Set(["a"]);

    assert.equal(setsEqual(a, b), false);
});

test("Shuffling preserves array length", () => {
    const arr = [1, 2, 3, 4];
    const shuffled = shuffle(arr);

    assert.equal(shuffled.length, arr.length);
});

test("Shuffling preserves array elements", () => {
    const arr = [1, 2, 3, 4];
    const shuffled = shuffle(arr);

    assert.deepEqual(
        [...shuffled].sort(),
        [...arr].sort()
    );
});

test("Shuffling does not modify original array", () => {
    const arr = [1, 2, 3, 4];
    const original = [...arr];
    const shuffled = shuffle(arr);

    assert.deepEqual(arr, original);
    assert.notEqual(shuffled, arr);
});

test("A new wall has 16 clues", () => {
    const wall = createWall(wallData);

    assert.equal(wall.clues.length, 16);
    assert.equal(wall.selectedClues.size, 0);
    assert.equal(wall.solvedGroups.size, 0);
});

test("A new wall has no selections or solved groups", () => {
    const wall = createWall(wallData);

    assert.equal(wall.selectedClues.size, 0);
    assert.equal(wall.solvedGroups.size, 0);
});

test("A new wall contains all the original clues", () => {
    const wall = createWall(wallData);

    const expected = wallData.groups.flatMap(
        group => group.clues
    );

    assert.deepEqual(
        new Set(wall.clues),
        new Set(expected)
    );
});

test("Selecting invalid clue index does nothing", () => {
    const wall = createWall(wallData);
    selectClue(wall, wall.clues.length * 2);
    assert.equal(wall.selectedClues.size, 0);
});

test("Selecting grouped clues returns the correct group index", () => {
    const wall = createWall(wallData);
    const groupChoice = 2

    for (const clue of wallData.groups[groupChoice].clues) {
        const idx = wall.clues.indexOf(clue);
        selectClue(wall, idx);
    }

    assert.equal(wall.selectedClues.size, 4);
    assert.equal(identifyMatchingGroup(wall), groupChoice);
});

test("Selecting ungrouped clues returns -1", () => {
    const wall = createWall(wallData);

    for (const group of wallData.groups) {
        const clue = group.clues[0];
        selectClue(wall, wall.clues.indexOf(clue));
    }

    assert.equal(wall.selectedClues.size, 4);
    assert.equal(identifyMatchingGroup(wall), -1);
});


test("Selecting a clue adds it to selectedClues", () => {
    const wall = createWall(wallData);

    const idx = 3;
    selectClue(wall, idx);

    assert.equal(wall.selectedClues.size, 1);
    assert.ok(wall.selectedClues.has(wall.clues[idx]));
});

test("Selecting a clue again removes it from selectedClues", () => {
    const wall = createWall(wallData);

    const idx = 3;
    selectClue(wall, idx);
    selectClue(wall, idx);

    assert.equal(wall.selectedClues.size, 0);
    assert.ok(!wall.selectedClues.has(wall.clues[idx]));
})

test("Fewer than four selected clues does not solve a group", () => {
    const wall = createWall(wallData);

    selectClue(wall, 0);
    selectClue(wall, 1);

    assert.equal(identifyMatchingGroup(wall), -1);

    handleClueSelection(wall);

    assert.equal(wall.selectedClues.size, 2);
    assert.equal(wall.solvedGroups.size, 0);
    assert.equal(wall.clues.length, 16);
});

test("Incorrect selection clears list of selectedClues", () => {
    const wall = createWall(wallData);

    for (const group of wallData.groups) {
        const clue = group.clues[0];
        selectClue(wall, wall.clues.indexOf(clue));
    }

    handleClueSelection(wall);

    assert.equal(wall.selectedClues.size, 0);
});

test("Correct selection records the solved group", () => {
    const wall = createWall(wallData);
    const groupChoice = 2

    for (const clue of wallData.groups[groupChoice].clues) {
        const idx = wall.clues.indexOf(clue);
        selectClue(wall, idx);
    }

    handleClueSelection(wall);

    assert.ok(wall.solvedGroups.has(groupChoice));
});

test("Correct selection clears list of selectedClues", () => {
    const wall = createWall(wallData);
    const groupChoice = 3

    for (const clue of wallData.groups[groupChoice].clues) {
        const idx = wall.clues.indexOf(clue);
        selectClue(wall, idx);
    }

    handleClueSelection(wall);

    assert.equal(wall.selectedClues.size, 0);
});

test("Correct selection removes exactly 4 clues", () => {
    const wall = createWall(wallData);
    const originalCluesLength = wall.clues.length
    const groupChoice = 0

    for (const clue of wallData.groups[groupChoice].clues) {
        const idx = wall.clues.indexOf(clue);
        selectClue(wall, idx);
    }

    handleClueSelection(wall);

    assert.equal(wall.clues.length, originalCluesLength - 4);
});

test("Clues from solved group not available for selection", () => {
    const wall = createWall(wallData);
    const groupChoice = 0

    for (const clue of wallData.groups[groupChoice].clues) {
        const idx = wall.clues.indexOf(clue);
        selectClue(wall, idx);
    }

    handleClueSelection(wall);

    for (const clue of wall.groups[groupChoice].clues) {
        assert.ok(wall.clues.indexOf(clue) === -1);
    }
});

test("Clues from unsolved groups remain available for selection", () => {
    const wall = createWall(wallData);
    const groupChoice = 2
    for (const clue of wallData.groups[groupChoice].clues) {
        const idx = wall.clues.indexOf(clue);
        selectClue(wall, idx);
    }
    handleClueSelection(wall);

    const remainingGroups = new Set([0, 1, 2, 3]);
    remainingGroups.delete(groupChoice);
    for (const groupIdx of remainingGroups) {
        for (const clue of wall.groups[groupIdx].clues) {
            assert.ok(wall.clues.indexOf(clue) !== -1);
        }
    }
});

test("Partially solved wall is not complete", () => {
    const wall = createWall(wallData);

    wall.solvedGroups.add(0);
    wall.solvedGroups.add(1);

    assert.ok(!isWallSolved(wall));
});

test("A wall is solved when all groups are found", () => {
    const wall = createWall(wallData);

    wall.solvedGroups.add(0);
    wall.solvedGroups.add(1);
    wall.solvedGroups.add(2);
    wall.solvedGroups.add(3);

    assert.ok(isWallSolved(wall));
});

test("Last group is implicitly found when 3 groups found", () => {
    const wall = createWall(wallData);
    for (const group of wallData.groups.slice(-3)) {
        for (const clue of group.clues) {
            selectClue(wall, wall.clues.indexOf(clue));
        }
        handleClueSelection(wall);
    }

    assert.deepEqual(wall.solvedGroups, new Set([0, 1, 2, 3]))
})

test("An entire wall can be solved", () => {
    const wall = createWall(wallData);

    for (const group of wallData.groups) {
        for (const clue of group.clues) {
            selectClue(wall, wall.clues.indexOf(clue));
        }
        handleClueSelection(wall);
    }

    assert.ok(isWallSolved(wall));
    assert.equal(wall.clues.length, 0);
    assert.equal(wall.selectedClues.size, 0);
    assert.equal(wall.solvedGroups.size, 4);
});

test("3 lives remain when less than two groups have been solved", () => {
    const wall = createWall(wallData);
    assert.equal(wall.lives, 3);

    wall.solvedGroups.add(0);
    assert.equal(wall.lives, 3);

    wall.solvedGroups.add(1);
    assert.equal(wall.lives, 3);
});

test("Lives decrease when two groups solved and incorrect group selected", () => {
    const wall = createWall(wallData);
    for (const group of wall.groups.slice(0, 2)) {
        for (const clue of group.clues) {
            selectClue(wall, wall.clues.indexOf(clue));
        }
        handleClueSelection(wall);
    }

    for (const livesRemaining of [2, 1]) {
        // select two clues from each of the remaining groups to ensure incorrect selection
        for (const group of wall.groups.slice(2)) {
            for (const clue of group.clues.slice(0, 2)) {
                selectClue(wall, wall.clues.indexOf(clue));
            }
            handleClueSelection(wall);
        }
        assert.equal(wall.lives, livesRemaining);
    }
});

test("Wall freezes when lives run out", () => {
    const wall = createWall(wallData);
    wall.lives = 0;
    updatePhase(wall);
    assert.equal(wall.phase, "frozen");
});

test("Wall freezes when time runs out", () => {
    const wall = createWall(wallData);
    wall.timeRemaining = 0;
    updatePhase(wall);
    assert.equal(wall.phase, "frozen");
});

test("Wall freezes when solved", () => {
    const wall = createWall(wallData);

    // solve the wall
    for (const group of wallData.groups) {
        for (const clue of group.clues) {
            selectClue(wall, wall.clues.indexOf(clue));
        }
        handleClueSelection(wall);
    }

    assert.equal(wall.phase, "frozen");
});

test("Clue selection does nothing when wall is frozen", () => {
    const wall = createWall(wallData);
    wall.phase = "frozen";

    selectClue(wall, 0);
    assert.equal(wall.selectedClues.size, 0);
});

test("Clue selection handling ignored when wall is frozen", () => {
    const wall = createWall(wallData);
    wall.phase = "frozen";

    handleClueSelection(wall);
    assert.equal(wall.solvedGroups.size, 0);
});

test("Score calculation", () => {
    assert.equal(calculateScore(0, 0), 0);
    assert.equal(calculateScore(0, 1), 1);
    assert.equal(calculateScore(0, 2), 2);
    assert.equal(calculateScore(0, 3), 3);
    assert.equal(calculateScore(0, 4), 4);
    assert.equal(calculateScore(1, 0), 1);
    assert.equal(calculateScore(1, 1), 2);
    assert.equal(calculateScore(1, 2), 3);
    assert.equal(calculateScore(1, 3), 4);
    assert.equal(calculateScore(1, 4), 5);
    assert.equal(calculateScore(2, 0), 2);
    assert.equal(calculateScore(2, 1), 3);
    assert.equal(calculateScore(2, 2), 4);
    assert.equal(calculateScore(2, 3), 5);
    assert.equal(calculateScore(2, 4), 6);
    assert.equal(calculateScore(3, 0), 3);
    assert.equal(calculateScore(3, 1), 4);
    assert.equal(calculateScore(3, 2), 5);
    assert.equal(calculateScore(3, 3), 6);
    assert.equal(calculateScore(3, 4), 7);
    assert.equal(calculateScore(4, 0), 4);
    assert.equal(calculateScore(4, 1), 5);
    assert.equal(calculateScore(4, 2), 6);
    assert.equal(calculateScore(4, 3), 7);
    assert.equal(calculateScore(4, 4), 10);
});

test("Get remaining group indices", () => {
    const wall = createWall(wallData);

    for (const clue of wallData.groups[1].clues) {
        selectClue(wall, wall.clues.indexOf(clue));
    }
    handleClueSelection(wall);
    assert.deepEqual(getRemainingGroupIndices(wall), [0, 2, 3])
});

test("Visible groups in solving phase are only those solved so far", () => {
    const wall = createWall(wallData);

    wall.solvedGroups.add(2);
    wall.solvedGroups.add(1);

    assert.deepEqual(getVisibleGroups(wall), [2, 1,]);
})

test("Visible groups in connections phase have solved groups in order", () => {
    const wall = createWall(wallData);
    wall.phase = "connections";

    wall.solvedGroups.add(2);
    wall.solvedGroups.add(1);

    assert.deepEqual(getVisibleGroups(wall), [2, 1, 0, 3]);
})

test("Correct assessment bumps counters", () => {
    const wall = createWall(wallData);
    wall.phase = "connections";
    assessConnection(wall, true);

    assert.equal(wall.connectionsFound, 1);
    assert.equal(wall.nRevealed, 1);
});

test("Incorrect assessment only bumps revealed counter", () => {
    const wall = createWall(wallData);
    wall.phase = "connections";
    assessConnection(wall, false);

    assert.equal(wall.connectionsFound, 0);
    assert.equal(wall.nRevealed, 1);
});

test("Phase changes after 4 assessments", () => {
    const wall = createWall(wallData);
    wall.phase = "connections";
    
    assessConnection(wall, true);
    assessConnection(wall, true);
    assessConnection(wall, false);
    assessConnection(wall, true);

    assert.equal(wall.connectionsFound, 3);
    assert.equal(wall.nRevealed, 4);

    assert.equal(wall.phase, "complete");
});