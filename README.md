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

**On the venue Wi-Fi (recommended, 5 minutes):** open `host.html` on your laptop (without `?demo=1`) and scan the QR code with your phone. Join as a test team and check that it appears on the scoreboard. Then click **New game** so the real session starts clean.

Live scores travel through ntfy.sh, a free public relay that needs no account. Each game gets its own random channel, and only team names and scores are sent.

## If a phone joins but doesn't show on the big screen

1. **Check the relay line under the status dot on the big screen.** About 15 seconds after loading, it says *Relay check passed* or *Relay check failed*. A failure means the laptop's network (often an office network or VPN) is blocking ntfy.sh. Put the laptop on a phone hotspot or guest Wi-Fi and reload.
2. **Compare the game codes.** The phone's lobby shows a 4-letter game code that must match the one under the QR code. A different code means the phone scanned an old QR code, for example from before **New game** was clicked.
3. **Check the phone's lobby line.** *Your team is on the big screen* means the phone's side works. *Still trying to reach the big screen* means the phone's network is the problem: switch it to mobile data.
4. **Make sure the big screen isn't in demo mode.** A yellow "Demo mode" note means `?demo=1` is in the address, and phones can't connect to it.

If the start signal doesn't reach a phone, its lobby offers **The belt has started** after about 25 seconds, so no team gets stuck.

## Running it on the day

| Time | What happens |
|---|---|
| 0:00 | Show `host.html` on the projector. One person per team scans the QR code and enters a team name. |
| 1:30 | Once all 3 teams show on the board, click **Start the belt**. |
| 1:30–3:00 | Warm-up "Human Loop": teams tap vouchers above RM10,000 as they speed past. Not scored. |
| 3:00–12:00 | Levels 1–5: 60 seconds to predict, with hints under the code, then the belt runs the loop. 100 points for a correct answer plus up to 50 for speed. |
| 12:00–15:00 | Click **Show debrief**. The level most teams missed is highlighted with its trap. |

## The levels

| Level | Python | Audit scenario | Answer |
|---|---|---|---|
| Warm-up | why loops exist | Manual vouching against a RM10,000 limit | — |
| 1. Flag the big ones | `for` + `if` | Limits of Authority test | 3 (RM10,000 exactly isn't `>`) |
| 2. Every third voucher | `range(len())`, `%` | Systematic sampling | PV-101, PV-104, PV-107 (indexing starts at 0) |
| 3. Stop and escalate | `break` | Stop at the first unapproved voucher | 5 (the breaching voucher is counted) |
| 4. Where's the sign-off? | indentation | One "Test complete" per working paper | 8 (the print is inside the loop) |
| 5. Size the finding | `+=` running total | Quantify unapproved exposure | RM40,400.00 |

To change wording, amounts, answers or hints, edit `assets/shared.js`. Each level's code, hints, question, options, answer and explanation sit together there. The answer time is `ANSWER_SECONDS` (60) in the same file.

The bundled QR library (`assets/qrcode.js`) is qrcode-generator by Kazuhiko Arase, MIT licence.
