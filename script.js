function pointsAvailable(nCluesRevealed) {
    const pointsMapping = { 0: 0, 1: 5, 2: 3, 3: 2, 4: 1 };
    return pointsMapping[nCluesRevealed];
}

function revealNextClue(question) {
    if (question.nCluesRevealed >= question.clues.length) {
        return null;
    }

    question.nCluesRevealed += 1;
    return question.clues.at(question.nCluesRevealed - 1);
}

function getVisibleClues(question) {
    return question.clues.map(
        (clue, i) =>
            i < question.nCluesRevealed ? clue : "?"
    )
}

function awardPoints(team, question) {
    if (question.nCluesRevealed === 0) {
        return null;
    }
    team.score += pointsAvailable(question.nCluesRevealed);
    question.pointsAssigned = true;
}

function displayQuestion(question) {
    const clueDisplays = document.querySelectorAll(".clue");
    const clues = getVisibleClues(question);
    clues.forEach((clue, i) => {
        clueDisplays[i].textContent = clue;
        clueDisplays[i].classList.toggle("revealed", i < question.nCluesRevealed);
    })

    const pointsDisplay = document.getElementById("points");
    const points = pointsAvailable(question.nCluesRevealed);
    pointsDisplay.textContent = `${points}`;

    revealClueButton.disabled = question.nCluesRevealed >= question.clues.length;

}

function displayScoreBoard(teams) {
    for (const [teamID, team] of Object.entries(teams)) {
        document.getElementById(`${teamID}Name`).textContent = team.name;
        document.getElementById(`${teamID}Score`).textContent = team.score;
    }
}

function displayAnswer(question) {
    document.getElementById("connection").textContent = question.answer;
    document.getElementById("answer").hidden = !question.answerRevealed;
}

function disableAssignPointsButtons(question) {
    const buttons = document.querySelectorAll(".assignPointsButton");
    for (const button of buttons) {
        button.disabled = question.pointsAssigned;
    }
}

function initialiseScoreboard(teams) {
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
        button.addEventListener(
            "click",
            () => {
                awardPoints(team, question);
                displayScoreBoard(teams);
                disableAssignPointsButtons(question);
            }
        )

        container.append(name, score, button);
        scoreboard.appendChild(container)
    }
}

function resetQuestion(question) {
    question.nCluesRevealed = 0;
    question.answerRevealed = false;
    question.pointsAssigned = false;
}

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

const revealClueButton = document.getElementById("revealClue");
revealClueButton.addEventListener(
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

initialiseScoreboard(teams);

displayQuestion(question);
displayAnswer(question);
displayScoreBoard(teams);