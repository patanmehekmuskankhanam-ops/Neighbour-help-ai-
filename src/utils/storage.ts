import { AppState, HelperProfile } from '../types';
import { INITIAL_STATE } from '../data/seedData';

const STORAGE_KEY = 'neighbourhelp_ai_state_v2';

export function loadAppState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      profile: {
        ...INITIAL_STATE.profile,
        ...(parsed.profile ?? {}),
        privacy: {
          ...INITIAL_STATE.profile.privacy,
          ...(parsed.profile?.privacy ?? {}),
        },
      },
      helpers:
        Array.isArray(parsed.helpers) && parsed.helpers.length > 0
          ? parsed.helpers.map((h) => {
              const seed = INITIAL_STATE.helpers.find((s) => s.id === h.id);
              return seed ? { ...seed, ...h } : h;
            })
          : INITIAL_STATE.helpers,
      exchanges: Array.isArray(parsed.exchanges) ? parsed.exchanges : INITIAL_STATE.exchanges,
      requests: Array.isArray(parsed.requests) ? parsed.requests : INITIAL_STATE.requests,
      timeBankHistory: Array.isArray(parsed.timeBankHistory)
        ? parsed.timeBankHistory
        : INITIAL_STATE.timeBankHistory,
      notifications: Array.isArray(parsed.notifications)
        ? parsed.notifications
        : INITIAL_STATE.notifications,
      chats: Array.isArray(parsed.chats) ? parsed.chats : INITIAL_STATE.chats,
      blockedIds: Array.isArray(parsed.blockedIds) ? parsed.blockedIds : [],
      reports: Array.isArray(parsed.reports) ? parsed.reports : [],
      aiMessages:
        Array.isArray(parsed.aiMessages) && parsed.aiMessages.length > 0
          ? parsed.aiMessages
          : INITIAL_STATE.aiMessages,
    };
  } catch {
    return INITIAL_STATE;
  }
}

export function saveAppState(state: AppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors in restricted browsing contexts
  }
}

export function resetAppState(): AppState {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
  return INITIAL_STATE;
}

/** Round lat/lng to ~1 km neighborhood precision so exact addresses are never revealed */
export function approximateCoords(lat: number, lng: number): { lat: number; lng: number } {
  return {
    lat: Math.round(lat * 100) / 100,
    lng: Math.round(lng * 100) / 100,
  };
}

export function calculateDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.max(0.2, Math.round(R * c * 10) / 10);
}

export function recomputeHelperDistances(
  helpers: HelperProfile[],
  userCoords: { lat: number; lng: number }
): HelperProfile[] {
  return helpers.map((h) => ({
    ...h,
    distanceKm: calculateDistanceKm(
      userCoords.lat,
      userCoords.lng,
      userCoords.lat + h.latOffset,
      userCoords.lng + h.lngOffset
    ),
  }));
}

export function makeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'NH';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
