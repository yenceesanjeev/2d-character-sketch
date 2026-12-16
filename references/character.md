# Building a character

A character is one small file, `characters/<id>.json`. The tool fills in anything you leave out, so the shortest valid file is `{ "id": "sam" }`. That draws a plain stand-in.

## Example

```json
{
  "id": "mira",
  "name": "Mira",
  "description": "Mustard cardigan over a white tee, long dark hair, round steel glasses.",
  "skin": "#c98f63",
  "hair": "#2a1f24",
  "style": "long",
  "glasses": "steel",
  "top": "#d3a23a",
  "front": "open",
  "inner": "#f3efe6",
  "sleeve": 0.9,
  "legs": "#3e4a66",
  "shoe": "#f1ebdf",
  "resting": "happy"
}
```

## Fields

Colours are six-digit hex, like `#7d8449`. Each fill has an edge colour named `<field>Shade` (for example `topShade`). Leave the shades out and the tool uses a darker tone of the fill.

| Field | What it sets | Values (default) |
| --- | --- | --- |
| `id` | The name used in sketch files and file names | lowercase letters, digits, dashes |
| `name` | The name shown on sheets and captions | any text (the id) |
| `description` | One line on the sheet, for people | any text |
| `skin` | Skin colour | hex (`#d0976a`) |
| `hair` | Hair and eyebrow colour | hex (`#2b2024`) |
| `style` | Hair shape. Run `sketch.mjs options hair <id>` to see every one on a character from three angles. | `swept`, `part`, `unkempt`, `short`, `fluffy`, `long`, `bun`, `bald`, and a first batch added 2026-11-12 that the user has not yet reviewed: `afro`, `receding`, `bangs`, `bob`, `lob`, `ponytail`, `spiky`, `pigtails`, `buns`, `flattop`, `mohawk`, `stubble` (a recently shaved head: close dots of new hair), `balding` (a bare crown with hair round the sides), `curtains`, `pixie`, `high-puff`, `braids`, `locs`, `waves`, `pompadour`, `low-bun`, `coils`, `mullet`, `angled-bob` (`short`) |
| `strand` | Thin highlight lines in the hair. Used on selected styles including `pixie`, `braids`, `locs` and `waves`. | hex (a lighter tone of `hair`) |
| `temple` | A few grey streaks at the sideburn | hex (none) |
| `head` | Head half-width and half-height | two numbers from 40 to 70 (`[49, 60]`) |
| `glasses` | Glasses. `shades` are sunglasses: the eyes do not show through them, so most expressions are lost. | `rimless`, `thick`, `steel`, `round`, `shades`, `ar` (see-through augmented-reality lenses, 2026-11-27) (none) |
| `beard` | Facial hair, in the hair colour. `full` covers the lower face and leaves a patch of skin round the mouth so the mouth still reads. `stubble` is the same area in close dots. `goatee` is the chin only. | `full`, `goatee`, `stubble` (none) |
| `moustache` | A moustache, with or without a beard | `true` (off) |
| `hat` | Headwear over the hair. A `cap` has its peak on the side they face. A `headscarf` covers the hair, ears and neck and leaves the face open, so `style` is not drawn. `sunhat` is any wide-brimmed hat. | `beanie`, `cap`, `turban`, `headscarf`, `hardhat`, `chef`, `sunhat`, `headband`, `party` (none) |
| `hatText`, `hatTextColour` | Up to three letters or digits on the front of a `cap`, such as `"VC"`, and their colour (white). Added 2026-12-10 for a hat the script names; it reads in a `medium` or `close`, not in a `wide`. Nobody can put a hat on: write a second character file that wears it and change to that character across a cut or a scene. | text, hex (none) |
| `hatColour` | The hat's colour | hex (slate `#4a5a6a`; a `hardhat` is yellow, a `chef` hat white, a `sunhat` straw, a `party` hat and `headband` red) |
| `kind` | `robot` gives a box head with bolts for ears and an antenna, no hair or nose, and a panel of lights on the chest. `skin` is the metal, `inner` the panel and `accent` the antenna and bolts. Added 2026-11-27 for agents: `screen` is a monitor head whose face is lit on a dark plate; `visor` is a smooth shell with a dark band where the eyes glow (the mouth stays dark on the shell); `orb` is a glossy ball floating over a ring of light instead of a neck. For these three, `glow` is the colour of the lit eyes and mouth, `plate` the dark behind them, and `hair` colours the brows, so set `hair` to the `glow` colour on a `screen` or `orb`. Any character can also take `halo` (a ring over the head) and `core` (a lit spot on the chest). Faces, mouths, hands and poses are the shared ones. | `person`, `robot`, `screen`, `visor`, `orb` (`person`) |
| `age` | `child` and `teen` draw a larger head for the body and default to a shorter `height` (0.66 and 0.9). `elder` adds lines beside the mouth and eyes and defaults to 0.95. Combine `elder` with grey hair, glasses and the `cane` prop. | `child`, `teen`, `adult`, `elder` (`adult`) |
| `height` | How tall they are. The whole figure is drawn larger or smaller with its feet on the same floor. People sitting at the `table` are all drawn the same size. | 0.55 (a small child) to 1.25 (very tall) (`1`, or by `age`) |
| `lashes`, `freckles`, `wrinkles` | Small marks on the face | `true` (off) |
| `earrings`, `necklace`, `bindi` | Jewellery, each a colour | hex (none) |
| `tiredEyes` | A small line under each eye | `true` (off) |
| `top` | Main clothing colour | hex (`#6d7c8b`) |
| `front` | What the top is | `tee`, `shirt`, `open`, `hoodie`, `blazer`, `cardigan`, `polo`, `rugby`, `overalls`, `kurta`, `varsity`, `wrap`, `turtleneck`, `safari` (`tee`) |
| `inner` | What shows under an `open` top | hex (`#f1f2ee`) |
| `mark` | A small print on the inner tee of an `open` top | hex (none) |
| `checks` | A check pattern on a `shirt` | `true` (off) |
| `lanyard` | An ID badge on a `shirt` | `true` (off) |
| `headphones` | Headphones round the neck | `true` (off) |
| `sleeve` | How far the sleeve runs down the arm | 0.2 (short) to 1 (wrist) (`0.92`) |
| `long` | How far the top hangs below the hip: a long coat, lab coat, kurta or tunic. An `open` top parts at the front. Not drawn on someone sitting. | 0 to 1 (`0`) |
| `tie` | A tie, on a `shirt` or `open` top. With a dark `open` top it reads as a suit. | hex (none) |
| `stripes` | Stripes across the top, in this colour | hex (none) |
| `vest`, `hiVis` | A sleeveless vest over the top, in this colour; `hiVis` adds reflective bands | hex, `true` (none) |
| `apron` | An apron over the top | hex (none) |
| `scarf` | A scarf at the neck with one end hanging | hex (none) |
| `bottom` | What is worn below the hip. A `dress` takes the `top` colour; `skirt` and `shorts` take `legs`. | `trousers`, `shorts`, `skirt`, `dress` (`trousers`) |
| `hem` | How far a skirt or dress falls | 0 (short) to 1 (ankle) (`0.35`) |
| `tights` | Leg colour under shorts, a skirt or a dress, in place of bare skin | hex (none) |
| `waist` | Body width | 44 to 66 (`54`) |
| `paunch` | A slight belly | 0 to 8 (`0`) |
| `legs` | Trouser, shorts or skirt colour | hex (`#4a4f5c`) |
| `shoe` | Shoe colour | hex (`#3a332f`) |
| `resting` | The face they wear when nothing else is directed | any expression (`neutral`) |
| `holds` | Something always in their hand, set separately for standing and seated. For something held in one scene only, use `holding` in the sketch instead. | `{ "standing": "mug" }`, `{ "seated": "pen" }` or both keys. Things (69; `options props <id>` draws them all): `phone`, `mug`, `pen`, `book`, `clipboard`, `mic`, `cup`, `glass`, `bottle`, `tablet`, `folder`, `sandwich`, `apple`, `pizza`, `gift`, `flowers`, `remote`, `keys`, `card`, `trophy`, `sign`, and from 2026-11-26: `laptop`, `newspaper`, `letter`, `cash`, `box`, `umbrella`, `broom`, `balloon`, `wrench`, `hammer`, `paintbrush`, `spatula`, `pan`, `tray`, `cake`, `icecream`, `burger`, `donut`, `popcorn`, `wine`, `camera`, `megaphone`, `magnifier`, `torch`, `flask`, `controller`, `ball`, `bat`, `racket`, `guitar`, `teddy`, `plant`, `bulb`, `candle`, from 2026-11-27 for a future world: `holophone`, `holotablet`, `hologram`, `futurecup`, `scanner`, `pass`, `battery`, `chip`, `parcel`, and five carried with the arm down: `briefcase`, `bag`, `suitcase`, `cane`, `cable` |
| `voice` | Their voice, one entry per engine you use. The `say` name must match a name from `sketch.mjs voices` exactly. | `{ "say": "Daniel", "openvoice": "EN-BR", "elevenlabs": "<voice id>", "sarvam": "<speaker>" }` |

`front` in practice: `tee` is a plain top. `shirt` adds a button line. `open` is a jacket, cardigan or overshirt over an inner tee. `hoodie` adds a hood, pocket and drawstrings. A top ends at the hip unless `long` is set or the top is a `kurta`, which defaults to 0.42. Set `long` to 0 for a short version.

Use `node scripts/sketch.mjs options clothes <id>` to compare all 14 on your character. `top` sets the fabric. `inner` sets contrast details such as the sleeves on a `varsity` jacket, the shirt under `overalls`, the bands on a `rugby` top and the sash on `wrap`. For overalls, match `legs` to `top`. Try `sleeve` 0.35 on a polo and 0.93 on a blazer. A headscarf deliberately covers the hairstyle. Hair and fabric follow the head and body without independent physics.

**Types of character, as recipes** (2026-11-26; drawn and checked by the agent, not yet reviewed by the user). Each is a few fields on the ordinary file, and they combine:

| Type | Fields |
| --- | --- |
| Suit | `"front": "open"`, a dark `top`, white `inner`, `"tie": "#c9433a"` |
| Dress | `"bottom": "dress"`, `"hem": 0.4`; a gown is `"hem": 1` |
| Skirt suit | `"front": "open"`, `"bottom": "skirt"`, `legs` the same colour as `top`, `"tights"` |
| Doctor or scientist | `"front": "open"`, white `top`, `"long": 0.55`, `"holds": { "standing": "clipboard" }` |
| Chef | `"hat": "chef"`, white `shirt`, `"apron"` |
| Builder | `"hat": "hardhat"`, `"vest": "#f08a24"`, `"hiVis": true` |
| Kurta or tunic | `"front": "kurta"`, contrasting `inner`, pale `legs` |
| Child | `"age": "child"`, `"bottom": "shorts"` or a short `dress` |
| Grandparent | `"age": "elder"`, grey `hair`, `"glasses": "round"`, a `scarf`, `"holds": { "standing": "cane" }` |
| Robot | `"kind": "robot"`, grey `skin`, `"head": [52, 52]`, `"accent"` |
| Monitor-head agent | `"kind": "screen"`, pale `skin`, `"head": [58, 50]`, `glow` and `hair` the same light colour, a dark `plate`, a `core` |
| Visor agent | `"kind": "visor"`, pale `skin`, `"head": [50, 58]`, a dark `plate`, a bright `glow` |
| Floating orb agent | `"kind": "orb"`, dark `skin`, `"head": [52, 52]`, `glow`, `hair` and `halo` the same warm colour |

A character who `holds` something keeps it in the gesturing hand in every pose. So `offer` holds the phone up, which reads well, and the `phone` and `sip` poses are for characters who do not already hold that prop.

## The starters

`starter-cast.json` in the skill folder holds 36 characters. The first twelve are everyday adults: Zoe (afro), Mei (bob, glasses), Lena (long with a fringe), Nora (shoulder length), Tess (ponytail), Kofi (flat top), Raj (stubble), Walt (balding, grey, glasses), Theo (centre part), Kai (spiky, headphones), Pippa (pigtails) and Omar (receding, greying). Eleven added on 2026-11-26 show the newer types: Priya (dress), Grace (skirt suit), Amira (headscarf, long tunic), Harpreet (turban, beard), Nana (grandmother), Milo (child), Dev (suit, sunglasses), Dr. Okafor (doctor), Gino (chef), Bea (builder) and Bolt (robot). Three added on 2026-11-27 are agents for a future world: Pixel (monitor head, mint face), Vee (visor, lilac eyes) and Orbit (floating orb, amber face and halo). Ten more starters show the expanded hair and clothing choices. Try Asha, Otis, Nia, Ren, Eli, Jules, Sol, Iris, Rio or Tara. `sketch.mjs starters` draws them in a row as `characters/starters.png`; `starters <id>` or `starters all` copies them in and never overwrites a file that is already there. They are examples of telling people apart by outline first: different hair shape, then height and build, then facial hair, then top colour. Their heights run from 0.88 to 1.12. `options face <id>` draws every beard, moustache and hat on a character, the way `options hair <id>` does for hair.

## The look, and why

Everything is drawn by code, so the design is kept to what code draws well. Earlier attempts at illustrator-style detail failed. These are the rules that worked:

- **Head:** an egg that narrows to the chin, not a ball.
- **Eyes:** two dark dots, the same on everyone. Lids and brows carry the expression.
- **Nose:** one small button. **Mouth:** a line, or one of nine speech shapes.
- **Body:** slim, with noodle arms that bend as one curve and mitten hands.
- **Colour:** flat fills, each edged in a darker tone of itself. No black outlines.
- **Hair:** one smooth shape with a fringe. Volume comes from the silhouette, not from curls.

Looks that were tried and rejected, so do not steer back to them: detailed outlined cutouts ("too robotic"), white eyes that touch, round heads with wide bodies ("too chubby"), rings of curls, dark collar shapes at the neck, and long hair drawn as one block under the chin ("it looks like a beard"). Long hair now falls in two locks beside the jaw and leaves the neck clear.

## Colour B

Use the soft palette for *Are We in a Sitcom*. For another production, follow its own colour direction. B uses flat fills and edges derived from each fill. Leave out Colour E’s sunbeams, ink outlines and paper texture. B is a drawing recipe. The sketch command has no palette switch.

These are two examples from the same room. Keep each character’s own complexion and costume when adapting the look.

| Part | First character | Second character |
| --- | --- | --- |
| `skin` / `skinShade` | `#e6bda5` / `#b89484` | `#f0c9b5` / `#be9d8f` |
| `hair` | `#392c2c` | `#b77e54` |
| `top` / `topShade` | `#eae3ce` / `#baafa0` | `#9c516e` / `#844a5e` |

- Set the five edge colours explicitly for `skin`, `top`, `inner`, `legs` and `shoe`. For each red, green and blue channel, round 69% of the chosen fill plus 31% of the corresponding channel in `#503a39`. The default shades use a different calculation.
- For custom office artwork use wall `#c8cbc0` and desk `#b69b7c`. Soften secondary room details by mixing their original colours 34% toward `#a9b5b4`. Use 21% for foreground desk details so they stand out. Edit the set artwork separately from the character file.
- Apply the colours once, starting from the source drawings. Check a wide shot, the reverse view, wardrobe changes, sheets and any actors layered over live footage. Leave camera footage, screen captures, titles and archive clips in their original colours. Compare the actual export with the reference frame, especially at cuts between reused and redrawn shots.

## Making characters different from each other

Only a few things vary, so choose them on purpose:

1. **Silhouette first.** Hair style is the strongest signal. Give each character in a sketch a different one.
2. **One strong top colour each**, far apart from the others: one warm, one cool, one dark. Keep trousers and shoes quiet.
3. **One accessory at most:** glasses, headphones, a lanyard, or a held mug.
4. **Body:** the range is narrow on purpose. `waist` 50 is slim and 60 is broad, and `paunch` adds a slight belly. An `open` top hides most of both, so use `tee`, `shirt` or `hoodie` on a character who should look heavy. Nobody can be drawn very large.
5. **Resting face** is personality: `serene`, `skeptical`, `tired`, `defiant`, `happy`.
6. **Skin and hair** need clear contrast with each other and with the top, or the head merges into the body.

## Checklist for the sheet

Open `characters/<id>.sheet.png` and check each of these. They all caught real faults.

- **Top silhouette.** Does the hair read as hair in all four turns? Lumps on top can read as a crown, and a bun has been read as a turban. Shrink the sheet to the size of a face in a wide shot and name what you see; if it is not plainly hair, pick another style.
- **Hair covers the head's edge.** No skin-coloured sliver between hair and background.
- **Nothing dark under the chin.** Hair, a hood or a dark inner top directly below the jaw can read as a beard. The neck should show.
- **Side view.** The far ear should be hidden, and glasses should still sit on the nose.
- **Resting face.** The turnaround, the large head and the cast picture all wear it. Does it match the personality you were asked for?
- **Colour.** Can you tell the top from the skin and the hair at thumbnail size? Is the inner tee visible on an `open` top?
- **Resting face.** `happy` draws the eyes as closed arcs and `smug`, `bored` and `tired` half close them. As a resting face these made a character look asleep when speaking to the camera. Prefer `neutral` or `serene` at rest unless the half-closed look is the character.
- **Expressions.** Scan the grid. Brows are drawn in the hair colour, so very pale hair on pale skin loses them.
- **Weight.** If the figure looks heavier than intended, lower `waist` or `paunch` by a little.
- **Cast.** In `characters/cast.png`, cover the faces. Can you still tell who is who?

## What a file cannot change

Hair styles, expressions, poses, hands, props, headwear and clothing parts are shared tables and code in `scripts/cutout-draw.mjs`; rooms and placeable things are in `scripts/cutout-sets.mjs`. A new entry there is available to every character. Add one only when the user asks for it, then redraw every sheet to check that nothing else moved.
