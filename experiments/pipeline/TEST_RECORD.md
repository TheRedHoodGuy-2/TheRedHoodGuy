# Harness proof record (2026-12-01, overhaul session 1)

1. C4 set-plan blind review of topics/stop13/SET_PLAN.md: FAIL with 5 real defects (bedroom capacity unproven,
   under-spec packs, dressing items without packs, missing placement stills, unreferenced lamps) -> fixed -> PASS.
2. C5 modeler blind review of busExterior2: FAIL with 6 real defects (side-texture rear, slit windshield, mid-body
   stop arm, black-void windows, 19% overheight, floating headlights) -> rebuilt v4 -> PASS, no new defects.
3. C12 blind frame check, sampled test on the 1228-frame Stop 13 review (checker had zero build knowledge):
   FAIL with 11 defects, including every class Xavier caught by hand on the rejected review (character fully behind
   geometry with hair tuft showing; head hidden behind a slab during key dialogue; unreadably dark scenes at 40 s
   and 60 s; 3+ seconds of featureless wall at 144-151 s) PLUS defects nobody had caught: the watch face rendered
   upside down at 160 s, the banned white-oval shocked cells on the boy at 133 s, untextured white particle blobs
   in the seat-vanish effect. Clean frames confirmed clean.

Conclusion: the blind-reviewer harness reproduces and exceeds the director's own defect-finding, cold. The three
root causes (tiny sheets, builder bias, geometry-only gates) are structurally closed when the pipeline is followed.
Stop 13's defect list (11 items) is recorded here as input for its eventual re-staging through the new pipeline.
