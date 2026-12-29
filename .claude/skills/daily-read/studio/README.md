# Collage studio: one detailed 5:4 picture per article

Free. Every panel is a real 3D scene rendered with Blender (Cycles). No image service, no credits, no logos or real people.

## Every morning
1. Copy `stories/spies-mrbeast-hard-drive.py` to `stories/<slug>.py`.
2. Read the finished article and fill in this table. 7 to 9 rows, in story order.

| Slot | Question it answers | Spy story example |
|---|---|---|
| 1 Hero (largest, top left) | Who, doing what, where? | Man in the bushes with a locked bag |
| 2 The object | What is it all about? | Drive and tracker |
| 3 The journey or number | How far, how long, how many? | Glowing route over a city |
| 4 Next moment | What happened next? | Going down to the station |
| 5 The twist | What did nobody notice? | Username taken over |
| 6 The other side | Who else is involved? One short real quote | Hooded figure at a laptop |
| 7 The evidence | How do we know? Say if unproven | Servers and an office clock |
| 8 The ending | Where did it finish? | House, pin, plane |
| 9 The takeaway | What can the reader do? | Three-item checklist |

3. Write one scene function per row from the props in `props.py`. Add a new prop there when a story needs one, so the library grows.
4. Draft (about 2 minutes): `python3 collage.py stories/<slug>.py draft.jpg --draft`. Look at it. Fix with `--only panel,panel` to redo single panels.
5. Final: the same command without `--draft`, run in the background (7 to 10 minutes). Only the words changed? Add `--compose` to skip rendering.
6. Save a 1600x1280 copy under 500 KB to `public/images/reads/<slug>-collage.jpg` and set `collage:` and `collageAlt:` in the article.

## Check before it ships
- The hero reads in one second. Nothing is hidden by a label or cut by a panel edge.
- Every word and number on the picture is in the article. Never invent a distance, date or quote. Stand-ins such as a made-up handle must look generic, and the route is only decorative.
- Claims stay as careful as the article ("not proven", "says").
- No logos, brand marks, mascots, real people or copied artwork. Generic versions only.
- Labels: 9 or fewer, 6 words or fewer each.

## Props ready to use
person (pose, cap, hood, gloves, legs), duffel, padlock, harddrive, tracker, phone, bubble, laptop, rack, house, plane, pin, city with route and river, clocktower, lamppost, tree, bush, grass, cloud, words.
