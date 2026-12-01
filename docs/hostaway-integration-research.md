# Hostaway integration research

Observed 2026-11-24. Research only; application behavior and the sibling project were not changed.

## Live Creekside records

Authenticated using local environment credentials without printing or storing credentials or access tokens. Discovered 52 account listings, retained seven Creekside matches, and identified four returned by `GET /v1/listings?isBookingEngineActive=1`.

| Public option | Hostaway ID | Booking-engine active | Bedrooms | Beds | Bathrooms field | Guests | Photos |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Suite A | 630972 | Yes | 2 | 3 | 3 | 6 | 58 |
| Suite B | 629965 | Yes | 3 | 6 | 5 | 12 | 67 |
| Full House, internal OFF variant | 632958 | Yes | 5 | 10 | 8 | 18 | 52 |
| Full House, internal PRIME variant | 634226 | Yes | 5 | 10 | 8 | 18 | 52 |
| Older Unit A | 631877 | No | 2 | 3 | 2 | 6 | 62 |
| Older Unit B | 631879 | No | 3 | 6 | 4 | 10 | 115 |
| Older Full Retreat | 631880 | No | 5 | 9 | 8 | 16 | 174 |

Source: [sanitized live API snapshot](./hostaway-creekside-api-snapshot.json). Older Unit A also has `guestBathroomsNumber: 1`, so do not conflate its bathroom representation with the active record. IDs are identifiers, not quantities; keep them as strings in the integration.

The current prototype uses the older full-lodge totals and inferred suite values. Its suite copy also calls two/three bedrooms “beds”; the active API distinguishes bedrooms from actual beds. Replace factual placeholders with normalized active listing data, subject to any deliberate lower marketing capacity the owner chooses.

## Full House has two active booking records

OFF and PRIME are internal listing names. The API did not return a simple parent/child relationship proving their business rules.

For the inspected annual window, OFF had 207 available dates and PRIME had 97; there were zero overlapping available dates. PRIME's first available date was 2027-05-19. This suggests seasonal variants, but available dates also reflect blocks and bookings. It is not proof of an exact season schedule.

Present one Full House choice, backed by both approved IDs. For a selected stay, test both candidates against the complete date range, daily stay restrictions and guest count. Quote and link the candidate that can accommodate the entire stay. Do not stitch together nightly prices from separate listing IDs. Cross-season requests and cases where both candidates match need an explicit policy. Verify linked inventory in Hostaway rather than trying to infer double-booking protection from the public calendars.

## API calls verified

- `POST /v1/accessTokens`: client-credentials authentication.
- `GET /v1/listings`, plus the booking-engine-active filter for discovery.
- `GET /v1/listings/{id}?includeResources=1&attachObjects[]=bookingEngineUrls&attachObjects[]=listingVideo` for Creekside details, photos, amenities and hosted booking URLs.
- `GET /v1/listings/{id}/calendar?startDate=...&endDate=...`: 91 daily records per listing for the initial window, and annual availability for both full-house candidates. Sanitized snapshot omits reservation IDs, nested reservations and operational calendar notes.
- `POST /v1/listings/{id}/calendar/priceDetails`, with `startingDate`, `endingDate`, `numberOfGuests`, and `version: 2`: successful calculations for all four active IDs. This calculates a quote; no reservation was created.

Sample quotes, all for two guests:

| Record | Dates | Total CAD |
| --- | --- | --- |
| Suite A | Nov 24–27, 2026 | 1,306.20 |
| Suite B | Nov 24–27, 2026 | 2,929.50 |
| Full House OFF | Nov 24–27, 2026 | 4,440.45 |
| Full House PRIME | May 19–22, 2027 | 13,938.75 |

These are dated examples, not advertised starting rates. Returned components distinguish base accommodation, cleaning fee, GST, and a CAD 500 damage deposit marked outside `totalPrice`. Render the returned inclusion flags, not a locally reconstructed sum. Calendar nightly prices differ substantially from the listing-level `price`, so the latter is not an accurate quote for selected dates. Active listing minimum nights were 3 in this snapshot.

Active Suite A amenities omit hot tub and fire pit; Suite B and both full-house variants include both. Kayaks were not mentioned in the inspected API descriptions/amenity arrays. Preserve the owner's kayak information as a curated content override rather than deleting it or claiming it was verified by Hostaway.

Primary API reference: [Hostaway documentation](https://api.hostaway.com/documentation#authentication), including calendar and Calculate reservation price endpoints.

## Existing Canmore Holiday Rentals organization

All paths below are in `C:/Users/ryan_/IdeaProjects/canmore-holiday-rentals/`.

- `lib/hostaway/config.ts:16`: validates server-only environment credentials, optional supplied token and API base URL.
- `lib/hostaway/client.ts:50`: request signing, response envelope parsing, optional Next fetch caching. Token lifecycle at line 92 coalesces cold requests and waits one second after issuing a token.
- `lib/hostaway/retry.ts:14`: bounded retries for HTTP 429. Add timeout handling and a bounded refresh/retry for expired tokens when porting.
- `lib/hostaway/listings.ts:29`: paginated active collection. Detail fetch at line 136 requests resource-rich data and enriches video from the public booking engine.
- `lib/hostaway/normalize.ts:98`: converts provider fields into guest-facing site models; photos, amenities, rooms, descriptions and booking links remain separate from page UI.
- `lib/hostaway/calendar.ts:55`: daily calendar retrieval, cached 60 seconds. `calendarCoversStay` uses checkout-exclusive occupied nights and requires all nights. It does not enforce daily min/max or arrival/departure restrictions.
- `app/api/hostaway/listings/route.ts:141`: portfolio search checks calendars with concurrency 8. On calendar failure it retains a listing in search results. Creekside should report “unable to confirm” instead of treating a failure as available.
- `app/stay/[slug]/[hostawayId]/page.tsx:25`: server-rendered detail orchestration; hourly content revalidation and shared React-cached detail fetch for page and metadata. Static generation fetches the whole portfolio.
- `lib/listings/booking-url.ts:35`: adds `start`, `end`, `numberOfGuests` to listing-specific HolidayFuture URLs.
- `components/listing-detail/ListingBookingPanel.tsx:25`: external checkout handoff using the selected listing and search context.
- `lib/hostaway/booking-engine.ts:51`: optional video enrichment, six-hour cache, account-specific booking-engine slug.

The source has no live price-total/quote endpoint or on-site payment flow. Its architecture supports availability searches and a handoff to hosted checkout. Do not copy the portfolio search, collection filters, tags, count endpoints or sitemap discovery for this four-ID microsite.

## Proposed Creekside implementation

1. `src/lib/hostaway/`: adapt config, server-only auth/client, response/errors/retry, listing normalization, calendar validation, and booking URL construction. Do not expose API secrets or full provider payloads to browsers.
2. `src/lib/creekside/`: a fixed mapping from `full-house`, `suite-a`, `suite-b` to the four approved active IDs. Full House has two candidates. Fetch only these IDs in runtime paths; reject arbitrary provider IDs.
3. Server orchestration for `/stays/[stay]`: resolve the stay key, fetch/cache its approved listing content, map photos/amenities/room counts/capacities/rules, and pass a narrow typed model into existing styled sections. Share that same model with metadata and the comparison carousel. Keep editorial headlines, chosen photo order and owner-confirmed additions separate from provider data.
4. Same-origin availability route accepting `{ stay, checkIn, checkOut, guests }`. Validate actual dates and stay limits; check occupied nights, arrival/departure restrictions and capacity. For Full House, resolve a single eligible candidate. Distinguish not available, invalid request and provider failure. Add request timeout and rate limiting.
5. If a price is shown, add the verified priceDetails calculation to the selected candidate. Replace prototype `src/app/proto/listing/booking.ts` nightly arithmetic and `requested` placeholder, rather than mixing real availability with fake totals.
6. Hosted booking handoff using the resolved candidate's returned/validated URL and selected dates/guest count. Hostaway remains the final booking and payment authority. Recheck availability before handoff; never create reservations during an availability check.
7. Calendar popovers load public availability/restrictions for the selected stay and visible month. The date/guest fields and detail-page links must preserve selection, dates and party size. Guest options use the selected stay's capacity. Do not allow a stale quote to survive a stay/date/guest change.
8. Content cache roughly one hour; calendar no-store at final check or a deliberately short cache such as 60 seconds for browsing. Respect actual Next 16 fetch rules. Test allowlist isolation, date boundaries, min nights, checkout exclusivity, blocked dates, provider failures and seasonal candidate selection.

## Scope and remaining decisions

No existing sibling project files, credentials, listing settings, availability or bookings were changed. Research artifacts are this note, the sanitized snapshot and `scripts/inspect-hostaway.mjs`.

Before live booking is enabled, confirm the OFF/PRIME business mapping and whether the site should advertise the API's 18/12 guest capacities or deliberately cap Full House/Suite B at lower values. Also verify the provider's linked-listing inventory rules in Hostaway. The current three listing-ID env placeholders would need a fourth ID or a typed server-side mapping to support both full-house variants.
