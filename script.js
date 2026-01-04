const icons = ["🍎","🍌","🍇","🍉","🍓","🍒","🥝","🍍"];
let cards = [];

let first = null;
let second = null;
let lock = false;

let playerScore = 0;
let botScore = 0;
let turn = "player";

let botMemory = {};

let time = 0;
let timer;

function shuffle(arr) {
    return arr.sort(() => Math.random() - 0.5);
}

function startGame() {
    clearInterval(timer);
    time = 0;

    timer = setInterval(() => {
        time++;
        document.getElementById("time").textContent = time;
    }, 1000);

    cards = shuffle([...icons, ...icons]);
    const game = document.getElementById("game");
    game.innerHTML = "";

    first = second = null;
    lock = false;
    playerScore = 0;
    botScore = 0;
    turn = "player";
    botMemory = {};

    updateUI();

    cards.forEach((icon, index) => {
        const card = document.createElement("div");
        card.className = "card";

        const inner = document.createElement("div");
        inner.className = "inner";

        const front = document.createElement("div");
        front.className = "front";
        front.textContent = "?";

        const back = document.createElement("div");
        back.className = "back";
        back.textContent = icon;

        inner.appendChild(front);
        inner.appendChild(back);
        card.appendChild(inner);

        card.onclick = () => {
            if (turn === "player") flip(card, icon, index);
        };

        game.appendChild(card);
    });
}

function flip(card, icon, index) {
    if (lock || card.classList.contains("open")) return;

    card.classList.add("open");
    remember(icon, index);

    if (!first) {
        first = { card, icon, index };
    } else {
        second = { card, icon, index };
        lock = true;
        setTimeout(checkMatch, 700);
    }
}

function checkMatch() {
    if (first.icon === second.icon) {
        first.card.classList.add("matched");
        second.card.classList.add("matched");

        if (turn === "player") playerScore++;
        else botScore++;

        resetTurn(true);
    } else {
        first.card.classList.remove("open");
        second.card.classList.remove("open");

        resetTurn(false);
    }
}

function resetTurn(success) {
    first = second = null;
    lock = false;

    if (!success) {
        turn = turn === "player" ? "bot" : "player";
    }

    updateUI();

    if (turn === "bot") {
        setTimeout(botPlay, 800);
    }

    checkGameEnd();
}

function remember(icon, index) {
    if (!botMemory[icon]) botMemory[icon] = [];
    if (!botMemory[icon].includes(index)) {
        botMemory[icon].push(index);
    }
}

function botPlay() {
    if (lock) return;

    const cardsEl = document.querySelectorAll(".card");

    // ถ้าบอทรู้คู่
    for (let icon in botMemory) {
        const pos = botMemory[icon].filter(
            i => !cardsEl[i].classList.contains("matched")
        );
        if (pos.length >= 2) {
            flip(cardsEl[pos[0]], icon, pos[0]);
            setTimeout(() => {
                flip(cardsEl[pos[1]], icon, pos[1]);
            }, 600);
            return;
        }
    }

    // สุ่ม
    let available = [...cardsEl]
        .map((c, i) => i)
        .filter(i => !cardsEl[i].classList.contains("open"));

    const i1 = available.splice(
        Math.floor(Math.random() * available.length), 1
    )[0];
    const i2 = available[
        Math.floor(Math.random() * available.length)
    ];

    flip(cardsEl[i1], cards[i1], i1);
    setTimeout(() => {
        flip(cardsEl[i2], cards[i2], i2);
    }, 600);
}

function updateUI() {
    document.getElementById("playerScore").textContent = playerScore;
    document.getElementById("botScore").textContent = botScore;
    document.getElementById("turn").textContent =
        "ตา: " + (turn === "player" ? "ผู้เล่น" : "บอท");
}

function checkGameEnd() {
    const matched = document.querySelectorAll(".matched").length;
    if (matched === cards.length) {
        clearInterval(timer);

        let result =
            playerScore > botScore ? "🎉 คุณชนะ!" :
            playerScore < botScore ? "🤖 บอทชนะ!" :
            "😐 เสมอ!";

        setTimeout(() => {
            alert(`${result}\n⏱ เวลา: ${time} วินาที`);
        }, 300);
    }
}

startGame();
