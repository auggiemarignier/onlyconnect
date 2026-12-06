import {
    awardPoints,
    resetQuestion,
    revealNextClue,
} from "./game.js";

import {
    displayQuestion,
    displayAnswer,
    displayScoreBoard,
    initialiseScoreboard,
    disableAssignPointsButtons,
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
        resetQuestion(question);
        displayQuestion(question);
        displayAnswer(question);
    }
);
document.getElementById("next").addEventListener(
    "click",
    () => {
        questionIdx += 1;
        if (questionIdx >= questions.length) {
            console.log("end of round");
            questionIdx = 0;
            return;
        }
        question = createQuestion(questions[questionIdx]);
        displayQuestion(question);
        displayAnswer(question);
        disableAssignPointsButtons(question);
    }
)

initialiseScoreboard(teams, team => {
    awardPoints(team, question);
    displayScoreBoard(teams);
    disableAssignPointsButtons(question);
});

displayQuestion(question);
displayAnswer(question);
displayScoreBoard(teams);