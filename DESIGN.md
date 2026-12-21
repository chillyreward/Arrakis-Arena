# Design

## Audience
Me, on a phone and a laptop, studying for ten to forty minutes a day for two years. It has to stay calm and readable for long sessions, and be nice enough to open every day.

## Concept: the study room at the edge of the desert
A dark, quiet room with one warm light. The look is cinematic Arrakis in the way Villeneuve films it: restraint, large still shapes, a single orange accent, no clutter. Boards are instruments: crisp, precise, with clear hints. The orange appears at moments that matter (the next step, a correct answer, today's streak), never as wallpaper.

The home page has one gradient: the horizon at dusk, used once at the top of the home page. Everything below it is calm dark surfaces.

## Palette
| Name | Hex | Used for |
|---|---|---|
| Night | `#140A05` | page background |
| Dusk | `#1F1008` | raised surfaces |
| Ridge | `#3A1D0D` | borders and dividers |
| Flame | `#F0802C` | primary accent, the Dune orange |
| Spice | `#C8541A` | deeper accent, pressed states |
| Bone | `#F3E9D2` | headings and main text |
| Sand | `#F3CF9C` | body text on dark |
| Ash | `#8A7A62` | secondary text (checked for 4.5:1 on Night at body size) |
| Fremen blue | `#3B6FD8` | links to knowledge, the "Atreides" marker, correct-move glow on boards |
Feedback colours on boards: legal move dot in Fremen blue at 70 percent; correct = green `#5BB37A`; mistake = a warm red `#D9534F`. Colour is never the only signal: mistakes also get an icon and words.

## Type
- **Cormorant Garamond** for display (headings, lesson titles) at 400 to 600.
- **Inter Variable** for text and interface.
- **JetBrains Mono** only for notation: chess moves, FEN, verb tables. Not for labels.
- Scale: 14, 16, 18, 22, 30, 44, 64 px. Body 16 on phones, line height 1.6.
- Labels are sentence case. No all-caps tracked eyebrows.

## Layout rules
- Mobile first at 390px, readable up to 1440px. No horizontal scroll. Tap targets at least 44px. Focus rings visible (2px Flame, offset 2px).
- One primary action per screen.
- Boards take the full width on phones and sit beside the coach panel on wide screens.
- `prefers-reduced-motion` turns off all movement; sounds and haptics are optional toggles.

## Wireframes
Home ("Today"):
```
+------------------------------------------+
| Arrakis Arena        French Games Diary  |
+------------------------------------------+
|  Learn the way Paul learned the desert.  |   <- horizon gradient, once
|  [Continue: Chess, lesson 4]             |
+------------------------------------------+
| Today                                    |
|  Streak 12 days   Due 18 cards   Diary ✎ |
|  Next: French, Lesson 3 (Greetings)      |
+------------------------------------------+
| Paths                                    |
|  Chess        lesson 4 of 20    ▮▮▮▯▯    |
|  French       lesson 3 of 10    ▮▮▯▯▯    |
|  Go, Reversi ... (coming Q2 2027)        |
+------------------------------------------+
```
Lesson screen:
```
+----------------------+--------------------+
|                      | Lesson 4: Knight   |
|        BOARD         | The knight jumps   |
|                      | in an L...         |
|                      | [Hint 1] [Show me] |
+----------------------+--------------------+
| Progress ▮▮▮▯  Step 3 of 5               |
+------------------------------------------+
```
Diary entry:
```
| Tuesday, week of the Sandworm            |
| Practised today: Chess L4, French L3     |  <- filled in from activity
| Best moment [____]  Worst [____]         |
| Learned [____]  Mood ☺ ☹ ...             |
| Prompt: What would Thufir say? [____]    |
```

## Signature element
The **path line**: a thin sand-coloured line that runs down the left of every Path, with a flame dot at the lesson you are on. It is the same on chess, French and later games, and it is what the campaign map is made of.

## Avoid
Card grids that all look the same, gradient blobs, all-caps eyebrows, numbered "01 02 03" lists, fade-and-slide on every section, stock imagery.
