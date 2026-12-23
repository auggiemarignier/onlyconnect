import { test } from "node:test";
import assert from "node:assert/strict";
import { allQuestionsAnswered, createClue, createMissingVowels, progress, removeVowels, scrambleSpaces } from "../missingVowels.js";

const roundData = {
    categories: [
        {
            name: "British quiz shows",
            phrases: [
                "Only Connect",
                "Mastermind",
                "University Challenge",
                "The Wheel"
            ]
        },
        {
            name: "Chemical elements",
            phrases: [
                "Hydrogen",
                "Gold",
                "Nitrogen",
                "Argon"
            ]
        }
    ],
}

test("Vowels removed from string", () => {
    const string = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

    assert.equal(removeVowels(string), "BCDFGHJKLMNPQRSTVWXYZ");
});

test("Characters are converted to uppercase and vowels removed", () => {
    const string = "abcdefghijklmnopqrstuvwxyz";

    assert.equal(removeVowels(string), "BCDFGHJKLMNPQRSTVWXYZ");
});

test("White space is moved from string", () => {
    const string = "spaces are in the way      here";

    assert.equal(removeVowels(string), "SPCSRNTHWYHR");
});

test("Not just the first instance of the vowel is removed", () => {
    const string = "This phrase has lots of repeated vowels boo";

    assert.equal(removeVowels(string), "THSPHRSHSLTSFRPTDVWLSB");
});

test("Special characters removed removed", () => {
    for (const character of ",./<>?;':|[]{}!@£$%^&*()-=_+`~§±") {
        assert.equal(removeVowels(character), "")
    }
})

test("Scrambling spaces preserves the consonants", () => {
    const string = "NVWLSNTHSPHRS"
    const scrambled = scrambleSpaces(string);

    assert.equal(scrambled.replaceAll(" ", ""), string);
});

test("White space is inserted somewhere", () => {
    const string = "THISLONGSTRINGSHOULDHAVESPACESSOMEWHERE"
    const scrambled = scrambleSpaces(string);

    assert.ok(scrambled.includes(" "));
});

test("Generate clue from current round", () => {
    const round = createMissingVowels(roundData);

    round.categoryIdx = 1;
    round.phraseIdx = 2;
    createClue(round);

    assert.ok(round.currentClue.includes(" "));
    assert.equal(round.currentClue.replaceAll(" ", ""), "NTRGN")
});

test("First clue is generated on initialisation of round", () => {
    const round = createMissingVowels(roundData);
    assert.equal(round.currentClue.replaceAll(" ", ""), "NLYCNNCT")
});

test("Progress to next category when no phrases left in category", () => {
    const round = createMissingVowels(roundData);
    round.phraseIdx = 3;
    round.phase = "playing";

    progress(round);

    assert.equal(round.categoryIdx, 1);
    assert.equal(round.phraseIdx, 0);
    assert.equal(round.currentClue.replaceAll(" ", ""), "HYDRGN")
});

test("Progress to the next phrase when phrases left in category", () => {
    const round = createMissingVowels(roundData);
    round.phase = "playing";

    progress(round);

    assert.equal(round.categoryIdx, 0);
    assert.equal(round.phraseIdx, 1);
    assert.equal(round.currentClue.replaceAll(" ", ""), "MSTRMND")
});

test("All questions answered", () => {
    const round = createMissingVowels(roundData);
    round.phase = "playing"
    round.phraseIdx = 3;
    round.categoryIdx = roundData.categories.length - 1;

    assert.ok(allQuestionsAnswered(round));
})
