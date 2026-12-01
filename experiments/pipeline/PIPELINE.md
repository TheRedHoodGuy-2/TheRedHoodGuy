# THE PIPELINE (experiment, 2026-12-01). Graduates into CLAUDE.md only when Xavier confirms.

One video = a chain of stages. Each stage has ONE goal, produces ONE artifact, and NOTHING moves to the next stage
until the reviewer between them passes it. The builder of a stage never reviews his own stage.

| # | Stage | Singular goal | Artifact (topics/<t>/...) | Reviewer |
|---|-------|---------------|---------------------------|----------|
| 1 | Premise | a premise people will share + argue about | PREMISE.md | Xavier (PAUSED: returns with analytics work) |
| 2 | Script | a script that holds a viewer start to end | SCRIPT.md beat list | Xavier (PAUSED) |
| 3 | Audio | his voice take, timed | voice/ words.json flap.json | script gate (PAUSED) |
| 4 | Set plan | every location listed + sized + sourced | SET_PLAN.md | blind agent, checklist C4 |
| 5 | Modeling | every new model matches its references | models + compare sheets | blind agent, checklist C5 |
| 6 | Shot plan | every second has a reason to stay on screen | SHOTS.md script-map | blind agent, checklist C6 |
| 7 | Staging | every shot reads in stills | scene file + batch sheets | script gates + blind agent C7 per batch |
| 8 | Pose sheet | every acted pose is right | posesheet | Xavier |
| 9 | Review render | the whole video plays | review mp4 | Xavier |
| 10 | Texture upgrade | final-only material detail | detail pass applied | script gate (renders unchanged except materials) |
| 11 | Final render | full-res frames | frames | render log complete |
| 12 | Frame check | no visible defect in any frame | defect list -> fixes | BLIND agent, checklist C12 (never the builder) |
| 13 | Sound+ship | mix, captions, outro, upload pack | final mp4 | existing gates (sfx/music/captions rules) |

## The reviewer rule (the whole point)
- A reviewer gets ONLY: the incoming artifact(s), the stage checklist, and the tools to verify. NEVER the builder's
  reasoning, NEVER the chat history. It answers with PASS or a numbered defect list. A defect list goes back to the
  stage builder; the stage re-runs; the reviewer re-checks. Two consecutive fails on the same defect = stop and tell Xavier.
- Script gates (clipscan, occlude, popcheck, validate, walkcheck, lookmeter, motionstudy, grammarcheck) run FIRST,
  always, because they are cheap. The blind agent reviews what scripts cannot: does it LOOK right, does it match refs,
  does the frame tell the story. Blind agents are run with the Agent tool on a clean context, prompt template in REVIEW.md.
- Frames are reviewed as a VIEWER, not as math: describe what you see cold; a frame you cannot explain in one
  sentence is a defect by definition.

## Why this exists (the three failure causes it kills)
1. Token-saving rotted the checks into tiny 16-up sheets and pure numbers -> stage 7/12 force big stills, few per sheet.
2. Builder confirmation bias (I look to confirm my change, not to see the frame) -> blind reviewers between all stages.
3. Geometry gates can't see storytelling -> checklists ask story questions (who, doing what, readable, lit, matches script).
