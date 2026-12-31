# Opening animation

*1 January 2027. The script for the short opening (开场动画) of Rootory (F21).*

**The idea:** in the [guardian stories](Guardian%20Stories.md), the Rat lets in the first light, the Ox plants seeds, the Dragon brings rain and the Pig wakes the spring. Those are the four things a tree needs. So the Chinese animals can grow the Norse World Tree, and the player's right answers keep it growing.

**How this file is used:** `prompts/6E_opening_animation.md` built the opening from the four lines below, word for word. They are in `js/view.js`, and every time and movement is in `style.css`. To change a line, change it in both places: `npm test` fails if they differ.

## The script

It plays after the player presses **Start**, lasts about 12 seconds and can be skipped at any moment. The Chinese is only for tan. The game stays in English.

| Scene | Seconds | What we see | The line on screen | 中文 |
|---|---|---|---|---|
| 1. The gifts | 0 to 3.5 | Darkness. A thin gold crack opens and light spreads. The guardians appear one after another. A seed falls, then soft rain | In Chinese legends, 12 animals brought light, seeds, rain and spring. | 在中国传说里，十二只动物带来了光、种子、雨和春天。 |
| 2. The tree | 3.5 to 6.5 | The seed opens into a seedling. Behind it rises the shadow of a huge tree, with nine small lights around it | In Norse legend, nine worlds surround one great tree. | 在北欧传说里，九个世界环绕着一棵巨树。 |
| 3. They meet | 6.5 to 9.5 | The shadow turns gold and becomes the World Tree. The guardians stand below it. The pyramids, the Colosseum, the ziggurat and the pagoda rise along the hills | Here they meet, on a tree rooted in real history. | 在这里，它们相遇，这棵树扎根于真实的历史。 |
| 4. Your turn | 9.5 to 12 | The great tree fades back to one small seedling. It glows | Every right answer makes it grow. | 每答对一题，它就会长高。 |

Then the game continues as it does now: one guardian steps forward, with "The Tiger guards your tree." and **Answer your first question**. The Tiger is an example. The backend chooses the guardian.

## How the parts connect

| In the stories | On screen | In the game |
|---|---|---|
| The Rat opens a crack for the first light | The gold crack | The player's first moment |
| The Ox carries seeds | The falling seed | The seedling at 0 m |
| The Dragon brings rain, and the Pig wakes the spring | Rain, then the seedling opens | Right answers make the tree grow |
| The animals are remembered for helping | They gather below the tree | Guardians join the player |
| | Landmarks of Asia and the West on the same hills | Every era shows both sides |

- **Legend and history stay apart.** Lines 1 and 2 say "legend". Line 3 says that the history is real.
- **The meeting is our own idea.** No old story puts the 12 animals on the World Tree, so the line says "Here they meet".
- **No animal is named.** The player can find out later who brought what, on the story cards (F18).

## Sources

- **Light, seeds, rain and spring:** the Rat, Ox, Dragon and Pig in [Guardian Stories.md](Guardian%20Stories.md), which lists their sources.
- **The World Tree:** [Yggdrasil](https://en.wikipedia.org/wiki/Yggdrasil). Around it "exists all else, including the Nine Worlds". Read by Claude on 1 January 2027 from a copy saved on 28 December 2026.

## The same opening for the video (optional)

This needs no change to the game. It adds about 16 seconds before part 1 of `submission/video-script.md`, which is planned at 2 minutes 30 seconds at most, so the video stays under 3 minutes.

Make two clips of 8 seconds, landscape (16:9), in a free AI video tool. Mute them, and read the four lines yourself or use an AI voice. The first line goes over clip A, the other three over clip B. If you use AI clips or an AI voice, say so where the form or YouTube asks.

**Clip A**

```text
Animated Chinese paper-cut (jianzhi) scene, layered gold paper shapes with rounded edges over a deep blue-green night background, soft golden glow. Almost complete darkness. A thin crack of golden light opens in the middle and spreads. In the light stand a small golden rat, an ox, a dragon in the clouds above, and a pig, all cut from gold paper. One golden seed falls slowly to the dark ground and gentle golden rain begins. Static camera, slow graceful motion. No people, no text, no letters, no numbers, no logos.
```

**Clip B**

```text
Animated Chinese paper-cut (jianzhi) scene, layered gold paper shapes with rounded edges over a deep blue-green night background, soft golden glow. A tiny golden seedling grows smoothly into one enormous tree with curling branches, while nine small round golden lights circle it. Along the hills behind it rise golden pyramids and the Colosseum on the left, and a ziggurat and a Chinese pagoda on the right. Slow camera pull back. No people, no text, no letters, no numbers, no logos.
```
