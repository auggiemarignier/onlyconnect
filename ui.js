import {
    canAwardPoints,
    getVisibleClues,
    pointsAvailable,
    getCurrentRound,
} from "./game.js";

export function displayRoundHeader(gameState) {
    const roundName = getCurrentRound(gameState).name
    document.getElementById("roundTitle").textContent = `${roundName} Round`;
}

export function displayScreen(screen) {
    document.getElementById("selectionScreen").hidden = screen !== "selection";

    document.getElementById("questionScreen").hidden = screen !== "question";

    document.getElementById("wallScreen").hidden = screen !== "wall";

    document.getElementById("missingVowelsScreen").hidden = screen !== "missingVowels";

    document.getElementById("roundCompleteScreen").hidden = screen !== "roundComplete";
}

export function displaySelection(gameState, onQuestionSelect) {
    const round = getCurrentRound(gameState);

    if (round.id !== "missingVowels") {
        const teamDisplay = document.getElementById("currentTeam");
        teamDisplay.textContent = `${gameState.teams[gameState.activeTeam].name}`;
    }

    const questionSelector = document.getElementById("questionSelection");
    questionSelector.replaceChildren();

    for (const question of round.questions) {
        const button = document.createElement("button");
        button.className = "hieroglyph";
        button.id = question.id;
        button.textContent = question.hieroglyph;

        const played = gameState.playedQuestions.has(Number(button.id));
        button.classList.toggle("played", played);
        button.disabled = played;

        button.addEventListener("click", () => {
            onQuestionSelect(question.id);
        });

        questionSelector.appendChild(button);
    }
}

export function displayQuestion(question) {
    if (!question) {
        return;
    }
    const clueDisplays = document.querySelectorAll(".clue");
    const clues = getVisibleClues(question);
    clueDisplays.forEach((element, i) => {
        element.textContent = clues[i] ?? "?";
        element.classList.toggle("revealed", i < question.nCluesRevealed);
    })

    const pointsDisplay = document.getElementById("points");
    const points = pointsAvailable(question.phase, question.nCluesRevealed);
    pointsDisplay.textContent = `${points} points available`;

    document.getElementById("revealClue").hidden = question.nCluesRevealed >= question.clues.length || question.phase === "buzzed" || question.phase === "offeringBonus";
    document.getElementById("buzzer").hidden = question.phase !== "playing";
    document.getElementById("revealAnswer").hidden = !(question.phase === "buzzed" || question.phase === "offeringBonus");
    document.getElementById("offerBonus").hidden = question.phase !== "buzzed";
}

export function displayAnswer(question) {
    if (!question) {
        return;
    }
    document.getElementById("connection").textContent = question.answer;
    document.querySelector(".answer").hidden = !question.answerRevealed;
}

export function displayScoreboard(teams) {
    const scoreboard = document.getElementById("scoreboard");
    scoreboard.replaceChildren();

    for (const [teamID, team] of Object.entries(teams)) {
        const container = document.createElement("div");
        container.classList.add("teamScore");

        const name = document.createElement("h4");
        name.id = `${teamID}Name`;
        name.textContent = team.name;

        const score = document.createElement("p");
        score.id = `${teamID}Score`;
        score.textContent = team.score;

        container.append(name, score);
        scoreboard.appendChild(container);
    }
}

export function enableRelevantPointsButton(gameState) {
    if (gameState.currentQuestion.pointsAssigned) {
        const buttons = document.querySelectorAll(".assignPointsButton");
        for (const button of buttons) {
            button.disabled = true;
        }
        return;
    }
    let activeTeamId = gameState.activeTeam;
    if (gameState.currentQuestion.phase === "offeringBonus") {
        const teamIds = Object.keys(gameState.teams);
        const currentIdx = teamIds.indexOf(gameState.activeTeam);
        const nextIdx = (currentIdx + 1) % teamIds.length;
        activeTeamId = teamIds[nextIdx];
    }
    document.getElementById(`${activeTeamId}AssignPoints`).disabled = false;
    document.getElementById(`${activeTeamId}DeductPoints`).disabled = false;
}

export function initialisePointsButtons(teams, onAssignPoints, onDeductPoints) {
    const scoreboard = document.getElementById("pointsButtonsContainer");
    scoreboard.replaceChildren();

    for (const [teamID, team] of Object.entries(teams)) {
        const container = document.createElement("div");
        container.classList.add("pointsButtons");
        const name = document.createElement("h4");
        name.textContent = team.name;

        const button = document.createElement("button");
        button.className = "assignPointsButton";
        button.id = `${teamID}AssignPoints`;
        button.name = team.name;
        button.textContent = "Assign Points"
        button.disabled = true;
        button.addEventListener("click", () => {
            onAssignPoints(team);
        });

        const buttons = document.createElement("div");
        buttons.className = "buttons";
        buttons.append(button);

        container.append(name, buttons);
        scoreboard.appendChild(container);
    }
}