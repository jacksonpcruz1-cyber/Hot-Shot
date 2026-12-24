# Hot Shot

Daily rare answer trivia by burnt. Live at https://play.burntla.com (Vercel deploys every push to main).

## How it's built
- `src/data.js` and `src/extra.js` hold the prompts. Each prompt is `{q:"Name a ...",a:"answer|alias/tier,..."}`.
- `src/deep1.js` to `src/deep6.js` add more answers to existing prompts with `add("Name a ...","answer|alias/tier,...")`.
- `src/deep7.js` hand picks rarity per prompt (BUMP).
- Tier numbers: 1 = almost everyone says it, 2 = common, 3 to 5 = deeper, 6 = really obscure (Rare), 7 = hand picked Grail.
- `src/game.js` is the game. `src/head.html` is the page and styles.
- After any change run `bash build.sh`, which rebuilds `index.html`, then commit and push.

## Adding prompts
Add new prompts at the END of the prompt list so the daily schedule for past days doesn't change.
Prompts added after the first 34 start on day `NEW_FROM` in `src/game.js` (Daily #15 is Jan 1). Every day before it keeps the old cycle, so merge a new batch before that day.
Go deep: 75 to 250 real answers per prompt where possible. No dashes or semicolons in on-screen copy.
