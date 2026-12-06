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

function displayScoreBoard(teamA, teamB) {
    const scoreboard = document.getElementById("scoreboard");

    document.getElementById("teamAName").textContent = teamA.name;
    document.getElementById("teamAPoints").textContent = teamA.score;


    document.getElementById("teamBName").textContent = teamB.name;
    document.getElementById("teamBPoints").textContent = teamB.score;
}

function displayAnswer(question) {
    document.getElementById("connection").textContent = question.answer;
    document.getElementById("answer").hidden = !question.answerRevealed;
}

console.log("Only Connect has started!");

const teamA = {
    name: "The Mathematicians",
    score: 0
}
const teamB = {
    name: "The Scientists",
    score: 0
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
        question.nCluesRevealed = 0;
        question.answerRevealed = false;
        displayQuestion(question);
        displayAnswer(question);
    }
);
document.getElementById("teamAAssignPoints").addEventListener(
    "click",
    () => {
        awardPoints(teamA, question);
        displayScoreBoard(teamA, teamB);
    }
);
document.getElementById("teamBAssignPoints").addEventListener(
    "click",
    () => {
        awardPoints(teamB, question);
        displayScoreBoard(teamA, teamB);
    }
);

displayQuestion(question);
displayAnswer(question);
displayScoreBoard(teamA, teamB);