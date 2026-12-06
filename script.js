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

const question = {
    clues: ["Mercury", "Venus", "Earth", "Mars"],
    answer: "The terrestrial planets of the Solar System",
    nCluesRevealed: 0,
    answerRevealed: false,
    pointsAssigned: false,
}

initialiseNavigationButtons(question);

initialiseScoreboard(teams, team => {
    awardPoints(team, question);
    displayScoreBoard(teams);
    disableAssignPointsButtons(question);
});

displayQuestion(question);
displayAnswer(question);
displayScoreBoard(teams);