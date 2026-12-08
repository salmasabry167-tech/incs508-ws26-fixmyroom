# FixMyRoom design

Scope: look, layout, copy, motion and interaction feel. Behavior, data flow, R01-R15 traceability and `M1/SRS.md` do not change.

## Concept: one building, seen from every role

Every screen is a view of the same house.

| Role | What they see | Where they are in the house |
|---|---|---|
| Resident | The **facade** of their building, with their own window marked. A request is a lamp in that window. | Floor 2 |
| Head caretaker | The **key board** in the caretaker's office: one hook per person, one key tag per job. Drag a key onto a hook to assign it. | Ground floor |
| Caretaker / contractor | Their **key ring**: the keys they hold, most urgent first, built for a phone in a dim plant room. | Basement |
| Management | **Escalations** in the top-floor office: urgent requests nobody reviewed in time. | Floor 3 |

Switching role moves the page like a lift between those floors. A floor indicator in the header (B, G, 2, 3) shows where you are.

### Signature moment (the one place we are loud)

The resident's facade is a detailed SVG elevation: roof and parapet, three residential floors of six windows, a wide shared-kitchen or common-room window on each floor, the ground floor with the entrance and laundry, and the basement plant room below the ground line. It is drawn in code. There are no image files.

Window states follow the request:

| Status | Window | Motion |
|---|---|---|
| No request | Dark glass | none |
| Reported (New) | Lamp switches on, warm yellow | one short lamp flicker when it first turns on |
| Assigned / Scheduled / Reopened (work in progress) | Lamp on, plus a blue repair light in the corner | the repair light pulses slowly. This is the only looping animation in the app. |
| Check the repair (Awaiting confirmation) | Yellow lamp with a bold frame | one "attention" blink when it changes |
| Fixed (Closed) | Calm blue-white glow | settles from bright to calm once |

A small enamel status tag hangs from the window on a short string, with the status in words. Hover, focus or tap any window or shared area to open a small panel with **your** open requests there. Other residents' requests are never shown, because R09 says only the owner may see a request.

## Tokens

### Colour

| Token | Light | Basement mode | Use |
|---|---|---|---|
| `--bg` concrete | `#D6DCE3` | `#0D141B` | page |
| `--surface` paper | `#F7F8F6` | `#17212B` | sheets, tags |
| `--ink` | `#14202C` | `#F2F4F1` | text, outlines |
| `--muted` | `#545C65` | `#B9C3CD` | secondary text |
| `--action` enamel blue | `#0A4A8C` | `#8CC2FF` | primary buttons, links |
| `--on-action` | `#F7F8F6` | `#0D141B` | text on primary |
| `--attention` signal yellow | `#FFC62B` | `#FFD24A` | "you need to act" only |
| `--danger` brick red | `#A3281C` | `#FF8A7A` | urgent, safety only |
| `--glass` | `#2C3B4B` | `#060A0E` | unlit windows |
| `--lamp` | `#FFD45C` | `#FFD45C` | lit windows |
| `--line` blueprint | `#9AA6B2` | `#4A5866` | drawing lines |

All text pairs pass WCAG AA in both themes (checked with a script; numbers in the final section).

### Type

- **Archivo** (variable, width axis) for display, headings, plates, figures. Display headlines use width 75 and weight 800, so a room name ("Room 204") can sit large like a door sign. Headings use width 100 and weight 700.
- **Atkinson Hyperlegible** for body, forms, tables. Designed for low-vision readers; it also helps readers who do not have English as a first language.
- Scale (1.25, base 16px, basement mode base 18px): 13, 16, 20, 25, 31, 39, 61, 76.
- All figures use tabular numerals. Body lines max 68ch. Sentence case everywhere.

### Space, radius, elevation

- Space: 4, 8, 12, 16, 24, 32, 48, 64.
- Radius: 2px plates, 4px controls and sheets, 18px top corners on key tags (the shape of a real tag).
- Elevation is printed, not floating: flat by default. Only an object that is **lifted** (a dragged key, an open window panel) gets a hard 4px offset shadow in ink. No soft grey shadows.

### Motion

| Token | Value | Use |
|---|---|---|
| `--dur-quick` | 140ms | hover, focus, button press |
| `--dur-base` | 240ms | field errors, toasts, panels |
| `--dur-slow` | 420ms | list reorder, key snap, ticket print |
| `--dur-scene` | 560ms | page change between floors |
| `--ease-out` | `cubic-bezier(.22,1,.36,1)` | things arriving |
| `--ease-in` | `cubic-bezier(.55,0,1,.45)` | things leaving |
| `--ease-snap` | `cubic-bezier(.34,1.56,.64,1)` | key snapping onto a hook, stamp |
| `--ease-swing` | `cubic-bezier(.45,0,.55,1)` | urgent key swing, repair pulse |

Rules:
- Every animation reports a change in the system. The only loops are the "work in progress" repair light and the swing of an urgent key that nobody holds yet.
- Animate `transform` and `opacity` only (plus SVG `stroke-dashoffset` for line drawing).
- `prefers-reduced-motion`: all motion is replaced by instant state changes. The first-load drawing is skipped.

## Screens

```
Resident home (1440)                                     Resident home (390)
+-------------------------------------------------------+ +------------------------+
| [FixMyRoom]  [lift: 2]   Viewing as [Resident][Amira] | | [FixMyRoom]   [lift: 2]|
| Report a problem | My requests | Requirements         | | [Resident v][Amira v]  |
+---------------------------+---------------------------+ | Report | My requests   |
| Room 204                  |   /\/\/\/\/\/\/\/\/\/\    | +------------------------+
| Spree House, floor 2      |   [] [] [] [] [] []  [==] | | Room 204               |
| 1 open request:           |   [] [*][] [] [] []  [==] | |  facade (full width)   |
|   Kitchen tap drips       |   [] [] [] [] [] []  [==] | |  ...                   |
| [Report a problem]        |   [door] [laundry]        | | list of requests       |
| list of requests          |   ===== ground =====      | | detail                 |
|                           |   [plant room]            | |                        |
+---------------------------+---------------------------+ +------------------------+

Key board (1440)
+--------------------------------------------------------------------+
| Key board          Drag a key onto a hook, or use "Assign to".     |
| o Needs a person  o Jonas Weber  o Elif Kaya  o Piotr  o Sanitaer  |
|  |key|            |key|          |key|                   |key|     |
|  |key| (swings)                                                    |
+--------------------------------------------------------------------+
```

## Review against generic defaults

| Generic default | Where it was tempting | What we do instead |
|---|---|---|
| Cream + serif + terracotta | "warm, human" housing | Cool concrete, enamel blue, safety yellow from Berlin building signage. No serif. |
| Black + acid green | basement mode | Basement mode is dark slate with the same enamel blue and safety yellow, tuned for contrast. Green is not in the palette. |
| Identical rounded cards, soft shadows, gradient washes | request lists, key tags | Key tags have a punched hole, a ring and a priority edge, and vary in height. Sheets are flat with ink borders. Shadows are hard and only on lifted objects. The only gradient is the light falling from a lit window. |
| Tracked ALL-CAPS eyebrows | section labels | None. The only condensed uppercase is on identifiers (plates, floor letters). |
| Middle-dot meta strings | "Plumbing · Room 204 · 3 days" | Label/value pairs or a sentence. |
| Arrows on buttons | "Continue ->" | Buttons say what happens; no arrows. |
| Fade-slide-up on every section | page loads | Pages move like a lift (direction depends on the floor). Sections do not animate on their own. |

## What was cut and why

- **The grid floor plan from the first pass.** It read as a spreadsheet of boxes. The SVG facade replaces it.
- **Per-card hover lift.** It is decoration, and it suggests everything can be dragged. Only key tags lift, because only they can be moved.
- **The key ring drawn above each key tag (the Chanel check).** Each tag had both a ring and a punched hole. They did the same job and, next to the round peg on the hook, made three circles in a row. The hole stays, because it says "this hangs on a hook"; the ring is gone.
- **An email log that stays open.** It covered the building, which is the signature element. It now opens when an email is sent and folds away after 6 seconds unless you are reading it.

## Final review (screenshots at 1440, 390 and 360 px, both themes)

What was checked and fixed during the four phases:

- Phase 1: status badge overlapping the reference plate in the request list; pipes hidden behind the plant-room window; tabs wrapping on phones.
- Phase 2: the R08 live-update note never appeared (a reset ran right after mount; this was a bug from the first version). Three sample residents lived in rooms that do not exist on the facade. Chart tick labels repeated at small values.
- Phase 3: area labels invisible on dark glass in basement mode; roof rendered as a heavy white slab at night; header switches wrapping on phones.
- Phase 4: the first-load overlay reused the class name of the grey intro text; step 4 of the guided demo framed the whole key board instead of the "Needs a person" hook; the phone header overlapped once the demo button was added.

### Contrast (WCAG 2.x, computed)

| Pair | Light | Basement |
|---|---|---|
| ink on page | 11.9 | 16.8 |
| ink on surface | 15.5 | 14.7 |
| muted on surface | 6.4 | 9.1 |
| muted on page | 4.9 | 10.4 |
| action (links) on surface | 8.3 | 8.7 |
| text on primary button | 8.3 | 10.0 |
| action on action tint (status badge) | 7.2 | 7.2 |
| ink on attention tint | 14.0 | 11.6 |
| dark text on signal yellow | 10.5 | 11.4 |
| danger on surface (errors) | 6.9 | 7.1 |
| danger on danger tint | 5.7 | 6.8 |

### Accessibility notes

- Every window on the facade is a keyboard-focusable button with a spoken label (floor, room, "your room", status in words).
- Keys on the key board can be moved with the keyboard (Space, arrows, Enter, Escape); a live region announces each step. The "Assign to" select remains as a second way.
- Status changes on the resident screen are announced through an `aria-live` region and a toast.
- Status always has a word and a shape (icon, dashed or solid border); colour is never the only signal.
- Touch targets are at least 44px (56px in basement mode).

## Milestone 2 changes

- **Removed:** the building log with its figures and charts (feature F5).
- **Added:** F6, emergency and urgent maintenance, with its own visual world.

### F6: the red alarm world

The calm screens use building signs. F6 uses what hangs on the same walls for emergencies. The moment a resident says "urgent", the **whole page turns fire-alarm red**, with hazard tape under the header.

| Part | Taken from | What it does |
|---|---|---|
| Call box | Break-glass fire alarm | Pressing it cracks the glass and marks the report as urgent (REQ-16). |
| Warning signs | Yellow triangle safety signs | Residents pick a hazard by picture, which also helps non-native readers (REQ-20). |
| Alarm panel | The black panel in a caretaker's office | Shows in which house and room each alarm is. |
| Dial | Kitchen-timer style clock, one segment per minute | Time left before the reminder, then before management is told (REQ-19). |
| Severity keys | Large panel buttons | 1 h, 4 h or 24 h to respond (REQ-17, REQ-18). |
| Hazard tape | Building-site tape | Marks urgent jobs and safety alerts on the calm screens too. |

Rules: alarm states differ in shape as well as colour (circle, triangle, square, tick). The call box, signs and keys are real radio buttons, so they work with a keyboard and a screen reader. The safety message appears at once, without the send animation. The only loops are the beacon and the glow of an alarm nobody has reviewed; both are slow and switch off with reduced motion.
