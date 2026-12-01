# The blind reviewer harness (experiment, 2026-12-01)

A reviewer is a FRESH agent (Agent tool, clean context: it inherits nothing from the chat). It is a viewer and an
inspector, never the builder. One reviewer call per stage handoff.

## Prompt template (fill the <>s, nothing else goes in)
```
You are the blind reviewer for stage <N: name> of a Roblox R6 animated short pipeline, repo /home/claude/theredhoodguy.
You have NOT seen this video being built. Verify the artifact cold against the checklist. Trust nothing you are not
shown; open files and render stills yourself where the checklist says to look.
ARTIFACT(S): <paths>
CONTEXT YOU MAY READ: <paths: e.g. the script, the shot map, reference images. Nothing else.>
CHECKLIST: read experiments/pipeline/checklists/C<N>.md and answer every item with evidence (a file line, a command
output, or a still you rendered and looked at; stills: LOAD_MS=900000 node tools/stills_at.mjs '<spec>' out.jpg t...).
VERDICT FORMAT: first line "PASS" or "FAIL". If FAIL: a numbered defect list, each with WHERE (file/time/frame),
WHAT a viewer sees, and WHY it fails the checklist. No fixes, no praise, no summaries of what is fine.
```

## Rules
- The reviewer NEVER gets the builder's notes, intentions, or this chat's history. If it needs information to judge,
  that information was missing from the artifact: that is itself a defect ("artifact not self-contained").
- Images: the reviewer looks at stills at >=360 px wide, max 8 per sheet. The one-sentence rule is binding: any frame
  the reviewer cannot explain in one plain sentence (who is this, what are they doing) is a defect, not "unclear".
- Cheap script gates run BEFORE the blind reviewer (clipscan, occlude, popcheck, validate, walkcheck as applicable);
  their outputs are attached to the artifact so the reviewer confirms they ran, it does not re-run them.
- Verdict handling: FAIL -> builder fixes ONLY the listed defects -> same reviewer checklist again. The same defect
  failing twice = stop, show Xavier the defect and both attempts.
- Cost control: one reviewer call per handoff, not per file. Stage 7 reviews per ~15-shot batch. Stage 12 samples
  (every 10th frame + every flagged frame + start/mid/end of every shot), not all 6000 frames one by one.
