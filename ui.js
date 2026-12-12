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

    document.getElementById("roundCompleteScreen").hidden = screen !== "roundComplete";
}

export function displaySelection(gameState) {
    const teamDisplay = document.getElementById("currentTeam");
    teamDisplay.textContent = `${gameState.teams[gameState.activeTeam].name}`;
    const hieroglyphs = document.querySelectorAll(".hieroglyph");
    for (let i = 0; i < hieroglyphs.length; i++) {
        const hieroglyph = hieroglyphs[i];
        const played = gameState.playedQuestions.has(Number(hieroglyph.id));
        hieroglyph.classList.toggle("played", played);
        hieroglyph.disabled = played;
    }
}

export function displayQuestion(question) {
    if (!question) {
        return;
    }
    const clueDisplays = document.querySelectorAll(".clue");
    const clues = getVisibleClues(question);
    clues.forEach((clue, i) => {
        clueDisplays[i].textContent = clue;
        clueDisplays[i].classList.toggle("revealed", i < question.nCluesRevealed);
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

export function disableAssignPointsButtons(question) {
    const buttons = document.querySelectorAll(".assignPointsButton");
    for (const button of buttons) {
        button.disabled = !canAwardPoints(question);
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

export function initialiseQuestionSelection(questions, onQuestionSelect) {
    const questionSelector = document.getElementById("questionSelection");

    for (const question of questions) {
        const container = document.createElement("div");

        const hieroglyph = document.createElement("button");
        hieroglyph.className = "hieroglyph";
        hieroglyph.id = question.id;
        hieroglyph.textContent = question.hieroglyph;
        hieroglyph.addEventListener("click", () => {
            onQuestionSelect(question.id);
        })

        container.append(hieroglyph);
        questionSelector.appendChild(container);
    }
}