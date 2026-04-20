const display = document.getElementById("display");
const buttons = document.querySelectorAll(".keys button");
const generatedTable = document.getElementById("generatedTable");
const resultTitle = document.getElementById("resultTitle");
const titleBtn = document.getElementById("titleBtn");
const video = document.getElementById("bgVideo");
const source = document.getElementById("bgSource");
const audio = document.getElementById("bgAudio");
const audioSource = document.getElementById("audioSource");
const audioToggle = document.getElementById("audioToggle");

const backgrounds = [
    "vid/bg1.mp4",
    "vid/bg2.mp4",
    "vid/bg3.mp4"
];

const audios = [
    "aud/Theme 1 Castle.mp3",
    "aud/Theme 2 Thailand.mp3",
    "aud/Theme 3 Shopping District.mp3"
];

let currentBg = 0;
let isMusicPlaying = false;

audioToggle.addEventListener("click", () => {
    if (isMusicPlaying) {
        audio.pause();
        audioToggle.textContent = "🔈 PLAY";
        isMusicPlaying = false;
    } else {
        audio.play();
        audioToggle.textContent = "🔊 PAUSE";
        isMusicPlaying = true;
    }
    audioToggle.blur();
});

titleBtn.addEventListener("click", () => {
    currentBg++;
    if (currentBg >= backgrounds.length) {
        currentBg = 0;
    }
    
    source.src = backgrounds[currentBg];
    video.load();
    video.play();

    audioSource.src = audios[currentBg];
    audio.load();
    
    if (isMusicPlaying) {
        audio.play();
    }
});

let expression = "";

function updateDisplay() {
    display.textContent = expression || "Enter Expression";
}

function handleInput(value) {
    if (value === "BACKSPACE") {
        expression = expression.slice(0, -1); 
        updateDisplay();
        return;
    }

    if (value === "CLEAR") {
        expression = "";
        updateDisplay();
        generatedTable.innerHTML = "";
        resultTitle.style.display = "none";
        return;
    }

    if (value === "FIGHT!") {
        generateTable();
        document.querySelector(".panel").scrollTo({
            top: document.querySelector(".panel").scrollHeight,
            behavior: 'smooth'
        });
        return;
    }

    expression += value;
    updateDisplay();
}

buttons.forEach(button => {
    button.addEventListener("click", (e) => {
        handleInput(button.textContent);
        e.target.blur();
    });
});

document.addEventListener("keydown", (e) => {
    const key = e.key.toLowerCase();

    if (key === "enter" || key === "backspace") {
        e.preventDefault();
    }

    if (key === "p") handleInput("P");
    else if (key === "q") handleInput("Q");
    else if (key === "r") handleInput("R");
    else if (key === "s") handleInput("S");
    else if (key === "t") handleInput("T");
    else if (key === "(") handleInput("(");
    else if (key === ")") handleInput(")");
    else if (key === "~" || key === "!") handleInput("¬");
    else if (key === "^" || key === "&") handleInput("∧");
    else if (key === "v" || key === "|") handleInput("∨");
    else if (key === "-" || key === ">") handleInput("→");
    else if (key === "=" || key === "<") handleInput("↔");
    else if (key === "backspace") handleInput("BACKSPACE");
    else if (key === "escape" || key === "delete") handleInput("CLEAR");
    else if (key === "enter") handleInput("FIGHT!");
});

function generateTable() {
    if (!expression) return;
    resultTitle.style.display = "block";
    
    const allVars = ["P", "Q", "R", "S", "T"];
    const usedVars = allVars.filter(v => expression.includes(v));

    if (usedVars.length === 0) {
        generatedTable.innerHTML = "<tr><td style='color: red;'>Please include a variable</td></tr>";
        return;
    }

    let headerRow = "<tr>";
    usedVars.forEach(v => headerRow += `<th>${v}</th>`);
    headerRow += "<th>Result</th></tr>";
    generatedTable.innerHTML = headerRow;

    const numRows = Math.pow(2, usedVars.length);

    for (let i = 0; i < numRows; i++) {
        let varStates = {};
        let tableRow = "<tr>";

        usedVars.forEach((v, index) => {
            const divisor = Math.pow(2, usedVars.length - index - 1);
            const val = Math.floor(i / divisor) % 2 === 0;
            varStates[v] = val;
            tableRow += `<td>${val ? "T" : "F"}</td>`;
        });

        const result = evaluateDynamic(expression, varStates);

        tableRow += `<td style="color: ${result === true ? 'cyan' : result === false ? 'red' : 'white'}; font-weight: bold;">
            ${result === true ? "T" : (result === false ? "F" : "Error")}
        </td></tr>`;

        generatedTable.innerHTML += tableRow;
    }
}

function evaluateDynamic(expr, states) {
    let e = expr;

    e = e.replace(/¬/g, " ! ");
    e = e.replace(/∧/g, " && ");
    e = e.replace(/∨/g, " || ");
    e = e.replace(/→/g, " <= ");
    e = e.replace(/↔/g, " === ");

    for (const [v, val] of Object.entries(states)) {
        const regex = new RegExp(v, 'g');
        e = e.replace(regex, ` ${val} `);
    }

    try {
        return eval(e);
    } catch (err) {
        return null;
    }
}