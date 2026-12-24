import { createMissingVowels } from "./missingVowels.js";
import { createWall, getWallPoints } from "./wall.js";

export function pointsAvailable(phase, nCluesRevealed, bonus = 1) {
    if (phase === "offeringBonus") {
        return bonus;
    }
    const pointsMapping = { 0: 0, 1: 5, 2: 3, 3: 2, 4: 1 };
    return pointsMapping[nCluesRevealed];
}

export function canAwardPoints(question, roundId) {
    switch (roundId) {
        case "connections":
        case "sequences":
            return question !== null
                && question.nCluesRevealed > 0
                && !question.pointsAssigned;
        case "wall":
            return question.phase == "complete"
                && !question.pointsAssigned;
        case "missingVowels":
            return !question.pointsAssigned
                && question.phase === "playing";
        default:
            return false;
    }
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

function getQuestionScore(question, roundId) {
    switch (roundId) {
        case "connections":
            return pointsAvailable(question.phase, question.nCluesRevealed, 1);
        case "sequences":
            return pointsAvailable(question.phase, question.nCluesRevealed, 2);
        case "wall":
            return getWallPoints(question);
        case "missingVowels":
            return 1;

        default:
            throw new Error(`Unsupported Round: ${roundId}.`)
    }
}

export function awardPoints(team, question, roundId) {

    if (!canAwardPoints(question, roundId)) {
        return;
    }
    team.score += getQuestionScore(question, roundId);
    question.pointsAssigned = true;
}

export function deductPoint(team, question, roundId) {
    if (roundId !== "missingVowels") {
        return;
    }
    if (!canAwardPoints(question, roundId)) {
        return;
    }
    team.score -= 1;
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
        phase: "playing"
    }
}

export function finishQuestion(gameState) {
    gameState.playedQuestions.add(gameState.currentQuestion["id"]);
    gameState.screen = allQuestionsAsked(gameState) ? "roundComplete" : "selection";
    switchTeams(gameState);
    gameState.currentQuestion = null;
}

export function selectQuestion(gameState, id) {
    const round = getCurrentRound(gameState)
    const questions = round.questions
    const questionData = questions.find(q => q.id === id)

    if (!questionData || gameState.playedQuestions.has(id)) {
        return;
    }

    switch (round.id) {
        case "connections":
        case "sequences":
            gameState.currentQuestion = createQuestion(questionData);
            gameState.screen = "question";
            break;
        case "wall":
            gameState.currentQuestion = createWall(questionData, gameState.activeTeam);
            gameState.screen = "wall";
            break;
        case "missingVowels":
            gameState.currentQuestion = createMissingVowels(questionData);
            gameState.screen = "missingVowels";
            break;
        default:
            throw new Error(`Unsupported Round: ${round.id}`);

    }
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

export function buzzIn(question) {
    if (question.phase !== "playing") {
        return;
    }

    question.phase = "buzzed";
}

export function offerBonus(question) {
    if (question.phase !== "buzzed") {
        return;
    }

    question.phase = "offeringBonus";
    question.nCluesRevealed = question.clues.length;
}