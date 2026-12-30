import { useLocationOff, useUserPosition } from '../../hooks/useUserPosition';
import { haversineDistance } from '../../utils/geolocation';

// Old Town Square, until the player's position arrives.
const FALLBACK = { lat: 50.0875, lng: 14.4213 };

// The demo cards show a distance like Explore's: from the player when the
// app knows where they are, otherwise from Old Town Square.
// With location off there is none, and they show their quarter (LocationCard).
export function useCardDistance() {
  const pos = useUserPosition() || FALLBACK;
  const off = useLocationOff();
  return card => (!off && card?.coordinates?.lat != null
    ? haversineDistance(pos.lat, pos.lng, card.coordinates.lat, card.coordinates.lng)
    : undefined);
}
