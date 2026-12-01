# SET PLAN: Stop 13 (stage 4 artifact; script: research/remake1/SCRIPT_reworded.md)

Cast scale: actors 1.92 m tall, 1.1 m seated. Medium shot at fov 40 needs ~1.2 m lens clearance, full ~2.6 m.

| L | Location | Source | Status | Views needed | Time of day |
|---|----------|--------|--------|--------------|-------------|
| L1 | School bus INTERIOR | engine/sets/new_body_set.js busInterior(rows 7, cab 2.6) + engine/sets/stop13_set.js busCab | HAVE, ADAPT pending modeler pass | interior scenes day/night/dawn, aisle sprint, last seat, cab | day, night, dawn |
| L2 | School bus EXTERIOR | engine/sets/stop13_set.js busExterior | ADAPT (failed viewer test: "the bus model was ass") | drive-bys, arrivals, door, wide street shots | day, night, dawn |
| L3 | Stop 13 street | suburb+town at x 3266..3293, z -229..-243 + dressing (bent sign, 3 missing posters, mailboxes WREN 1964 / BRIGGS 1988 / HOLLOWAY 1974, swing set, 5 lamps) | HAVE + dressing built | wides, porches, curbs, swings, door spot | night, dawn |
| L4 | Boy's bedroom | house A upper room (ROOM x 3228.9..3233.2, z -231.1..-226.4, floor 4.2 x 4.7 m, ceiling 4.08 m = roomkit SIZE.ceiling 12 studs) + LED clock, phone, bed | HAVE | gaming flashback, mom scene, empty bed | room (night) |
| L5 | House A front door + porch | engine/sets suburb house A, hinge door, porch light | HAVE | doormom flashback, mom opening | night |
| L6 | Day neighbourhood (hook, day route) | suburb INSIDE town (never empty horizon) | HAVE | day drive-bys, stops | day |

## Capacity proofs (every interior the camera enters)
- L1 bus interior: W 5.4 x L 13.4 x H 3.0 m; aisle ~1.4 m; medium (1.2 m) and full (2.6 m) lens clearances exist
  across the aisle diagonal; 14+ seats; headroom 3.0 m over a 1.92 m actor. Proven in prior stills.
- L4 bedroom: 4.2 x 4.7 m floor, 4.08 m ceiling. Medium shot (1.2 m) fits anywhere; full shot (2.6 m) fits on the
  room diagonal (6.3 m); 2 actors (boy + mom) plus bed with >2 m spare.
- L5 porch/door: exterior shot only, lens outside, no capacity constraint.

## Inner/outer decisions
- BUS = TWO MODELS (film cutout logic). The interior is a deliberately oversized stage: W 5.4 m x L ~13.4 m x H 3.0 m
  (real bus is ~2.6 m wide inside; ours is 2x so a fov<=45 lens frames mediums in the aisle). Aisle width ~1.4 m
  between bench edges, lens clearance for a medium on a seated kid: ~1.5 m from the opposite bench line. 7 bench rows
  x 2 sides seat 14+; night cast (ghost, 2 riders) and day cast (10 kids + driver + boy + buddy) both fit.
  The EXTERIOR is a separate shell at street scale with its own skin; the camera never crosses between the two in one
  shot (door moments cut between ext door and int step).
- House A: one model serves both (rooms are real-scale and the camera uses doorway/window sight lines only).

## Reference packs ordered (stage 5 may not start without them; tiers per C4 item 5)
- HERO research/refs/school_bus_ext/ : 12 images, front/rear/side/3-4, US conventional, lights, stop arm, wheels.
- HERO research/refs/school_bus_int/ : 10 images, aisle view, seats, driver cab, dash, door from inside.
- PROP research/refs/bus_stop_sign/ : 4 images, pole-mounted school bus stop signs incl. rusted examples.
- PROP research/refs/mailbox_us/ : 4 images, classic US curbside post mailbox with flag.
- PROP research/refs/swing_set/ : 4 images, backyard A-frame swing set, 2 seats.
- PROP research/refs/street_lamp/ : 4 images, residential street light pole with cobra/lantern head (the current
  cylinder+box lamp in scenes/stop13.js is a build-new that must face the modeler pass).
- PROP research/refs/missing_poster/ : 3 images, street-pole missing-person flyers (layout reference only, no real
  faces or names copied).
Landing: laptop Downloads/RedHoodRefs/<pack> -> staged into research/refs/<pack>/ and committed.

## Placement evidence (overhead stills rendered + looked at 2026-12-01)
- L3: topics/stop13/setplan_overhead_L3.jpg (bus lane clear, sign/swing/door spots free, no tree in the stop).
- L4+L5 (house A at ~[3221, -233]): topics/stop13/setplan_overhead_L45.jpg (roof + front walk clear, no blocker on
  the door approach).
- L6 (day drive-by street, ~[3240..3264, -240]): topics/stop13/setplan_overhead_L6.jpg (roadway clear both
  directions; note: paint2d Z markers in these overheads are screen-space overlays, not objects).

## Known defects this plan exists to fix (from the rejected review)
- Exterior shell read as boxes (C5 modeler pass against refs required before any re-render).
- Cameras placed inside walls/seats when improvised: every interior shot must respect the capacity numbers above.
