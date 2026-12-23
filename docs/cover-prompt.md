# Location card covers: photo → cover prompt

Turns a photo of a place into a cover in the Praguedex card style: **ink line art with flat, slightly muted colours, finished as fine pixel art**. Version of 2026-12-23, tried and approved by the user. It replaced a first version whose "highly detailed" textures and strong sunlight came out too realistic; don't bring those words back, nor golden-hour or dramatic light.

**How to use:** open a new chat in the image model, attach the photo FIRST, then one or two style references, and paste the whole block unchanged. For saving the result (file name, `generate:covers`, thumbs) see "Pixel art / covers" in `CLAUDE.md`.

**Style references** (in `client/public/pixel-art/`): `kostel-sv-vaclava-smichov-v1786733635520.webp` (line art and pixels), `bazilika-sv-ludmily-v1786733626948.webp` (muted palette, simple sky). Don't use `ondrejovska-hvezdarna`: too realistic.

## The prompt

```
Redraw the FIRST attached image from scratch as a hand-drawn cover illustration for a collectible card game about real places in Prague and the Czech Republic. Use the photo only as a reference for WHAT is there, not for how it looks. If more images are attached, they show the REQUIRED STYLE: match their outlines, flat colours, muted palette, pixel size and simple sky exactly, but copy none of their buildings.

FORMAT: square, 1:1, 1024 x 1024. The scene fills the whole canvas.

STYLE (most important): INK LINE ART WITH FLAT COLOURS, finished as fine pixel art, like a background from a 1990s point-and-click adventure game or a European ligne claire comic. Draw the line art first: thin, dark, slightly hand-drawn outlines around EVERY form, including walls, roof edges, windows, cornices, statues and tree crowns. Then fill each shape with flat colour, using only 2 or 3 tones per material with hard edges between them. Small crisp pixels, visible as stair-steps along the outlines; not blocky 8-bit. Bricks, stones and roof tiles are short ink lines and a few differently tinted blocks, never a realistic surface texture.

COLOUR AND LIGHT: a gentle, slightly muted, vintage storybook palette of about 32 colours: cream, sandstone, dusty terracotta, copper green, soft olive green, pale blue. Soft, even daylight with simple light shadows. No dramatic sunlight, no strong contrast, no glow, no glossy reflections.

SKY: calm and simple, a flat pale blue or teal, or a soft blue-to-cream gradient, with a few small, flat, stylised clouds. No towering realistic clouds. For a night, indoor or forest scene keep the setting and draw it in the same flat, outlined way.

ARCHITECTURE: a real place people must recognise. Keep its shape, proportions and main colours, and the number and arrangement of floors, windows, doors, towers and statues. Invent nothing. Simplify surfaces, not structure.

COMPOSITION: the main subject is the clear hero, large, whole and upright, with a strong silhouette and a little space around it. Straighten tilted verticals. Trees are simple rounded clumps with outlined edges. The ground is plain and quiet; the background is simple and paler. If the photo is not square, extend the scene; never stretch the subject.

LEAVE OUT: cars, bins, scaffolding, temporary signs and clutter, unless they are the subject itself. At most a few tiny anonymous figures. Add no text; copy a real inscription only if it is clearly legible.

NOT: photorealism, a photo with a filter, 3D rendering, realistic textures, individually rendered leaves or grass, HDR, cinematic lighting, depth-of-field blur, frame, border, logo, watermark.
```

## Lines to add at the end when needed

| Case | Line |
|---|---|
| Statue, monument, plaque | `The subject is the monument itself: keep its pose, silhouette and material exactly; keep the background quiet.` |
| Place of an atrocity or mass death | `Solemn, quiet mood: overcast sky, greyer colours, no people, nothing cheerful.` |
| Park, valley, viewpoint | `The landscape is the subject: keep the real lie of the land, paths and water, with clear foreground, middle and distance.` |
| Result too photographic | `Too realistic. Start again from the line art: dark outlines around every form, flat colours, fewer details.` |
| Architecture changed | `The architecture is wrong. Follow the photo exactly: <what is wrong, e.g. "three floors, five windows per floor">.` |

Check the bottom right corner for the generator's small star watermark, and crop or retouch it before saving.
