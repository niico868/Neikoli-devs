# Collage studio: one detailed 5:4 picture per article

Free. Every panel is a real 3D scene rendered with Blender (Cycles). No image service, no credits, no logos or real people.

## Every morning
1. Copy `stories/old-ipod-ios-27.py` (the five-panel layout) to `stories/<slug>.py`.
2. Read the finished article and pick **up to 5 panels** (Neikoli's rule, 29 December 2026). Use only slots that mean something in this story. Leave a slot out before you fill it with decoration.

| Slot | Question it answers | Old iPod example |
|---|---|---|
| Hero (always, largest, top left) | What is this about, in one second? | Old player with app tiles bursting out |
| Object | What is the key thing and how does it work? | New software on a translator on an old core |
| Journey | How far, how long, how many? | not used |
| Next moment | What happened next? | not used |
| Twist, other side **or** evidence (pick one) | What should the reader doubt or notice? | Only a video, not proven |
| Ending | Where did it finish? | Your own drawer of old gear |
| Takeaway (always, last) | What can the reader do? | The first prompt, as four steps |

3. Write one scene function per row from the props in `props.py`. Add a new prop there when a story needs one, so the library grows.
4. Draft (about 2 minutes): `python3 collage.py stories/<slug>.py draft.jpg --draft`. Look at it. Fix with `--only panel,panel` to redo single panels.
5. Final: the same command without `--draft`, run in the background (about 5 minutes). Only the words changed? Add `--compose` to skip rendering.
6. Save a 1600x1280 copy under 500 KB to `public/images/reads/<slug>-collage.jpg` and set `collage:` and `collageAlt:` in the article.

## Check before it ships
- The hero reads in one second. Nothing is hidden by a label or cut by a panel edge.
- Every word and number on the picture is in the article. Never invent a distance, date or quote. Stand-ins such as a made-up handle must look generic, and the route is only decorative.
- Claims stay as careful as the article ("not proven", "says").
- No logos, brand marks, mascots, real people or copied artwork. Generic versions only.
- Labels: one per panel, 6 words or fewer, at least 60px on the 2000px picture so phones can read them.

## Props ready to use
person (pose, cap, hood, gloves, legs), duffel, padlock, harddrive, tracker, phone, bubble, laptop, rack, house, plane, pin, city with route and river, player, tile, monitor, magnifier, clocktower, lamppost, tree, bush, grass, cloud, words.
