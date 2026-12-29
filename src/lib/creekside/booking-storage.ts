import { isStay, restoreBookingDraft, stayNames, type BookingDraft, type StayKey } from "./booking-rules";

const storageKey = "creekside-booking-v2";
const legacyKey = "creekside-booking-v1";

function readDraft(raw: string | null) {
  try {
    return restoreBookingDraft(JSON.parse(raw ?? "null"));
  } catch {
    return undefined;
  }
}

// Only a deliberate switch on this visit can override the linked accommodation.
function forPage(draft?: BookingDraft, pageStay?: StayKey, choice?: { page: string; stay: unknown }) {
  if (!draft || !pageStay) return draft;
  const stay = choice?.page === pageStay && isStay(choice.stay) ? choice.stay : pageStay;
  return { ...draft, stay };
}

function sessionValue() {
  try {
    return sessionStorage.getItem(storageKey);
  } catch {
    return null;
  }
}

function readTab() {
  const saved = sessionValue();
  const fallback = history.state?.creeksideBooking;
  // If storage refused both replacement and deletion, discard the conflicting dates.
  if (saved !== null && saved === fallback?.superseded) return "null";
  // The latest successful save, including Clear, wins over older history entries.
  const previous = typeof fallback === "string" ? fallback : fallback?.value;
  return saved ?? previous ?? null;
}

function readPreferences(pageStay?: StayKey) {
  try {
    const shared = localStorage.getItem(storageKey);
    if (shared !== null) return readDraft(shared);

    // Older visits saved a separate draft for each accommodation.
    const keys = [
      ...(pageStay ? [`${legacyKey}:${pageStay}`] : []),
      legacyKey,
      ...Object.keys(stayNames).filter((stay) => stay !== pageStay).map((stay) => `${legacyKey}:${stay}`),
    ];
    const legacy = keys.map((key) => readDraft(localStorage.getItem(key)));
    return legacy.find((draft) => draft?.from) ?? legacy.find(Boolean);
  } catch {
    return undefined;
  }
}

export function readSavedDraft(pageStay?: StayKey) {
  const tab = readTab();
  if (tab === null) return forPage(readPreferences(pageStay), pageStay);
  return forPage(readDraft(tab), pageStay, history.state?.creeksideStay);
}

function write(store: "sessionStorage" | "localStorage", value: string) {
  try {
    window[store].setItem(storageKey, value);
    return true;
  } catch {
    // A quota error can leave an older, still readable checkout behind.
    try {
      window[store].removeItem(storageKey);
    } catch {
      // The history entry will identify the stale value if it is still readable.
    }
    return false;
  }
}

function saveEntry(pageStay: StayKey | undefined, stay: StayKey | undefined, fallback?: string) {
  const state = { ...history.state };
  const switched = pageStay && stay && stay !== pageStay;
  const hasEntry = state.creeksideStay || state.creeksideBooking !== undefined;
  if (!switched && !fallback && !hasEntry) return true;

  if (switched) state.creeksideStay = { page: pageStay, stay };
  else delete state.creeksideStay;

  if (fallback) state.creeksideBooking = { value: fallback, superseded: sessionValue() };
  else delete state.creeksideBooking;

  try {
    history.replaceState(state, "");
    return true;
  } catch {
    return false;
  }
}

export function saveBookingDraft(draft: BookingDraft | null, pageStay: StayKey | undefined, publish: boolean) {
  const value = JSON.stringify(draft);
  const saved = write("sessionStorage", value);
  const entrySaved = saveEntry(pageStay, draft?.stay, saved ? undefined : value);
  // Only guest edits and Clear can change the defaults for future tabs.
  const shared = !publish || write("localStorage", value);
  return saved && shared && entrySaved;
}
