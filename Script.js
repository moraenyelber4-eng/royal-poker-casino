// === IMPORTS para Firebase CDN ===
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.0/firebase-app.js";
import { getDatabase, ref, set, onValue } from "https://www.gstatic.com/firebasejs/10.14.0/firebase-database.js";

// === TU CONFIG DE FIREBASE ===
const firebaseConfig = {
    apiKey: "AIzaSyCeFc_sRRqNWWDke2BxRnvHQbZ9fIJsjS0",
    authDomain: "royal-poker-casino-7fd4b.firebaseapp.com",
    databaseURL: "https://royal-poker-casino-7fd4b-default-rtdb.firebaseio.com",
    projectId: "royal-poker-casino-7fd4b",
    storageBucket: "royal-poker-casino-7fd4b.firebasestorage.app",
    messagingSenderId: "703306891437",
    appId: "1:703306891437:web:2760efa47bc0b2df66c624"
};

// === Inicializar Firebase ===
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// === Referencias HTML ===
const spades = document.getElementById("spades");
const hearts = document.getElementById("hearts");
const diamonds = document.getElementById("diamonds");
const clubs = document.getElementById("clubs");

const slots = document.querySelectorAll(".slot");
const resetBtn = document.getElementById("resetBtn");
const roomInput = document.getElementById("roomId");
const joinBtn = document.getElementById("joinBtn");
const newRoomBtn = document.getElementById("newRoomBtn");

// === Variables ===
let selectedCard = null;
roomInput.value = "mesa-1";

// === Generar baraja completa ===
const suits = ["spades", "hearts", "diamonds", "clubs"];
const values = ["A","2","3","4","5","6","7","8","9","10","J","Q","K"];

function crearBaraja() {
    suits.forEach(suit => {
        values.forEach(value => {
            const card = document.createElement("img");
            card.classList.add("card");

            let apiValue = value === "10" ? "0" : value;
            card.src = `https://deckofcardsapi.com/static/img/${apiValue}${suit.charAt(0).toUpperCase()}.png`;

            let code = `${value}-${suit}`;
            card.dataset.code = code;

            card.addEventListener("click", () => seleccionarCarta(card));

            if (suit === "spades") spades.appendChild(card);
            if (suit === "hearts") hearts.appendChild(card);
            if (suit === "diamonds") diamonds.appendChild(card);
            if (suit === "clubs") clubs.appendChild(card);
        });
    });
}

crearBaraja();

// === Seleccionar carta ===
function seleccionarCarta(cardEl) {
    document.querySelectorAll(".card").forEach(c => c.classList.remove("selected"));
    cardEl.classList.add("selected");
    selectedCard = cardEl.dataset.code;
}

// === Guardar carta en Firebase ===
function setCard(slotIndex, code) {
    const room = roomInput.value;
    set(ref(db, `rooms/${room}/slots/${slotIndex}`), code);
}

// === Leer Firebase en tiempo real ===
function activarSync() {
    const room = roomInput.value;
    onValue(ref(db, `rooms/${room}/slots`), snapshot => {
        const data = snapshot.val() || {};
        slots.forEach((slot, i) => {
            slot.innerHTML = "";
            if (data[i]) {
                const [value,suit] = data[i].split("-");
                const imgValue = value === "10" ? "0" : value;
                const img = document.createElement("img");
                img.classList.add("card");
                img.src = `https://deckofcardsapi.com/static/img/${imgValue}${suit.charAt(0).toUpperCase()}.png`;
                slot.appendChild(img);
            }
        });
    });
}

// === Click en los slots ===
slots.forEach((slot, i) => {
    slot.addEventListener("click", () => {
        if (selectedCard) {
            setCard(i, selectedCard);
        }
    });
});

// === Reiniciar ===
resetBtn.addEventListener("click", () => {
    const room = roomInput.value;
    set(ref(db, `rooms/${room}/slots`), {
        0:null,1:null,2:null,3:null,4:null
    });
});

// === Cambiar de sala ===
joinBtn.addEventListener("click", activarSync);
newRoomBtn.addEventListener("click", () => {
    roomInput.value = "mesa-" + Math.floor(Math.random()*10000);
    activarSync();
});

// Activar sala inicial
activarSync();