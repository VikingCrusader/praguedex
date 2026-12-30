import { useState, useEffect, useSyncExternalStore } from 'react';
import { isLocationOff, subscribeToLocationOff, subscribeToPosition } from '../utils/geolocation';

export function useUserPosition() {
  const [pos, setPos] = useState(null);
  useEffect(() => subscribeToPosition(setPos), []);
  return pos;
}

// True while no position can come: the player hasn't agreed, or the browser refuses.
export const useLocationOff = () => useSyncExternalStore(subscribeToLocationOff, isLocationOff);
