// 10 NUT BAN, FLY version (Xavier 2026-11-30 05:31 + 06:45): the same video as scenes/nut_ban.js, shot as ONE forward
// fly-through (engine/flypath.js, research/forward_flythrough_2026-11-30.md). Street gags moved onto the road between
// House A and Ray's lot B. Everything else (acting, props, light, voice) is shared with the normal version.
import * as M from './nut_ban.js';
export const DUR = M.DUR, P = M.P, POSE_SHEET = M.POSE_SHEET;
export const SHOTS = [0, 11.75, 17.6, 29.45, 41.3].map((t, i) => ({ t, id: 'seg' + i }));   // stitch times (popcheck)
export async function build(a) { return M.build({ ...a, opts: { ...(a.opts || {}), fly: true } }); }
