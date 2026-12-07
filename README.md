# SP-RE (Super Trumps Resident Evil)

A card game that merges the excitement of Super Trumps with the sinister atmosphere of Resident Evil.

**Play it live:** https://diegosousaqx.github.io/super-trunfo-2024/

## How to play

- **Objective:** Be the first to **10 points**. Points are the victory condition — not the cards.
- **Setup:** 24 cards, split 12/12 between you and the computer. Each round draws a random card from each deck.
- **Card stats are drawn fresh every match.** Attack, agility and defense are re-rolled per match within each card's category budget, so no card is unbeatable and no two matches play the same.
- **Pick an attribute:** You pick first. After that, **whoever lost the last round picks the next attribute** — on the computer's turn it picks its own best attribute and plays by itself.
- **Win the round:** The highest attribute wins and scores **1 point**. The winner **takes the loser's card** (plus any cards in the pot), keeping all 24 cards in play.
- **Ties go to the pot:** On a tie nobody scores and both cards go to the pot. The next round's winner takes all the pot cards.
- **Win the match:** First to 10 points. If a deck runs out of cards first, the player with cards left wins (safety net).

### The balance engine

Stats are generated per match by a balance engine (`assets/js/index.js`):

- No attribute is ever below **5**.
- Cards belong to a category — `legend`, `hero`, `boss`, `agent` or `support` — each with its own total-point budget and floors.
- Iconic characters keep their traits (e.g. Chris Redfield's attack is never below 9, Wesker's agility never below 9.5).
- **There is no supreme card:** every card loses to some other card in at least one attribute.
- New rules plug into `validateDeck()`, one check per rule.

Monte Carlo simulations with the real engine (1,000 games per variant) put the player win rate at **~56%** when playing well — challenging, but fair.

## Features

- **Resident Evil theme:** 24 cards featuring characters from the franchise, including legendary cards (Chris Redfield and Albert Wesker).
- **Balance engine:** Random stats every match, with categories, floors and no supreme card (see above).
- **Points race:** First to 10 points wins; loser picks the next attribute; ties feed a pot.
- **Sounds and music:** Card flip/hover sounds, a main theme that starts with the game, and a music ON/OFF toggle.
- **Responsive layout:** Works on desktop and smartphones (see `docs/ui/sp_re_requiem_design_system.md` for the design specification).
- **Fisher-Yates shuffle:** The deck is shuffled with the Fisher-Yates algorithm, keeping every draw fair and unpredictable.

## Tech

Vanilla HTML, CSS and JavaScript — no framework, no build step. Just open `index.html` or serve the folder:

```bash
npx serve .
```

The site is deployed to GitHub Pages automatically on every push to `main` (`.github/workflows/`).

## Project structure

```
├── index.html            # Game layout
├── README.md             # This file
├── docs/ui/              # Design system spec + Stitch mockups (Requiem-inspired redesign)
├── assets/
│   ├── css/              # vars.css, main.css, cards.css, reset.css
│   ├── js/               # index.js (game core + balance engine), guide.js (help text)
│   ├── image/            # Card art, backgrounds, sounds
│   └── audio/            # Flip/hover sounds and main theme
```

## Screenshots

![](https://i.imgur.com/qw25H7L.png)
![](https://i.imgur.com/ju64yZM.png)

> Screenshots are from an earlier version of the game and will be refreshed after the redesign described in `docs/ui/sp_re_requiem_design_system.md`.

## Disclaimer

Fan project for study only. Not affiliated with or endorsed by Capcom Co., Ltd. Resident Evil is a trademark of Capcom. All original artwork in this repository was created for this project and does not copy Capcom's assets.
