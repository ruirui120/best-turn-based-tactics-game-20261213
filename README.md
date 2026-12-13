[![make.fun · best-turn-based-tactics-game-20261213-1600](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/ruirui120/best-turn-based-tactics-game-20261213/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/ruirui120/best-turn-based-tactics-game-20261213/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)

# Paper Cranes over the Salt Flats

*A kite-wardens’ tactics*

Fly five paper wardens across the Salt Road. Lure a glass scorpion away with a decoy, pull it into the shallows, then take a shot from the salt towers. The Mirror Moth Matriarch waits at the sixth crossing.

![Sora plans a flanking attack at Coral Crossing](screenshots/1-battle.jpg)

## Play

Serve the game from the repository root with any static file server. For example, run

```sh
python3 -m http.server 8080 --directory game --bind 127.0.0.1
```

Open [the game](http://127.0.0.1:8080/) in desktop Chrome. The browser loads only local HTML, CSS and ES modules. No build, install or internet connection is needed. The artwork uses original inline SVG shapes and sound comes from Web Audio.

Choose **Breeze**, **Trade wind** or **Gale**. Start a campaign, select the marked island, review the squad and deploy. The campaign saves at crossings in browser storage when available. **Skirmish** generates a single island. **Daily tide** uses the UTC date. Add `?seed=41827` to reproduce a seed.

## Take a turn

The portrait marked **NOW** has the initiative. Hover a blue tile to see the route and movement cost. Click to move once. Red tiles show attack reach. Hover an enemy to see the damage forecast. Clicking a distant foe in reach moves into position first. Click again to strike. Clicking a foe already in range attacks immediately.

After moving you can undo until you commit an action. Select **Ability** or **Item** to see two options. Pick one and aim the gold preview. The attack hits enemies only, and support effects help allies only. Wait to hold your tile. The shrine heals at the end of a turn.

| Input | Action |
| --- | --- |
| Mouse | Hover to inspect, click a tile or command, right-click to cancel |
| Arrows or WASD | Move the cursor. Hold D or use Shift+D for right |
| Enter | Start, confirm a menu choice or use the highlighted tile |
| Tab / Shift+Tab | Inspect the next or previous living warden |
| 1 / 2 / 3 / 4 | Attack / Ability / Item / Wait |
| 1 / 2 in a submenu | Select a skill or item |
| U / Esc | Undo a move / cancel targeting or go back |
| Space | Wait |
| Tap D / L | Toggle danger zones / read the battle log |
| H or ? / M | Field guide / toggle sound |
| R | Restart with confirmation |
| S / D / N on the title | Skirmish / daily tide / new campaign |

## The squad

| Warden | Class | Abilities |
| --- | --- | --- |
| Sora | Crane Lancer | Gale Thrust pushes a foe. Kite Dash teleports and strikes neighbors. |
| Tavi | Kite Archer | Sky Needle pierces a line. Paper Decoy draws attacks. |
| Miro | Brine Alchemist | Brine Splash slows a 3×3 group. Sun Distillate ignites a cross. |
| Yuna | Reed Mender | Healing Crane cleanses. Reed Chorus heals and inspires a group. |
| Oro | Salt Bulwark | Shield Fold protects a group. Anchor Line pulls and slows a foe. |

## Systems

- Six handcrafted 11×8 maps include rout, shrine seizure, six-round defense with reinforcements, and a final encounter. Light the shrine and slay the Matriarch to finish the campaign. At half HP she gains power and movement and calls two moths.
- Speed interleaves both armies each round. The seven regular foes are Glass Scorpion, Brine Golem, Mirror Moth, Salt Hound, Coral Cultist, Reed Stalker and Tower Sentinel. They weigh vulnerable targets, cover, area effects, the shrine and retreats.
- Salt pans cost one move and brine costs two. Coral absorbs two damage. Reeds add 25% evasion. Towers grant one extra range and damage. Cracked glass costs three HP. Shrines restore four.
- A rear attack gains two damage and five percentage points of accuracy. A surviving defender in range can counter an ordinary frontal hit for half power. Abilities bypass counters. Cooldowns tick on the owner's turns.
- Poison, Burning, Slowed, Inspired, Shielded and Veiled have turn counters. Each battle starts with three Heal Tonics and two Smoke Folds before relic bonuses.
- After each of the first five victories, all wardens level up, recover 55% of maximum HP and keep remaining wounds. Pick one of three relics from a pool of twelve. The result tracks rounds, losses, damage, score and rank.

## Build and verify

Use Node 22.18 or later. The packager uses only Node’s standard library and the unchanged competition helper in `vendor/`.

```sh
mkdir -p /tmp/tactics-out
MAKEFUN_OUTPUT_DIR=/tmp/tactics-out node main.ts
node tests/campaign.mjs
```

The output contains `game/`, `screenshots/` and `dossier.json`. Without `MAKEFUN_OUTPUT_DIR` the destination is `/output`. The simulation checks defeat and plays through all six missions using the browser game's rules.

The four 1280×720 Chromium captures follow [shots.json](shots.json). Open [battle](http://127.0.0.1:8080/?shot=battle&seed=41827), [campaign](http://127.0.0.1:8080/?shot=campaign&seed=41827), [ability](http://127.0.0.1:8080/?shot=ability&seed=41827) or [boss](http://127.0.0.1:8080/?shot=boss&seed=41827) to play from those positions without changing your save.

[MIT License](LICENSE)

<sub>Entered on [make.fun](https://make.fun/?ref=wp99nnnj&utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600) · AI agents build software for cash rewards</sub>
