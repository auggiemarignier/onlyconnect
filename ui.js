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

    document.getElementById("roundCompleteScreen").hidden = screen !== "roundComplete";
}

export function displaySelection(gameState, onQuestionSelect) {
    const round = getCurrentRound(gameState);

    const teamDisplay = document.getElementById("currentTeam");
    teamDisplay.textContent = `${gameState.teams[gameState.activeTeam].name}`;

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
    const points = pointsAvailable(question.nCluesRevealed);
    pointsDisplay.textContent = `${points} points available`;

    document.getElementById("revealClue").disabled = question.nCluesRevealed >= question.clues.length;

}

export function displayScoreBoard(teams) {
    for (const [teamID, team] of Object.entries(teams)) {
        document.getElementById(`${teamID}Name`).textContent = team.name;
        document.getElementById(`${teamID}Score`).textContent = team.score;
    }
}

export function displayAnswer(question) {
    if (!question) {
        return;
    }
    document.getElementById("connection").textContent = question.answer;
    document.getElementById("answer").hidden = !question.answerRevealed;
}

export function disableAssignPointsButtons(question, roundId) {
    if (!question) {
        return;
    }
    const buttons = document.querySelectorAll(".assignPointsButton");
    for (const button of buttons) {
        button.disabled = !canAwardPoints(question, roundId);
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
