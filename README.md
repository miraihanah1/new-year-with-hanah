# Into Another Year With You

A standalone, static New Year's Eve website from Adam to Hanah, celebrating the transition from 2026 to 2027. It runs directly from `index.html` or GitHub Pages; it has no backend, package manager, build step, external font, or runtime dependency.

## Preview locally

Open `index.html` in a modern browser. For the most consistent local image and audio behavior, run a tiny static server from this folder:

```sh
python -m http.server 8000
```

## Password gate

The opening screen accepts `Baby` or `Sayang`, case-insensitively. This is a client-side courtesy gate, not secure authentication: the repository is public, and the website files and photos can still be accessed directly.

Then visit `http://localhost:8000`. Stop the server with Ctrl+C.

## Add photos

Put your own photos in `images/`, then edit the matching path in `config.js`. Paths are relative to `index.html`; for example:

```js
const PHOTOS = {
  hero: "images/our-midnight.jpg",
  beginning: "images/when-we-met.jpg",
  // Keep or fill in the other photo keys below.
};
```

The complete `PHOTOS` object in `config.js` lists every photo slot: `hero`, `beginning`, `firstDate`, `firstPicture`, `sixMonths`, `favouritePictureOfHer`, `favouritePictureOfUs`, `favouriteMoment`, `prettiestSmile`, `funniestMemory`, `unexpectedMemory`, `happiestMoment`, `specialMemory`, `gallery01`–`gallery10`, `countdownPhoto`, `loveLetterPhoto`, `futureTogether`, and `finalPhoto`. Leave any value empty to show the A&H placeholder. Missing or unreadable files fall back to the same placeholder instead of displaying a broken image. Cards crop to fit; selecting a photo opens it uncropped in the accessible viewer.

The 24 photos you supplied are copied into `images/our-photos/` as `us-01.jpg` through `us-24.jpg` and are mapped in `config.js` according to the memories you identified. The clearer screenshot of your first “I love you” is `first-i-love-you-clear.jpg` and appears in the date-unlock memory; the portrait added for the love letter is `love-letter-photo.jpg`. You can change any mapping or reuse a photo. The three older `memory-*.jpeg` files are preserved but are not used by the current mapping.

## Add optional music

For audio you own or are licensed to use, put the file in `music/` and set `MUSIC.background` in `config.js`, for example:

```js
const MUSIC = { background: "music/our-song.mp3" };
```

Alternatively, set `MUSIC.youtubeVideoId` to an authorized YouTube video's ID to use its embedded player without adding a copy of the recording to this repository. The YouTube player is loaded after the visitor enters the story; it includes its own playback controls and may require the visitor to press Play. This option needs an internet connection.

When a local audio file is configured, its player stays hidden and the top-bar music button controls play/pause; playback starts after the visitor enters the story and loops. Only use recordings you own or are licensed to publish because the public repository exposes its files.

The New Year's celebration also creates short, randomized firework sounds locally with the Web Audio API; no sound file or network request is needed. The audio context is initialized after the visitor enters the story, and the visual celebration still works in browsers that do not support Web Audio.

## Customize the story

- Change important dates in `CONTENT.milestones` in `content.js` and update the matching display copy in `index.html` if the date text itself changes. Timestamps include `+08:00`; the site uses the `Asia/Kuala_Lumpur` timezone for monthly promise labels.
- Edit the eight memory cards, their hidden notes, the Wrapped copy, lanterns, bucket-list defaults, twelve monthly promise messages, and both letters in `content.js`.
- The bucket list starts with the 20 entries in `CONTENT.bucketList`. Visitors can add, check, and remove items; their list is stored in that browser's local storage.
- Turn on countdown simulation by changing `TEST_MODE` to `true` in `config.js`. The New Year's countdown then runs for 15 seconds from page load. Return it to `false` before publishing. The monthly envelopes and time capsule still use their real 2027 dates.
- All assets use relative paths, so the site can be served from a repository root or a GitHub Pages project subpath.

## Publish with GitHub Pages

1. Keep `index.html`, `style.css`, `script.js`, `config.js`, `content.js`, `images/`, `music/`, and `fonts/` together in the repository root.
2. In the GitHub repository, open **Settings → Pages**.
3. Choose **Deploy from a branch**, select the branch and `/ (root)` folder that contain the site, and save.
4. Wait for the Pages deployment to finish, then open the published URL. No build command is needed.

## Dates, privacy, and browser behavior

The relationship timer and New Year's target use explicit Kuala Lumpur offsets (`+08:00`); the countdown never becomes negative and refreshes when a visitor returns to a backgrounded tab. Monthly envelopes unlock at midnight on the first day of each month in Kuala Lumpur. The time capsule opens on 31 December 2027 in Kuala Lumpur. These dates are a visual experience, not true secrecy: all page content and unlock logic are client-side and can be inspected or changed by a visitor.

Bucket-list progress is saved only in the current browser's local storage. It is not sent to a server and does not sync across devices, browsers, or private sessions. If local storage is disabled, the list still works for the current visit and the page explains that it could not save changes.

The site includes keyboard-accessible carousel and photo controls, a mobile navigation menu, reduced-motion support, a manual animation pause control, and graceful empty-photo/music states. It makes no external requests for fonts or libraries and can be used offline after the files have loaded locally.
