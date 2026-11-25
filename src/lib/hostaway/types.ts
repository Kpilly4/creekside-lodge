/**
 * Hostaway API types.
 */

export type HostawayStatus = "success" | "fail";

export type HostawayResponse<T> = {
  status: HostawayStatus;
  result?: T;
  message?: string;
  limit?: number | null;
  offset?: number | null;
  count?: number | null;
  page?: number | null;
  totalPages?: number | null;
};

export type HostawayPagination = {
  limit: number | null;
  offset: number | null;
  count: number | null;
  page: number | null;
  totalPages: number | null;
};

export type HostawayTokenResponse = {
  token_type: "Bearer";
  expires_in: number;
  access_token: string;
};

export type HostawayRequestContext = {
  method: string;
  path: string;
  status?: number;
};

export type HostawayListingImage = {
  id?: number;
  caption?: string | null;
  // Channel captions are written for guests; `caption` is often a raw filename.
  airbnbCaption?: string | null;
  vrboCaption?: string | null;
  bookingEngineCaption?: string | null;
  url?: string | null;
  sortOrder?: number | null;
};

/**
 * Hostaway serves listing videos through a separate `listingVideo` array
 * (singular field name, plural collection). Not returned by the standard
 * `/listings/{id}` endpoint without `attachObjects[]=listingVideo`.
 */
export type HostawayListingVideo = {
  id?: number;
  url?: string | null;
  /** Original filename, e.g. "villa 6 video.mp4" */
  caption?: string | null;
  /** Poster / thumbnail image URL */
  previewUrl?: string | null;
  sortOrder?: number | null;
};

export type HostawayListingAmenity = {
  id?: number;
  amenityId?: number;
  name?: string | null;
  amenityName?: string | null;
};

export type HostawayBookingEngineUrl =
  | string
  | {
      url?: string | null;
      listingMapId?: number | null;
    };

export type HostawayPropertyType = {
  id: number;
  name: string;
};

export type HostawayListingTag = {
  id?: number;
  name?: string | null;
};

export type HostawayListingBedType = {
  id?: number;
  bedTypeId?: number | null;
  quantity?: number | null;
  bedroomNumber?: number | null;
};

export type HostawayListing = {
  id: number;
  name?: string | null;
  internalListingName?: string | null;
  externalListingName?: string | null;
  description?: string | null;
  airbnbSummary?: string | null;
  personCapacity?: number | null;
  bedroomsNumber?: number | null;
  bedsNumber?: number | null;
  bathroomsNumber?: number | null;
  guestBathroomsNumber?: number | null;
  squareMeters?: number | null;
  city?: string | null;
  publicAddress?: string | null;
  address?: string | null;
  street?: string | null;
  state?: string | null;
  country?: string | null;
  zipcode?: string | null;
  price?: number | string | null;
  currencyCode?: string | null;
  lat?: number | string | null;
  lng?: number | string | null;
  countryCode?: string | null;
  propertyTypeId?: number | null;
  isBookingEngineActive?: 0 | 1 | boolean | null;
  // Guest-facing marketing headlines, kept for page titles.
  airbnbName?: string | null;
  homeawayPropertyHeadline?: string | null;
  bookingcomPropertyName?: string | null;
  // Channel listing URLs for the same property (structured-data `sameAs`).
  airbnbListingUrl?: string | null;
  vrboListingUrl?: string | null;
  expediaListingUrl?: string | null;
  // Rating & licensing
  averageReviewRating?: number | string | null;
  propertyLicenseNumber?: string | null;
  latestActivityOn?: string | null;
  // Stay policies & times
  checkInTimeStart?: number | null;
  checkInTimeEnd?: number | null;
  checkOutTime?: number | null;
  cancellationPolicy?: string | null;
  houseRules?: string | null;
  minNights?: number | null;
  maxNights?: number | null;
  roomType?: string | null;
  // Extended description sections (Airbnb-style blocks)
  airbnbSpace?: string | null;
  airbnbAccess?: string | null;
  airbnbInteraction?: string | null;
  airbnbNeighborhoodOverview?: string | null;
  airbnbTransit?: string | null;
  airbnbNotes?: string | null;
  listingImages?: HostawayListingImage[];
  listingAmenities?: HostawayListingAmenity[];
  listingBedTypes?: HostawayListingBedType[];
  listingTags?: HostawayListingTag[];
  bookingEngineUrls?: HostawayBookingEngineUrl[];

  /**
   * Videos uploaded to Hostaway. The API uses the singular field name
   * `listingVideo` for the collection (not `listingVideos`). Requires
   * `attachObjects[]=listingVideo` on the request to be returned.
   */
  listingVideo?: HostawayListingVideo[];

  /**
   * Optional single-URL video fields — rare in the wild but some Hostaway
   * channels populate them. The normalizer walks each one that's present.
   */
  videoUrl?: string | null;
  videosUrl?: string | null;
  virtualTourUrl?: string | null;
  matterportUrl?: string | null;
  youtubeUrl?: string | null;
  vimeoUrl?: string | null;
};

export type HostawayPage<T> = {
  data: T[];
  pagination: HostawayPagination;
};
