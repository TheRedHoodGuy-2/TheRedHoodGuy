# RicksClips3000 study: what the 5 biggest videos share, and the Nut Ban experiment plan
2026-11-30. Sources: DISSECTION_1..5 (every frame of all 5 viewed, 9,003 frames), refmeasure JSON/MD per video,
transcripts. Videos: Ancient Jar 35M, Perfect Railroads 32M, Japan Job 19M, Storm Oil 17M, Pachinko Window 16M.

## The measured fingerprint (tools/refmeasure.py, all at native 30 fps)
| video | shots | avg shot | still % | cam px/f med | wpm |
|---|---|---|---|---|---|
| Ancient Jar | 10 | 6.5 s | 12.8 | 3.6 | 218 |
| Railroads | 8 | 8.2 s | 4.3 | 5.8 | 201 |
| Japan Job | 20 | 3.0 s | 7.8 | 4.4 | 223 |
| Storm Oil | 11 | 5.9 s | 3.7 | 4.2 | 229 |
| Pachinko | ~14 | 3.2 s | ~6 | ~4 | 214 |
- vs Gneef: cuts every ~1.5 s, our 260 wpm. Ricks is SLOWER voiced (200-230 wpm) with 2-4x LONGER shots, but the
  camera never stops (3.5-6 px/f median at 1080 wide) and faces morph every 2-6 frames inside holds.
- Hard cuts are nearly absent. Beats join by: continuous travel that ARRIVES as the voice names the subject;
  ~5-frame dissolves for place/time jumps; foreground wipes (banner/post crosses the lens); 1-2 whip-pans per video.
  Speed graph exactly Xavier's 03:45 note: 0.3-2 px/f on focus, 10-30 px/f between, never 0.
- The longest shot is always the biggest beat (Storm Oil payoff 8.6 s = 13% of runtime).

## The shared story engine (all 5)
1. Hook = the WEIRD ACT mid-action + stakes in one line, 0.0 s ("He sawed gaps...", "He poured oil...", rule-paradox).
2. A mocked expert / a trap / a loophole; mockery repeats 2-3x with a physical gag each time; the mocker pays a
   small physical price (hat off, spike near-miss).
3. Escalation ladder told in OBJECTS (coin->paper gap, calendar pages, hook clang, waves > mast), not adjectives.
4. "You see" EXPLANATION AT 66-81% (not sentence 2): the mechanism/law is the ENDING. Everyday analogy or cutaway
   demonstrates it (soup bowl match-cut, glowing jar interior, alley window).
5. Payoff lands and the video ends DEAD on the final word, mid-consequence (hat in the air, wave on the deck,
   checked NONE box). No outro, no subscribe. Last image loops to frame 0.
6. One quotable 3-word line ("trust the oil"); one open loop never closed (where did the 3-year guy go) = comments.

## Craft rules observed everywhere
- Idioms made literal (face goes purple + ear steam; frame jolts on clickety-clack; heat = glowing metal bands).
- Every claim is one built image: biggest army = plaza vista; happiest = one warm window in a blue grid; paid for
  nothing = payroll UI; nothing to do = taped outlines + cobwebbed TO DO tray.
- In-world text does the mocking/paperwork (banner, headline, STORAGE/CAREER sign, STORM OIL tin, GAMBLING: NONE).
- Color scripts per beat: warm interior -> day vista -> sunset -> blue night crisis -> dawn aftermath -> warm reveal.
  The subject is always the warm/lit thing against a cooler, darker bg. Light itself animates inside holds.
- Faces: brow/eye morphs every few frames, mouth only on emphasis; suppressed-then-burst laughs; world reacts to
  shocks (birds scatter, hat pops). Characters by icon (hyena sails, GRAVY BOAT stern, chef hat).
- 2D VFX sparse and diegetic-ish: ghost-demo overlays, speed-lines on RUN, ZZZ, sweat drops, radial pops.
- Captions: 1-3 words, bold grotesque, white + black outline, STATIC (no bounce), ~62% height, lowercase.

## THE NUT BAN EXPERIMENT (apply without rebuilding; compare against review2)
A. Camera pass (biggest change): keep the 33-shot beat structure, but join beats inside each location with carried
   travels + 5-frame dissolves; keep 'whoosh' only for the 2-3 genuine reveals; add one foreground wipe (porch post /
   doorframe slides past) per location change; slow focus / fast between per the measured numbers (0.5-2 px/f on
   beats). Our engine already does this (shots.js + mixTime); it is a SHOTS-table + cam-override edit, not new code.
B. Longest shot = the biggest beat: stretch the 11:59 bedroom crack (clock insert -> bite) into one continuous
   8-10 s travel; tighten the street gags.
C. Idiom-literal beat: ONE of them, e.g. the narrator's "I was starving" -> stomach growl shake, or Ray's face
   tinting red as he fumes. R6-safe (face tint overlay / frame jolt).
D. Mocker pays: when the cops shrug at 11:59, one cop's cap slips off. Cheap, 2 keys.
E. End dead on the slam + pull-back (already built), and cut ALL residual tail; last frame should rhyme with frame 0
   (jar of peanuts / calendar).
F. Sound: SFX on every object beat (board nail, ball-drop-like cookie bite tick), meme stingers only on deadpans.
G. Captions: try the static 1-3 word style on ONE section (we currently bounce); compare readability.
Scope: A+B are the experiment core (per Xavier 07:46 "camera especially"); C-G are one-key garnishes.
Positive -> adopt as channel grammar; fixable-negative -> he says what to fix; bad -> revert to review2 grammar.
