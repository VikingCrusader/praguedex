import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useMap } from 'react-leaflet';
import { useT, useLang, useConvert } from '../../context/LanguageContext';
import { areaIn, loadPragueAreas } from '../../utils/pragueAreas';
import { quarterName } from '../../utils/pragueQuarters';

// How much of the map is in view decides how fine the name is: wide enough for
// most of the city → the city, a district's width → the district, closer → the
// district and the quarter (widths in km, measured across the map's middle).
const CITY_KM = 12;
const QUARTER_KM = 3.5;

// Where the map is looking, worked out from its middle after every move.
// { kind: 'city' } | { kind: 'outside' } | { kind: 'district', district } |
// { kind: 'quarter', district, quarter }
function useMapPlace() {
  const map = useMap();
  const [place, setPlace] = useState({ kind: 'city' });
  useEffect(() => {
    let live = true;
    let data = null;
    const update = () => {
      if (!data) return;
      const size = map.getSize();
      const y = size.y / 2;
      const km = map.distance(map.containerPointToLatLng([0, y]), map.containerPointToLatLng([size.x, y])) / 1000;
      const { lat, lng } = map.getCenter();
      const hit = areaIn(data, lat, lng);
      let next;
      if (!hit) next = km >= CITY_KM * 2 ? { kind: 'city' } : { kind: 'outside' };
      else if (km >= CITY_KM) next = { kind: 'city' };
      else if (km >= QUARTER_KM || !hit.district) next = { kind: 'district', district: hit.district };
      else next = { kind: 'quarter', district: hit.district, quarter: hit.quarter };
      setPlace(prev => (prev.kind === next.kind && prev.district === next.district && prev.quarter === next.quarter ? prev : next));
    };
    loadPragueAreas().then(d => { if (live) { data = d; update(); } }).catch(() => {});
    map.on('moveend', update);
    map.on('resize', update);
    return () => { live = false; map.off('moveend', update); map.off('resize', update); };
  }, [map]);
  return place;
}

// The installed app on phones: the Map page's name in the top row instead of the
// wordmark, following what the map shows (2026-12-17, user's call). "Map of
// Prague", "Prague 7", "Prague 7 · Holešovice", "Outside Prague". Lives inside
// the MapContainer, portals into AppTopBar's #app-topbar-title.
export default function MapPlaceTitle() {
  const place = useMapPlace();
  const t = useT();
  const { lang } = useLang();
  const convert = useConvert();
  const [slot, setSlot] = useState(null);
  useEffect(() => { setSlot(document.getElementById('app-topbar-title')); }, []);
  if (!slot) return null;
  const district = place.district ? t('detail.district', { n: Number(place.district.slice(6)) }) : '';
  const text = place.kind === 'outside' ? t('detail.outside')
    : place.kind === 'district' ? district
    : place.kind === 'quarter' ? `${district} · ${quarterName(place.quarter, lang)}`
    : t('map.titlePrague');
  return createPortal(<h1 className="px-title app-topbar__title-text">{convert(text)}</h1>, slot);
}
