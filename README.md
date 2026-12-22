# Audit Conveyor Belt

A 15-minute team game for the Loops segment of *Python and Programming Fundamentals*.
Teams predict what a Python loop does to a batch of payment vouchers, then watch an animated belt run it line by line.

- `host.html`: the projector screen (QR code, live scoreboard, debrief)
- `index.html`: the team phone screen (opened by scanning the QR code)

## Put it on GitHub Pages (about 5 minutes)

1. Create a new public repository, e.g. `audit-belt`.
2. Upload everything in this folder (keep the `assets` folder as it is).
3. In the repository, go to **Settings → Pages**, set **Source** to *Deploy from a branch*, choose `main` and `/ (root)`, then save.
4. After a minute or two your game is live at `https://<your-username>.github.io/audit-belt/host.html`.

## Dry run before the session

**Without internet (demo mode):** open `host.html?demo=1` and click **Open a test team** a few times. Each tab is a team; everything runs inside one browser.

**On the venue Wi-Fi (recommended, 5 minutes):** open `host.html` on your laptop and scan the QR code with your phone. Join as a test team and check that it appears on the scoreboard. Then click **New game** so the real session starts clean.

Live scores travel through ntfy.sh, a free public relay that needs no account. Each game gets its own random channel, and only team names and scores are sent. If the venue network blocks the relay, the dot at the bottom left turns red. Teams can still play, and after about 12 seconds their phones offer **Start without the scoreboard**. In that case, collect scores from their final screens instead.

## Running it on the day

| Time | What happens |
|---|---|
| 0:00 | Show `host.html` on the projector. One person per team scans the QR code and enters a team name. |
| 1:30 | Once all 3 teams show on the board, click **Start the belt**. |
| 1:30–3:00 | Warm-up "Human Loop": teams tap vouchers above RM10,000 as they speed past. Not scored. |
| 3:00–11:00 | Levels 1–5: 40 seconds to predict, then the belt runs the loop. 100 points for a correct answer plus up to 50 for speed. |
| 11:00–15:00 | Click **Show debrief**. The level most teams missed is highlighted with its trap. |

## The levels

| Level | Python | Audit scenario | Answer |
|---|---|---|---|
| Warm-up | why loops exist | Manual vouching against a RM10,000 limit | — |
| 1. Flag the big ones | `for` + `if` | Limits of Authority test | 3 (RM10,000 exactly isn't `>`) |
| 2. Every third voucher | `range(len())`, `%` | Systematic sampling | PV-101, PV-104, PV-107 (indexing starts at 0) |
| 3. Stop and escalate | `break` | Stop at the first unapproved voucher | 5 (the breaching voucher is counted) |
| 4. Where's the sign-off? | indentation | One "Test complete" per working paper | 8 (the print is inside the loop) |
| 5. Size the finding | `+=` running total | Quantify unapproved exposure | RM40,400.00 |

To change wording, amounts or answers, edit `assets/shared.js`. Each level's code, question, options, answer and explanation sit together there.

The bundled QR library (`assets/qrcode.js`) is qrcode-generator by Kazuhiko Arase, MIT licence.
