# Guardian stories

*1 January 2027. The 12 short stories for the backs of the guardian cards (F18).*

**These are legends, not history.** They follow the idea of [the video tan chose](https://www.youtube.com/shorts/PlSwiTqIk7E): the zodiac is not a race that the fastest won, but a list of animals that stopped to help. The wording here is original.

**How this file is used:** each story and its source were copied into `supabase/seed.sql`, word for word. `seed.sql` is now the master copy, and the game reads only the database. To change a story, change both files together and run `seed.sql` again. `npm test` fails if they differ.

The heading is the animal's `id` in the database. **Source** is the link that the player can open.

## rat

**Story:** Before the first morning, sky and earth were pressed together in the dark. The great beasts could do nothing about it. Then the small Rat began to gnaw. It did not stop until a crack opened and the first light poured through.

**Source:** https://www.hk01.com/article/426559

## ox

**Story:** Now there was light, but the land was bare and people were hungry. The Ox carried seeds across the empty ground, one heavy step after another, turning the soil as it went. Behind it grew the first harvest.

**Source:** https://www.youtube.com/shorts/PlSwiTqIk7E

## tiger

**Story:** Everyone expected the Tiger to arrive first. But on the mountain road the slope gave way, and small voices cried for help. The Tiger stopped and saved them. Only then did it run on, and it came third.

**Source:** https://www.youtube.com/shorts/PlSwiTqIk7E

## rabbit

**Story:** The Jade Rabbit lives on the moon with the goddess Chang'e. When sickness spread through Beijing, she sent the Rabbit down to heal the people. To say thank you, they made little clay figures of it, called Lord Rabbit.

**Source:** https://www.chinadaily.com.cn/a/202301/22/WS63cc9316a31057c47ebab062_5.html

## dragon

**Story:** The Dragon can fly, so why is it only fifth? On its way to heaven, it learned that people below had no rain. It turned aside, gathered the clouds and let the rain fall on their fields. Then it went on, late.

**Source:** https://en.wikipedia.org/wiki/Chinese_zodiac

## snake

**Story:** In this telling, the Snake once had four legs. The road to heaven was long, and it ran so hard that it wore them all away. It did not turn back. It went on without them, close to the ground, and still arrived sixth.

**Source:** https://www.youtube.com/shorts/PlSwiTqIk7E

## horse

**Story:** The Horse was fast, but the road to heaven was slippery and easy to lose. It slid, and it took wrong turns. Then the Goat went ahead to show the way. The Horse followed its friend, and they reached the gate together.

**Source:** https://www.youtube.com/shorts/PlSwiTqIk7E

## goat

**Story:** The Goat led the lost Horse all the way to heaven's gate. It could have walked in first. Instead it stepped back and let its friend go ahead. In Chinese tradition, the Horse and the Goat are still said to be a good match.

**Source:** https://www.youtube.com/shorts/PlSwiTqIk7E

## monkey

**Story:** The Tiger, king of the animals, was caught in a hunter's net. The Monkey climbed a tree, untied the rope and set it free. Years later, when heaven was choosing its twelve animals, the Tiger spoke up for its clever friend.

**Source:** https://www.yourchineseastrology.com/zodiac/story/monkey.htm

## rooster

**Story:** In a legend of the Miao people, there were once too many suns. An archer shot them down, all but one. The last sun fled, and the world went dark. Other animals called it and failed. Then the Rooster crowed, and the sun came back.

**Source:** https://en.wikipedia.org/wiki/Miao_folk_religion

## dog

**Story:** The Dog's hours are seven to nine in the evening, when day gives way to night. Old tales say that dark things stir at that time. The Dog stays awake at the door and guards the house, so that everyone inside can rest.

**Source:** https://www.hk01.com/article/426559

## pig

**Story:** The Pig comes last, in the deepest cold of winter. The ground was frozen hard, and nothing could grow. The Pig pushed with its nose, again and again, until the earth broke open. Out came the warm breath of spring.

**Source:** https://www.youtube.com/shorts/PlSwiTqIk7E

## How the sources were checked

Claude read the video's subtitles and opened each written source on 1 January 2027. No person has checked them.

| Story | What supports it |
|---|---|
| Rat, Rabbit, Dragon, Monkey, Rooster | A written source tells the main events. Small details, such as the rat's first light, follow the video |
| Dog | The written source supports the evening hours and the guarding. The dark things come from the video |
| Ox, Tiger, Snake, Horse, Goat, Pig | Only the video was found to tell them this way, so the video is the source. It is in Chinese |

- Other versions exist. In one, the Jade Emperor takes the Snake's legs away as a punishment. In another, the Ox scatters too many seeds and is sent to work on earth.
- The video says that Hou Yi shot the suns. The written source found for the Rooster is a Miao legend with a different archer, so the story follows that one.
- The Hong Kong 01 page (Rat and Dog) is in Chinese.
