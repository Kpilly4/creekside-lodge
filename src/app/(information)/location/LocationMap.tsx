import { TooltipProvider } from "@/components/ui/tooltip";
import { getDirections, lodgeCoordinates, lodgeGoogleMapsHref, longitudeScale, places, type Coordinates } from "./content";
import { LocationMapFeature } from "./LocationMapFeature";
import { LocationMapPin, type MapPinIcon } from "./LocationMapPin";
import { LocationMapViewport } from "./LocationMapViewport";
import buildingGeometry from "./downtown-buildings.json";
import map from "./downtown-map.json";
import { parks } from "./parks";
import { trailGeometry, trails } from "./trails";

const streetLabels: {
  text: string;
  x: number;
  y: number;
  rotate?: number;
  water?: boolean;
}[] = [
  { text: "Bow River", x: 485, y: 563, rotate: 66, water: true },
  { text: "Policeman’s Creek", x: 1143, y: 476, rotate: 57, water: true },
  { text: "Highway 1", x: 1486, y: 80, rotate: 53 },
  { text: "Railway Avenue", x: 975, y: 156, rotate: 51 },
  { text: "Railway Avenue", x: 1275, y: 451, rotate: 36 },
  { text: "Benchlands Trail", x: 1537, y: 468, rotate: -36 },
  { text: "Bow Valley Trail", x: 1348, y: 277, rotate: 55 },
  { text: "Gateway Avenue", x: 1087, y: 171, rotate: 59 },
  { text: "Fairholme Drive", x: 601, y: 86, rotate: 55 },
  { text: "11 Street", x: 591, y: 209, rotate: -13 },
  { text: "7 Avenue", x: 796, y: 182, rotate: -90 },
  { text: "Mallard Alley", x: 667, y: 267 },
  { text: "10 Street", x: 727, y: 309 },
  { text: "9 Street East", x: 615, y: 359 },
  { text: "9 Street West", x: 755, y: 403 },
  { text: "River Road", x: 558, y: 390, rotate: 84 },
  { text: "Main Street", x: 931, y: 438 },
  { text: "Centennial Park", x: 1003, y: 596 },
  { text: "7 Street", x: 735, y: 505 },
  { text: "6 Street", x: 735, y: 587 },
  { text: "5 Street", x: 1101, y: 671 },
  { text: "4 Street", x: 997, y: 753 },
  { text: "3 Street", x: 997, y: 835 },
  { text: "2 Street", x: 997, y: 918 },
  { text: "1 Street", x: 997, y: 990 },
  { text: "Millennium Park", x: 1185, y: 1178 },
  { text: "8 Avenue", x: 663, y: 717, rotate: -90 },
  { text: "7 Avenue", x: 797, y: 717, rotate: -90 },
  { text: "6 Avenue", x: 930, y: 717, rotate: -90 },
  { text: "5 Avenue", x: 1062, y: 799, rotate: -90 },
  { text: "4 Avenue", x: 1197, y: 849, rotate: -90 },
  { text: "3 Avenue", x: 1287, y: 849, rotate: -90 },
  { text: "Spring Creek Drive", x: 1453, y: 809, rotate: -90 },
  { text: "Spring Creek Gate", x: 1510, y: 919, rotate: -28 },
  { text: "Bridge Road", x: 569, y: 674, rotate: -24 },
  { text: "Rundle Drive", x: 470, y: 845, rotate: -84 },
  { text: "Rundleview Drive", x: 179, y: 1012, rotate: -86 },
  { text: "Olympic Drive", x: 262, y: 1161, rotate: 20 },
  { text: "Three Sisters Drive", x: 164, y: 654, rotate: 60 },
  { text: "Engine Bridge", x: 287, y: 198 },
];

const labeledGroceries = new Set([18, 19]);
const buildingFootprints = new Map([
  [29, { ...buildingGeometry.hospital, hospital: true }],
  [35, { ...buildingGeometry.elevationPlace, hospital: false }],
]);
const externalLinkAttributes = { target: "_blank", rel: "noopener" };

// The short stems separate places whose storefronts share a block.
const pinOffsets: Partial<Record<number, readonly [number, number]>> = {
  2: [-8, -14],
  3: [4, -16],
  4: [-12, 2],
  5: [4, 0],
  24: [-4, -4],
  30: [6, -24],
  33: [14, 14],
  34: [-20, -4],
  40: [10, -6],
  41: [-2, 8],
  42: [-10, 12],
  44: [0, 2],
};

const pinIcons: Partial<Record<number, MapPinIcon>> = {
  1: "coffee",
  2: "coffee",
  3: "food",
  4: "food",
  5: "food",
  6: "food",
  7: "food",
  8: "food",
  9: "food",
  10: "food",
  11: "arts",
  12: "museum",
  17: "gear",
  18: "cart",
  19: "cart",
  20: "grocery",
  21: "coffee",
  22: "coffee",
  23: "dogs",
  24: "gear",
  25: "gear",
  26: "bike",
  27: "bike",
  28: "grocery",
  30: "coffee",
  31: "gear",
  32: "gear",
  33: "iceCream",
  34: "iceCream",
  36: "gear",
  37: "pharmacy",
  38: "pub",
  39: "pub",
  40: "food",
  41: "food",
  42: "coffee",
  43: "food",
  44: "food",
  45: "grocery",
  47: "coffee",
  48: "pub",
};

const onwardAngles: Partial<Record<number, number>> = {
  13: -35,
  14: 26,
  46: 26,
};
const onwardCallout = { x: 26, y: 727, width: 304, rowHeight: 36 };
const onwardDrives = [
  ...places.flatMap((place) => {
    const angle = onwardAngles[place.id];
    if (angle === undefined || !place.drive) return [];
    return [{ name: place.name, destination: place.drive.coordinates, minutes: place.drive.minutes, angle }];
  }),
  // Goat Creek Day Use parking, the Ha Ling trailhead access point.
  { name: "Ha Ling Peak Parking", destination: [-115.418227, 51.061660] as const, minutes: "15–20", angle: 26 },
];

const unitsPerDegree = map.width / map.longitudeSpan;
const scaleWidth = 100 * unitsPerDegree / (longitudeScale * 111195);
// Include the boardwalk footbridge, trackside paths and Spring Creek village.
const mapViewWidth = 1588;

function project([longitude, latitude]: Coordinates) {
  return [
    (longitude - map.west) * unitsPerDegree,
    (map.north - latitude) * unitsPerDegree / longitudeScale,
  ] as const;
}

export function LocationMap() {
  const [lodgeX, lodgeY] = project(lodgeCoordinates);
  const markers = places.flatMap((place) => {
    if (place.id === 15 || buildingFootprints.has(place.id)) return [];
    const [x, y] = project(place.coordinates);
    if (x < 0 || x > mapViewWidth || y < 0 || y > map.height) return [];
    const [dx, dy] = pinOffsets[place.id] ?? [0, 0];
    const markerX = Math.max(20, Math.min(mapViewWidth - 20, x + dx));
    const markerY = Math.max(20, Math.min(map.height - 20, y + dy));
    return [{ place, x, y, markerX, markerY }];
  });
  return (
    <section id="downtown" aria-labelledby="downtown-title" className="scroll-mt-6">
      <figure>
        <LocationMapViewport
          width={mapViewWidth}
          height={map.height}
          scaleWidth={scaleWidth}
          googleMapsHref={lodgeGoogleMapsHref}
        >
          <g aria-hidden="true">
            <path className="location-map-forest" d={map.forest} />
            <path className="location-map-parks" d={map.parks} />
            <path className="location-map-parks" d={map.millenniumFields} />
            <path className="location-map-water" d={map.river} fillRule="evenodd" />
            <path className="location-map-water" d={map.water} />
            <path className="location-map-creeks" d={map.creeks} />
            <path className="location-map-railway" d={map.railway} />
            <path className="location-map-minor-roads" d={map.minor} />
            <path className="location-map-minor-roads" d={map.millenniumAccess} />
            <path className="location-map-minor-roads" d={map.springCreekDrive} />
            <path className="location-map-minor-roads" d={map.mainStreetLocalRoads} />
            <path className="location-map-road-bridge" d={map.springCreekGateBridge} />
            <path className="location-map-major-roads" d={map.springCreekGate} />
            <path className="location-map-major-roads" d={map.major} />
            <path className="location-map-major-roads" d={map.railwayAvenueJunction} />
            <path className="location-map-highway" d={map.highway} />
            <path className="location-map-major-roads" d={map.benchlandsTrail} />
            <path className="location-map-main-street" d={map.mainStreet} />
            <path className="location-map-paths" d={map.paths} />
            <path className="location-map-paths" d={map.millenniumPaths} />
            <path className="location-map-bridge location-map-creek-crossing" d={map.springCreekGateFootway} />
            <path className="location-map-bridge" d={map.bridge} />
            <path className="location-map-bridge location-map-footbridge" d={map.engineBridge} />
            {/* West-bank trail bridges from OpenStreetMap ways 972834869 and 1106718137. */}
            <path
              className="location-map-bridge location-map-footbridge location-map-creek-footbridge location-map-west-footbridges"
              d="M121 408.3L120.5 439M121.6 449.7L125.4 462.2L131.6 473.6L135.3 479.8"
            />
            <path
              className="location-map-bridge location-map-footbridge location-map-creek-footbridge"
              d="M1426.3 649.1L1419.8 666.1M1230.4 660.7L1226.3 668.6M1318.4 754L1315.5 755.9L1305.5 762.9M1392.3 999L1384.1 1005.9"
            />
            {streetLabels.map(({ text, x, y, rotate = 0, water = false }) => (
              <text key={`${text}-${x}`} className={water ? "location-map-label location-map-water-label" : "location-map-label"} transform={`translate(${x} ${y}) rotate(${rotate})`}>
                {text}
              </text>
            ))}
          </g>
          <TooltipProvider disableHoverableContent>
            {parks.map(({ id, marker: [x, y], ...park }) => (
              <g key={id}>
                <LocationMapFeature kind="park" marker={[x, y]} {...park} />
              </g>
            ))}
            {trails.map(({ id, ...trail }) => {
              const { marker: [x, y], path } = trailGeometry[id];
              return (
                <g key={id}>
                  <LocationMapFeature kind="trail" path={path} marker={[x, y]} {...trail} />
                </g>
              );
            })}
            {places.map((place) => {
              const footprint = buildingFootprints.get(place.id);
              if (!footprint) return null;
              const [x, y] = footprint.marker;
              const directions = getDirections(place.coordinates, "walking");
              return (
                <LocationMapFeature
                  key={place.id}
                  kind="building"
                  hospital={footprint.hospital}
                  name={place.name}
                  address={place.address}
                  description={place.detail ?? ""}
                  path={footprint.path}
                  marker={[x, y]}
                  href={place.website ?? directions}
                  linkLabel={place.website ? "Website" : "Walking directions"}
                  relatedLink={place.website ? { href: directions, label: "Walking directions" } : undefined}
                />
              );
            })}
          </TooltipProvider>
          <g transform={`translate(${lodgeX} ${lodgeY})`} className="location-map-lodge" aria-label="Creekside Lodge">
            <path d="M-8 -6 -19 -21H-25" className="location-map-lodge-leader" />
            <path d="M0 -12 12 0 0 12 -12 0Z" />
            <text x="-30" y="-14" textAnchor="end">Creekside Lodge</text>
          </g>
          {markers.map(({ place, x, y, markerX, markerY }) => (
            <g key={place.id}>
              {(markerX !== x || markerY !== y) && <g aria-hidden="true" pointerEvents="none">
                <line x1={x} y1={y} x2={markerX} y2={markerY} className="location-map-pin-stem" />
                <circle cx={x} cy={y} r="2.75" className="location-map-pin-anchor" />
              </g>}
              <LocationMapPin
                name={place.name}
                address={place.address}
                website={place.website}
                detail={place.detail}
                directions={getDirections(place.coordinates, "walking")}
                x={markerX}
                y={markerY}
                icon={pinIcons[place.id]}
                showLabel={labeledGroceries.has(place.id)}
              />
            </g>
          ))}
          <g className="location-map-onward" transform={`translate(${onwardCallout.x} ${onwardCallout.y})`}>
            <rect width={onwardCallout.width} height={onwardDrives.length * onwardCallout.rowHeight} rx="3" aria-hidden="true" />
            {onwardDrives.map(({ name, destination, minutes, angle }, index) => (
              <a key={name} href={getDirections(destination, "driving")} {...externalLinkAttributes} aria-label={`Driving directions to ${name}, ${minutes} minutes from the lodge`}>
                <g transform={`translate(0 ${index * onwardCallout.rowHeight})`}>
                  <rect className="location-map-onward-hit" width={onwardCallout.width} height={onwardCallout.rowHeight} rx="3" aria-hidden="true" />
                  {index > 0 && <line x1="12" x2={onwardCallout.width - 12} y1="0" y2="0" aria-hidden="true" />}
                  <path d="M10 0H-8 M-2 -5 -8 0 -2 5" transform={`translate(22 18) rotate(${angle})`} aria-hidden="true" />
                  <text x="42" y="24">{name}</text>
                  <text x={onwardCallout.width - 12} y="24" textAnchor="end" className="location-map-onward-time">{minutes} min</text>
                </g>
              </a>
            ))}
          </g>
        </LocationMapViewport>
      </figure>
    </section>
  );
}
