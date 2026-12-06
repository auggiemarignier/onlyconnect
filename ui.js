import {
    getVisibleClues,
    pointsAvailable,
    resetQuestion,
    revealNextClue
} from "./game.js";

export function displayQuestion(question) {
    const clueDisplays = document.querySelectorAll(".clue");
    const clues = getVisibleClues(question);
    clues.forEach((clue, i) => {
        clueDisplays[i].textContent = clue;
        clueDisplays[i].classList.toggle("revealed", i < question.nCluesRevealed);
    })

    const pointsDisplay = document.getElementById("points");
    const points = pointsAvailable(question.nCluesRevealed);
    pointsDisplay.textContent = `${points}`;

    document.getElementById("revealClue").disabled = question.nCluesRevealed >= question.clues.length;

}

export function displayScoreBoard(teams) {
    for (const [teamID, team] of Object.entries(teams)) {
        document.getElementById(`${teamID}Name`).textContent = team.name;
        document.getElementById(`${teamID}Score`).textContent = team.score;
    }
}

export function displayAnswer(question) {
    document.getElementById("connection").textContent = question.answer;
    document.getElementById("answer").hidden = !question.answerRevealed;
}

export function disableAssignPointsButtons(question) {
    const buttons = document.querySelectorAll(".assignPointsButton");
    for (const button of buttons) {
        button.disabled = question.pointsAssigned;
    }
}

export function initialiseScoreboard(teams, onAssignPoints) {
    const scoreboard = document.getElementById("scoreboard");

    for (const [teamID, team] of Object.entries(teams)) {
        const container = document.createElement("div");
        container.classList.add("teamScore");

        const name = document.createElement("h4");
        name.id = `${teamID}Name`;
        name.textContent = team.name;

        const score = document.createElement("p");
        score.id = `${teamID}Score`;
        score.textContent = team.score;

        const button = document.createElement("button");
        button.className = "assignPointsButton";
        button.id = `${teamID}AssignPoints`;
        button.textContent = "Assign Points"
        button.addEventListener("click", () => {
            onAssignPoints(team);
        });

        container.append(name, score, button);
        scoreboard.appendChild(container);
    }
}

export function initialiseNavigationButtons(question) {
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
}