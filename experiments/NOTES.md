# EXPERIMENT LOG (2026-12-01 overhaul). NOT part of the rulebook.
# Nothing here touches DIRECTOR_NOTES / CLAUDE.md until Xavier confirms the experiment complete and functional.
# Then the surviving rules graduate into the rulebook in one reviewed commit.

## 2026-12-01 09:15 (Xavier, after the Stop 13 review): SOLIDIFY, THEN EXPERIMENTS
- Stop 13 review = terrible. Verdict accepted. Everything up to the LAST GOOD VIDEO (Nut Ban, 2026-11-30) is PERFECT and is now frozen: git tag `solid-nutban-2026-11-30` + branch `solid` at b85d393. That state must keep working NO MATTER WHAT. Nut Ban camera grammar = the standard.
- Everything after that tag (kitchen: scrapped; hoodie hybrids: dormant; Stop 13 scene/sets: experimental) is EXPERIMENT LAND. Experiments never touch the production path: new files or clearly-optional flags only; cast.json/engine edits must leave every pre-tag scene rendering identical.
- Working mode from now: ONE experiment at a time, Xavier present, each proven perfect before the next. No hours-long solo runs that end in bullshit. Model: Fable 5.
- Experiment list (his): hair/materials, camera, sets (bus model was ass), SFX, shots/retention skill packs, sky/water, the committee/skill pipeline.
- STANDING PROBLEM TO SOLVE FIRST: why reference analysis does not transfer to output, and why videos ship with obvious defects (characters behind walls with only hair showing, bad posing/placement, dozer shown over and over in the open instead of the source's shot variety).

## 2026-12-01 10:39 (Xavier: texture upgrade, models/sets overhaul, downloader rule, Ricks study)
- TEXTURE UPGRADE = a named pipeline stage: when the review video is APPROVED and the final render is next, apply
  engine/detail.js to every hair + garment used in that video (later: every on-camera texture, once we can tell
  what is on camera). Never on review renders (cost), always on finals.
- MODELER discipline (new role): before building ANY object or set piece, pull 10-20 reference images (front/back/
  side/detail). Build, render side by side with the refs, iterate until it matches. No model ships unchecked again.
- INNER/OUTER SETS: the inside of a thing and the outside NEVER have to be one model. Film-style: a cutout interior
  set (open back where the "crew" / camera sits), sized for our characters and shots, separate from the exterior shell.
  The bus failed exactly here.
- SET PLANNER (new role): reads the script + shot plan, lists every location, decides have / adapt / build-new,
  orders reference packs, hands build jobs to the modeler, a reviewer gate in between. New sets per story are normal
  (old-timey forest neighbourhood etc.); we never swap a location to dodge a build (existing rule stands).
- MATERIALS: objects with an objective look get researched real materials/textures; ONE consistent texture style
  across the whole channel.
- SKY: proper bright light-blue sky with clouds. The grayish blue is dead.
- DOWNLOADER RULE (standing): NEVER report a download error to Xavier again. Downloads run with yt-dlp on HIS
  LAPTOP (residential IP, no bot check): folder Downloads/RedHoodRefs/<topic>/, python3 -m yt_dlp in device_bash.
  Cloud yt-dlp is dead, stop trying it.
- BOY visual-quality experiment (jagged hand etc.): PAUSED, removed from the active list.
- ENGINE PORTABILITY (long game): the pipeline/engine must be content-agnostic enough to drive other channels and
  other styles (2D later) by swapping the content layer.
- CURRENT TASK: Ricks (@RicksClips3000) top-10 study at 30 fps, ONE LENS PER PASS, in order: sets -> models -> sky ->
  shot grammar -> what happens in scenes (context) -> camera/transitions. Camera goal: smoother, fewer cuts, dynamic
  Ricks-style glides, one-take feel.
- PIPELINE: Xavier asked for my design of a foolproof start-to-finish pipeline where everything gets a check, so he
  never has to overhaul again. Proposed this turn; wants to know WHY frame-looking misses obvious visual defects.


## (pulled back out of CLAUDE.md, same rule)
## 11c. Texture upgrade, modeler + set planner, downloader (Xavier 2026-12-01 10:39)
- TEXTURE UPGRADE stage: after the review is approved, before the final render, apply engine/detail.js to every hair
  and garment in the video. Finals only, never reviews.
- MODELER: any new object/set piece = 10-20 reference images first, build, side-by-side compare render vs refs,
  iterate until it matches. Inner and outer of a structure are SEPARATE models when shots need it (film cutout
  interiors sized for our cast). SET PLANNER: per script, list locations, have/adapt/build, refs ordered, reviewer
  gate before use. Objective objects get their real researched materials; one consistent texture style channel-wide.
- SKY: bright light-blue + clouds everywhere outdoors by default; no more gray-blue.
- DOWNLOADS: always via yt-dlp ON XAVIER'S LAPTOP (device_bash, python3 -m yt_dlp) into Downloads/RedHoodRefs/<topic>/.
  Never report a cloud download error to him; the cloud cannot download YouTube.


## 2026-12-01 11:54 PAUSE
Overhaul PAUSED by Xavier (not scrapped) the moment its core completed and proved out (see pipeline/TEST_RECORD.md).
Reason: he bought a course from a successful creator; their workflow differs a lot from ours; possible channel
remake. Plan: he sends all course videos; we study them FIRST, then decide what of the overhaul/pipeline survives.
Nothing here graduates to the rulebook until thatstudy is done and he confirms.

## 2026-12-01 12:06 two-channel plan (Xavier, not yet a rule)
- SECOND CHANNEL: follows the course start to end, their way (Blender, characters + sets built by hand, no pulled models).
- MAIN CHANNEL (theredhoodguy): keeps our engine (own R6 bases, textures, pulled Roblox models, our sets); adopts only
  the course's story/method side.
- Course material pull: via his own logged-in browser on his laptop, never a cookie pasted in chat (logs are pushed
  to GitHub verbatim).

## 2026-12-01 14:32 Xavier on ch2 Nut Ban review v1
- "I approve this like crazy... far better than our own peanut video with the way the scenes are, the shots and
  everything. It has more visual cues than our own video." -> the course planning (one Video Brief, a beat table where
  every line has a drawable subject, a new shot every ~2 s on the words) beats our planning. Apply to ch1.
- Hook note: a REAL jar filled with peanuts (not a plastic tub), and when it falls peanuts spread everywhere (done: glass
  jar, ~160 spilled peanuts that stay on the sidewalk).
- Ch1 mirror: night beats kept in his bedroom (living room + entry are separate walled rooms in House A); same beats, same seconds.
- 15:02 Xavier: "let channel 1 be looking like a mirror of channel 2, but with our own sets and everything... I prefer channel 2."
  -> engine/course/nutban_play.js = the ONE script both channels run (shots, acting, props, camera); scenes/nut_ban_ch2.js =
  course adapter, scenes/nut_ban_ch1m.js = our adapter (our cast + faces, our town anchors, room-kit living room in the ch2
  layout). Porch cams overridden where house B differs (certs wall, Ray runs in through OUR door right behind him).
- Trap found: film.html bright spec multiplies post.exposure every frame; a scene must reset post.exposure in update().

## 2026-12-02 08:24 Xavier: old repo/workflow on INDEFINITE PAUSE (not thrown away). From now on follow everything the course
says, beginning to end. Asked for the list of what Nut Ban final (nut_ban_ch2o) kept from our workflow: engine/renderer,
R6 rig + poses, footlocked walk/run, cast.json looks, sprite faces + emotion mouths + blinks, audio flap lip sync, posing
principles + props in hand, in-shot camera motion (never parks), his own voice, regular music + ducking + loudnorm, captions
v2, finalize settings, stills-first + contact-sheet checks + low-res review, logging/GitHub. NOT followed from the course yet:
Blender EEVEE, ElevenLabs, ChatGPT reference sheets (he said skip), course captions/music/sound lesson, covers, posting.
