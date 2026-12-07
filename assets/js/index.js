"use strict";

/*
 * Super Trunfo RE 2026 — core game logic (features branch).
 *
 * Rules (kept exactly as the original):
 * - 24 cards, split 12 / 12 between user and computer.
 * - Each round a random card is drawn from each deck (not the top card).
 * - The player picks one attribute; the higher value wins the round.
 * - The loser of the round loses the drawn card from their deck.
 * - A tie gives 1 point to each side and nobody loses a card.
 * - The game ends when one deck is empty ("winner" / "defeat").
 * - Chris Redfield and Albert Wesker are legendary cards.
 * - Sounds: card-flip on reveal, hover sound on attribute select,
 *   main theme starts with the game and can be toggled on/off.
 */

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const DEFAULT_IMAGE = "./assets/image/card-placeholder.svg";
const PLAY_DELAY_MS = 1500; // wait before revealing the round result
const ELEVATE_MS = 800; // card "elevate" animation length
const POINTS_TO_WIN = 10; // first to this many points wins the match
const COMPUTER_PICK_DELAY_MS = 900; // pause so the player sees the computer's pick
const ATTRIBUTES = ["attack", "agility", "defense"];

const DIALOG_TITLES = {
	win: "You Won The Round",
	lose: "CPU Won The Round",
	tie: "Stalemate — Cards To Pot",
	defeat: `Defeat — ${POINTS_TO_WIN} Points`,
	winner: `Victory — ${POINTS_TO_WIN} Points`
};

// Outcome icon per the result-dialog mockup (§8). Finals hide the
// icon — the blood splatter takes its place behind the title.
const DIALOG_ICONS = {
	win: "check_circle",
	lose: "dangerous",
	tie: "layers"
};

// Final-dialog quote (§8 mockup). The victory line is the mockup's
// own text; the defeat line matches it in tone.
const DIALOG_QUOTES = {
	winner: "You survived Raccoon City's worst.",
	defeat: "Raccoon City claims another."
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
// ---------------------------------------------------------------------------
// Deck data — card templates (no fixed stats anymore; see the balance
// engine below, which rolls fresh stats for every match).
// ---------------------------------------------------------------------------
// Image paths are relative ("./assets/..."), not root-absolute ("/assets/..."),
// so the game also works when hosted under a subpath (e.g. GitHub Pages).
//
// Each card has:
// - category: which balance profile it uses (see CATEGORIES).
// - focus: its signature attribute ("balanced" = no signature attribute).
// - floors: per-attribute minimums for iconic traits that must never roll
//   low (e.g. Chris must always hit hard). Omit an attribute to use the
//   category/focus floor instead.
const CARDS = [
	{
		name: "Jill Valentine",
		image: "./assets/image/jill.webp",
		category: "hero",
		focus: "balanced",
		floors: { attack: 7, agility: 7, defense: 7 }
		// Arquétipo: Equilibrada/Tática.
	},
	{
		name: "Ada Wong",
		image: "./assets/image/ada-wong.webp",
		category: "agent",
		focus: "agility",
		floors: { agility: 9 }
		// Arquétipo: Velocista. Alta esquiva, defesa mais frágil.
	},
	{
		name: "Claire Redfield",
		image: "./assets/image/claire_2.webp",
		category: "hero",
		focus: "defense",
		floors: { defense: 8, agility: 7 }
		// Arquétipo: Sobrevivente. Defesa sólida e agilidade decente.
	},
	{
		name: "Piers Nivans",
		image: "./assets/image/piers.webp",
		category: "agent",
		focus: "attack"
		// Arquétipo: Sniper/Suporte Ofensivo.
	},
	{
		name: "Rebecca Chambers",
		image: "./assets/image/rebecca_chambers.webp",
		category: "support",
		focus: "agility"
		// Arquétipo: Medic/Support.
	},
	{
		legend: true,
		name: "Chris Redfield",
		image: "./assets/image/chris.webp",
		category: "legend",
		focus: "attack",
		floors: { attack: 9, defense: 8 }
		// Arquétipo: Legend/Brute. O máximo da força humana.
	},
	{
		name: "Ethan Winters",
		image: "./assets/image/ethan.webp",
		category: "support",
		focus: "defense",
		floors: { defense: 8.5 }
		// Arquétipo: Tanque de Regeneração (mofo).
	},
	{
		name: "Vector",
		image: "./assets/image/vector.webp",
		category: "agent",
		focus: "agility"
		// Arquétipo: Stealth.
	},
	{
		name: "Hunk",
		image: "./assets/image/hunk.webp",
		category: "hero",
		focus: "balanced",
		floors: { attack: 7, agility: 7, defense: 7 }
		// Arquétipo: Profissional. Estatísticas muito consistentes.
	},
	{
		name: "Helena Harper",
		image: "./assets/image/helena.webp",
		category: "agent",
		focus: "balanced"
		// Arquétipo: Agente. Balanceada, levemente inferior a Leon/Jill.
	},
	{
		name: "Leon S. Kennedy",
		image: "./assets/image/leon.webp",
		category: "hero",
		focus: "agility",
		floors: { agility: 8.5, attack: 7.5 }
		// Arquétipo: Herói de Ação. Excelente agilidade e ataque.
	},
	{
		name: "Luiz Serra",
		image: "./assets/image/luiz.webp",
		category: "support",
		focus: "defense"
		// Arquétipo: Carta "Azarão".
	},
	{
		name: "Carlos Oliveira",
		image: "./assets/image/carlos.webp",
		category: "agent",
		focus: "attack"
		// Arquétipo: Mercenário Pesado. Bom ataque, lento.
	},
	{
		name: "Barry Burton",
		image: "./assets/image/barry.webp",
		category: "agent",
		focus: "attack",
		floors: { attack: 9 }
		// Arquétipo: Canhão de Vidro (Magnum).
	},
	{
		name: "Bitorez",
		image: "./assets/image/bitorez.webp",
		category: "boss",
		focus: "defense",
		floors: { attack: 8, defense: 8.5 }
		// Arquétipo: Boss Inicial. Forte e resistente, mas muito lento.
	},
	{
		legend: true,
		name: "Albert Wesker",
		image: "./assets/image/wesker.webp",
		category: "legend",
		focus: "agility",
		floors: { agility: 9.5, attack: 8.5, defense: 7.5 }
		// Arquétipo: Legend/God Tier. Agilidade máxima.
	},
	{
		name: "Krauser",
		image: "./assets/image/krauser.webp",
		category: "boss",
		focus: "attack",
		floors: { attack: 8.5 }
		// Arquétipo: Duelista. Combate direto forte.
	},
	{
		name: "Nemesis",
		image: "./assets/image/nemesis.webp",
		category: "boss",
		focus: "defense",
		floors: { defense: 9, attack: 8 }
		// Arquétipo: Juggernaut. A maior defesa do jogo.
	},
	{
		name: "Sherry Birkin",
		image: "./assets/image/sherry.webp",
		category: "support",
		focus: "agility"
		// Arquétipo: Regeneradora Ágil.
	},
	{
		name: "Jake Muller",
		image: "./assets/image/jake.webp",
		category: "hero",
		focus: "attack"
		// Arquétipo: Lutador. Atributos físicos altos herdados de Wesker.
	},
	{
		name: "Ultimate Abyss",
		image: "./assets/image/Ultimate_Abyss.webp",
		category: "boss",
		focus: "attack"
		// Boss final: força bruta acima de tudo.
	},
	{
		name: "Eveline",
		image: "./assets/image/eveline.webp",
		category: "boss",
		focus: "agility"
		// Arquétipo: Boss. Rápida e imprevisível.
	},
	{
		name: "Grace Ashcroft",
		image: "./assets/image/grace_ashcroft.webp",
		category: "agent",
		focus: "balanced"
		// Arquétipo: Agente. Investigadora precisa e equilibrada.
	},
	{
		name: "Lady Hunk",
		image: "./assets/image/Lady_hunk.webp",
		category: "agent",
		focus: "balanced"
		// Arquétipo: Profissional. Versátil como o Hunk original.
	}
];

// ---------------------------------------------------------------------------
// Balance engine
// ---------------------------------------------------------------------------
// Every match rolls fresh stats for all 24 cards, following these rules:
//  1. No attribute ever drops below GLOBAL_MIN_ATTRIBUTE (5).
//  2. Important characters keep their iconic traits: each card's category
//     sets a floor per attribute, its focus attribute gets a higher floor,
//     and `floors` can pin a specific minimum (Chris attack >= 9, ...).
//  3. No supreme card: every card must lose to some other card in at least
//     one attribute (a tie does not count as losing).
//  4. Each card's total stays inside its category budget, so a high roll
//     in one attribute costs points somewhere else.
// To add a new rule later, add its check to validateDeck() and its data
// to CATEGORIES or to the card's profile above — the generator and the
// game flow do not need to change.
const GLOBAL_MIN_ATTRIBUTE = 5;
const MAX_ATTRIBUTE = 10;
const STAT_STEP = 0.5;

const CATEGORIES = {
	// total: [min, max] sum of the three attributes.
	// floor: per-attribute minimum for the category.
	// focusFloor: minimum for the card's focus (signature) attribute.
	// cap: per-attribute maximum.
	legend: { total: [26, 28], floor: 6.5, focusFloor: 9, cap: 10 },
	hero: { total: [24, 26], floor: 6, focusFloor: 8.5, cap: 10 },
	boss: { total: [24, 27], floor: 5, focusFloor: 8.5, cap: 10 },
	agent: { total: [22, 25], floor: 5.5, focusFloor: 8, cap: 9.5 },
	support: { total: [20, 23.5], floor: 5, focusFloor: 7.5, cap: 9 }
};

// Per-attribute minimum for one card: the highest of the global minimum,
// the category floor, the focus floor (when the attribute is the focus)
// and an explicit floors override.
function attributeFloors(card) {
	const category = CATEGORIES[card.category];
	const floors = {};
	for (const attribute of ATTRIBUTES) {
		floors[attribute] = Math.max(
			GLOBAL_MIN_ATTRIBUTE,
			category.floor,
			card.focus === attribute ? category.focusFloor : 0,
			card.floors?.[attribute] ?? 0
		);
	}
	return floors;
}

// Random value in [min, max], in STAT_STEP steps.
function rollStat(min, max) {
	const steps = Math.round((max - min) / STAT_STEP);
	return min + Math.floor(Math.random() * (steps + 1)) * STAT_STEP;
}

function totalStats(stats) {
	return ATTRIBUTES.reduce((sum, attribute) => sum + stats[attribute], 0);
}

// Nudges a card's total into its category budget by adding/removing
// STAT_STEP steps on random attributes, never breaking a floor or a cap.
function fitTotalBudget(stats, floors, category) {
	for (let guard = 0; guard < 100; guard++) {
		const total = totalStats(stats);
		if (total >= category.total[0] && total <= category.total[1]) return;
		if (total < category.total[0]) {
			const raisable = ATTRIBUTES.filter((attribute) => stats[attribute] < category.cap);
			if (raisable.length === 0) return;
			stats[raisable[Math.floor(Math.random() * raisable.length)]] += STAT_STEP;
		} else {
			const lowerable = ATTRIBUTES.filter((attribute) => stats[attribute] > floors[attribute]);
			if (lowerable.length === 0) return;
			stats[lowerable[Math.floor(Math.random() * lowerable.length)]] -= STAT_STEP;
		}
	}
}

function generateCardStats(card) {
	const category = CATEGORIES[card.category];
	const floors = attributeFloors(card);
	const stats = {};
	for (const attribute of ATTRIBUTES) {
		stats[attribute] = rollStat(floors[attribute], category.cap);
	}
	fitTotalBudget(stats, floors, category);
	return stats;
}

// A card is supreme when no other card beats it in any attribute
// (ties do not count as losing). Returns that card, or null.
function findSupremeCard(cards) {
	for (const card of cards) {
		const beaten = cards.some(
			(other) => other !== card && ATTRIBUTES.some((attribute) => other[attribute] > card[attribute])
		);
		if (!beaten) return card;
	}
	return null;
}

// Last-resort fix for a supreme card: shave 0.5 off its strongest
// attribute (when above its floor), otherwise raise the best rival's
// weakest attribute. Only used when re-rolling did not resolve it.
function dethrone(supreme, cards) {
	const floors = attributeFloors(supreme);
	const strongest = ATTRIBUTES.reduce((best, attribute) =>
		supreme[attribute] > supreme[best] ? attribute : best
	);
	if (supreme[strongest] > floors[strongest]) {
		supreme[strongest] -= STAT_STEP;
		return;
	}
	const category = CATEGORIES[supreme.category];
	const rival = cards
		.filter((other) => other !== supreme)
		.sort((a, b) => totalStats(b) - totalStats(a))[0];
	const weakest = ATTRIBUTES.reduce((worst, attribute) =>
		rival[attribute] < rival[worst] ? attribute : worst
	);
	if (rival[weakest] < category.cap) rival[weakest] += STAT_STEP;
}

// Checks every balance rule for a generated deck. Returns a list of
// violations (empty = valid). Add new rules here.
function validateDeck(cards) {
	const violations = [];
	for (const card of cards) {
		const category = CATEGORIES[card.category];
		for (const attribute of ATTRIBUTES) {
			if (card[attribute] < GLOBAL_MIN_ATTRIBUTE) {
				violations.push(`${card.name}: ${attribute} ${card[attribute]} < ${GLOBAL_MIN_ATTRIBUTE}`);
			}
			if (card[attribute] > MAX_ATTRIBUTE) {
				violations.push(`${card.name}: ${attribute} ${card[attribute]} > ${MAX_ATTRIBUTE}`);
			}
		}
		const total = totalStats(card);
		if (total < category.total[0] || total > category.total[1]) {
			violations.push(`${card.name}: total ${total} outside [${category.total[0]}, ${category.total[1]}]`);
		}
	}
	const supreme = findSupremeCard(cards);
	if (supreme) violations.push(`${supreme.name} is supreme (beats or ties every card in all attributes)`);
	return violations;
}

// Rolls fresh stats for all 24 cards and guarantees a valid deck:
// re-rolls a supreme card until none is left, then nudges as a fallback.
function generateBalancedDeck() {
	const cards = CARDS.map((card) => ({ ...card, ...generateCardStats(card) }));
	for (let attempt = 0; attempt < 50; attempt++) {
		const supreme = findSupremeCard(cards);
		if (!supreme) break;
		Object.assign(supreme, generateCardStats(supreme));
	}
	let supreme = findSupremeCard(cards);
	for (let guard = 0; guard < 20 && supreme; guard++) {
		dethrone(supreme, cards);
		supreme = findSupremeCard(cards);
	}
	const violations = validateDeck(cards);
	if (violations.length > 0) console.warn("Unbalanced deck:", violations);
	return cards;
}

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
const remainsUserSpans = document.querySelectorAll("[data-remains-cards='user']");
const remainsComputerSpans = document.querySelectorAll("[data-remains-cards='computer']");
const computerAttributeSpans = document.querySelectorAll("[data-attr='computer']");
const userAttributeSpans = document.querySelectorAll("[data-attr='user']");
const computerAttributeItems = document.querySelectorAll(".attr-computer");
const radios = document.querySelectorAll("input[name='rad-attr']");
const dialog = document.getElementById("dialogWinLose");
const dialogTitle = document.getElementById("dialog-title");
const dialogSubtitle = document.getElementById("dialog-subtitle");
const dialogEyebrow = document.getElementById("dialog-eyebrow");
const dialogIcon = document.getElementById("dialog-icon");
const dialogDetail = document.getElementById("dialog-detail");
const dialogSplatter = document.getElementById("dialog-splatter");
const potChipDesktop = document.getElementById("pot-chip-desktop");
const potChipMobile = document.getElementById("pot-chip-mobile");
const pickChipUser = document.getElementById("pick-chip-user");
const pickChipComputer = document.getElementById("pick-chip-computer");
const turnIndicator = document.getElementById("turn-indicator");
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
const cardFlipAudio = document.getElementById("audio-flip");
const mainThemeMusic = document.getElementById("main-music");
const btnToggleMusic = document.getElementById("btn-toggle-music");
const musicIcon = document.getElementById("music-on");
const musicStateText = document.getElementById("music-state-text");
const attrHoverAudio = document.getElementById("audio-hover");

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------

const state = {
	pointsUser: 0,
	pointsComputer: 0,
	userCard: null,
	computerCard: null,
	userDeck: [],
	computerDeck: [],
	pot: [],
	picker: "user", // who chooses the attribute this round ("user" | "computer")
	musicOn: true
};

// Pending timeouts, so a restart can cancel a round that is still waiting
// to reveal its result instead of letting it fire on stale cards.
let playTimeoutId = null;
let shuffleTimeoutId = null;
let computerPlayTimeoutId = null;

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------

const enableElement = (element) => element.removeAttribute("disabled");
const disableElement = (element) => element.setAttribute("disabled", "true");

function updatePointsDisplay() {
	displayPointsUser.textContent = String(state.pointsUser);
	displayPointsComputer.textContent = String(state.pointsComputer);
	// The leader's number gets the moss tint (§8); tied scores stay bone.
	displayPointsUser.classList.toggle(
		"score-strip__number--leading",
		state.pointsUser > state.pointsComputer
	);
	displayPointsComputer.classList.toggle(
		"score-strip__number--leading",
		state.pointsComputer > state.pointsUser
	);
}

// Who picks the attribute this round, and how many cards the pot holds.
// The pot lives in its own chip (VS divider on desktop, score strip on
// mobile); the turn line only names the picker (and the selected
// attribute, on the player's turn).
function updateTurnIndicator() {
	const selected = state.picker === "user" ? getAttributeSelected() : null;
	const selectedText = selected
		? ` (${selected.charAt(0).toUpperCase() + selected.slice(1)} selected)`
		: "";
	turnIndicator.textContent =
		state.picker === "user"
			? `Your turn — pick an attribute${selectedText}`
			: `Computer's turn — picking…`;

	// Pot chips: hidden while the pot is empty.
	const potText = `Pot: ${state.pot.length}`;
	[potChipDesktop, potChipMobile].forEach((chip) => {
		if (!chip) return;
		chip.hidden = state.pot.length === 0;
		chip.querySelector(".pot-chip__text").textContent = potText;
	});

	// "Picks next" marker lives on the picking side's rail (§7.3).
	pickChipUser.textContent = state.picker === "user" ? "Picks next" : "Waiting";
	pickChipComputer.textContent = state.picker === "computer" ? "Picks next" : "Waiting";
	pickChipUser.classList.toggle("pick-chip--active", state.picker === "user");
	pickChipComputer.classList.toggle("pick-chip--active", state.picker === "computer");
}

function setRadiosEnabled(enabled) {
	radios.forEach((radio) => {
		if (enabled) enableElement(radio);
		else disableElement(radio);
	});
}

// The computer always picks its own best attribute (ties keep the first).
function computerPickAttribute() {
	return ATTRIBUTES.reduce((best, attribute) =>
		state.computerCard[attribute] > state.computerCard[best] ? attribute : best
	);
}

// ---------------------------------------------------------------------------
// Audio
// ---------------------------------------------------------------------------

function playFlipSound() {
	cardFlipAudio.volume = 0.9;
	cardFlipAudio.play();
}

function playHoverSound() {
	attrHoverAudio.currentTime = 0;
	attrHoverAudio.volume = 0.2;
	attrHoverAudio.play();
}

function toggleMainMusic() {
	if (state.musicOn) {
		mainThemeMusic.pause();
		musicStateText.textContent = "OFF";
		state.musicOn = false;
	} else {
		mainThemeMusic.play();
		musicStateText.textContent = "ON";
		state.musicOn = true;
	}
	// Icon + red "playing" dot + aria-pressed carry the visible state
	// (§10); the ON/OFF text stays as a visually hidden state label.
	musicIcon.textContent = state.musicOn ? "music_note" : "music_off";
	btnToggleMusic.setAttribute("aria-pressed", String(state.musicOn));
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

// Rolls fresh balanced stats for the match, shuffles the deck and splits
// it evenly between the players.
function createDeck() {
	if (CARDS.length % 2 !== 0) {
		throw new Error("Deck must have an even number of cards.");
	}
	const shuffled = shuffle(generateBalancedDeck());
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
	// One bar per card; the bars overlap so the stack stays compact.
	for (let i = 0; i < size; i++) {
		fragment.appendChild(itemTemplate.cloneNode(true));
	}
	listElement.appendChild(fragment);
}

function listCardsRemain() {
	renderDeckList(listDeckUser, state.userDeck.length);
	renderDeckList(listDeckComputer, state.computerDeck.length);
	// Every deck-count label (side rail + card back) stays in sync.
	remainsUserSpans.forEach((span) => {
		span.textContent = String(state.userDeck.length);
	});
	remainsComputerSpans.forEach((span) => {
		span.textContent = String(state.computerDeck.length);
	});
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

// Round recap line for the result dialog (§8 mockup), e.g.
// "Claire Redfield's Agility (9) beat Jill Valentine (8). +1 point
// — you take the CPU's card. CPU picks next." The loser picks the
// next attribute, so the picker note always names the loser.
function roundDetail(result, userCard, computerCard) {
	const attribute = getAttributeSelected();
	// Without the round's attribute (e.g. a dialog opened without a
	// selected attribute), fall back to a generic recap so the dialog
	// never shows an empty detail line.
	if (!attribute || !userCard || !computerCard) {
		if (result === "win") return "+1 point — you take the CPU's card. CPU picks next.";
		if (result === "lose") return "CPU scores a point and takes your card — you pick next.";
		return "Nobody scores — both cards go to the pot.";
	}
	const label = attribute[0].toUpperCase() + attribute.slice(1);
	const userValue = userCard[attribute];
	const computerValue = computerCard[attribute];
	if (result === "win") {
		return `${userCard.name}'s ${label} (${userValue}) beat ${computerCard.name} (${computerValue}). +1 point — you take the CPU's card. CPU picks next.`;
	}
	if (result === "lose") {
		return `${computerCard.name}'s ${label} (${computerValue}) beat ${userCard.name} (${userValue}). CPU scores a point — you pick next.`;
	}
	return `Both cards tied on ${label} (${userValue}). Nobody scores — both cards go to the pot.`;
}

function showDialog(result, userCard, computerCard) {
	const isFinal = result === "winner" || result === "defeat";
	closeDialog();

	dialogTitle.textContent = DIALOG_TITLES[result] ?? "No parameter found.";
	dialogContent.dataset.contentType = DIALOG_CONTENT_TYPES[result];
	// Finals show the "Match Complete" eyebrow, the blood-splatter
	// accent and the typewriter quote; rounds show the outcome icon
	// and the round recap instead. Both show the score line.
	dialogSplatter.hidden = !isFinal;
	dialogEyebrow.hidden = !isFinal;
	if (isFinal) {
		dialogIcon.hidden = true;
		dialogDetail.textContent = DIALOG_QUOTES[result] ?? "";
		dialogDetail.hidden = !dialogDetail.textContent;
		dialogSubtitle.textContent = `Final: You ${state.pointsUser} — ${state.pointsComputer} CPU`;
	} else {
		dialogIcon.textContent = DIALOG_ICONS[result] ?? "layers";
		dialogIcon.hidden = false;
		dialogDetail.textContent = roundDetail(result, userCard, computerCard);
		dialogDetail.hidden = !dialogDetail.textContent;
		dialogSubtitle.textContent = `You ${state.pointsUser} — ${state.pointsComputer} CPU`;
	}
	dialogSubtitle.hidden = false;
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

// The winner takes the loser's drawn card plus everything in the pot.
// Keeping all 24 cards in play is what lets the match be decided by
// points: if the loser's card vanished instead, the decks would run out
// long before anyone reached POINTS_TO_WIN.
function takeSpoils(winner, loserCard) {
	const winnerDeck = winner === "user" ? state.userDeck : state.computerDeck;
	const loserDeck = winner === "user" ? state.computerDeck : state.userDeck;
	removeCard(loserCard, loserDeck);
	winnerDeck.push(loserCard, ...state.pot);
	state.pot = [];
}

// The match ends when someone reaches POINTS_TO_WIN, or when a deck runs
// out (only possible after a long losing streak, since the winner takes
// the loser's card — kept as a safety net).
function isMatchOver(winner) {
	const points = winner === "user" ? state.pointsUser : state.pointsComputer;
	const opponentDeck = winner === "user" ? state.computerDeck : state.userDeck;
	return points >= POINTS_TO_WIN || opponentDeck.length === 0;
}

function handleVictoryState(winner, userCard, computerCard) {
	if (winner === userCard) {
		state.pointsUser++;
		takeSpoils("user", computerCard);
		state.picker = "computer"; // the loser picks the next attribute
		showDialog(isMatchOver("user") ? "winner" : "win", userCard, computerCard);
	} else if (winner === computerCard) {
		state.pointsComputer++;
		takeSpoils("computer", userCard);
		state.picker = "user"; // the loser picks the next attribute
		showDialog(isMatchOver("computer") ? "defeat" : "lose", userCard, computerCard);
	} else {
		// Tie: no points for either side; both cards go to the pot for
		// the next round's winner. If a deck would run out, the side
		// with cards left wins (safety net — same rule as the sim).
		state.pot.push(userCard, computerCard);
		removeCard(userCard, state.userDeck);
		removeCard(computerCard, state.computerDeck);
		if (state.userDeck.length === 0 || state.computerDeck.length === 0) {
			showDialog(state.userDeck.length === 0 ? "defeat" : "winner", userCard, computerCard);
		} else {
			showDialog("tie", userCard, computerCard);
		}
	}
}

function checkVictory(userCard, computerCard) {
	const attribute = getAttributeSelected();
	if (!attribute || !userCard || !computerCard) return;
	handleVictoryState(getWinner(userCard, computerCard, attribute), userCard, computerCard);
	updatePointsDisplay();
	clearRadios();
	listCardsRemain();
	updateTurnIndicator();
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
	clearTimeout(computerPlayTimeoutId);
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
	state.pot = [];
	state.picker = "user"; // the player always picks first
	setRadiosEnabled(true);
	updateTurnIndicator();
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

// The menu has its own Help button (same action as the header one).
document.querySelectorAll("[data-open-guide]").forEach((button) => {
	button.addEventListener("click", () => {
		if (typeof showHelp === "function") showHelp();
	});
});

menuStart.addEventListener("click", () => {
	document.querySelectorAll("[data-game-element]").forEach((item) => item.removeAttribute("data-game-element"));
	menu.setAttribute("data-game-element", "");
	mainThemeMusic.volume = 0.45;
	mainThemeMusic.muted = false;
	mainThemeMusic.play();
});

btnToggleMusic.addEventListener("click", toggleMainMusic);

function playRound() {
	const attribute = getAttributeSelected();
	if (!attribute) return;

	hideNonChosenAttribute(attribute);
	rotateCard(cardComputer, viewComputer, 180);
	playFlipSound();
	updateLegendary(state.computerCard, cardComputer);
	disableElement(playBtn); // prevent double-play while the result is pending

	clearTimeout(playTimeoutId);
	playTimeoutId = setTimeout(() => checkVictory(state.userCard, state.computerCard), PLAY_DELAY_MS);
}

playBtn.addEventListener("click", playRound);

restartBtn.addEventListener("click", () => {
	if (state.pointsUser !== 0 || state.pointsComputer !== 0 || state.pot.length > 0) restartGame();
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
		playFlipSound();
		updateLegendary(state.userCard, cardUser);
		shuffleBtn.classList.remove("load-shuffle");
		if (state.picker === "computer") {
			// Computer's turn: it picks its best attribute, the choice
			// is shown on the radios, then it plays by itself.
			const attribute = computerPickAttribute();
			const radio = [...radios].find((candidate) => candidate.value === attribute);
			if (radio) radio.checked = true;
			setRadiosEnabled(false);
			updateTurnIndicator();
			clearTimeout(computerPlayTimeoutId);
			computerPlayTimeoutId = setTimeout(playRound, COMPUTER_PICK_DELAY_MS);
		} else {
			setRadiosEnabled(true);
			enableElement(playBtn);
		}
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
// once here instead of on every shuffle. Selecting one also plays the
// hover sound.
updateTurnIndicator();

radios.forEach((radio, index) => {
	radio.value = ATTRIBUTES[index];
	radio.addEventListener("click", playHoverSound);
	// Keep the "(Agility selected)" suffix of the turn indicator in sync.
	radio.addEventListener("click", updateTurnIndicator);
});

dialogButtons.classList.add("hide-button");

try {
	createDeck();
} catch (error) {
	console.error(error);
}

listCardsRemain();
