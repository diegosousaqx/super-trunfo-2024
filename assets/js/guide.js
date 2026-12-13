// Tutorial carousel (§9): five slides rendered from a data array,
// horizontal scroll-snap, swipe hint chevron, dots + counter, and a
// Skip / "Let's play" CTA. No markdown dependency anymore.

const guideDialog = document.getElementById("guide-dialog");
const carouselRoot = document.getElementById("carousel-root");
const carouselTrack = document.getElementById("carousel-track");
const slideCounter = document.getElementById("slide-counter");
const carouselDots = document.getElementById("carousel-dots");
const chevron = document.getElementById("carousel-chevron");
const prevButton = document.getElementById("carousel-prev");
const ctaButton = document.getElementById("carousel-cta");
const ctaLabel = document.getElementById("carousel-cta-label");

const GUIDE_SLIDES = [
	{
		icon: "gps_fixed",
		title: "1. The goal",
		body: "Be the first to 10 points. Points win the match — not the cards.",
		note: "File Note #01 — Survive the draw.",
	},
	{
		icon: "shuffle",
		title: "2. Your cards",
		body: "You and the computer get 12 cards each. Stats are drawn fresh every match, so no card is unbeatable.",
		note: "File Note #02 — Trust no stat line.",
	},
	{
		icon: "touch_app",
		title: "3. Play a round",
		body: "Shuffle for a random card. Whoever lost the last round picks the attribute — you pick first. Highest value wins and takes the loser's card.",
	},
	{
		icon: "layers",
		title: "4. Ties & the pot",
		body: "On a tie nobody scores — both cards go to the pot. The next winner takes them all.",
	},
	{
		icon: "emoji_events",
		title: "5. Winning",
		body: "Win a round, score 1 point. First to 10 takes the match.",
	},
];

const LAST_SLIDE = GUIDE_SLIDES.length - 1;
let currentSlide = 0;
let chevronDismissed = false;

function buildCarousel() {
	const fragment = document.createDocumentFragment();
	GUIDE_SLIDES.forEach((slide, index) => {
		const section = document.createElement("section");
		section.className = "carousel-slide";
		section.setAttribute("aria-label", `Slide ${index + 1} of ${GUIDE_SLIDES.length}`);

		const heading = document.createElement("div");
		heading.className = "carousel-slide__heading";
		const icon = document.createElement("span");
		icon.className = "material-symbols-outlined";
		icon.setAttribute("aria-hidden", "true");
		icon.textContent = slide.icon;
		const title = document.createElement("h3");
		title.className = "carousel-slide__title";
		title.textContent = slide.title;
		heading.append(icon, title);

		const body = document.createElement("p");
		body.className = "carousel-slide__body";
		body.textContent = slide.body;

		section.append(heading, body);
		if (slide.note) {
			const note = document.createElement("p");
			note.className = "carousel-slide__note";
			note.textContent = slide.note;
			section.append(note);
		}
		fragment.appendChild(section);

		const dot = document.createElement("button");
		dot.type = "button";
		dot.className = "carousel-dot";
		dot.dataset.slide = String(index);
		dot.setAttribute("aria-label", `Go to slide ${index + 1}`);
		dot.addEventListener("click", () => goToSlide(index));
		carouselDots.appendChild(dot);
	});
	carouselTrack.appendChild(fragment);
}

function scrollToSlide(index) {
	const left = index * carouselTrack.clientWidth;
	if (typeof carouselTrack.scrollTo === "function") {
		carouselTrack.scrollTo({ left, behavior: "smooth" });
	} else {
		carouselTrack.scrollLeft = left;
	}
}

function goToSlide(index) {
	currentSlide = Math.max(0, Math.min(LAST_SLIDE, index));
	scrollToSlide(currentSlide);
	updateCarouselUI(currentSlide);
}

function updateCarouselUI(index) {
	currentSlide = index;
	slideCounter.textContent = `${index + 1} / ${GUIDE_SLIDES.length}`;
	carouselDots.querySelectorAll(".carousel-dot").forEach((dot, i) => {
		dot.classList.toggle("carousel-dot--current", i === index);
	});
	// The swipe hint shows until the user scrolls past slide 1, then
	// fades out and never returns during this session.
	if (index > 0 && !chevronDismissed) {
		chevronDismissed = true;
		chevron.classList.add("carousel__chevron--hidden");
	}
	// Last slide turns Skip into the primary "Let's play" button.
	if (index === LAST_SLIDE) {
		ctaLabel.textContent = "Let's play";
		ctaButton.classList.remove("btn--ghost");
		ctaButton.classList.add("btn--primary");
	} else {
		ctaLabel.textContent = "Skip";
		ctaButton.classList.add("btn--ghost");
		ctaButton.classList.remove("btn--primary");
	}
}

carouselTrack.addEventListener("scroll", () => {
	const index = Math.round(carouselTrack.scrollLeft / carouselTrack.clientWidth);
	if (index !== currentSlide) updateCarouselUI(index);
});

chevron.addEventListener("click", () => goToSlide(currentSlide + 1));
prevButton.addEventListener("click", () => goToSlide(currentSlide - 1));
ctaButton.addEventListener("click", () => {
	if (guideDialog instanceof HTMLDialogElement && guideDialog.open) {
		guideDialog.close();
	}
});

carouselRoot.addEventListener("keydown", (event) => {
	if (event.key === "ArrowRight") goToSlide(currentSlide + 1);
	if (event.key === "ArrowLeft") goToSlide(currentSlide - 1);
});

buildCarousel();
updateCarouselUI(0);

function showHelp() {
	// Reopen on slide 1 (instantly, no smooth scroll from a stale slide).
	currentSlide = 0;
	carouselTrack.scrollLeft = 0;
	updateCarouselUI(0);
	guideDialog.showModal();
}
