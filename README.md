# 1 - 7

Every dice sport in one app: football, basketball, baseball, boxing, golf and a casino. The home screen is a magazine cover written from your last game.

## Install on iPhone or iPad

Open the site in Safari, tap **Share**, then **Add to Home Screen**. It runs full-screen and works offline after the first visit.

## Moving records from the separate apps

In each old app, open **Records** and save a backup file. In this app, open **Settings**, tap **Choose** next to Restore, and pick the files. You can pick all of them at once, and restoring the same file twice adds nothing.

Unfinished games don't move. Football's hours, season and custom squares aren't in the old Football app's file either.

## Files

- `index.html`: the home screen (Games, Records, Settings)
- `shared.js`: the shared sound switch and player names
- `football/`, `basketball/`, `baseball/`, `boxing/`, `golf/`, `casino/`: each game, with its own rules, look and sounds
- `tournament/`: brackets and best-of series for every sport
- `matches.js`: what the tournament page and every sport share: the bracket, the room codes and handing results over from a finished game
- `football/online.html`: online football, made from `football/index.html` by running `python3 online/build.py` inside `football/`
- `boxing/sim.js`: plays thousands of fights with the rules in `boxing/index.html` and prints the odds. Run `node boxing/sim.js 500 6` after changing the rules
- `golf/sim.js`: plays rounds with the courses and rules in `golf/index.html`, from careless to very careful. Run `node golf/sim.js 1` after changing the board, clubs or courses
- `casino/sim.js`: works out the house edge on every roulette bet and on blackjack from the boards in `casino/index.html`. Run `node casino/sim.js` after changing either board
- `sw.js`: offline caching. Raise the number in `V` when sounds, icons or fonts change
- `fonts/`: Archivo, under the SIL Open Font License (`fonts/OFL.txt`)

## Storage

Each sport keeps its own records on the device: `fd.` football, `bd.` basketball, `bsb.` baseball, `bx.` boxing, `gf.` golf, `cs.` casino. Shared settings use `dice.`.

## Tournaments and series

A tournament or series is kept on each device under `dice.events`. With a room code, devices pass changes to each other over a live channel in the same Supabase project online football uses. There is no table to set up and the server keeps no copy, so one device that has the tournament must be open for another to join. Every change is a small stamped entry and the newest wins, so a device that was offline catches up when it reconnects.

A match is played in the normal game: the bracket opens it with `?match=CODE.round-match`, the setup screen locks the names and length, and the result goes back by itself. Undoing the end of a game takes the result back out.

## Casino

Three games on one page: Battle, Blackjack and Roulette. Battle is blackjack against the house for 2 to 6 players, plus plays to use on each other (force, call out, streak, cover, block). Its code is the block marked `battle` in `casino/index.html`. With two players on a wide screen, each one's cards and plays sit on their own side.

## Adding a sport

Put it in its own folder, then add a line to `SPORTS` in `index.html`, its prefix to `PRE` in `shared.js`, its game lengths to `LEN` in `matches.js` with the `MT.` calls the other sports make, and its files to `sw.js`.

## Credits

Football Dice is a fan-made tracker for the tabletop game by The Board Haus and is not affiliated with it. Sounds are real recordings; the credits are below.

### Football sounds

Real recordings from Freesound, all public domain (CC0), trimmed into `sounds/` and evened out in volume:

- Whistles: [Referee whistle sound](https://freesound.org/people/Rosa-Orenes256/sounds/538422/) by Rosa-Orenes256; [Referee whistle blow, gymnasium](https://freesound.org/people/SpliceSound/sounds/218318/) by SpliceSound
- Kicks: [Soccer Ball Kick](https://freesound.org/people/bittermelonheart/sounds/555042/) by bittermelonheart; [Soccer Kick](https://freesound.org/people/musita182/sounds/261267/) by musita182
- Tackle: [Body Hitting Stage](https://freesound.org/people/genel/sounds/395025/) by genel
- Dice: [Rolling Dice](https://freesound.org/people/qubodup/sounds/189321/) by qubodup
- Coin toss: [Coin Flip Ping](https://freesound.org/people/el_boss/sounds/677853/) by el_boss
- Touchdown: [Air Horn Hype](https://freesound.org/people/zar.265/sounds/581334/) by zar.265
- Missed kicks (doink off the upright): [hit - metallic - basketball hoop pipe 01](https://freesound.org/people/Anthousai/sounds/406490/) by Anthousai
- Kickoff: [DRUMLINE](https://freesound.org/people/exxocar/sounds/760376/) by exxocar

The chimes (first downs, field goals, extra points, your turn) are made in the browser.

### Basketball sounds

Swish: [Basketball Net Swish Sound](https://freesound.org/people/Hann90/sounds/518048/) by Hann90, public domain (CC0), three takes cut out.

Rim: [basketball.wav](https://freesound.org/people/reedhos/sounds/244348/) by reedhos, public domain (CC0), three takes cut out.

Crowd: [cheering and clapping crowd 2](https://freesound.org/people/AlaskaRobotics/sounds/221567/) by AlaskaRobotics, public domain (CC0), trimmed.

Cash register sound: [Cash Register Purchase](https://freesound.org/people/Zott820/sounds/209578/) by Zott820, public domain (CC0), trimmed and re-encoded. It is mixed from [184438](https://freesound.org/people/CapsLok/sounds/184438/) by CapsLok (CC0), [142895](https://freesound.org/people/ceremonialchapstick/sounds/142895/) by ceremonialchapstick (CC0) and [coinbank.wav](https://freesound.org/people/UncleSigmund/sounds/36328/) by UncleSigmund ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)).

### Baseball sounds

Every sound is a real recording from Freesound, trimmed and re-encoded.

- Bat: [Hitting baseball w. wooden bat.wav](https://freesound.org/people/CGEffex/sounds/93136/) by CGEffex ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)), four hits cut out
- Glove: [Baseball Into Glove.aif](https://freesound.org/people/keus92/sounds/432502/) by keus92 (CC0)
- Home run hit: the bat above with [Softball/Baseball Hit](https://freesound.org/people/bowlingballout/sounds/860786/) by bowlingballout (CC0)
- Umpire: [American Baseball The Umpire.wav](https://freesound.org/people/jcookvoice/sounds/625473/) by jcookvoice (CC0)
- Ding on outs: [Glass Ding](https://freesound.org/people/LoafDV/sounds/554803/) by LoafDV (CC BY 4.0)
- Organ: [baseball organ](https://freesound.org/people/treblebooster/sounds/151373/), recorded at Wrigley Field, by treblebooster (CC0)
- Home run crowd: [Crowd and field noise before and during homerun hit](https://freesound.org/people/bmadore/sounds/691975/) by bmadore (CC0)
- Applause: [BaseballGameApplause.wav](https://freesound.org/people/eeease/sounds/354056/) by eeease (CC0)
- Unhappy crowd: [S30-19 Unhappy baseball crowd.wav](https://freesound.org/people/craigsmith/sounds/675066/) by craigsmith (CC0)
- Dice: [Rolling Dice](https://freesound.org/people/qubodup/sounds/189321/) by qubodup (CC0)
- Rally clapping: [bb-clapRhm.mp3](https://freesound.org/people/jasinski/sounds/18364/) by jasinski (CC0)
- Bugle: [Baseball cavalry sting short sustain.wav](https://freesound.org/people/vckhaze/sounds/380695/) by vckhaze (CC0)
- "Let's go" chant: [WALLA Ballpark Let's Go Organ](https://freesound.org/people/AshFox/sounds/191923/) by AshFox ([CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)), trimmed, noise reduced
- William Tell organ: [WALLA Ballpark Cheer William Tell Overture Organ](https://freesound.org/people/AshFox/sounds/191915/) by AshFox (CC BY 3.0), trimmed, noise reduced
- 7th-inning stretch: [WALLA Ballpark Organ Take Me Out to the Ballgame](https://freesound.org/people/AshFox/sounds/191927/) by AshFox (CC BY 3.0), trimmed, noise reduced
- Charge: [twocharges.mp3](https://freesound.org/people/edbles/sounds/112283/) by edbles (CC BY 3.0), trimmed

### Boxing sounds

All public domain (CC0), trimmed and re-encoded.

- Bell: [Boxing Bell Signals](https://freesound.org/people/Mateusz_Chenc/sounds/520998/) by Mateusz_Chenc
- Punches: [boxing glove punches big various](https://freesound.org/people/kyles/sounds/637255/) by kyles
- Crowd: [G29-44-Fight Crowd Yelling](https://freesound.org/people/craigsmith/sounds/438404/) by craigsmith
- Knockdown: [Body Hitting Stage](https://freesound.org/people/genel/sounds/395025/) by genel
- Dice: [Rolling Dice](https://freesound.org/people/qubodup/sounds/189321/) by qubodup

### Golf sounds

All trimmed. All are CC0 unless noted.

- Shots: [golf ball hits](https://freesound.org/s/622414/) by fluctuating_frequency
- Putts: [Golf Ball Putt](https://freesound.org/s/119451/) by lmbubec
- In the hole: [Minigolf putt, right into the hole!](https://freesound.org/s/512505/) by pfranzen
- Water: [Big Water Splash](https://freesound.org/s/442773/) by qubodup
- Lava: [Stove Water Sizzle](https://freesound.org/s/170235/) by roachpowder
- Sand: [Digging in wet course sand (2)](https://freesound.org/s/651293/) by f3bbbo
- Trees: [hit - wooden - tree 01](https://freesound.org/s/406282/) by Anthousai
- Landing: [Falling on grass_01](https://freesound.org/s/841851/) by Dreadman247
- Birdie: [Northern Cardinal Closeup](https://freesound.org/s/737543/) by itinerantmonk108
- Eagle: [G12-35a-Eagle Cries](https://freesound.org/s/437968/) by craigsmith
- Clapping: [Golf Crowd Applauds](https://freesound.org/s/479967/) by craigsmith
- Cheering and unhappy crowd: the same files as baseball. Dice: the same file as boxing

### Casino sounds

All public domain (CC0), trimmed.

- Placing a chip: poker chips [1](https://freesound.org/s/201807/), [2](https://freesound.org/s/201806/), [3](https://freesound.org/s/201805/), [4](https://freesound.org/s/201804/), [5](https://freesound.org/s/201809/) and [6](https://freesound.org/s/201808/) by fartheststar
- Pushing and winning chips: [casino chips](https://freesound.org/s/633997/) by reg7783
- The house raking chips in: [Stacking poker chips](https://freesound.org/s/706982/) by JesterWhoo
- Cards: [Card Deal](https://freesound.org/s/787405/) by RealSquink, [Playing Card Deal](https://freesound.org/s/571577/) by el_boss and [deal five cards](https://freesound.org/s/502661/) by eggdeng
- Shuffle: [Cards being shuffled](https://freesound.org/s/873126/) by beautifuldaymonster1968
- Roulette wheel and ball: [roulette_casino_evian](https://freesound.org/s/59194/) by f_ilippo
- Coins: [Coins Fall](https://freesound.org/s/537930/) by belanhud and [Coins falling in bowl](https://freesound.org/s/190031/) by eizzof
- Counting bills: [money count](https://freesound.org/s/18623/) by Walter_Odington
- Knocking on the table: [Knock knock](https://freesound.org/s/560225/) by DanaGarcia
- "Place your bets, please": [Place Your Bets Please](https://freesound.org/s/504967/) by LadyImperatrix
- The room: [Gambling room background with slight dealer voices](https://freesound.org/s/675863/) by craigsmith, made into a loop
- Dice, clapping and unhappy crowd: the same files as golf. Blackjacks: the cash register from basketball
