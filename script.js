import { awardPoints } from "./game.js";

import {
    displayQuestion,
    displayAnswer,
    displayScoreBoard,
    initialiseScoreboard,
    disableAssignPointsButtons,
    initialiseNavigationButtons,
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
let question_idx = 1;
let question = createQuestion(questions[question_idx]);

initialiseNavigationButtons(question);

initialiseScoreboard(teams, team => {
    awardPoints(team, question);
    displayScoreBoard(teams);
    disableAssignPointsButtons(question);
});

displayQuestion(question);
displayAnswer(question);
displayScoreBoard(teams);