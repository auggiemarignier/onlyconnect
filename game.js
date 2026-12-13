export function pointsAvailable(nCluesRevealed) {
    const pointsMapping = { 0: 0, 1: 5, 2: 3, 3: 2, 4: 1 };
    return pointsMapping[nCluesRevealed];
}

export function canAwardPoints(question) {
    return question !== null
        && question.nCluesRevealed > 0
        && !question.pointsAssigned;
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
    if (!canAwardPoints(question)) {
        return;
    }
    team.score += pointsAvailable(question.nCluesRevealed);
    question.pointsAssigned = true;
}

function clearScores(teams) {
    for (const team of Object.values(teams)) {
        team.score = 0;
    }
}

export function resetGameState(gameState) {
    clearScores(gameState.teams);
    gameState.currentQuestion = null;
    gameState.playedQuestions = new Set();
    gameState.activeTeam = "teamA";
    gameState.screen = "selection";
    gameState.currentRoundIdx = 0;
}

function switchTeams(gameState) {
    const teamIds = Object.keys(gameState.teams);
    const currentIdx = teamIds.indexOf(gameState.activeTeam);
    const nextIdx = (currentIdx + 1) % teamIds.length;

    gameState.activeTeam = teamIds[nextIdx];
}

function createQuestion(questionData) {
    return {
        ...questionData,
        nCluesRevealed: 0,
        answerRevealed: false,
        pointsAssigned: false,
    }
}

export function finishQuestion(gameState) {
    gameState.playedQuestions.add(gameState.currentQuestion["id"]);
    gameState.screen = allQuestionsAsked(gameState) ? "roundComplete" : "selection";
    switchTeams(gameState);
    gameState.currentQuestion = null;
}

export function selectQuestion(gameState, id) {
    const questions = getCurrentRound(gameState).questions
    const questionData = questions.find(q => q.id === id)

    if (!questionData || gameState.playedQuestions.has(id)) {
        return;
    }

    gameState.currentQuestion = createQuestion(questionData);
    gameState.screen = "question";
}

function allQuestionsAsked(gameState) {
    const questions = getCurrentRound(gameState).questions
    return questions.every((q) => gameState.playedQuestions.has(q.id));
}

export function getCurrentRound(gameState) {
    return gameState.episode.rounds[gameState.currentRoundIdx];
}

export function nextRound(gameState) {
    if (gameState.currentRoundIdx < gameState.episode.rounds.length - 1) {
        gameState.currentRoundIdx += 1;
        gameState.screen = "selection";
        gameState.playedQuestions.clear();
    }
    else {
        console.log("Game over");
    }
}