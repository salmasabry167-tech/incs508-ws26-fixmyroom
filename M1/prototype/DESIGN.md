# FixMyRoom visual design plan

Scope: look, layout, copy and interaction feel only. Behavior, data flow, R01-R15 traceability and `M1/SRS.md` are unchanged.

## Concept

**The building is the interface.** The resident sees an elevation of their own building: five floors, six rooms per floor, the shared areas. Their room is marked, and a request is a *state on that room*, not only a row in a list. The head caretaker sees a **key board**: each job is a tagged key on a hook, grouped by the person who holds it. Management sees a **building log**: big figures and plain ruled tables, like the printed log a caretaker would keep.

The visual language comes from Berlin building signage: enamel plates, safety-sign colours, key tags, floor-plan symbols.

## Palette

| Name | Hex | Role | Contrast |
|---|---|---|---|
| Concrete | `#D6DCE3` | page background, quiet surfaces | ink on concrete 11.9:1 |
| Paper | `#F7F8F6` | cards, forms, tables | ink on paper 15.5:1 |
| Ink | `#14202C` | text, outlines | - |
| Enamel blue | `#0A4A8C` | primary actions, "fixed" state, links | paper on enamel 8.3:1 |
| Signal yellow | `#FFC62B` | only "you need to act" (confirm, assign, unassigned) | ink on yellow 10.5:1 |
| Brick red | `#A3281C` | only urgent or safety | paper on brick 6.9:1 |

Muted text uses Ink at 72% on Paper, computed as `#545C65` (6.4:1 on Paper, 4.9:1 on Concrete). Tints (blue 10%, yellow 25%, red 10%) are mixes of the six values, not new colours.

## Type

- **Archivo (variable, width axis)** for headings, numbers and plates. Used condensed (`wdth` 75-88) for plates and big figures, normal width (100) for headings. Signage character, sturdy at small sizes.
- **Atkinson Hyperlegible** for body, forms and tables. Designed for low-vision readers, so it also helps non-native readers tell similar letters apart.
- Both are bundled with npm (`@fontsource*`), so the prototype works offline.
- Scale (1.25 ratio, 16px base): 13 / 16 / 20 / 25 / 31 / 39 / 61. Body line length capped at 68ch. Sentence case everywhere.
- Real type treatment on main screens: the reference number is set as an enamel plate; the report figures are 61px condensed numerals; floor numbers on the building elevation are set large and condensed, like a stairwell sign.

## Layout concept

Single left-aligned column, max 1120px, 8px spacing grid. Everything starts on one left edge; numbers in tables are right-aligned. Top bar is a concrete strip with a small enamel wordmark plate. Navigation is a row of plain text tabs with a 4px underline for the active one.

### Resident: "My building"

```
+--------------------------------------------------------------+
| [FixMyRoom]                         Viewing as [Resident v][Amira v]
| Report a problem | My requests | Requirements
+--------------------------------------------------------------+
| My building: Spree House           | Your open requests       |
|                                    |                          |
|  3  [301][302][303][304][305][306] |  FMR-2026-1001           |
|  2  [201][202][203][204*][205][206]|  Kitchen tap drips       |
|  1  [101][102][103][104][105][106] |  Reported                |
|  G  [ Laundry room ]               |                          |
| -1  [ Basement plant room ]        |  [ Report a problem ]    |
|                                    |                          |
|  204* = your room, state in words: |                          |
|  "Reported"                        |                          |
+--------------------------------------------------------------+
| Selected request: progress, who is on it, [Mark as fixed]    |
+--------------------------------------------------------------+
```

### Head caretaker: "Key board"

```
+--------------------------------------------------------------+
| Key board                         Show: [Open requests v]    |
+----------------+----------------+----------------+-----------+
| Needs a person | Jonas Weber    | Elif Kaya      | Berlin    |
| (yellow edge)  | 2 keys         | 1 key          | Sanitaer  |
|  o--[tag]      |  o--[tag]      |  o--[tag]      |  o--[tag] |
|  o--[tag]      |  o--[tag]      |                |           |
|  tag = ref,    |                |                |           |
|  place, problem,                                              |
|  Priority [v]  Assign to [v]  Visit [datetime] [Save visit]   |
+----------------+----------------+----------------+-----------+
```

On a phone the hooks stack into one column; each tag is full width with 44px controls.

## Alignment guidance

- One left edge per screen; headings, body and form labels share it. No centred headings.
- Labels sit above fields, left-aligned, never inside the field.
- Figures and table numbers right-aligned to a common column; text left-aligned.
- Sections are separated by spacing (32px) set on one selector (`.stack > * + *`), not by per-component margins, so spacing does not cancel itself out.

## Principles

1. **The building is the map.** Where a problem is matters more than which row it is in.
2. **Colour has a job.** Yellow means "you need to act". Brick red means urgent or safety. Blue means done or primary action. Nothing is coloured just for decoration.
3. **Never colour alone.** Every state has a word and a shape (outline, fill, dashed, tick), so it works for colour-blind users and in dim basements.
4. **One loud thing per screen.** The building elevation is the bold part. Everything else is quiet and ruled.
5. **Plain words.** Buttons say what happens. The same word is used in the confirmation.

## Review against generic defaults, and what changed

I wrote a first version of this plan, then checked it against the usual defaults:

| First instinct | Why it reads as a default | Change |
|---|---|---|
| Key tags as a grid of identical rounded cards with a soft shadow | The "row of identical cards" pattern | Tags get a notched key shape with a punched hole, a coloured priority edge, and different heights because content differs. No shadow, no gradient. They hang under a hook rail grouped by person. |
| Yellow accent on a dark top bar | "Dark with one acid accent" | Top bar is light concrete. Yellow is rare and means "act". |
| Printed log with hairline rules | Newspaper look | Banded rows and one heavy 3px rule under table headers; big numerals carry the page. |
| Small caps labels above each heading | Tracked all-caps eyebrow | No eyebrows. Headings are sentence case; only the R-plates and floor numbers are condensed uppercase because they are identifiers. |
| "Building - Room - Category" meta strings | "A · B · C" strings | Facts are listed as label/value pairs. |
| Arrow on buttons, fade-and-slide-up on sections | Defaults | No arrows, no entrance animation. The only orchestrated motion is the room cell lighting up when its state changes; everything else only reacts to clicks. |
| Demo controls in a loud yellow bar | Misuses yellow | Moved to a quiet "Demo tools" strip at the bottom of the page. |

## Result and critique of the built screens

Screenshots of every role at 1280 px and 360 px were reviewed. Fixed after review: tag controls overflowed the key-tag border; request list text ran together; form fields lost their spacing (a margin reset on `.form > label` cancelled the spacing rule); toasts covered the role switcher (now bottom left); the Email log covered content (now closed until an email is sent, then it opens by itself).

Decoration removed: the heavy rule above the building elevation. The ground line below it stays, because it reads as the ground; the roof line was only framing.

Contrast of the final tokens was computed (see palette table); the lowest pair is muted text on Concrete at 4.9:1, which passes AA for body text. Status is always an icon plus a word. Touch targets are at least 44px, and caretaker buttons are 52px. The one motion is the floor number and room lighting up on a change; it is turned off with `prefers-reduced-motion`.
