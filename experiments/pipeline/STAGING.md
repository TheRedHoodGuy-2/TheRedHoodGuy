# STAGING DISCIPLINE (stage 7 pack). Goal: every shot reads in stills before any render.

- Build in batches of ~15 shots, never the whole video blind. Per batch:
  1. Stage the rows; validate() empty.
  2. Script gates: clipscan (batch window), occlude (WHOLE BODY: head/torso/both hands/both feet, tools/occlude.mjs),
     popcheck window, walkcheck if anyone walks.
  3. Stills at start/mid/end of every shot in the batch: >=360 px wide, <=8 per sheet, LOOKED AT with the
     one-sentence rule (who is this, what are they doing). Any unexplainable still = fix before continuing.
  4. Blind reviewer C7 on the batch sheets. PASS -> next batch.
- Camera never improvised against the set: aisle/room clearances come from the C4 capacity numbers.
- A fix re-runs ONLY its batch's gates + stills. Mistakes must not compound for hours unseen.
