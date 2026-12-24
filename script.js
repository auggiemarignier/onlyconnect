import {
    awardPoints,
    finishQuestion,
    resetGameState,
    revealNextClue,
    selectQuestion,
    getCurrentRound,
    nextRound,
    deductPoint,
    buzzIn,
    offerBonus,
} from "./game.js";

import {
    displayQuestion,
    displayAnswer,
    displayScoreboard,
    displayScreen,
    displaySelection,
    displayRoundHeader,
    initialisePointsButtons,
    enableRelevantPointsButton,
} from "./ui.js"

import {
    handleClueSelection,
    startWallConnectionsPhase,
    selectClue,
    assessConnection
} from "./wall.js"

import {
    displayWall,
    revealNextAnswer,
    initialiseWallPointsButtons,
} from "./wallUI.js"

import {
    revealVowels,
    displayClue,
    displayMissingVowels,
    initialiseMissingVowelsPointsButtons
} from "./missingVowelsUI.js"
import { markTeamWrong, progress } from "./missingVowels.js";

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

async function loadEpisode() {
    const episodeUrl = new URLSearchParams(window.location.search).get("episode") ?? "./data/episode.json";
    const response = await fetch(episodeUrl);

    if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status}`);
    }

    return await response.json();
}

const episode = await loadEpisode();

const gameState = {
    teams: teams,
    episode: episode,
    currentRoundIdx: 0,
    currentQuestion: null,
    playedQuestions: new Set(),
    activeTeam: "teamA",
    screen: "selection"
}

function render() {
    displayScreen(gameState.screen);
    displayRoundHeader(gameState);
    displayScoreboard(gameState.teams);

    switch (gameState.screen) {
        case "selection":
            displaySelection(gameState, id => {
                selectQuestion(gameState, id);
                render();
            });
            break;

        case "question":
            displayQuestion(gameState.currentQuestion);
            displayAnswer(gameState.currentQuestion);
            break;

        case "wall":
            displayWall(gameState.currentQuestion, id => {
                selectClue(gameState.currentQuestion, id);
                handleClueSelection(gameState.currentQuestion);
                render();
            });
            break;

        case "missingVowels":
            displayMissingVowels(gameState.currentQuestion, gameState.teams);
            break;
    }
    document.getElementById("nextRound").hidden = gameState.currentRoundIdx === gameState.episode.rounds.length - 1;
}

document.getElementById("revealClue").addEventListener(
    "click",
    () => {
        revealNextClue(gameState.currentQuestion);
        displayQuestion(gameState.currentQuestion);
    }
);
document.getElementById("revealAnswer").addEventListener(
    "click",
    () => {
        gameState.currentQuestion.answerRevealed = true;
        displayAnswer(gameState.currentQuestion);
        enableRelevantPointsButton(gameState);
        render();
    }
);
document.getElementById("buzzer").addEventListener(
    "click",
    () => {
        buzzIn(gameState.currentQuestion);
        render();
    }
);
document.getElementById("offerBonus").addEventListener(
    "click",
    () => {
        offerBonus(gameState.currentQuestion);
        render();
    }
);
document.getElementById("reset").addEventListener(
    "click",
    () => {
        resetGameState(gameState);
        initialisePointsButtons(teams, team => {
            awardPoints(team, gameState.currentQuestion, getCurrentRound(gameState).id);
            enableRelevantPointsButton(gameState);
            render();
        }, team => {
            deductPoint(team, gameState.currentQuestion, getCurrentRound(gameState).id);
            enableRelevantPointsButton(gameState);
            markTeamWrong(team, gameState.currentQuestion);
            render();
        });
        render();
    }
);
document.getElementById("finishQuestion").addEventListener(
    "click",
    () => {
        finishQuestion(gameState)
        render();
    }
);
document.getElementById("finishWallQuestion").addEventListener(
    "click",
    () => {
        if (gameState.currentQuestion.phase === "solving") {
            gameState.currentQuestion.phase = "frozen";
            render();
            return;
        }
        finishQuestion(gameState)
        render();
    }
);
document.getElementById("finishMV").addEventListener(
    "click",
    () => {
        finishQuestion(gameState)
        render();
    }
);
document.getElementById("nextRound").addEventListener(
    "click",
    () => {
        nextRound(gameState);
        render();
    }
);
document.getElementById("solveWall").addEventListener(
    "click",
    () => {
        startWallConnectionsPhase(gameState.currentQuestion);
        render();
    }
)

document.getElementById("revealWallConnection").addEventListener(
    "click",
    () => {
        revealNextAnswer(gameState.currentQuestion);
        render();
    }
);
document.getElementById("correctWallConnection").addEventListener(
    "click",
    () => {
        assessConnection(gameState.currentQuestion, true);
        document.getElementById("wallConnectionAnswer").hidden = true;
        document.getElementById("revealWallConnection").hidden = false
        render();
    }
);
document.getElementById("incorrectWallConnection").addEventListener(
    "click",
    () => {
        assessConnection(gameState.currentQuestion, false);
        document.getElementById("wallConnectionAnswer").hidden = true;
        document.getElementById("revealWallConnection").hidden = false
        render();
    }
);
document.getElementById("revealVowels").addEventListener(
    "click",
    () => {
        revealVowels(gameState.currentQuestion);
        render();
    }
);
document.getElementById("nextPhrase").addEventListener(
    "click",
    () => {
        progress(gameState.currentQuestion);
        displayClue(gameState.currentQuestion);
        render();
    }
);

initialisePointsButtons(teams, team => {
    awardPoints(team, gameState.currentQuestion, getCurrentRound(gameState).id);
    enableRelevantPointsButton(gameState);
    render();
}, team => {
    deductPoint(team, gameState.currentQuestion, getCurrentRound(gameState).id);
    markTeamWrong(team, gameState.currentQuestion);
    enableRelevantPointsButton(gameState);
    render();
});
initialiseWallPointsButtons(teams, team => {
    awardPoints(team, gameState.currentQuestion, getCurrentRound(gameState).id);
    render();
});
initialiseMissingVowelsPointsButtons(teams, team => {
    awardPoints(team, gameState.currentQuestion, getCurrentRound(gameState).id);
    render();
}, team => {
    deductPoint(team, gameState.currentQuestion, getCurrentRound(gameState).id);
    markTeamWrong(team, gameState.currentQuestion);
    render();
})

render();