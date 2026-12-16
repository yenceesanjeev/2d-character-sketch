# Preparing the script

Do this before writing `sketches/<name>.json`. There are two starting points. An **idea** has to become words first. A **script** already has its words and needs direction: who, where, how fast, and where the silences go.

Either way the user approves a script they can read, never JSON. Show it in this shape, which is also what `sketch.mjs script` prints:

```
Tea
set: home · cast: mira, theo · tone: dry, underplayed · pace: normal · captions: bar (auto)
about 14.8 s · 4 shot(s) · 4 line(s) · 23 words
a paid voice would be sent 124 characters: about 124 ElevenLabs credits ($0.02 at the Starter plan's rate)

1. WIDE   0.0–8.0 s
     MIRA (happy, offer): I made you tea. It took four minutes and all of my patience.
     THEO (skeptical): This is coffee.
2. CLOSE on mira   8.0–10.7 s
     MIRA (smug): It identifies as tea.   [Theo: bored]
3. MEDIUM on theo   10.7–12.4 s   slow push in
     Theo, silent at 0.2 s: sideeye, looks at camera
       … hold 1.4 s
```

## From an idea

1. **Ask only what you cannot guess, in one message, three questions at most.** Useful ones: how long (default 30 seconds), who is in it (default two people), and the tone. If the idea already answers these, ask nothing and say what you assumed.
2. **Describe what someone does that makes the situation funny or interesting.** For satire, try the writing pass below. If the only answer is that something malfunctions, look for the human choice that follows.
3. **Draft the script in the readable shape above**, in the chat. Treat the structure and word budget below as starting points. Allow reading time for any joke that appears on a screen.
4. **Ask for feedback with one pointed question**, not "what do you think?". Ask about the weakest part: "The ending is the soft spot. Should Theo give in, or walk out?"
5. **Revise and show the whole script again.** Repeat until the user says it is good. Do not build characters or render before that.
6. Write the sketch file, then follow the sketch workflow in `SKILL.md`.

### Writing satire

Start with a moment people recognise. If the writer has supplied examples, study one closely. What ordinary phrase keeps coming up? What does the speaker get away with by saying it? Where does the audience work something out? Borrow the reasoning and write fresh dialogue. Captions alone tell you little about the original timing or performance.

Try these questions while rewriting. Keep the answers off screen.

- **Who wants what?** Give each person a good reason to do the thing that drives someone else mad. What would they say if they were genuinely trying to get their work done?
- **What does the setting make possible?** Change the tool or move the scene somewhere else. If the same payoff works word for word, look for a more particular consequence. In an open office, even a correction spoken out loud can become somebody else's instruction.
- **How does the behaviour develop?** Track what changes with each repetition. A polite request can become a negotiation, then a company procedure. Or stay with a single speaker who keeps defending an increasingly indefensible habit.
- **Where can the audience get ahead?** Let viewers see who is typing, who is listening and what changed. Cut dialogue that only reports the visible result. Try ending on a decision, a changed use of an earlier phrase or an image. Read it once without the last line.

For example, a team lead trying to keep a meeting short asks for one-word updates. Someone says “Blocked.” The lead says “Perfect. Next.” The lead has protected the time limit at the expense of the information the meeting exists to uncover. That last explanation belongs here, outside the sketch.

### Structure for a short sketch

| Part | Job | Share of the time |
| --- | --- | --- |
| Setup | Who and where, and one normal thing | first quarter |
| Turn | The odd thing arrives | one line |
| Escalation | The odd thing is defended or gets worse, one step at a time | the middle half |
| Payoff | The choice, line or image that changes how we see the setup | leave time to take it in |
| Button | A last small beat after the laugh. Optional. | 2 to 3 seconds |

- One idea per sketch. A second joke belongs in a second sketch.
- With two people, let a listener's decision change what the speaker has to do next. A solo sketch can build through the speaker's own corrections.
- Try short lines first. Read them aloud. Keep a hesitation, repetition or long explanation when it exposes what the speaker is trying to hide.
- Try moving a revealing word to the end, then try letting the picture reveal it first. Keep the version that sounds like the person.
- Three increasingly short examples are one rhythm to try. Stop earlier if the audience can already finish the list, or repeat beyond expectation if the refusal to stop is the joke.
- Characters can cross a shot, gesture, hold a prop and share a handshake, high five, fist bump or handoff. For a sit or stand, give them a [separate shot beside a seat](sketch.md#performance-styles). Props cannot be picked up from a surface. Write jokes that live in words, faces and those moves.

### Word budget

Speech runs at about two and a half words a second, and a sketch needs silence too.

| Length | Spoken words | Shots | Lines |
| --- | --- | --- | --- |
| 15 s | 25 to 30 | 3 to 4 | 3 to 5 |
| 30 s | 50 to 60 | 5 to 8 | 6 to 10 |
| 60 s | 110 to 125 | 9 to 14 | 12 to 20 |

The longest sketch rendered so far is 104 seconds, about 280 words in five scenes. Past that is untested. Say so if asked for more.

## From a script

The words are the user's. **Do not rewrite them.** When they say "you pick" about the cast or anything else, pick, say what you picked in your first message, and carry on; do not wait. Fix spelling, because a speech engine reads a typo aloud exactly as written ("Aright", "beleive"), and say which words you fixed. Split a long speech into separate lines at its sentence breaks. Keep a written pause such as a leading "..." in the text and also give the line before it a `pause`, since voices differ in how much silence they add for it. If a line is too long for one shot or cannot be staged, say which and suggest a change, but keep their version until they agree.

Fill in everything else, and say what you chose:

| You fill in | How to choose |
| --- | --- |
| `cast` | One character per speaker, left to right in the order they first speak in the whole script, and on the same sides in every scene. List the ones that still need building. |
| `set` | The room the script names, or the nearest built-in one. `plain` when place does not matter. Anything else needs a backdrop you draw. A script that moves between places becomes `scenes`, one per place, in the same file. |
| Sounds | Every sound the script names (a laugh track, typing, a door) becomes a `sound` on that line or shot. Say where each file will come from before building. See Sound in [sketch.md](sketch.md#sound). |
| Delivery cues | Only for ElevenLabs: one short bracketed cue at the start of each line, from the line's face and the tone. Add them before quoting the cost, since they count as characters. **A cue describes how the line sounds, never what the picture does:** `[rushed, defensive]` or `[too eager to sound convincing]`, not `[not looking up]`. The one line a paid voice spoke twice carried a picture direction in its cue. That link is a guess from one line, but picture directions belong in `face`, `look` and `pose` anyway. |
| `tone` | A few words in the user's terms: "dry, underplayed", "warm", "frantic". The tool only records it. You use it to choose everything below. |
| `pace` | `quick`, `normal` or `slow`. Sets the silence after each line and at the end of each shot where you write none. |
| Shots | Start `wide`. Cut closer when something changes. See "Directing well" in [sketch.md](sketch.md). |
| `face`, `pose`, `do` | One per line, from the vocabulary in [sketch.md](sketch.md). A stage direction in the script ("sighs", "to herself") becomes the nearest face, pose or look. Choose the smaller face when two would fit: "pauses, looks up" is `skeptical` with `look: up`, not `surprised`. |
| Delivery and movement | Use the smallest [movement](sketch.md#timed-movements) that makes the change of thought clear. A sigh can be `exhale`. A distracted look can be `reconsider`. A plea can hold `beg` without a second accent. Give the hands a reason to come down when the line changes. |
| A crossing | Start a [walk](sketch.md#walking-in-and-out) early enough that the speaker clears the listener before the important word. Check the next shot's mark. |
| A direction the tool cannot do | "Camera slides over", "walks toward the camera", "hands her the phone". Tell the user before building what they get instead: a hard cut, a slow push in, a held prop. |
| `pause` | Write one only where the default is wrong. See below. |
| Silent shots | Try a `close` with `hold` about 1.2 when a listener makes a decision. Keep the wider frame if the viewer needs to see two things at once. |
| `captions` | Leave on `auto` unless the user asked for captions. For a clip meant for a phone feed, suggest `pop`. |

Then run `node SKILL/scripts/sketch.mjs script sketches/<name>.json`, check the length against what was asked, and show that output with a short list of the choices you made. It works before the characters are built.

### Tone to settings

| Tone | Pace | Faces and poses | Pauses |
| --- | --- | --- | --- |
| Dry, deadpan | `slow` | Small: `neutral`, `skeptical`, `sideeye`, `bored`. Few poses. | Long before and after the punchline (0.8 to 1.2) |
| Warm, gentle | `normal` | `happy`, `sheepish`, `offer`, `nod` | Default |
| Frantic, farce | `quick` | Big and changing: `shocked`, `angry`, `shrug`, `point` | Nearly none, then one long one |
| Awkward | `slow` | `worried`, `sheepish`, `look: down` | After almost every line |
| Explainer | `normal` | `thinking`, `offer`, `point`; look at `camera` | Short, after each idea |

### Pauses

| Where | `pause` or `hold` |
| --- | --- |
| Ordinary back and forth | Leave it out: 0.35 at `normal` pace |
| An interruption or a fast reply | 0.1 on the line before |
| Before a punchline | 0.7 to 1.0 on the line before |
| After a punchline | A silent reaction shot, `hold` 1.2 |
| A question nobody answers | 1.2 to 1.6, in a `wide` |
| The last shot | `hold` 0.8 to 1.5, with `"end": "fade"` |

Use a pause when the audience needs time to notice something. If the scene reads flat, check what changed for the characters before adjusting the timing.

## Directing a demo

1. **Let the speaker introduce the example.** Stay on their face through the phrase that gives the cutaway meaning. For “I went through multiple iterations”, wait until “iterations” finishes before showing earlier attempts. Mute the archive clips under the continuing voice.
2. **Give the viewer one thing to watch.** To explain expressions, use a new character on white, separate from the surrounding cast and footage. A gardener follows a butterfly with her eyes, tips her head, widens her eyes, then smiles and opens her hand. Let her settle. Place each label beside her and check that its pointer clears the hair and ear throughout the turn. Bring in the greenhouse on “set” and the plants on “props”.
3. **Keep the interface readable.** For a screen recording, give the step name a fixed place above the picture and the spoken phrase a separate strip below. Break captions where the speaker pauses. Remove duplicate labels. Check the cursor, controls and bottom timeline at both ends of every zoom.
4. **Trim the wait before speeding up speech.** Measure from the last sound in one line to the first sound in the next. Trim the tail of one screen and the lead-in of the next together. Leave enough time to find a newly introduced control. In one four-screen edit, gaps of 19, 19 and 26 frames at 24 fps took the sequence from 22.6 to 17.3 seconds with the same recording. Use playback to judge each gap.
5. **Keep the presenter and the cast in frame.** When widening a live shot, return to the original camera frame and restore every drawn layer. For an ending like “Get out”, keep the last consonant audible. Hold the last clean frame if the next reaction starts too soon. Fade to black, then fade up the silent title. Centre the visible letters horizontally and vertically and clear the previous subtitle.

The sketch renderer can supply the character performance, title cards and captions. Plan precise cutaways, animated pointers, live footage, split screen layouts and fades as separate editing work. Check the assembled movie at normal speed and pause on the transitions at delivery resolution.

## After a draft render

Watch for these and fix them in the sketch file:

- **Longer than asked.** The estimate is rough either way: the Mac voice has come in 13% under it, the `openvoice` voice 8% over (129 estimated, 140 rendered, at speed 1, on 2026-11-13), and a paid voice runs longer than the free one: one two-minute sketch grew by 14 seconds when it moved from the Mac voice to ElevenLabs. Cut a line; do not speed everything up. A small `"openvoiceSpeed"` such as 1.1 is fine when the user asks for slightly faster speech.
- **"The pacing seems slow."** Use the cheap levers first: `"pace": "quick"` and shorter `hold` on silent shots, keeping the pauses that set up a laugh. If it is still slow, the words are too many. Show the user the proposed cuts as a before and after table and wait for a yes, since the words are theirs. One promo went from 123 to 93 seconds this way, about 233 words to 190.
- **A long speech to camera.** A talking head past about twenty seconds was the first thing cut in the sitcom pilot (28 seconds to 19, at the user's request). Shorten it, or break it with a cut to someone listening.
- **A line holds one framing for more than about five seconds.** Split the line across two shots, or cut it.
- **The payoff is hard to see.** Frame the decisive detail. A face may need a close shot. A contradiction between two desks may need both in view.
- **Two reactions in a row.** Keep the better one, unless the user's script asks for both; then give each its own shot and keep each short.
- **A face that looks startled or cute on an ordinary line.** Wide eyes and winks are the first thing a viewer objects to. Replace with a calm face and let the line do the work, or with a stock reaction (`small-surprise`, `one-wink`) that plays once and ends.
