# CAMERA BIBLE: the channel grammar (BINDING, every video, every chat)
Born 2026-11-30: Xavier rated the Ricks-grammar experiment cut of Nut Ban "so perfect... exactly what I wanted" and
ordered it made permanent ("there is no way that it can ever flop again"). Source study: research/ricks_study/
(5 dissections, every frame of the 5 biggest RicksClips3000 videos + measured numbers), proven in scenes/nut_ban_x.js.
This file is the operational law. CLAUDE.md section 9 points here. If a shot plan violates this file, redo the plan.

## 0. The one-sentence grammar
The camera is a guided tour: it is ALWAYS moving, it ARRIVES on each subject exactly as the voice names it, it
SETTLES (slow, never stopped) while the subject acts, and it leaves fast for the next subject; dissolves exist only
for place/time jumps; the biggest beat gets the longest shot; every frame contains the thing the line is about.

## 1. The move vocabulary (categorized; use these names in SHOTS.md plans)
| type | what | our engine | when |
|---|---|---|---|
| ARRIVE | fast travel in from distance, eases onto the subject | move:'whoosh' (speed 1-1.4) | first shot on a NEW subject in the same place |
| SETTLE | slow push/orbit/truck ON the subject, 0.3-2 px/f, never 0 | push/orbit/truck speed .4-.9 + drift | the subject's acting beat, dialogue, reactions |
| TOUR | one keyframed travel linking 2-4 objects/subjects, look slides between them on the words | cam:{ps:[...], ls:[...]} (nut_ban_x bedlong) | the biggest beat; object chains (plate -> clock -> face); mechanisms |
| WHIP | the camera stays, the LOOK whips to a new subject in the same room | cam ls: ['boyh','who',...] or fast pan | same-room attention shifts (someone enters, a sound) |
| PUNCH | fast push that lands and holds | move:'punch' | impacts, reveals, the hook |
| PULL-REVEAL | retreat that widens to show scale/aftermath | move:'pull' | laugh beats, scale claims, endings |
| WIPE | a foreground object (post, doorframe, tree) slides across the lens inside a move | path passes close to geometry | optional spice, max 1-2 per video |
| DISSOLVE | ~0.25 s mix | in:'dissolve' | ONLY place or time jumps. NEVER inside a room. |
Rule: consecutive shots never repeat the same type; ARRIVE alternates with SETTLE as the default pulse.

## 2. The numbers (measured from the 35M-32M-19M-17M-16M videos; gate targets)
- Camera speed: SETTLE 0.3-2 px/f at 1080 wide (= 1-6 %width/s), travels 10-30 px/f. NEVER 0 anywhere.
- Still frames < 8% of the video; longest still run < 0.3 s; "still" shots must carry face/prop motion.
- Shots: 8-20 per 60 s (avg 3-8 s). The longest shot = the biggest beat, up to 15-20% of runtime.
- Dissolve count = number of place/time jumps, no more. Everything else joins by motion.
- Voice 200-260 wpm; pauses < 0.5 s.

## 3. The shot-planning procedure (EVERY video, BEFORE scene code; goes in topics/<t>/SHOTS.md)
1. SCRIPT MAP: table with one row per sentence: words | the ONE image that shows it | place | the move type from
   section 1. (This is the Ricks B4 "image vs words" discipline: literal / reaction / insert / reveal.)
2. For each row ask the three questions, in order, and write the answers:
   a. IN FRAME: is the thing the line is about inside the frame for the whole shot? (camera captures the subject)
   b. FOCUSED: is the camera/DOF on it (SH `who` = an actor IN the shot, CLAUDE.md 8c)?
   c. ACTING: is something besides the camera moving in every half-second (an ACTION, not a pose)?
   Any "no" = replan that row before writing code.
3. Mark the BIGGEST beat; give it a TOUR with ps/ls. Mark place jumps; those get the dissolves. Everything else:
   ARRIVE/SETTLE pulse, WHIP for same-room shifts, PUNCH on impacts, PULL-REVEAL on scale/laughs/endings.
4. Claims/idioms pass: every narrator claim gets its built image the moment it is said; ONE idiom made literal per
   video (purple-face class); props carry numbers and time (calendar, clock, coin-in-the-gap).
5. Mocker-pays pass: each mockery beat gets a physical gag; the mocker loses something small (hat class).
6. Ending: ends DEAD on the final word mid-consequence; a door-slam ending gets the 2-4 s pull-back; the last image
   rhymes with frame 0.

## 4. Engine how-to (what nut_ban_x proved)
- ps/ls keyframed cam paths live in the scene's cam-override block (copy from scenes/nut_ban_x.js): c.ps = list of
  [x,y,z] positions (piecewise), c.ls = list of look targets per knot ('who' = subject head, or any LOOKAT name),
  13 keys. Cluster ps points to shape the speed graph (close points = slow, far = fast).
- Hop over blocky geometry instead of walking through it (P.hopDip/P.hopAir pattern) when a fast climb would clip.
- film.html S.mixTime freezes the outgoing place during dissolves (people never vanish early).
- Always-on handheld drift stays (camera.js); shakes on impacts; a strain tremble is allowed as a literal-idiom.
- Check the FULL camera path for blockers (posts, trees) with stills; check town spots with an overhead still first.

## 5. The gate (must PASS before any review goes out)
`python3 tools/grammarcheck.py <review video>` prints PASS/FAIL against section 2 (width-normalized) plus the
checklist flags. Run it WITH clipscan/popcheck/lookmeter. A FAIL is fixed, never argued with, unless Xavier says so.
Also eyeball: stills at start/middle/end of every shot still apply (CLAUDE.md 11).

## 6. What this does NOT change
Sets, faces, acting rules, lighting (SUNNY), readability, mute test, subscribe outro, logging: all CLAUDE.md rules
stand. This file replaces only the cut-every-1.5s Gneef editing default: Gneef numbers remain in research as history.
