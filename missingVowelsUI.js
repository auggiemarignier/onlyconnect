import { getCurrentPhrase, getCurrentCategory } from "./missingVowels.js"

export function displayMissingVowels(round, teams) {
    const buttons = document.querySelectorAll(".assignPointsButton")
    for (const button of buttons) {
        button.hidden = false;

        // This next bit seems fragile/hacky
        if (button.id.includes("Assign")) {
            button.textContent = "✅";
        }
        else if (button.id.includes("Deduct")) {
            button.textContent = "❌";
        } else {
            throw new Error("Could not modify scoring buttons.")
        }

        for (const [teamId, team] of Object.entries(teams)) {
            if (button.id.includes(teamId)) {
                button.disabled = round.teamsWrong.has(team.name) || round.pointsAssigned;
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

        document.getElementById("finishQuestion").textContent = "Finish";
    }

    document.getElementById("currentCategory").textContent = round.phase === "complete" ? "End of Round!" : `${getCurrentCategory(round).name.toUpperCase()}`;
    document.getElementById("finishQuestion").hidden = !(round.phase === "complete")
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