---
name: in-this-town
description: Make an "In this town..." story video (vertical Short or widescreen) from one idea. Claude writes the rule story, builds an original blocky town with people and moving faces in code, records a free voice, shows one picture per scene for a yes, then renders the finished film with captions, sound and music. Use for "in this town" videos, blocky town story Shorts, "make a town story about ...", or to install or set up this skill.
---
# In This Town

One idea in, one finished story video out. Everything runs on the user's computer and is free. `SKILL` below means the folder this file is in.

## First time only
Run `bash SKILL/setup.sh` (needs Node 22+, Python 3.9+, Google Chrome). It downloads about 350 MB, so tell the user first. `--exact` adds 480 MB and gives exact word times plus a check of every spoken word.

## The project
Make one folder per video, outside the skill, with `script.json` and `film.js`. Results land in its `out/`.

## Steps. Stop and wait for a yes after 1 and 3.

### 1. Story
Write the whole script and show it. About 90 to 130 words, 30 to 45 seconds.
- **The rule is the very first sentence:** "In this town, ...". It must be understood in one go and be about people: love, money, lies, age, being seen. Not about physics.
- **A kid tells it as "I".** One wish, one problem.
- **Two or three quick examples of the rule**, each funnier than the last, with one thing you can picture (a mayor with a pineapple, not "a rich man").
- **He tries to beat the rule and fails**, twice, worse the second time.
- **The ending flips the rule.** The rule stays true, but means something else. Plant what the ending needs early. Last line: short, in the kid's own words, no moral.
- Short sentences. One idea in each. Read it aloud. If a line does not make you smile, worry or wonder, cut it.
- Offer to write a new one if the user finds it boring. Never reuse the demo story or somebody else's.

### 2. Voice, then scenes
`script.json` (see `demo/script.json`):
```json
{"title":"...","voice":"am_adam","speed":1.4,"end":2,"quiet":["sceneA","sceneB"],
 "lines":[{"scene":"rule","say":"In this town, ...","pause":0.2}]}
```
`speed` 1.4 plays the voice faster and higher, the sound of this genre. `pause` is the silence after a line: 0.2 normally, 0.6 to 1.2 before a punchline. A line may have its own `voice`, `speed`, `rate`, and `read` (how to say it, if the spelling is read wrong). Voices: am_adam am_michael am_puck am_liam am_echo am_eric am_fenrir am_onyx af_heart af_bella bf_emma bm_george. `quiet` = from one scene to another, where the music becomes soft.

`SKILL/.venv/bin/python SKILL/voice/voice.py PROJECT/script.json PROJECT/out` (Windows: `.venv/Scripts/python.exe`). Fix every `NO PRONUNCIATION` and look at every `CHECK`.

`film.js`: read `SKILL/engine/film.js` first, it is the example. Export `SHOTS` with one entry for each scene name in `script.json`:
```js
import {coin,tag,box,sign} from './kit.js';import {town,bench} from './town.js';import {person,extra} from './people.js';
import {act,walker,lips,count,camera,all} from './motion.js';
export const SHOTS={ rule:{look:'day', make(s,L,K){ town(s,L); const hero=person(s,{top:'#19A7A0',hair:'curly',skin:'c'}).at(0,3,.1);
  K.sfx('pop',K.w('town,'));
  return all(act(hero,[[0,{face:{mouth:'smile'}}],[K.w('paid'),{pose:{R:[0,0,-2.6]},face:{eyes:'wide',mouth:'open'},ease:'back'},.3]]),
             camera([[0,[2,6,20],[0,4,0],40],[K.d,[0,4.6,13],[0,3.9,2],38]]))}}};
```
- `K.w('word')` is the second a word is said, `K.d` the length of the scene. Tie every movement to a word.
- `look`: `sunset` `day` `snow` `night`. Street runs along z, camera looks towards -z, the town hall is at the far end. A person is about 5.2 high, face at about 4.
- `person` options: `skin` a-d or a colour, `top` `legs` `shoes` `hairC` colours, `hair` messy curly bun bob short none, `s` size, `blush` `freckles` `shades` `wrinkles`, `extra` for hats and props.
- Faces: `eyes` happy closed half wide, `mouth` smile flat sad wobble smirk open grin o, `look` [x,y], `brow` (above 0 is worried), `browUp`.
- Pose joints: `L` `R` arms, `LL` `LR` legs, `H` head, `T` body, `B` whole person, each `[x,y,z]` in radians.
- Sounds: coin pop whoosh thud boom splat boing sad sparkle cheer.
- Vertical films use a wider lens by themselves. Give a scene `camV` (same form as `camera`) when it needs its own vertical framing.
- **Make it theirs:** new hero, new colours, another look, at least one prop built from `box`/`ball`/`cyl` that only this story has. Change the camera angle for every scene.

### 3. Pictures
`node SKILL/engine/town.mjs stills PROJECT 1080x1920` (or `1920x1080`). `scene@1.5` gives one scene at 1.5 seconds. **Look at every picture yourself** before showing them: is a face covered, a head or label cut off, text on top of a face, the feeling wrong, two scenes that look alike? Fix, look again, then show all of them and wait for a yes.

### 4. Film
`node SKILL/engine/town.mjs video PROJECT 1080x1920 --draft` for a quick one in half size, then without `--draft`. The film is `PROJECT/out/1080x1920.mp4` with voice, sounds, music and captions. Look at about ten frames from it before saying it is done. You cannot hear: say so, and ask the user to listen.
`--only a,b` renders some scenes alone. `--no-captions` and `--silent` do what they say. Own music: put a file the user may use in `PROJECT/music.mp3`.

## Rules
Characters, stories and towns are original. No Roblox logos or avatars, no other creators' characters, stories, voices or music.
