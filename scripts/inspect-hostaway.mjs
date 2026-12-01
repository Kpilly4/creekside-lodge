// Read-only Hostaway research. Never log credentials, tokens or reservation data.
import fs from 'node:fs';
import path from 'node:path';

function readEnv(file) {
  if (!fs.existsSync(file)) return {};
  const values = {};
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z_0-9]+)\s*=\s*(.*)\s*$/);
    if (!match) continue;
    let value = match[2].trim();
    if (/^["']/.test(value)) value = value.slice(1, -1);
    else value = value.split(/\s+#/)[0].trim();
    values[match[1]] = value;
  }
  return values;
}

const here = process.cwd();
const local = readEnv(path.join(here, '.env.local'));
const sibling = readEnv(path.join(here, '..', 'canmore-holiday-rentals', '.env.local'));
const env = local.HOSTAWAY_ACCOUNT_ID && local.HOSTAWAY_API_KEY ? local : sibling;
if (!env.HOSTAWAY_ACCOUNT_ID || !env.HOSTAWAY_API_KEY) throw new Error('Hostaway credentials are not configured.');
const base = 'https://api.hostaway.com/v1';
const auth = await fetch(`${base}/accessTokens`, {
  method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({ grant_type: 'client_credentials', client_id: env.HOSTAWAY_ACCOUNT_ID, client_secret: env.HOSTAWAY_API_KEY, scope: 'general' }),
  signal: AbortSignal.timeout(30000),
});
if (!auth.ok) throw new Error(`Authentication returned HTTP ${auth.status}`);
const { access_token: token } = await auth.json();
if (!token) throw new Error('Authentication did not return a token.');
await new Promise(resolve => setTimeout(resolve, 1100));

async function request(endpoint, body) {
  const response = await fetch(`${base}${endpoint}`, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/json', ...(body ? { 'Content-Type': 'application/json' } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}), signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw new Error(`${endpoint.split('?')[0]} returned HTTP ${response.status}`);
  const result = await response.json();
  if (result.status !== 'success') throw new Error(`${endpoint.split('?')[0]} returned a non-success status`);
  return result;
}

let scanned = 0;
const matches = [];
for (let offset = 0; offset < 5000; offset += 100) {
  const page = await request(`/listings?limit=100&offset=${offset}`);
  const rows = page.result ?? [];
  scanned += rows.length;
  for (const listing of rows) {
    const names = [listing.name, listing.internalListingName, listing.externalListingName, listing.airbnbName].filter(Boolean).join(' ');
    if (/creekside\s+lodge|canmore\s+creekside/i.test(names)) matches.push(listing);
  }
  if (rows.length < 100 || (page.count != null && scanned >= page.count)) break;
}
console.log(JSON.stringify({ scannedListings: scanned, creeksideMatches: matches.map(x => ({ id: x.id, name: x.name, internalListingName: x.internalListingName })) }, null, 2));

const now = new Date();
const activePage = await request('/listings?limit=100&offset=0&isBookingEngineActive=1');
const activeIds = new Set((activePage.result ?? []).map(listing => String(listing.id)));
console.log(JSON.stringify({ activeCreeksideIds: matches.filter(listing => activeIds.has(String(listing.id))).map(listing => listing.id) }));
const start = now.toISOString().slice(0, 10);
const end = new Date(now.getTime() + 90 * 86400000).toISOString().slice(0, 10);
const listings = [];
for (const match of matches) {
  const { result: listing } = await request(`/listings/${match.id}?includeResources=1&attachObjects%5B%5D=bookingEngineUrls&attachObjects%5B%5D=listingVideo`);
  const safe = {};
  for (const key of ['id', 'name', 'internalListingName', 'externalListingName', 'airbnbName', 'personCapacity', 'bedroomsNumber', 'bedsNumber', 'bathroomsNumber', 'guestBathroomsNumber', 'squareMeters', 'city', 'currencyCode', 'price', 'minNights', 'maxNights', 'checkInTimeStart', 'checkInTimeEnd', 'checkOutTime', 'isBookingEngineActive', 'propertyLicenseNumber', 'bookingEngineUrls', 'listingBedTypes', 'description', 'airbnbSpace', 'airbnbAccess', 'airbnbNotes']) {
    if (listing[key] !== undefined) safe[key] = listing[key];
  }
  safe.imageCount = listing.listingImages?.length ?? 0;
  safe.returnedByActiveBookingEngineFilter = activeIds.has(String(listing.id));
  safe.relationshipFields = Object.fromEntries(Object.entries(listing).filter(([key, value]) => /parent|child|master|link|bookingEngineActive|multiUnit/i.test(key) && (value === null || ['string', 'number', 'boolean'].includes(typeof value))));
  safe.imageSamples = (listing.listingImages ?? []).slice(0, 2).map(({ url, bookingEngineCaption, airbnbCaption }) => ({ url, bookingEngineCaption, airbnbCaption }));
  safe.amenities = listing.listingAmenities ?? [];
  safe.videoCount = listing.listingVideo?.length ?? 0;
  safe.fieldNames = Object.keys(listing);
  const { result: days } = await request(`/listings/${match.id}/calendar?startDate=${start}&endDate=${end}`);
  const allowed = ['date', 'isAvailable', 'status', 'price', 'minimumStay', 'maximumStay', 'closedOnArrival', 'closedOnDeparture', 'availableUnitsToSell', 'countAvailableUnits'];
  safe.calendar = { start, end, count: days.length, fieldNames: Object.keys(days[0] ?? {}), days: days.map(day => Object.fromEntries(allowed.filter(key => day[key] !== undefined).map(key => [key, day[key]]))) };
  let quoteDays = days;
  if (match.id === 632958 || match.id === 634226) {
    const horizon = new Date(now.getTime() + 365 * 86400000).toISOString().slice(0, 10);
    const { result: annual } = await request(`/listings/${match.id}/calendar?startDate=${start}&endDate=${horizon}`);
    quoteDays = annual;
    safe.annualAvailability = { start, end: horizon, totalDays: annual.length, availableDates: annual.filter(day => day.isAvailable === 1 || day.isAvailable === true).map(day => day.date) };
  }
  const byDate = new Map(quoteDays.map(day => [day.date, day]));
  for (const day of quoteDays) {
    if (!(day.isAvailable === 1 || day.isAvailable === true) || day.closedOnArrival) continue;
    const nights = Math.max(2, Number(day.minimumStay) || 2);
    if (nights > 14) continue;
    const occupied = Array.from({ length: nights }, (_, i) => new Date(Date.parse(day.date + 'T00:00:00Z') + i * 86400000).toISOString().slice(0, 10));
    if (!occupied.every(date => { const d = byDate.get(date); return d && (d.isAvailable === 1 || d.isAvailable === true); })) continue;
    const departure = new Date(Date.parse(day.date + 'T00:00:00Z') + nights * 86400000).toISOString().slice(0, 10);
    if (byDate.get(departure)?.closedOnDeparture) continue;
    const input = { startingDate: day.date, endingDate: departure, numberOfGuests: Math.min(2, listing.personCapacity), version: 2 };
    try {
      const quote = await request(`/listings/${match.id}/calendar/priceDetails`, input);
      safe.quoteExample = { input, result: quote.result };
    } catch (error) { safe.quoteExample = { input, error: error.message }; }
    break;
  }
  listings.push(safe);
  console.log(JSON.stringify({ id: safe.id, name: safe.name, capacity: safe.personCapacity, bedrooms: safe.bedroomsNumber, beds: safe.bedsNumber, bathrooms: safe.bathroomsNumber, imageCount: safe.imageCount, calendarDays: safe.calendar.count, quoteTotal: safe.quoteExample?.result?.totalPrice, quoteError: safe.quoteExample?.error }, null, 2));
}
fs.mkdirSync(path.join(here, 'docs'), { recursive: true });
fs.writeFileSync(path.join(here, 'docs', 'hostaway-creekside-api-snapshot.json'), JSON.stringify({ observedAt: new Date().toISOString(), scannedListings: scanned, listings }, null, 2));
