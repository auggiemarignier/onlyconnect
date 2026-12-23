export function removeVowels(string) {
    /** Removes vowels and normalises to upper case. 
     * 
     * Numbers should be written in words.
     * This is not enforced at the moment, in which case numbers appear as numbers.
     * Some basic special characters are removed but this is not extensive.
    */
    return string.toUpperCase().replace(/[AEIOU,./<>?;':\"|[\]{}!@£$%^&*()-=_+`~§±\s]/g, "");
}

export function scrambleSpaces(spacelessString) {
    const minChunkSize = 1;
    const maxChunkSize = 4;

    const chunks = [];
    let n = 0;
    while (n < spacelessString.length) {
        let chunkSize = minChunkSize + Math.floor(Math.random() * maxChunkSize)
        chunks.push(spacelessString.slice(n, n + chunkSize));
        n += chunkSize;
    }

    return chunks.join(" ");
}

function processPhrase(phrase) {
    return scrambleSpaces(
        removeVowels(
            phrase
        )
    );
};

export function createMissingVowels(roundData) {
    const firstPhrase = roundData.categories[0].phrases[0];
    return {
        ...roundData,
        categoryIdx: 0,
        phraseIdx: 0,
        currentClue: processPhrase(firstPhrase),
        pointsAssigned: false,
        phase: "introducingCategory",
        teamsWrong: new Set()
    };
};

export function getCurrentCategory(round) {
    return round.categories[round.categoryIdx];
}

export function getCurrentPhrase(round) {
    return getCurrentCategory(round).phrases[round.phraseIdx];
};

export function createClue(round) {
    round.currentClue = processPhrase(
        getCurrentPhrase(
            round
        )
    );
};

export function progress(round) {
    if (allQuestionsAnswered(round)) {
        round.phase = "complete";
        return;
    }
    if (round.phase === "introducingCategory") {
        round.phase = "playing";
        return
    }

    const currentCategory = getCurrentCategory(round);
    if (toNextCategory(round.phraseIdx, currentCategory)) {
        round.categoryIdx++;
        round.phase = "introducingCategory";
    }

    round.phraseIdx = (round.phraseIdx + 1) % currentCategory.phrases.length;
    createClue(round);
    round.pointsAssigned = false;
    round.teamsWrong.clear();
};

export function markTeamWrong(team, round) {
    round.teamsWrong.add(team.name);
}

export function allQuestionsAnswered(round) {
    return round.categoryIdx === round.categories.length - 1
        && round.phraseIdx === round.categories.at(-1).phrases.length - 1;
}

function toNextCategory(phraseIdx, currentCategory) {
    return phraseIdx === currentCategory.phrases.length - 1;
}