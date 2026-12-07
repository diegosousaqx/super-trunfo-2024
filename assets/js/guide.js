const guideDialog = document.getElementById("guide-dialog");
const guideVisualizer = document.getElementById("guide-visualizer");
const letsPlay = document.getElementById("letsplay");

const MARK_GUIDE = `
### Super Trumps Resident Evil

1. **Getting Started:**
   - Objective: Be the first to 10 points.

2. **Getting Cards:**
   - Click "Shuffle" for a random card each.
   - Start with full deck.

3. **Playing a Round:**
   - Whoever lost the last round chooses the attribute (you choose first).
   - Choose your attribute clicking on it.
   - Click "Play" to see the computer's card and check who wins the round.
   - Highest attribute wins. The winner takes the loser's card — and any cards in the pot.

4. **Ties and the Pot:**
   - On a tie, nobody scores and both cards go to the pot.
   - The next round's winner takes all the pot cards.

5. **Winning and Losing:**
   - Win a round to score 1 point. First to 10 points wins the match.
   - If a deck runs out of cards, the player with cards left wins.

5. **Enjoy and Replay:**
   - Have fun with SP-RE 2026!
`;
function showHelp(){
	guideVisualizer.innerHTML = DOMPurify.sanitize(marked.parse(MARK_GUIDE));
	guideDialog.showModal();
}
letsPlay.addEventListener("click", () => {
	if (guideDialog instanceof HTMLDialogElement && guideDialog.open) {
		guideDialog.close();
	}
});
