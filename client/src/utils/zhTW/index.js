// Loaded on its own, only for readers of 繁體 (loadTW in LanguageContext.jsx):
// it brings the whole OpenCC dictionary with it. Never import it statically.
import { Converter } from 'opencc-js/cn2t';
import { makeToTW } from './convert.js';

export const toTW = makeToTW(Converter({ from: 'cn', to: 'tw' }));
