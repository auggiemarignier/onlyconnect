import {
    awardPoints,
    clearScores,
    resetQuestion,
    revealNextClue,
} from "./game.js";

import {
    displayQuestion,
    displayAnswer,
    displayScoreBoard,
    initialiseScoreboard,
    disableAssignPointsButtons,
    disableNextQuestionButton,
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
let questionIdx = 0;
let question = createQuestion(questions[questionIdx]);

function render() {
    displayQuestion(question);
    displayAnswer(question);
    displayScoreBoard(teams);
    disableAssignPointsButtons(question);
    disableNextQuestionButton(questions, questionIdx);
}

document.getElementById("revealClue").addEventListener(
    "click",
    () => {
        revealNextClue(question);
        displayQuestion(question);
    }
);
document.getElementById("revealAnswer").addEventListener(
    "click",
    () => {
        question.answerRevealed = true;
        displayAnswer(question);
    }
)
document.getElementById("reset").addEventListener(
    "click",
    () => {
        clearScores(teams);
        questionIdx = 0;
        question = createQuestion(questions[questionIdx]);
        render();
    }
);
document.getElementById("next").addEventListener(
    "click",
    () => {
        questionIdx += 1;
        question = createQuestion(questions[questionIdx]);
        render();
    }
)

initialiseScoreboard(teams, team => {
    awardPoints(team, question);
    render();
});

displayQuestion(question);
displayAnswer(question);
displayScoreBoard(teams);