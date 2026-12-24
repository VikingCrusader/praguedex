import React from 'react';
import ReactDOM from 'react-dom/client';
import 'leaflet/dist/leaflet.css';
import './styles/songFont.css';
import './styles/heiFont.css';
import './styles/global.css';
import './styles/pixelart.css';
import './styles/history.css';
import './styles/achievements.css';
import './styles/packs.css';
import './styles/guide.css';
import App from './App';
import { startAutoUpdate } from './utils/autoUpdate';
import { applyAppMode } from './utils/appMode';
import { preloadPages, preloadStartPage } from './utils/lazyPage';
import { startEarlyFetches } from './utils/earlyFetch';

applyAppMode();
const cardsIn = startEarlyFetches();
preloadStartPage();
// The other pages once start-up is over: the boot shell (index.html) is gone
// and the Dex has its cards and a moment for their covers, at most 8 s.
window.addEventListener('bootshelldone', () => {
  Promise.race([cardsIn, new Promise(done => setTimeout(done, 8000))]).then(() => setTimeout(preloadPages, 1000));
}, { once: true });

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js').catch(() => {});
}
startAutoUpdate();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
