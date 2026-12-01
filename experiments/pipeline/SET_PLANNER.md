# SET PLANNER (stage 4 pack). Goal: every location listed, sized, sourced, BEFORE any scene code.

Procedure (output = topics/<t>/SET_PLAN.md):
1. READ the script alone. Write the location list: every stated place + every implied one (a front door implies a
   house; "outside the window" implies a world behind glass). Number them L1..Ln.
2. Per location, decide HAVE / ADAPT / BUILD-NEW by actually looking: engine/sets/*, assets/roblox/, assets/ (Poly
   Haven), previous topics. "Have" names the module/asset. Never swap a location to dodge a build.
3. SHOT NEEDS: from the script (stage 6 not done yet), write which views each location must survive: exterior wide?
   interior scenes? both? POV? night/day/dawn?
4. CAPACITY MATH for every interior the camera enters: actors are 1.92 m tall (1.1 m seated torso+head), a medium
   shot at fov 40 needs ~1.2 m lens-to-subject, a full shot ~2.6 m. State the interior W x L x H and the headroom
   for the planned shots. If the real-world object is too small inside, order an INNER MODEL: a separate film-style
   cutout interior (open back for the lens), scaled for the cast, visually matching the exterior's design language.
5. INNER/OUTER: any structure seen from inside AND outside gets an explicit decision: one model (why it works) or
   two models (ext shell + cutout interior). Default for vehicles and small rooms: TWO.
6. REFERENCE PACKS: per build-new/adapt item, order a pack into Downloads/RedHoodRefs/<thing>/ (laptop) ->
   staged to research/refs/<thing>/ (repo). HERO items (vehicles, buildings, shot-filling things): 10-20 images,
   front/back/side/3-4/interior. PROPS: 3-5 images. State the tier per item. Modeling (stage 5) may not start
   without the pack.
7. PLACEMENT: name the town spot ([x,z]) for each exterior; render ONE overhead still per spot and look at it:
   nothing occupying the spot, nothing on the planned camera paths. Save as topics/<t>/setplan_overhead_<L>.jpg.
8. TIME OF DAY per location block, so lighting is planned (sun side chosen for 3/4-front faces per CLAUDE.md 8).
Handoff: SET_PLAN.md + overhead stills -> blind reviewer checklist C4. PASS before stage 5 starts.
