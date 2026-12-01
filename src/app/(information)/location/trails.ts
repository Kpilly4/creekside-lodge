import geometry from "./downtown-trails.json";

type TrailKey = keyof typeof geometry;

type TrailDetails = {
  id: TrailKey;
  name: string;
  length: string;
  description: string;
  href: string;
  linkLabel?: string;
  surface?: "gravel" | "paved";
  connector?: boolean;
  relatedLink?: { href: string; label: string };
};

// Use the Trailforks sections shown in the references. River Trail is measured
// along the corresponding OpenStreetMap ways because its detail page was unavailable.
export const trails: readonly TrailDetails[] = [
  {
    id: "policemansCreekPavedEast",
    name: "Policeman’s Creek · Paved Path East",
    length: "About 350 m",
    description: "Follow the paved path east from the Malcolm footbridge along the south bank of Policeman’s Creek to the Spring Creek Gate bridge.",
    surface: "paved",
    href: "https://opendata-canmore.opendata.arcgis.com/datasets/9a13743ea9674db9b6e6bc61490df539_0/explore",
    linkLabel: "Town of Canmore trail inventory",
  },
  {
    id: "policemansCreekGravelEast",
    name: "Policeman’s Creek · North Bank Trail",
    length: "About 390 m",
    description: "From the north approach to the Malcolm footbridge, follow the gravel trail through the woods beside Policeman’s Creek to the east end of the Spring Creek Gate bridge.",
    surface: "gravel",
    href: "https://www.openstreetmap.org/way/993155747",
    linkLabel: "View on OpenStreetMap",
  },
  {
    id: "powerhouseSidePath",
    name: "Powerhouse Footpath",
    length: "About 200 m",
    description: "A short footpath branching north from the Powerhouse trail on the west side of Engine Bridge.",
    href: "https://www.openstreetmap.org/way/1314496678",
    linkLabel: "View on OpenStreetMap",
    connector: true,
  },
  {
    id: "engineBridgeSidePath",
    name: "Engine Bridge Side Path",
    length: "About 165 m",
    description: "Branches off the River Trail just south of the east end of Engine Bridge.",
    href: "https://www.openstreetmap.org/way/1188779162",
    linkLabel: "View on OpenStreetMap",
    connector: true,
  },
  {
    id: "riverRoadConnector",
    name: "River Road Footpath",
    length: "About 60 m",
    description: "A short link between River Road and the River Trail north of Riverside Park.",
    href: "https://www.openstreetmap.org/way/174393285",
    linkLabel: "View on OpenStreetMap",
    connector: true,
  },
  {
    id: "river",
    name: "River Trail",
    length: "About 2.3 km",
    description: "Follows the town side of the Bow River from Engine Bridge past Riverside Park, then continues downstream.",
    href: "https://www.trailforks.com/trails/river-trail-755706/",
  },
  {
    id: "creek",
    name: "Policeman’s Creek Trail · Center Section",
    length: "519 m",
    description: "An easy path and short boardwalk along the creek, connecting Main Street with the Spur Line Trail.",
    href: "https://www.trailforks.com/trails/policeman-s-creek-trail-center-section/",
  },
  {
    id: "creekWestBankToTenth",
    name: "Policeman’s Creek · West Bank to 10 Street",
    length: "About 170 m",
    description: "Follow the footpath on the west side of Policeman’s Creek from Main Street to the 10 Street bridge.",
    href: "https://www.openstreetmap.org/way/172999623",
    linkLabel: "View on OpenStreetMap",
  },
  {
    id: "boardwalk",
    name: "Policeman’s Creek Boardwalk",
    length: "About 580 m one way · 1.24 km loop",
    description: "Start at the Big Head sculpture on Main Street and take the stairs down to the boardwalk. Follow it through the marsh toward The Malcolm Hotel. For a loop, cross the footbridge and follow the paved path on the opposite bank back to Main Street.",
    href: "https://www.canmore.ca/your-community/recreation/trails-and-pathways/walking-trails",
    linkLabel: "Canmore walking trails",
  },
  {
    id: "creekReturn",
    name: "Policeman’s Creek · Paved Return Path",
    length: "Part of the 1.24 km Policeman’s Creek loop",
    description: "Take the paved path from the footbridge near The Malcolm Hotel back to Main Street. It follows the opposite bank from the boardwalk.",
    href: "https://www.canmore.ca/your-community/recreation/trails-and-pathways/walking-trails",
    linkLabel: "Canmore walking trails",
  },
  {
    id: "springCreek",
    name: "Spring Creek Village Path",
    description: "Follow the paved path south from near The Malcolm Hotel, past the footbridges and through the village. Short paved links connect to Streamside Lane and Creekside Lane. The creekside route continues south to the footbridge.",
    length: "Part of the 2.2 km Creeks Loop",
    href: "https://canmorealberta.com/canmore-stories/the-creeks",
    linkLabel: "The Creeks Loop guide",
  },
  {
    id: "springCreekGateToFirstStreet",
    name: "Spring Creek Gate to 1 Street",
    description: "Follow the path southwest from Spring Creek Gate, cross the footbridge over Spring Creek, then take the westbound path to 1 Street at 3 Avenue.",
    length: "About 410 m",
    href: "https://www.openstreetmap.org/way/1217637450",
    linkLabel: "View the 1 Street connection on OpenStreetMap",
  },
  {
    id: "springCreekWestBank",
    name: "Spring Creek · West Bank Path",
    length: "About 180 m on the path · 390 m to 5 Avenue",
    description: "Cross the footbridge from the Spring Creek Village path and follow the paved west bank across the creek from The Malcolm Hotel complex. The path joins 5 Street, which leads west to 5 Avenue by Centennial Park. At the footbridge, a short path also leads south to 3 Avenue.",
    surface: "paved",
    href: "https://www.canmore.ca/public/download/files/231931",
    linkLabel: "Town of Canmore paved paths map",
  },
  {
    id: "creekNorth",
    name: "Policeman’s Creek Trail · North of Spur Line",
    length: "About 600 m one way",
    description: "Follows the creek north from the Spur Line junction and ends at 17 Street by 8 Avenue, in front of Canmore Collegiate High School.",
    href: "https://canmorealberta.com/canmore-stories/larch-loop",
    linkLabel: "Larch Loop route guide",
  },
  {
    id: "engineBridgeConnector",
    name: "Spur Line Trail · Engine Bridge Connector",
    length: "About 760 m",
    description: "Follow the former railway corridor from Railway Avenue past Policeman’s Creek and Canmore Pond to Engine Bridge and the Bow River Trail.",
    href: "https://www.canmore.ca/your-community/recreation/trails-and-pathways/walking-trails",
    linkLabel: "Canmore walking trails",
  },
  {
    id: "railGravel",
    name: "Trackside Path · Gravel",
    length: "Gravel surface",
    surface: "gravel",
    description: "A gravel route on the Bow Valley Trail side of the railway.",
    href: "https://www.trailforks.com/trails/gravel-path-beside-tracks-north/",
    linkLabel: "View on Trailforks",
  },
  {
    id: "railPaved",
    name: "Trackside Path · Paved",
    length: "Paved surface",
    surface: "paved",
    description: "Follow the paved path that parallels the railway on the downtown side of the tracks and passes Elevation Place.",
    href: "https://www.canmore.ca/public/download/files/231931",
    linkLabel: "Town of Canmore paved paths map",
  },
  {
    id: "railPedestrianCrossing",
    name: "10 Street Pedestrian-Only Crossing",
    length: "Paved crossing",
    surface: "paved",
    description: "The 10 Street path crosses the railway at grade and links Gateway Avenue to Bow Valley Trail.",
    href: "https://www.openstreetmap.org/way/73332869",
    linkLabel: "View crossing on OpenStreetMap",
  },
  {
    id: "malcolmConnector",
    name: "The Malcolm Footbridge · Railway Avenue Connector",
    length: "About 160 m",
    description: "From the boardwalk end of the footbridge near The Malcolm Hotel, follow the paved connector north to the sidewalk on Railway Avenue.",
    surface: "paved",
    href: "https://www.canmore.ca/public/download/files/231931",
    linkLabel: "Town of Canmore paved paths map",
  },
  {
    id: "legacyNordic",
    name: "Legacy Trail · Nordic Centre Connector",
    length: "About 1.4 km one way",
    description: "This crushed-gravel trail branches off the riverside path near the Rundle Plant and climbs about 110 m through forested switchbacks to the Canmore Nordic Centre.",
    href: "https://albertaparks.ca/parks/kananaskis/kananaskis-country/advisories-public-safety/trail-reports/canmore-and-area/rocky-mountain-legacy/",
    linkLabel: "Alberta Parks trail information",
  },
  {
    id: "threeSistersLegacyConnector",
    name: "Three Sisters Drive · Legacy Trail Connector",
    length: "About 100 m",
    description: "This short section of Narnia links the north end of Three Sisters Drive to the Legacy Trail switchbacks.",
    connector: true,
    href: "https://www.openstreetmap.org/way/999991502",
    linkLabel: "View on OpenStreetMap",
  },
  {
    id: "westCanmoreBow",
    name: "West Canmore Bow River Trail",
    length: "About 2.9 km one way",
    description: "From Engine Bridge, follow the Bow River and its side channels along the back of the Larch neighbourhood. The path stays along the residential edge around Larch Island and finishes by the Canmore Golf & Curling Club grounds.",
    href: "https://canmorealberta.com/canmore-stories/larch-loop",
    linkLabel: "Larch Loop route guide",
  },
  {
    id: "powerhouse",
    name: "Regional Path · Powerhouse to Bow River",
    length: "545 m",
    description: "A short gravel connector from the old powerhouse to Engine Bridge on the Bow River.",
    href: "https://www.trailforks.com/trails/regional-path-powerhouse-to-bow-river/",
  },
  {
    id: "spur",
    name: "Bow Bridge / Spur Line",
    length: "628 m",
    description: "A gravel path on the west bank that connects the Bow River pedestrian bridge to the route toward Engine Bridge.",
    href: "https://www.trailforks.com/trails/bow-bridge--spur-line/",
  },
  {
    id: "threeSisters",
    name: "Three Sisters Pathway",
    length: "About 6.8 km one way from the lodge to Market Bistro",
    description: "Cross the pedestrian bridge and follow the 954 m riverside section. From there, it’s about 5.4 km via the West Bow River Pathway and local streets to Market Bistro in Three Sisters. Stop for lunch, then bike back the same way. The mountain views change so much in the other direction that the ride back feels like a different trail.",
    href: "https://www.canmore.ca/your-community/recreation/trails-and-pathways/cycling-trails",
    linkLabel: "Canmore cycling trails",
    relatedLink: {
      label: "Market Bistro on Google Maps",
      href: "https://www.google.com/maps/search/?api=1&query=Market+Bistro%2C+75+Dyrgas+Gate%2C+Canmore&query_place_id=ChIJsWEdrkDEcFMRGg3j7D6rYBM",
    },
  },
];

export { geometry as trailGeometry };
