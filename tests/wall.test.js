import { test } from "node:test";
import assert from "node:assert/strict";

import { setsEqual, shuffle, createWall, selectClue, identifyMatchingGroup, isWallSolved, handleClueSelection } from "../wall.js";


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