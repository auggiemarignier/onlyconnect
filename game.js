export function pointsAvailable(nCluesRevealed) {
    const pointsMapping = { 0: 0, 1: 5, 2: 3, 3: 2, 4: 1 };
    return pointsMapping[nCluesRevealed];
}

export function revealNextClue(question) {
    if (question.nCluesRevealed >= question.clues.length) {
        return null;
    }

    question.nCluesRevealed += 1;
    return question.clues.at(question.nCluesRevealed - 1);
}

export function getVisibleClues(question) {
    return question.clues.map(
        (clue, i) =>
            i < question.nCluesRevealed ? clue : "?"
    )
}

export function awardPoints(team, question) {
    if (question.nCluesRevealed === 0) {
        return null;
    }
    team.score += pointsAvailable(question.nCluesRevealed);
    question.pointsAssigned = true;
}

export function resetQuestion(question) {
    question.nCluesRevealed = 0;
    question.answerRevealed = false;
    question.pointsAssigned = false;
}

export function clearScores(teams) {
    for (const [teamId, team] of Object.entries(teams)) {
        team.score = 0;
    }
}