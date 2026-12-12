import {
    awardPoints,
    resetGameState,
    revealNextClue,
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

function createQuestion(questionData) {
    return {
        ...questionData,
        nCluesRevealed: 0,
        answerRevealed: false,
        pointsAssigned: false,
    }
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
document.getElementById("next").addEventListener(
    "click",
    () => {
        gameState.playedQuestions.add(gameState.currentQuestion["id"]);
        gameState.screen = "selection";
        render();
    }
)

initialiseScoreboard(teams, team => {
    awardPoints(team, gameState.currentQuestion);
    render();
});
initialiseQuestionSelection(gameState.questions, id => {
    let idx = 0;
    for (const [qIdx, question] of Object.entries(gameState.questions)) {
        if (question.id === id) {
            idx = qIdx;
        }
    }
    gameState.currentQuestion = createQuestion(questions[idx]);
    gameState.screen = "question";
    render();
})

render();