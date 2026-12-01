import geometry from "./downtown-parks.json";

const townParks = "https://www.canmore.ca/your-community/recreation/outdoor-recreation/parks-playgrounds-sport-fields";

export const parks = [
  {
    id: "riverside",
    name: "Riverside Park",
    description: "On sunny days, Riverside Park is a favourite spot to meet friends or bring the family. People spread out picnic blankets by the Bow River, play Spikeball, and practise on slacklines with a view of the Three Sisters.",
    href: townParks,
    ...geometry.riverside,
  },
  {
    id: "centennial",
    name: "Centennial Park",
    description: "Centennial Park has a running track, a large outdoor playground, and the Stan Rogers Stage. It hosts the Canmore Highland Games and the Canmore Folk Music Festival, Alberta’s longest-running folk music festival.",
    href: townParks,
    ...geometry.centennial,
  },
  {
    id: "millennium",
    name: "Millennium Park",
    description: "Millennium Park sits beside the Bow River, with fields for soccer, football and other team sports, plus a baseball diamond. The bike skills areas are on the west side.",
    href: townParks,
    ...geometry.millennium,
  },
  {
    id: "pumpTrack",
    name: "Millennium Pump Track",
    description: "Linked rollers and banked turns give riders several lines to try. Use the bumps to build momentum without pedalling.",
    bike: true,
    href: townParks,
    ...geometry.pumpTrack,
  },
  {
    id: "forestSkills",
    name: "Millennium Forest Skills Area",
    description: "Just west of the pump track, wooden skinnies and other balance features wind through the trees.",
    bike: true,
    href: townParks,
    ...geometry.forestSkills,
  },
  {
    id: "kidsForestTrail",
    name: "Millennium Park Kids Bike Trail",
    description: "A new trail in the northwest woods of Millennium Park, designed for young riders on balance bikes and small bicycles.",
    bike: true,
    href: "https://www.canmore.ca/your-government/projects/parks-and-pathways",
    linkLabel: "Town trail project and updates",
    ...geometry.kidsForestTrail,
  },
] as const;
