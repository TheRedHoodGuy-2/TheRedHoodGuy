# THE SFX LANGUAGE (2026-12-01, Xavier 05:46: "I don't know how to train you on sound effects" - this doc is the training)
How film studios decide sounds + what we measured in RicksClips + Xavier's own briefs (Nut Ban 16:50 = the reference pass).
Three categories. Every cue in cues2.json belongs to exactly one.

## 1. REALISTIC (diegetic: the sound the world itself makes)
Film craft: before the mix, a SPOTTING pass walks the locked picture moment by moment and marks every event that
needs sound; the test is absence - any action a viewer KNOWS has a sound (a car door, a footstep, a jar hitting
the floor) that plays silent breaks the scene. We adopt that as a literal pass over the shot list:
- SPOT PASS RULE: go shot by shot through SHOTS.md; every on-screen physical event gets a ghost cue first
  (impacts, doors, steps, cloth, props handled, vehicles, machines), then each ghost cue gets a real recording.
- Causality: the sound starts ON the contact frame (board bangs = the frame the board appears; FBI explosion
  aligned to the kick frame). Cause before effect, never early.
- Perspective: distance = quieter + low-passed (sirens outside lp 1800 at -? dB); on-camera = full band.
  Pan follows the source's screen side (squirrel pan .15).
- Layering: one event can be 2-3 recordings (kick = foot hit + door-on-wall + room thump), staggered 20-80 ms.
- Materials matter: glass jar != plastic tub != wood board. Pick the recording whose material matches the prop.
- What does NOT get sound: events off screen that nobody references, micro-motions (eye darts, small head turns),
  and anything whose sound nobody on screen could make (standing rule).

## 2. CAMERA (non-diegetic movement sweeteners)
- Only on the BIG punctuation moves: a whip into a new subject, a fast push on a reveal, the first shot of a
  montage. Most cuts get NOTHING - Ricks measured: whooshes are rare, maybe 1 per 10-15 s at most.
- Shape: short air whoosh, fin .03-.05, peaks exactly at the cut/arrival frame, tucked -6 dB under voice.
- Never on dissolves, never on settles, never two in a row. If in doubt, leave it out - silence keeps the whoosh's power.

## 3. COMIC RELIEF (meme punctuation)
- These are PUNCHLINE marks, not decoration: vine boom / bruh = the deadpan beat AFTER the absurd line lands
  (not during it); erro = something just went wrong; huh = a reveal the character didn't expect; crying meme =
  over-the-top grief; heh = smug beat; ominous drone = mock-serious setup. One joke, one sting.
- Timing: on the REACTION beat (face/whip), usually 60-120 ms after the last word of the line that earns it.
  Stagger doubles (boom + bruh) 60-90 ms so both read.
- Budget: ~1 meme sting per 5-8 s MAX, and never twice the same sting back-to-back; repetition is allowed as a
  CALLBACK (same sting at setup and payoff) but not as wallpaper.
- Mix: noduck bus (they must play in full), levelled to the same loudness floor as everything else, panned to
  the character they belong to.

## Mix law (sfxmix2.py enforces)
- Every cue normalised to TARGET (-26 mean) before its vol: nothing clashes, nothing jumps out unmixed.
- Voice is king: diegetic bus ducks under words; meme bus does not duck but is levelled.
- Music -10 dB under voice, sidechain ducked; drops out when the story demands silence (the slam).
- Whole mix loudnorm -14 LUFS, peak under -1.3, zero clipping.

## Workflow for a new video
1. Spot pass over SHOTS.md -> cues2.json ghost list (name every cue with its on-screen cause).
2. Fill: REALISTIC from mixkit/freesound catalog + topic src (real recordings; synth only for sounds that are
   synth in-world: UI pings, alarms, battery beeps). CAMERA only at the marked punctuation moves.
   COMIC RELIEF from library/sfx_xavier per the placement rules above.
3. Mix, then the silence check: play any 5 s window - if an on-screen action is silent, the pass failed.
