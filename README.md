# 2D Character Sketch

Turn a script into an animated scene with a coding agent or the command line. Pick a cast, give them props and direct the performance. The renderer draws each frame locally and saves a 1920 × 1080 MP4.

![Mira holds her order pad while Theo examines a steaming mug in a café with pendant lights, a tiled counter and an espresso machine.](examples/tea.gif)

**Tea** · [Render this scene](#render-tea) · [Read the four shots](examples/sketches/tea.json) · [Open the café backdrop](examples/cafe.svg)

## Render Tea

After [installing the tools](#install), run this from the repository root. The GIF above is silent. The movie uses a local voice on macOS. Add `--voice none` to render with captions alone.

```sh
node scripts/sketch.mjs render sketches/tea.json --dir examples
```

Open `examples/out/tea/sketch.mp4`. To try a different prop, change Mira’s `notepad` to `clipboard` under `holding` in [tea.json](examples/sketches/tea.json) and render again. To move the conversation to another room, change `"set": "cafe.svg"` to `"set": "kitchen"`.

## Meet the cast

![Asha walks up to Otis, who waves. Nia gestures and Ren nods. Eli thinks while Jules shrugs.](examples/meet-the-cast.gif)

The three scenes above use six built-in characters. After [installing the tools](#install), run these commands from the repository root to render [the same sketch](examples/sketches/meet-the-cast.json) without a voice service.

```sh
node scripts/sketch.mjs starters asha otis nia ren eli jules
node scripts/sketch.mjs render examples/sketches/meet-the-cast.json --voice none
```

Open `out/meet-the-cast/sketch.mp4`. To change the timing of the greeting, find `wave-hello` in the sketch and change Otis’s `at` from `1.45` to `0.5`. Render again and watch how much earlier he notices Asha.

<details>
<summary>See all 36 starter characters</summary>

![All 36 starter characters with names, hairstyles and outfits](examples/starters.png)

</details>

## Try it with an agent

- "Build me a character: a tired barista with a green apron." You get a character sheet.
- "Make her say: we are out of oat milk." You get a short lip-synced clip.
- "Add a customer and make a four-shot sketch in the park." You get a 1920 × 1080 video.
- "I have an idea: a barista who refuses to admit the oat milk ran out. Thirty seconds." You get a script to comment on before anything is drawn.
- "Here is my script. Direct it." Your words are kept, and the set, tone, pace, shots and pauses are filled in.
- "Put captions on it, the big word-by-word kind." You get the same video with the words on screen, and a subtitle file beside it.
- "Show me some ready-made characters." You get a line-up of 36 starters to pick from and change.
- "Four people on a Zoom stand-up." You get square video-call tiles, with everyone facing their own camera.

## Design a character

Each character has one small JSON file. It describes their hair, accessories, height, skin and clothes. They all share 54 expressions, 25 stock gestures, 29 timed movements and 50 stock reactions. Run `node scripts/sketch.mjs starters` to see the 36 ready-made characters.

[Mira](examples/characters/mira.json) wears a green apron over a mustard tee. [Theo](examples/characters/theo.json) has freckles, a ginger quiff and a varsity jacket. The sketch assigns their props so you can reuse the cast in another scene.

| [Mira’s character sheet](examples/characters/mira.sheet.png) | [Theo’s character sheet](examples/characters/theo.sheet.png) |
| --- | --- |
| ![Mira’s turns, expressions and poses in her café uniform](examples/characters/mira.sheet.png) | ![Theo’s turns, expressions and poses in his varsity jacket](examples/characters/theo.sheet.png) |

The [Colour B recipe](references/character.md#colour-b) gives each fill a softer edge. Mira’s shirt uses `"top": "#f4b249"` and `"topShade": "#c18d44"`. See [the cast together](examples/characters/cast.png) to compare the colours.

## Choosing hair and clothes

There are **32 hairstyles** and **14 tops**. Try the same hairstyle on a different outfit by changing `style` and `front` independently. Asha wears a kurta with a low bun. Nia pairs a high puff with a blazer. See the [character reference](references/character.md) for all the names, colours and sleeve lengths.

```sh
node scripts/sketch.mjs starters
node scripts/sketch.mjs starters asha nia
node scripts/sketch.mjs options hair nia
node scripts/sketch.mjs options clothes nia
```

## Make a talking sketch

Each sketch file describes a room, a cast and a list of shots. The recording sets the timing of each line. Here’s a shorter version of [Tea](examples/sketches/tea.json) that uses the same café and props.

```json
{
  "set": "cafe.svg",
  "cast": ["mira", "theo"],
  "holding": { "mira": "notepad", "theo": "mug" },
  "shots": [
    { "frame": "group", "on": ["mira", "theo"], "lines": [
      { "who": "mira", "say": "I made you tea.", "face": "happy" },
      { "who": "theo", "say": "This is coffee.", "face": "skeptical" }
    ] },
    { "frame": "medium", "on": "mira", "lines": [
      { "who": "mira", "say": "It identifies as tea.", "face": "smug" }
    ] }
  ]
}
```

Each render includes a contact sheet with one frame per line and one per silent shot. In the full sketch, Theo pauses to examine the mug before conceding “Fine. Good tea.”

![The café conversation in five frames, including Theo’s silent reaction](examples/out/tea/contact-sheet.png)

### Staging options

- Move between rooms as **scenes** in one file, with **title cards** such as "Three days later"
- Choose from **39 rooms**, including a home, park, office, café and video call, or use your own SVG backdrop
- Seat people on a sofa or a bench, walk them into and out of frame, and have two of them **high-five, shake hands, bump fists or hand something over**
- Put a prop in someone's hand, from a mug or a microphone to a trophy
- Play a **stock gesture** on a chosen word (air quotes, counting on fingers, a facepalm) or a **stock reaction** that ends by itself (a single wink, an eye-roll, a slow double take)
- Mix in **sound effects and music** from files, including twelve plain free sounds the tool makes (`sounds`).

## Directing a performance

![A gardener follows a butterfly, tilts her head, opens her eyes wide and smiles as it lands on her hand](examples/butterfly.gif)

*Watch the eyes lead the head turn.* This [expression study](references/script.md#directing-a-demo) uses the skill’s character drawing code with custom animation for the butterfly, labels and greenhouse.

Set [performance styles](references/sketch.md#performance-styles) beside the cast, for example `"performance": {"mira":"natural","theo":"reserved"}`. Choose `eager` for a quicker response. In the shot’s `acting` list, give a listener a `focus` cue to move the eyes and a later `look` cue to turn the head. Leave the style out to keep the previous movement.

Pick one action that carries the line. In this example Mira crosses her hands over her chest and lifts them slightly on the second plea.

```json
{ "who": "mira", "say": "Please. Just one minute. Please!", "pose": "beg", "motion": { "name": "palm-lift", "on": "Please!" } }
```

The word gives an approximate time. Use `at` for an exact offset in seconds. A [timed movement](references/sketch.md#timed-movements) defaults to subtle and settles back into the pose. A [walk](references/sketch.md#walking-in-and-out) carries the new position into the next shot. The `finger-snap` gesture can play a supplied sound on the release frame.

## Preparing the script

Give the agent an idea and it writes a short script, shows it to you in plain reading form, and asks one pointed question at a time until you are happy. Give it a finished script and it keeps your words and fills in the rest: who stands where, the room, the tone, the pace, the framings and the pauses. The instructions it follows are in [references/script.md](references/script.md).

Any sketch file can be printed as a readable script with its estimated length:

```sh
node scripts/sketch.mjs script sketches/tea.json --dir examples
```

```
Tea
set: cafe.svg · cast: mira, theo · holding: mira (notepad), theo (mug) · pace: normal · captions: box (always)
about 15.3 s · 4 shot(s) · 4 line(s) · 23 words
…
1. GROUP on mira and theo   0.0–8.0 s
     MIRA (happy): I made you tea. It took four minutes and all of my patience.
     THEO (skeptical): This is coffee.
2. MEDIUM on mira   8.0–10.7 s
     MIRA (smug): It identifies as tea.   [Theo: bored]
```

## Captions

Four styles are built in. Set `"captions": "pop"` at the top of a sketch, or add `--captions pop` to a render.

| Style | Look |
| --- | --- |
| `bar` | A dark band across the screen, with the speaker's name |
| `box` | A rounded dark box that hugs the words, with the name |
| `outline` | Bold white words with a dark edge, no background |
| `pop` | A few big words at a time, the word being said in yellow |

![Clockwise from top left, the café scene with bar, box, pop and outline captions](examples/captions.png)

Captions can sit at the bottom or the top, with or without names, as two rows or a few words at a time. Without a setting, only lines that have no recording are captioned. When captions change word by word, the timing is estimated from the letters in the line, not measured from the sound.

**Subtitle file.** Every render also writes `captions.srt` beside the video: the same captions, split and timed the same way, for a site that shows its own captions, such as YouTube. It is written even with `--captions off`, so the picture can stay clean.

## Install

You need Node 20 or newer, FFmpeg and `rsvg-convert` (from librsvg). There are no npm packages.

```sh
# Mac
brew install ffmpeg librsvg
# Debian or Ubuntu
sudo apt install ffmpeg librsvg2-bin
```

Then clone this repository into your agent's skills folder.

```sh
# Claude Code, for every project
git clone https://github.com/yenceesanjeev/2d-character-sketch ~/.claude/skills/2d-character-sketch

# or for one project (Claude Code)
git clone https://github.com/yenceesanjeev/2d-character-sketch .claude/skills/2d-character-sketch

# or for agents that read .agents/skills (for example Codex)
git clone https://github.com/yenceesanjeev/2d-character-sketch .agents/skills/2d-character-sketch
```

For mouths that match the spoken sounds, install [Rhubarb Lip Sync](https://github.com/DanielSWolf/rhubarb-lip-sync) (MIT licence). It is a separate program, so it is not part of this repository. This script downloads the official 1.14.0 release for macOS or Linux (87 MB), checks it, and keeps about 90 MB in `~/.2d-character-sketch/rhubarb`, where the tool finds it with no setting:

```sh
bash ~/.claude/skills/2d-character-sketch/scripts/install-rhubarb.sh
```

On an Apple-silicon Mac it runs through Rosetta (`softwareupdate --install-rosetta` if you have not installed it). On Windows, download the release yourself and set `RHUBARB` to `rhubarb.exe`.

Check the setup:

```sh
node ~/.claude/skills/2d-character-sketch/scripts/sketch.mjs doctor
```

## Use it without an agent

The skill is a set of instructions plus one command-line tool, and the tool works on its own. From this repository:

```sh
node scripts/sketch.mjs sheet --dir examples                    # draw every character sheet
node scripts/sketch.mjs say theo "This is coffee." --dir examples
node scripts/sketch.mjs render sketches/tea.json --dir examples  # the Tea conversation
```

Add `--draft` for a fast half-size render. The file formats are documented in [references/character.md](references/character.md) and [references/sketch.md](references/sketch.md).

## Revising a sketch

Render again with the same name and quality. The first run saves one-second video pieces under `out/<name>/frame-cache/`. Later runs reuse the pieces whose drawings match and report the frame counts. A volume-only change can reuse all the pictures. The tool still mixes the sound, updates the contact sheet and checks the video. Keep a copy of any reviewed MP4 before replacing it.

## Voice

The default is free. Tell your agent which voice to use ("use OpenVoice", "use ElevenLabs", "use Sarvam") and it switches.

**For a sketch that should sound realistic, use ElevenLabs.** The free voices read flatly, and delivery is most of what makes a line land. A good order of work is to settle the lines and timing with a free voice, then generate the ElevenLabs voice once.

| Engine | Cost | Notes |
| --- | --- | --- |
| macOS `say` | Free | The default on a Mac. Robotic, but good for timing. |
| OpenVoice | Free, local | Optional install of about 2 GB (`bash scripts/install-openvoice.sh`, needs [uv](https://docs.astral.sh/uv/)). Five English voices from MeloTTS, the speech model of OpenVoice V2. `"openvoiceSpeed"` in a sketch (0.8 to 1.3) makes it a little faster or slower. |
| ElevenLabs | Paid | The most realistic. Needs your API key and a voice id per character. |
| Sarvam | Paid | Needs your API key and a speaker per character. Indian English and ten Indian languages. |
| None | Free | Lines play silent with captions. |
| Your own recordings | Free | Name an audio file on any line. |

For a paid voice, put your key in a file named `.env.local` in your working folder (and list that file in `.gitignore`), or in `~/.2d-character-sketch/keys.env` to cover every project:

```
ELEVENLABS_API_KEY=your-key
SARVAM_API_KEY=your-key
```

The tool never prints a key, refuses a key file that git is not ignoring, and sends nothing to a paid service until you pass a cap on the characters of text it may send (`--max-chars`). Recordings are kept, so an unchanged line is never charged twice. `node scripts/sketch.mjs credits` shows how many ElevenLabs credits you have left, and the readable script shows what a sketch would cost before anything is sent. After a paid render the tool lists any recording that runs suspiciously long for its words, so you know which lines to play.

**Checking lip sync.** Version 0.22.0 uses the words as a hint and follows the recording to time mouth shapes, including short vowels and pauses. Install [Rhubarb Lip Sync](#install) for sound-based matching. Without it, the mouth follows loudness. Read the `LIP SYNC` report, then watch a line at normal speed. Check that the lips meet on a P or M and that the mouth settles during a pause. You can run this check again with existing recordings.

You are responsible for the licence terms of whichever voice you use, including the system voices on your computer, before you publish a video.

## Limits

- People walk sideways. Use `posture` to sit down or stand up beside a seat, then walk in a later shot. Seat placement is manual. Characters cannot walk toward the camera, pick something up from a surface or hug.
- A change of room is a hard cut. The camera cannot pan or follow anyone; it can push in slowly.
- Wardrobe choices use the built-in shapes. Set `long` for a coat, `bottom` for a skirt or dress, and `hat` for a headscarf or sunhat. Check the hem and sleeves when the actor sits.
- One camera angle. Framings crop and zoom the same flat drawing.
- Sound effects and music are files. The tool mixes them in and makes only twelve plain free ones; anything else comes from you or, paid, from ElevenLabs.
- Captions and subtitles are timed from the letters in each line, not measured from the sound. The tool does not caption a video it did not make.
- One paid voice engine per sketch.
- The longest sketch rendered so far is about two minutes.
- Up to three characters frame cleanly in one room. A `call` takes more, each in their own tile.
- ElevenLabs has been run end to end; Sarvam has not, only its safety checks. Treat your first paid run as a test and start with one short line.
- Tested on macOS only so far.

## Files

| Path | What it is |
| --- | --- |
| `SKILL.md` | What the agent reads first: the workflows and the rules |
| `references/` | The character fields, the sketch file format, and how to prepare a script |
| `scripts/sketch.mjs` | The command-line tool |
| `scripts/cutout-draw.mjs`, `scripts/cutout-sets.mjs` | The drawing code: characters, expressions, poses and rooms |
| `scripts/lip-sync.mjs` | Measures recorded speech and times mouth shapes at 24 frames per second |
| `scripts/frame-cache.mjs` | Encodes changed pictures and joins the pieces |
| `scripts/captions.mjs` | The caption styles and the subtitle file |
| `scripts/install-openvoice.sh`, `scripts/openvoice_tts.py` | The optional free local voice: its installer and the script that speaks |
| `scripts/install-rhubarb.sh` | Installs Rhubarb Lip Sync, for mouths that match the sounds |
| `starter-cast.json` | The 36 ready-made characters |
| `.env.example` | A template for your paid-voice keys; copy it to `.env.local` and fill it in |
| `scripts/sketch.test.mjs` | Tests. Run them with `node --test scripts/sketch.test.mjs` |
| `version.json` | Which snapshot this is |
| `examples/` | The Tea and Meet the Cast sketches, café backdrop, character files, previews and Tea subtitles |

## Where this comes from

The drawing code is developed inside a private sitcom production tool, and this repository is a snapshot exported from it. Some names in the drawing code's comments (a meeting room's usual seats, for example) refer to that project. They do not affect the skill.

Because the files under `scripts/` and `references/` are replaced by each new export, please open an issue before sending a pull request that changes them. Accepted changes are applied at the source and arrive here in the next release.

## Licence

[MIT](LICENSE)
