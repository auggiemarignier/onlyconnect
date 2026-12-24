import { getCurrentPhrase, getCurrentCategory } from "./missingVowels.js"

export function displayMissingVowels(round, teams) {
    const buttons = document.querySelectorAll(".assignPointsButton")
    for (const button of buttons) {
        for (const [teamId, team] of Object.entries(teams)) {
            if (button.id.includes(teamId)) {
                button.disabled = round.teamsWrong.has(team.name) || round.pointsAssigned || round.phase !== "playing";
            }
        }
    }

    if (round.phase === "introducingCategory") {
        document.getElementById("missingVowels").textContent = "";
        document.getElementById("nextPhrase").disabled = false;
        document.getElementById("revealVowels").disabled = true;
    } else if (round.phase === "complete") {
        document.getElementById("missingVowels").textContent = "";
        document.getElementById("nextPhrase").disabled = true;
        document.getElementById("revealVowels").disabled = true;
    }

    document.getElementById("currentCategory").textContent = round.phase === "complete" ? "End of Round!" : `${getCurrentCategory(round).name.toUpperCase()}`;
    document.getElementById("finishMV").hidden = !(round.phase === "complete")
}

export function displayClue(round) {
    if (round.phase !== "playing") {
        return;
    }
    document.getElementById("missingVowels").textContent = round.currentClue;
    document.getElementById("nextPhrase").disabled = true;
    document.getElementById("revealVowels").disabled = false;
}

export function revealVowels(round) {
    if (round.phase !== "playing") {
        return;
    }
    document.getElementById("missingVowels").textContent = getCurrentPhrase(round).toUpperCase();
    document.getElementById("nextPhrase").disabled = false;
    document.getElementById("revealVowels").disabled = true;
}

export function initialiseMissingVowelsPointsButtons(teams, onAssignPoints, onDeductPoints) {
    const scoreboard = document.getElementById("missingVowelsPointsButtonContainers");
    scoreboard.replaceChildren();

    for (const [teamID, team] of Object.entries(teams)) {
        const container = document.createElement("div");
        container.classList.add("pointsButtons");
        const name = document.createElement("h4");
        name.textContent = team.name;

        const plusButton = document.createElement("button");
        plusButton.className = "assignPointsButton";
        plusButton.id = `${teamID}AssignMVPoints`;
        plusButton.name = team.name;
        plusButton.textContent = "✅"
        plusButton.addEventListener("click", () => {
            onAssignPoints(team);
        });

        const minusButton = document.createElement("button");
        minusButton.className = "assignPointsButton";
        minusButton.id = `${teamID}DeductMVPoints`;
        minusButton.name = team.name
        minusButton.textContent = "❌"
        minusButton.addEventListener("click", () => {
            onDeductPoints(team);
        });

        const buttons = document.createElement("div");
        buttons.className = "buttons";
        buttons.append(plusButton, minusButton)

        container.append(name, buttons);
        scoreboard.appendChild(container);
    }
}