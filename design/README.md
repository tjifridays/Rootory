# Rootory design

**This folder is the source of truth for how the game looks.** tan approved it on 31 December 2026. The style is 剪纸 (Chinese paper-cut): gold paper shapes over a deep blue-green sea, like an old world map at night.

- **Look and layout:** this folder decides.
- **Buttons, messages and what happens next:** [App Flow](../docs/App%20Flow.md) decides.
- **Names, numbers, questions and answers:** the database decides. Everything you can read on the wireframes is an example.

| Path | What is inside |
|---|---|
| `screens/` | Each screen as a picture (`.png`) and as a page to open in a browser (`.html`): phone 390 by 844 pixels, and laptop 1280 by 720 for S2 and 1280 by 670 for S1 |
| `guardians/` | The 12 animals |
| `art/` | The tree, fruits, globe, lantern, hills, clouds and landmarks |
| `share/` | Examples of the pictures that players share |
| `story/` | The story puzzle: one picture in four parts, `1.svg` to `4.svg` |
| `tokens.css` | Colours and sizes |

## Rules for building it

1. **Do not copy a wireframe's code into the game.** The wireframes use inline styles and fixed positions, and the game's security rule blocks inline styles. Read the sizes and positions, then write classes in `style.css`.
2. **Show drawings with `<img>`,** such as `design/guardians/tiger.svg`. The security rule already allows images from the game's own files.
3. **Find a guardian's drawing by the `id` that the backend sends:** `design/guardians/` + `id` + `.svg`. Never write a list of animals in the code. If a drawing is missing, show the backend's `emoji` instead.
4. **Keep real text as text.** Questions, names and numbers are never part of a picture. Give drawings beside a name an empty `alt`.
5. **Set the gold glow in `style.css`** with `filter: var(--glow)`. The drawings do not include it.
6. **Cut in 剪纸 style.** Gold shapes, dark cut-out curves, rounded ends. No sharp corners, no red New Year colours. The Cinnabar look (F19) is the one exception, and the player chooses it.

## Guardians

The file name is the animal's `id` in `supabase/seed.sql`. All 12 use the same 240 by 200 box and stand on the same line, facing right. Mirror one with `transform: scaleX(-1)`.

| File | Use it |
|---|---|
| `tiger.svg` | Gold. Welcome, first guardian, Unlock and owned places in Collection |
| `tiger-dark.svg` | Dark, for the lantern on S2 |
| `tiger-locked.svg` | Outline, for locked places in Collection. Still write "Locked" below it |

**Looks (F19).** `tiger-lotus.svg` and `tiger-dark-lotus.svg` are the gold and dark drawings in another colour, for each look in `supabase/seed.sql`. The shapes are the same.

| Look | On dark screens: shape, cuts | On the lantern: shape, cuts |
|---|---|---|
| `lotus` | `#f5a9c4`, `#4a1030` | `#9a2f62`, `#f3d89a` |
| `peacock` | `#58c4f0`, `#05263f` | `#0b5a8a`, `#f3d89a` |
| `cinnabar` | `#f0775a`, `#3a0f0c` | `#9c2a17`, `#f3d89a` |
| `purple` | `#c8a6f0`, `#2a1245` | `#5a2a86`, `#f3d89a` |
| `porcelain` | `#f2f6fb`, `#2456a6` | `#1f4c96`, `#f2f6fb` |

On S4 the looks have no wireframe. They are two by two cards between the guardians and Share my tree, and the worn one has a light gold outline.

## The tree

The file name is the height in metres, from `0.svg` (a seedling) to `20.svg` in `tree-wide`. `tree-tall` goes to `29.svg`, and also has `30.svg`, `50.svg` and `100.svg`.

| Folder | Use it | Box | Foot of the tree |
|---|---|---|---|
| `art/tree-tall/` | Only the close view on S8, with `50.svg` and `100.svg`. S2 used the others until tan changed the phone layout (D37) | 180 by 680 | Middle, 24 above the bottom |
| `art/tree-wide/` | S2 to S7, and the opening. On S1, only as the seedling below the first guardian, on a phone | 440 by 570 | Middle, 30 above the bottom |

- **The fruits** (F19) are drawn over the tree by the code: a peach, then a golden apple, in turn. They hang on the tips of branches, up to eight, while S4 counts them all. They have the colour of the chosen look (D41): `fruit-peach-lotus.svg`, and for the close view `tree-tall/50-lotus.svg`, are the gold drawings in another colour, with a lighter tint for the leaves. `50.svg` and `100.svg` already hold fruits, so they are used only for the close view on S8. The heights come from the database.
- The tree is gold with a black edge (`#04090c`), and each leaf has a thin one (D41). Older pictures show it without.
- `tree-wide` stays at `20.svg` above 20 m.
- The dark tree behind the words of S1 is another drawing, `art/tree-welcome.svg`. It never changes with the height.

## Other drawings

`art/fruit-peach.svg` and `art/fruit-apple.svg` (for the fruit pop-up), `art/clouds.svg`, `art/globe.svg`, `art/tree-welcome.svg` (the dark tree behind the words of S1: 540 by 825, its foot in the middle, 10 above the bottom), `art/lantern.svg` (empty, for the question), `art/hills.svg`, `art/hill-top.svg` (the edge of the ground on S2 and S3 on a phone), `art/landmarks.svg` (the whole skyline), and the single landmarks `pyramids`, `colosseum`, `ziggurat` and `pagoda`, which stand apart along the hills of S1 on a laptop. The database has no picture for an era, so the era cards may use the whole skyline, as the new-era pop-up (S8) does.

## The story puzzle

`story/1.svg` to `4.svg` are the four quarters of one picture, 400 by 300: top left, top right, bottom left, bottom right. The file name is the piece's `number` in `supabase/seed.sql`. A gold silk road runs through all four, so they join without a seam. If a drawing is missing, show the piece's title instead. The puzzle has no wireframe, so this is how it was built:

- **S4:** below Share my tree, two by two, with a small gap until the picture is complete. A piece still to find is dark with a lock. The chosen piece has a light gold outline, and its text is in a box below.
- **S4 on a laptop:** the puzzle has its own dark panel. The page is longer than the window, so the right part scrolls while the tree and the hills stay in view.
- **S8:** the piece's part of the picture takes the place of the globe.

## Screens

### 1. Start and come back

#### S1 Welcome: new player

Phone: [Picture](screens/S1New.png) · [Page](screens/S1New.html). Laptop: [Picture](screens/S1NewLaptop.png) · [Page](screens/S1NewLaptop.html)

- Theme: an old world map at sea. The globe says "global", and the skyline joins the West and Asia: pyramids, the Colosseum, a ziggurat and a pagoda.
- The title, the slogan, the privacy message and one big button are in the middle, in that order.
- A dark tree, `tree-welcome.svg`, stands behind the words on the front hill. It is darker than the globe, and nothing gold is behind the text. There is no seedling and no guardian.
- The title is 120 pixels on a laptop and 80 on a phone, the slogan 25 and 22, and the button 320 and 310 wide. They grow with the window, like the picture behind them.
- The privacy message is at least 16 pixels and in the main text colour, a little larger and lighter than on the picture, so that it is easy to read on the globe.
- After pressing: the button says "Starting…" and can't be pressed twice.

#### S1 First guardian

Phone: [Picture](screens/S1Reveal.png) · [Page](screens/S1Reveal.html). Laptop: [Picture](screens/S1RevealLaptop.png) · [Page](screens/S1RevealLaptop.html)

- One random guardian crosses the globe. It is the biggest thing on screen, so the reward is clear.
- The name and animal come from the database. Tiger is an example.
- One button leads straight to the first question.
- On a laptop, the guardian is inside the globe in the middle, and there is no seedling.

#### S1 Welcome: returning player

Phone: [Picture](screens/S1Back.png) · [Page](screens/S1Back.html). Laptop: [Picture](screens/S1BackLaptop.png) · [Page](screens/S1BackLaptop.html)

- The same dark tree as for a new player. It never follows the player's height and shows no fruits.
- The guardians stand on the front hill, one on each side of the trunk, facing each other, in the look that the player chose.
- Height and guardian count come from the saved game.
- "Continue" sits exactly where "Start" was.
- With more than two guardians, show the two on display (F22): the newest two, until the player chooses.

#### S1 No connection

Phone: [Picture](screens/S1Error.png) · [Page](screens/S1Error.html). Laptop: [Picture](screens/S1ErrorLaptop.png) · [Page](screens/S1ErrorLaptop.html)

- The globe and the buildings fade and there is no tree, so the problem is clear at once. The message takes the place of the slogan.
- "Start" is never shown here, because a returning player might think their game is gone.
- "The game did not load" uses this same layout. If Start fails, the slogan and the tree stay, and the message is in a dark box above the privacy message.

### 2. Answer questions

**On a phone, tan changed the layout of S2 and S3 after the pictures in this part were drawn (D37).** These pictures of the game show the layout to follow: [question](screens/S2Phone.png), [menu](screens/S2Menu.png) and [answer](screens/S3Phone.png).

- The tree stands at the top right, on the ground. The game's name, which is the home button, is at the top left (D39), with the era, what opens the next era and the height below it. On a phone 690 pixels tall or less, the height is beside the name. What opens the next era is then on one line, or two even ones, above the hill.
- The question and its answers are below, as wide as the screen. Two answers sit side by side.
- The gear opens the menu: Collection, Eras, How to play and Settings, each with a line icon. The gear turns gold and the screen behind goes dim.
- On S3 the tree is smaller, and **Next** stays in view.

The other pictures below still show the colours, the labels and the states.

#### S2 Question

[Picture](screens/S2Question.png) · [Page](screens/S2Question.html)

- What opens the next era is at the top left, such as "Era 2 opens at 40% of Era 1" (D43). The pictures still show the old needs.
- Questions over 90 letters use 17 px text so they stay above the guardians.
- The two guardians on display are shown, on the same sides as on S1 (F22). All of them are in Collection.

#### S2 Card: Same time?

[Picture](screens/S2SameTime.png) · [Page](screens/S2SameTime.html)

- One question in four is a special card. The label on the lantern tells the player what kind it is.
- There are only two answers, so the buttons are taller and easier to hit.

#### S2 Card: Rumour or real?

[Picture](screens/S2Rumour.png) · [Page](screens/S2Rumour.html)

- The same layout as "Same time?", so there is nothing new to learn.
- The label and both answers come from the database.

#### S2 Checking

[Picture](screens/S2Checking.png) · [Page](screens/S2Checking.html)

- The chosen answer turns gold and says "Checking…". The other answers fade and can't be pressed.

#### S2 Answer not sent

[Picture](screens/S2NotSent.png) · [Page](screens/S2NotSent.html)

- The message covers the answers but keeps the question. The choice is kept.
- "Try again" sends the same answer, and it counts only once.

#### S3 Correct

[Picture](screens/S3Correct.png) · [Page](screens/S3Correct.html)

- The question stays on the lantern, and the answer slides up over the buttons.
- Reading order: result, right answer, why, source, what changed, Next.
- A tick and a word show the result, so colour is never the only sign.
- Collection and Eras still work here.

#### S3 Not quite

[Picture](screens/S3NotQuite.png) · [Page](screens/S3NotQuite.html)

- The same layout with a cross and a softer colour, so a mistake feels gentle.
- The tree stays at 7 m. The progress row grows from 5 to 10 places and the 2 correct answers stay lit.

#### S8 New guardian

[Picture](screens/S8Guardian.png) · [Page](screens/S8Guardian.html)

- A pop-up over the game. The guardian is the star, with its name in large text.
- The Dragon is an example. The real animal comes from the database.
- Pop-ups come one at a time: guardian first, then era.

#### S8 New era

[Picture](screens/S8Era.png) · [Page](screens/S8Era.html)

- The same pop-up, with landmarks from both sides of the new era.
- The era name and regions come from the database.
- The only button moves the player into the new era.

### 3. Collection and eras

#### S4 Collection: 3 guardians

[Picture](screens/S4Collection.png) · [Page](screens/S4Collection.html)

- All 12 places fit on one screen, in zodiac order, so nothing is hidden by scrolling.
- Owned guardians are solid gold with their name. The rest are a thin outline and the word "Locked".
- An owned guardian is a button that opens its story card (F18, added after the picture). Below the places it says "Tap a guardian to read its story or put it on display."
- "Back" returns to the same question or answer.

#### S4 Collection: first guardian only

[Picture](screens/S4First.png) · [Page](screens/S4First.html)

- Only the first guardian is gold.
- The line at the bottom says how to get the next one. The number 5 comes from the database.

#### S4 Collection: two guardians on display

[Picture](screens/S4Pair.png) · [Page](screens/S4Pair.html)

- A small gold label, "Left" or "Right", sits on the top edge of the two guardians on display (F22). With only one guardian there is no label.

#### S9 Guardian legend: select a place

[Picture](screens/S9Select.png) · [Page](screens/S9Select.html)

- Below the source link: "Select a place beside the tree", then **Left** and **Right** side by side. Each says who is there now.
- **Close** is an outline button below them.
- With only one guardian, a tick and "On display" take the place of the two buttons.

#### S9 Guardian legend: place selected

[Picture](screens/S9Selected.png) · [Page](screens/S9Selected.html)

- The place that this guardian has is solid gold, with a tick and "On display". The card stays open.

#### S5 Eras: Era 2 locked

[Picture](screens/S5Locked.png) · [Page](screens/S5Locked.html)

- Each era is one card with landmarks from its regions.
- *tan changed how eras open after this picture was drawn (D43).* A locked era now says what opens it, without bars. An open era has one bar, "Questions completed", from 0% on (D45). S3 shows the same bar for 6 seconds at 40, 70, 95 and 100%.
- Era 3 stays hidden until it is released in the database.

#### S5 Eras: both open

[Picture](screens/S5Open.png) · [Page](screens/S5Open.html)

- "Playing now" marks the current era. "Play this era" on that card just closes the list.
- Pressing it shows "Working…". If switching fails, the card shows: "That did not work. Nothing was changed on this screen. Try again."

### 4. Settings and starting again

#### S6 Settings

[Picture](screens/S6Settings.png) · [Page](screens/S6Settings.html)

- A few choices, as large rows, so nothing is hard to find.
- Reset is last, away from Back, and never deletes anything by itself: it opens a confirmation first.
- "Back" returns to the screen it was opened from.
- Sound is the first row (F15, added after the picture). It shows the setting now, and changes when pressed.
- Classic rules and second device are added here later.

#### S6 Settings: no saved game

[Picture](screens/S6NoGame.png) · [Page](screens/S6NoGame.html)

- This appears when Settings is opened from Welcome before pressing Start.
- Reset is greyed out and says why.

#### S7 Confirm reset

[Picture](screens/S7Confirm.png) · [Page](screens/S7Confirm.html)

- The message names exactly what will be lost, using the player's own height and guardian count.
- Delete is on top, as tan chose, but only as an outline. Cancel is the solid gold button below it, nearest the thumb, and it is selected first (the light ring).
- After pressing Delete it says "Working…". Then the player goes to Welcome as a new player.

#### S7 Reset failed

[Picture](screens/S7Failed.png) · [Page](screens/S7Failed.html)

- The message appears inside the same pop-up, and both buttons still work.
- The game never says progress was deleted until the backend confirms it.

### 5. A very tall tree

*The first three pictures are history: since D37 every screen shows the whole tree, without clouds or a ruler. Their fruits still show the style.*

#### S2 Question: 30 m

[Picture](screens/S2Tall30.png) · [Page](screens/S2Tall30.html)

- From 0 to 29 m the whole tree and the ground are visible.
- From 30 m the view climbs with the top of the tree. The ground is gone and clouds take its place.
- The ruler moves too, so the number still sits beside the treetop.

*tan moved the fruits after these three pictures were drawn (D30). They now start at 10 m, and the pictures show only the style.*

#### S2 Question: 50 m, first fruit

[Picture](screens/S2Fruit50.png) · [Page](screens/S2Fruit50.html)

- The first fruit hangs on a branch and stays there from now on.
- It is gold like the tree, with a dark paper-cut edge so it stands out.
- It is a peach, because the peach of immortality is a Chinese legend.
- The trunk is thicker and the first stars appear.

#### S2 Question: 100 m, second fruit

[Picture](screens/S2Fruit100.png) · [Page](screens/S2Fruit100.html)

- A second fruit joins the first: a golden apple, from Greek and Norse legends. One fruit for Asia, one for the West.
- The tree is now high among the stars.
- "All 12 guardians found" replaces the count once a player owns them all.

#### S8 New fruit

[Picture](screens/S8Fruit.png) · [Page](screens/S8Fruit.html)

- The same pop-up as a new guardian, shown once for each fruit.
- A fruit that unlocks a look has one more line, in light gold.

### 6. Laptop

#### S2 Question: laptop

[Picture](screens/S2Laptop.png) · [Page](screens/S2Laptop.html)

- *tan changed the tree after this picture was drawn (D33). A laptop shows the wide tree, without the ruler, and writes the height above it. The hills stay at every height. A phone now does the same (D37).*
- Two parts: the tree on the left, the question and answers on the right. Nothing scrolls.
- The answers sit two by two. The numbers show which key to press, 1 to 4.
- The game's name is at the top left, above the era (D39). The picture is older and does not show it.
- Collection, Eras, How to play, Mute and Settings move to the top right, as on most websites.
- The colours, other drawings and wording are the same as on the phone.
- How the other screens follow it: the left part stays, and the right part changes.
- S1 is the exception: everything is in the middle, as in its own laptop pictures (D35).
- S3: the result takes the place of the answers. The question stays.
- S4: six guardians in a row, two rows.
- S5: the era cards side by side.
- S6: the two rows on the right.
- S7 and S8: the same pop-up as on the phone, in the middle.

### 7. Share my tree (optional)

#### S4 Collection: Share my tree

[Picture](screens/S4Share.png) · [Page](screens/S4Share.html)

- The button sits below the 12 guardians, where a player has just seen what they collected.
- It works at any time and needs no login.
- With only the first guardian, the hint about the next guardian stays above the button.
- On a laptop, the button sits below the two rows of guardians.

#### The pictures to share

**Since D40 the button shares a picture, not a message with a link.** The picture above and `S4Shared` are older. The game draws these, 1080 by 1350 pixels:

- [The collection](share/collection.png): the tree with its fruits and height, and all 12 guardians in the chosen look. Locked ones are outlines.
- [A new fruit](share/fruit.png): the whole tree, with the new fruit large beside it.
- [A new guardian](share/guardian.png): the guardian on the globe.
- After the press, the picture also shows in the box below the button, small enough for one screenshot. On a phone, **Save picture** is below it. The words above it say that the picture is copied, and that it can be pressed and held (D46).
- Each has the game's name and slogan at the bottom, and no address.
- On S8, the new fruit has the same outline **Share with friends** button as a new guardian.

### 8. How to play (F24)

Not drawn first: it follows the Eras screen. Four dark cards with a gold edge, each with a small drawing on a teal square at the left: the lantern, the tree, the player's first guardian and the pagoda. On a laptop the tree stays at the left.

## Not drawn yet

- **Other screen sizes.** On a small phone, keep the order and let the page scroll down, never sideways. Use the laptop layout when the window is at least 1000 pixels wide, and the phone layout in one centred column below that. Both are built (prompt 6A).
- **The other laptop screens.** Only S1 and S2 are drawn. "6. Laptop" says how the rest follow it.
- **Answer numbers.** App Flow gives each answer a number, which is also its key. It is where the round dot is, as on the laptop picture.
- **Drawn by the code:** the lantern (`style.css`) grows with its question, and the hills (`js/screens.js`) stretch across the window. A picture could do neither. They copy the shapes and colours of `lantern.svg` and `hills.svg`.
- **The question's label.** Every question shows the label that the database sends, so an ordinary one says "Question". The pictures show a label only on the special cards.
- **Sound (F15):** on S2, a loudspeaker the same size as the gear, just left of it. Waves mean on and a cross means muted. It covers the music and the button sounds too (F23). On S8, the picture grows into place in 0.6 seconds.
- **The story card (F18):** the guardian's card grows to the middle of a dimmed S4 and turns over once, in about 0.6 seconds. The back is plain dark paper with a thin gold edge, at most 420 pixels wide: a small drawing, the name, "A legend", the story in text of at least 18 pixels, the source link, the two places beside the tree (F22) and an outline **Close**, as in `S9Select`. On S8, **Share with friends** is an outline button above the solid **Continue**.
- **The opening (F21):** S1 without the title, the slogan and the gear, on higher hills. On a laptop it is in the middle, with the line above a smaller globe and the guardians in one row. A gold crack opens in the dark, the guardians appear, a seed falls, and the seedling grows into the World Tree among nine small lights while the landmarks rise. Then it returns to a seedling. The line is in the heading font, at least 20 pixels, and **Skip to your guardian** is on the front hill. The scenes are in [Opening Animation](../docs/Opening%20Animation.md).
- **Other P2 screens:** Classic rules and second device.
- **Fonts:** the pictures were made on a computer without Georgia or Segoe UI, so letters look slightly different on tan's laptop.

## Credits

- Claude by Anthropic drew the screens, the tree, the landmarks, the story picture and ten guardians.
- tan made the **Dragon** and the **Dog** with ChatGPT by OpenAI, based on Claude's first drawings. Claude traced them and matched the colours.
- No downloaded art, font or photo is used.
