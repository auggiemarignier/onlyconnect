import {
    awardPoints,
    finishQuestion,
    resetGameState,
    revealNextClue,
    selectQuestion,
} from "./game.js";

import {
    displayQuestion,
    displayAnswer,
    displayScoreBoard,
    initialiseScoreboard,
    disableAssignPointsButtons,
    displayScreen,
    initialiseQuestionSelection,
    displaySelection,
} from "./ui.js"

console.log("Only Connect has started!");

const teams = {
    teamA: {
        name: "The Mathematicians",
        score: 0
    },
    teamB: {
        name: "The Scientists",
        score: 0
    }
}

async function loadQuestions() {
    const response = await fetch("./data/connections.json");

    if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status}`);
    }

    return await response.json();
}

const questions = await loadQuestions();

const gameState = {
    teams: teams,
    questions: questions,
    currentQuestion: null,
    playedQuestions: new Set(),
    activeTeam: "teamA",
    screen: "selection"
}

function render() {
    displayScreen(gameState.screen);
    displaySelection(gameState);
    displayQuestion(gameState.currentQuestion);
    displayAnswer(gameState.currentQuestion);
    displayScoreBoard(gameState.teams);
    disableAssignPointsButtons(gameState.currentQuestion);
}

document.getElementById("revealClue").addEventListener(
    "click",
    () => {
        revealNextClue(gameState.currentQuestion);
        displayQuestion(gameState.currentQuestion);
        disableAssignPointsButtons(gameState.currentQuestion);
    }
);
document.getElementById("revealAnswer").addEventListener(
    "click",
    () => {
        gameState.currentQuestion.answerRevealed = true;
        displayAnswer(gameState.currentQuestion);
    }
)
document.getElementById("reset").addEventListener(
    "click",
    () => {
        resetGameState(gameState);
        render();
    }
);
document.getElementById("finishQuestion").addEventListener(
    "click",
    () => {
        finishQuestion(gameState)
        render();
    }
)

initialiseScoreboard(teams, team => {
    awardPoints(team, gameState.currentQuestion);
    render();
});
initialiseQuestionSelection(gameState.questions, id => {
    selectQuestion(gameState, id);
    render();
})

render();