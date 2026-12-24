# Traditional Chinese (繁體)

The app stores Simplified Chinese only. Readers of 繁體 get it converted in the browser, to the written standard of Taiwan (user's call, 2026-12-24). Nothing Traditional is saved in the seed files or the database.

- `client/src/utils/zhTW/dictionary.js`: our own dictionary, tried first. OpenCC (`opencc-js`, `cn → tw`) converts only what is left between its entries. OpenCC alone cuts text into words from the left and goes through names: 走遍布拉格 became 走遍佈拉格, 霍莱绍维采 became 霍萊紹維採.
- `convert.js` applies it and turns metres into 公尺; `index.js` puts it together with OpenCC. It is loaded only for 繁體 (`loadTW()` in `LanguageContext.jsx`). Never import `utils/zhTW` or `opencc-js` statically in the app.

## Adding to the dictionary

`面包=麵包` always applies; `几周!围边=幾週` applies unless 围 or 边 follows. Entries match from left to right, the longest first. A single character (`面=面`) sets its form wherever no longer entry matches, so its other forms must be listed as words.

- `CHARACTERS`: characters with several Traditional forms.
- `WORDS`: Taiwanese words (土豆=馬鈴薯). Check every place a word is used first: a short one can sit inside others (的士 in 他的士兵).
- `TRANSLATED_NAMES`: only names with a settled Taiwanese form (开普勒=克卜勒). Other people and places keep the name of the Simplified text, or one person would go by two names.
- `PROTECTED_NAMES`: names that would be read as words, mostly those with 里.

User's decisions: 地铁 is 地鐵 (not 捷運); 臺, not 台; words that depend on the context (文件, 项目, 支持) are not replaced as a whole.

## After writing Chinese content

Run `npm run audit:tw` in `client/` (about 5 seconds). It lists places that may be wrong and that nobody has looked at: 字 = two ways of cutting the words give different characters, 里 = a 裡 between name characters, 词 = a mainland word. Put mistakes in the dictionary, add the case to `src/__tests__/zhTW.test.js`, then run `npm run audit:tw -- --accept` (updates `scripts/zhTWReviewed.txt`). It cannot see an error that both ways of cutting agree on, such as a new name with a 范 in it, so read new names in 繁體 once.

The title font holds only the characters the page titles need. If a change to the dictionary touches a page title, run `python scripts/subsetTitleFonts.py title`.
