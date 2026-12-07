"use strict";

/*
 * Super Trunfo RE 2024 — core game logic.
 *
 * Rules (kept exactly as the original):
 * - 20 cards, split 10 / 10 between user and computer.
 * - Each round a random card is drawn from each deck (not the top card).
 * - The player picks one attribute; the higher value wins the round.
 * - The loser of the round loses the drawn card from their deck.
 * - A tie gives 1 point to each side and nobody loses a card.
 * - The game ends when one deck is empty ("winner" / "defeat").
 * - Chris Redfield and Albert Wesker are legendary cards.
 */

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const DEFAULT_IMAGE = "./assets/image/card-placeholder.svg";
const PLAY_DELAY_MS = 1500; // wait before revealing the round result
const ELEVATE_MS = 800; // card "elevate" animation length
const ATTRIBUTES = ["attack", "agility", "defense"];

const DIALOG_TITLES = {
	win: "Wow! You've won!",
	lose: "Sorry, you lost.",
	tie: "It's a tie!",
	defeat: "You've been defeated...",
	winner: "Congratulations! You're the winner!"
};

const DIALOG_CONTENT_TYPES = {
	win: "win",
	lose: "lose",
	tie: "tie",
	defeat: "lose",
	winner: "win"
};

// Shuffle delay comes from CSS (--shuffle-t: 500ms) so animation and
// logic stay in sync. Falls back to 500ms if the variable is missing.
const SHUFFLE_DELAY_MS = (() => {
	const raw = getComputedStyle(document.documentElement).getPropertyValue("--shuffle-t");
	const ms = Number.parseInt(raw, 10);
	return Number.isFinite(ms) ? ms : 500;
})();

// ---------------------------------------------------------------------------
// Deck data
// ---------------------------------------------------------------------------
// Image paths are relative ("./assets/..."), not root-absolute ("/assets/..."),
// so the game also works when hosted under a subpath (e.g. GitHub Pages).
const CARDS = [
	{ name: "Jill Valentine", image: "./assets/image/jill.webp", attack: 9, agility: 7.5, defense: 8.5 },
	{ name: "Ada Wong", image: "./assets/image/ada-wong.webp", attack: 8, agility: 9, defense: 7 },
	{ name: "Claire Redfield", image: "./assets/image/claire_2.webp", attack: 7, agility: 8, defense: 8 },
	{ name: "Piers Nivans", image: "./assets/image/piers.webp", attack: 7, agility: 5, defense: 9 },
	{ name: "Rebecca Chambers", image: "./assets/image/rebecca_chambers.webp", attack: 6, agility: 8, defense: 7 },
	{ legend: true, name: "Chris Redfield", image: "./assets/image/chris.webp", attack: 10, agility: 5, defense: 8.5 },
	{ name: "Ethan Winters", image: "./assets/image/ethan.webp", attack: 6, agility: 6, defense: 9 },
	{ name: "Vector", image: "./assets/image/vector.webp", attack: 7.5, agility: 7, defense: 5 },
	{ name: "Hunk", image: "./assets/image/hunk.webp", attack: 8, agility: 7.5, defense: 8 },
	{ name: "Helena Harper", image: "./assets/image/helena.webp", attack: 7, agility: 7, defense: 8.5 },
	{ name: "Leon S. Kennedy", image: "./assets/image/leon.webp", attack: 8, agility: 9, defense: 7 },
	{ name: "Luiz Serra", image: "./assets/image/luiz.webp", attack: 5.5, agility: 6.5, defense: 8 },
	{ name: "Carlos Oliveira", image: "./assets/image/carlos.webp", attack: 7, agility: 6, defense: 9 },
	{ name: "Barry Burton", image: "./assets/image/barry.webp", attack: 8, agility: 5.5, defense: 9 },
	{ name: "Bitorez", image: "./assets/image/bitorez.webp", attack: 9, agility: 5.5, defense: 9 },
	{ legend: true, name: "Albert Wesker", image: "./assets/image/wesker.webp", attack: 8.5, agility: 10, defense: 7.5 },
	{ name: "Krauser", image: "./assets/image/krauser.webp", attack: 6.5, agility: 8, defense: 9.5 },
	{ name: "Nemesis", image: "./assets/image/nemesis.webp", attack: 8, agility: 5, defense: 9.5 },
	{ name: "Sherry Birkin", image: "./assets/image/sherry.webp", attack: 6.5, agility: 8, defense: 7.5 },
	{ name: "Jake Miller", image: "./assets/image/jake.webp", attack: 7, agility: 8, defense: 8.5 }
];

// ---------------------------------------------------------------------------
// DOM (queried once, at load)
// ---------------------------------------------------------------------------

const cardComputer = document.getElementById("machine");
const cardUser = document.getElementById("user");
const viewComputer = document.querySelector("[data-player='computer']");
const viewUser = document.querySelector("[data-player='user']");
const listDeckUser = document.querySelector(".user-deck ul");
const listDeckComputer = document.querySelector(".computer-deck ul");
const templateItem = document.getElementById("template-deck");
const displayPointsUser = document.getElementById("pt-user");
const displayPointsComputer = document.getElementById("pt-computer");
const remainsUser = document.querySelector("[data-remains-cards='user']");
const remainsComputer = document.querySelector("[data-remains-cards='computer']");
const computerAttributeSpans = document.querySelectorAll("[data-attr='computer']");
const userAttributeSpans = document.querySelectorAll("[data-attr='user']");
const computerAttributeItems = document.querySelectorAll(".attr-computer");
const radios = document.querySelectorAll("input[name='rad-attr']");
const dialog = document.getElementById("dialogWinLose");
const dialogTitle = document.getElementById("dialog-title");
const dialogContent = document.querySelector(".dialog__content");
const dialogBackdrop = document.querySelector(".backdrop");
const dialogButtons = document.querySelector(".dialog__button");
const dialogRestartButton = document.getElementById("dialog-tryagain");
const restartBtn = document.getElementById("btn-restart");
const playBtn = document.getElementById("btn-play");
const shuffleBtn = document.getElementById("btn-shuffle");
const imgUser = document.getElementById("img-user");
const imgComputer = document.getElementById("img-computer");
const userCardName = document.getElementById("user-card-name");
const computerCardName = document.getElementById("computer-card-name");
const menuStart = document.getElementById("button-start");
const menuHelp = document.getElementById("button-help");
const menu = document.getElementById("initial-menu");

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------

const state = {
	pointsUser: 0,
	pointsComputer: 0,
	userCard: null,
	computerCard: null,
	userDeck: [],
	computerDeck: []
};

// Pending timeouts, so a restart can cancel a round that is still waiting
// to reveal its result instead of letting it fire on stale cards.
let playTimeoutId = null;
let shuffleTimeoutId = null;

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------

const enableElement = (element) => element.removeAttribute("disabled");
const disableElement = (element) => element.setAttribute("disabled", "true");

function updatePointsDisplay() {
	displayPointsUser.textContent = String(state.pointsUser);
	displayPointsComputer.textContent = String(state.pointsComputer);
}

// ---------------------------------------------------------------------------
// Deck
// ---------------------------------------------------------------------------

// Fisher-Yates shuffle. Works on a copy, so the source array is never mutated.
function shuffle(array) {
	for (let i = array.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[array[i], array[j]] = [array[j], array[i]];
	}
	return array;
}

// Shuffles the full deck and splits it evenly between the players.
function createDeck() {
	if (CARDS.length % 2 !== 0) {
		throw new Error("Deck must have an even number of cards.");
	}
	const shuffled = shuffle([...CARDS]);
	const half = shuffled.length / 2;
	state.userDeck = shuffled.slice(0, half);
	state.computerDeck = shuffled.slice(half);
}

// Draws a random card from a deck, or null when it is empty.
function getCard(deck) {
	if (deck.length === 0) return null;
	return deck[Math.floor(Math.random() * deck.length)];
}

function removeCard(card, deck) {
	const index = deck.indexOf(card);
	if (index !== -1) deck.splice(index, 1);
}

// Renders the remaining-cards piles using the <template> in the HTML.
function renderDeckList(listElement, size) {
	listElement.replaceChildren();
	const itemTemplate = templateItem.content.querySelector(".card-item");
	const fragment = document.createDocumentFragment();
	for (let i = 0; i < size; i++) {
		fragment.appendChild(itemTemplate.cloneNode(true));
	}
	listElement.appendChild(fragment);
}

function listCardsRemain() {
	renderDeckList(listDeckUser, state.userDeck.length);
	renderDeckList(listDeckComputer, state.computerDeck.length);
	remainsUser.textContent = String(state.userDeck.length);
	remainsComputer.textContent = String(state.computerDeck.length);
}

// ---------------------------------------------------------------------------
// Cards on screen
// ---------------------------------------------------------------------------

function setAttributes(spans, card) {
	ATTRIBUTES.forEach((attribute, index) => {
		spans[index].textContent = card[attribute];
	});
}

function listAttrs(player, machine) {
	imgUser.src = player.image;
	imgComputer.src = machine.image;
	userCardName.textContent = player.name;
	computerCardName.textContent = machine.name;
	setAttributes(userAttributeSpans, player);
	setAttributes(computerAttributeSpans, machine);
}

// Adds the legendary glow only when the card has it; removes it otherwise.
// (The old code only ever added the class, so a legendary card could leave
// the glow stuck on the next, non-legendary card.)
function updateLegendary(card, cardElement) {
	cardElement.classList.toggle("legendary-card", Boolean(card?.legend));
}

function turnOffLegendary() {
	cardUser.classList.remove("legendary-card");
	cardComputer.classList.remove("legendary-card");
}

function rotateCard(card, viewCard, degrees) {
	card.classList.toggle("rotate", degrees === 180);
	viewCard.classList.add("elevate");
	setTimeout(() => viewCard.classList.remove("elevate"), ELEVATE_MS);
}

// ---------------------------------------------------------------------------
// Attribute selection
// ---------------------------------------------------------------------------

function getAttributeSelected() {
	return document.querySelector("input[name='rad-attr']:checked")?.value ?? null;
}

function isAttributeSelected() {
	return getAttributeSelected() !== null;
}

function clearRadios() {
	radios.forEach((radio) => {
		radio.checked = false;
	});
}

// Hides the computer attributes that were not chosen by the user.
function hideNonChosenAttribute(attribute) {
	computerAttributeItems.forEach((item) => {
		if (item.dataset.attributeName === attribute) item.dataset.choose = "yes";
	});
}

function resetChosenAttribute() {
	computerAttributeItems.forEach((item) => {
		item.dataset.choose = "no";
	});
}

// ---------------------------------------------------------------------------
// Result dialog
// ---------------------------------------------------------------------------

function showDialog(result) {
	const isFinal = result === "winner" || result === "defeat";
	closeDialog();

	dialogTitle.textContent = DIALOG_TITLES[result] ?? "No parameter found.";
	dialogContent.dataset.contentType = DIALOG_CONTENT_TYPES[result];
	// The Restart button only exists on the final dialog; for round results
	// it stays hidden. (The old code toggled this class, which could leave
	// the button in the wrong state if dialogs overlapped.)
	dialogButtons.classList.toggle("hide-button", !isFinal);

	dialog.show();
	dialogBackdrop.classList.add("backdrop--visible");

	// Round results close themselves when the animation ends; the final
	// dialog stays open until the player clicks Restart.
	if (!isFinal) {
		dialog.classList.add("animate-dialog");
		dialog.addEventListener(
			"animationend",
			() => {
				resetState();
				dialog.classList.remove("animate-dialog");
			},
			{ once: true }
		);
	}
}

function closeDialog() {
	if (dialog.open) {
		dialog.close();
		dialogBackdrop.classList.remove("backdrop--visible");
	}
}

// ---------------------------------------------------------------------------
// Round logic
// ---------------------------------------------------------------------------

function getWinner(userCard, computerCard, attribute) {
	if (userCard[attribute] > computerCard[attribute]) return userCard;
	if (userCard[attribute] < computerCard[attribute]) return computerCard;
	return null; // tie
}

function handleVictoryState(winner, userCard, computerCard) {
	if (winner === userCard) {
		state.pointsUser++;
		removeCard(computerCard, state.computerDeck);
		showDialog(state.computerDeck.length === 0 ? "winner" : "win");
	} else if (winner === computerCard) {
		state.pointsComputer++;
		removeCard(userCard, state.userDeck);
		showDialog(state.userDeck.length === 0 ? "defeat" : "lose");
	} else {
		state.pointsUser++;
		state.pointsComputer++;
		showDialog("tie");
	}
}

function checkVictory(userCard, computerCard) {
	const attribute = getAttributeSelected();
	if (!attribute || !userCard || !computerCard) return;
	handleVictoryState(getWinner(userCard, computerCard, attribute), userCard, computerCard);
	updatePointsDisplay();
	clearRadios();
	listCardsRemain();
}

// ---------------------------------------------------------------------------
// Game flow
// ---------------------------------------------------------------------------

function resetPoints() {
	state.pointsUser = 0;
	state.pointsComputer = 0;
	updatePointsDisplay();
}

// Hides both cards, closes the dialog and returns the buttons to their
// initial state (Shuffle enabled, Play disabled).
function resetState() {
	clearTimeout(playTimeoutId);
	clearTimeout(shuffleTimeoutId);
	closeDialog();
	turnOffLegendary();
	rotateCard(cardUser, viewUser, 0);
	rotateCard(cardComputer, viewComputer, 0);
	enableElement(shuffleBtn);
	disableElement(playBtn);
	imgUser.src = DEFAULT_IMAGE;
	imgComputer.src = DEFAULT_IMAGE;
}

function restartGame() {
	resetState();
	resetPoints();
	clearRadios();
	try {
		createDeck();
	} catch (error) {
		console.error(error);
		return;
	}
	listCardsRemain();
}

// ---------------------------------------------------------------------------
// Events
// ---------------------------------------------------------------------------

menuHelp.addEventListener("click", () => {
	// showHelp() lives in guide.js.
	if (typeof showHelp === "function") showHelp();
});

menuStart.addEventListener("click", () => {
	document.querySelectorAll("[data-game-element]").forEach((item) => item.removeAttribute("data-game-element"));
	menu.setAttribute("data-game-element", "");
});

playBtn.addEventListener("click", () => {
	const attribute = getAttributeSelected();
	if (!attribute) return;

	hideNonChosenAttribute(attribute);
	rotateCard(cardComputer, viewComputer, 180);
	updateLegendary(state.computerCard, cardComputer);
	disableElement(playBtn); // prevent double-play while the result is pending

	clearTimeout(playTimeoutId);
	playTimeoutId = setTimeout(() => checkVictory(state.userCard, state.computerCard), PLAY_DELAY_MS);
});

restartBtn.addEventListener("click", () => {
	if (state.pointsUser !== 0 || state.pointsComputer !== 0) restartGame();
});

shuffleBtn.addEventListener("click", () => {
	state.userCard = getCard(state.userDeck);
	state.computerCard = getCard(state.computerDeck);
	if (!state.userCard || !state.computerCard) return; // no cards left; restart instead

	listAttrs(state.userCard, state.computerCard);
	resetChosenAttribute();
	disableElement(shuffleBtn);
	shuffleBtn.classList.add("load-shuffle");

	clearTimeout(shuffleTimeoutId);
	shuffleTimeoutId = setTimeout(() => {
		rotateCard(cardUser, viewUser, 180);
		updateLegendary(state.userCard, cardUser);
		enableElement(playBtn);
		shuffleBtn.classList.remove("load-shuffle");
	}, SHUFFLE_DELAY_MS);
});

dialogRestartButton.addEventListener("click", () => {
	restartGame();
	dialogButtons.classList.add("hide-button");
});

// ---------------------------------------------------------------------------
// Init
// ---------------------------------------------------------------------------

// Radio values are fixed ("attack" / "agility" / "defense"), so set them
// once here instead of on every shuffle.
radios.forEach((radio, index) => {
	radio.value = ATTRIBUTES[index];
});

dialogButtons.classList.add("hide-button");

try {
	createDeck();
} catch (error) {
	console.error(error);
}

listCardsRemain();
