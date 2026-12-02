import { lodgeContact } from "@/lib/content/contact";

export type Coordinates = readonly [longitude: number, latitude: number];

export type Place = {
  id: number;
  name: string;
  address: string;
  coordinates: Coordinates;
  walkingMetres: number;
  detail: string;
  drive?: { minutes: string; coordinates: Coordinates };
  website?: string;
};

type PlaceGroup = {
  title: string;
  places: readonly Place[];
};

export const lodgeCoordinates: Coordinates = lodgeContact.coordinates;
export const lodgeGoogleMapsHref = `https://www.google.com/maps/search/?api=1&query=${lodgeCoordinates[1]},${lodgeCoordinates[0]}`;

// Walking distances use Valhalla pedestrian routes from the lodge's Mallard Alley access.
const diningGroup: PlaceGroup = {
  title: "Cafés, Drinks & Restaurants",
  places: [
    { id: 1, name: "Harvest Cafe", address: "2–718 10 Street", coordinates: [-115.3594654, 51.0907479], walkingMetres: 143, detail: "A homey breakfast and lunch café with eggs and breakfast panini all day, plus house-made soups and baked treats. Dogs are welcome on the mountain-view patio.", website: "https://harvestcafe.ca/" },
    { id: 2, name: "Communitea Cafe", address: "117–1001 6 Avenue", coordinates: [-115.358615, 51.090355], walkingMetres: 85, detail: "A lively downtown gathering spot for breakfast, lunch, loose-leaf tea and live music. The kitchen uses local ingredients where it can, with plenty of vegan, vegetarian and gluten-friendly options.", website: "https://www.thecommunitea.com/" },
    { id: 3, name: "Marra’s Way Sushi", address: "103–1000 6 Avenue", coordinates: [-115.3582053, 51.0903215], walkingMetres: 88, detail: "A small, family-run sushi shop that's been in Canmore for years. Come for a casual lunch or dinner of sushi rolls, teriyaki or a poke bowl." },
    { id: 4, name: "One98eight Restaurant", address: "102–1000 6 Avenue", coordinates: [-115.3582404, 51.0902122], walkingMetres: 101, detail: "Chef-owner Anand Kelkar runs this small neighbourhood restaurant just off Main Street. The menu ranges from breakfast burritos and duck confit hash to lamb shank risotto.", website: "https://one98eight.ca/hours-and-location" },
    { id: 5, name: "Sauvage", address: "633 10 Street", coordinates: [-115.3579303, 51.0901447], walkingMetres: 151, detail: "Sauvage serves dinner in a historic house tucked off Main Street. Book a seasonal six-course tasting menu with Canadian wine pairings, or order à la carte.", website: "https://www.sauvagecanmore.com/" },
    { id: 6, name: "Tavern 1883", address: "709 9 Street", coordinates: [-115.3591125, 51.0901987], walkingMetres: 177, detail: "This neighbourhood tavern keeps things casual, with pub food, pints and nights like drag bingo. Families are welcome earlier in the evening.", website: "https://tavern1883.com/" },
    { id: 7, name: "Where the Buffalo Roam", address: "2–626 Main Street", coordinates: [-115.3575035, 51.0893422], walkingMetres: 268, detail: "A small Main Street saloon where cocktails take the lead. The bar pours drinks made with local and hard-to-find spirits, and the kitchen serves everything from snacks for the table to steak frites. Seating is first come, first served.", website: "https://www.canmoresaloon.ca/" },
    { id: 8, name: "Rocky Mountain Flatbread Co.", address: "1–838 10 Street", coordinates: [-115.3630924, 51.0907153], walkingMetres: 438, detail: "You can watch the pizzas go into the wood-fired oven from your table. This family-friendly spot also serves handmade pasta and local craft beer, with vegan and gluten-friendly choices on the menu.", website: "https://www.rockymountainflatbread.ca/locations/canmore/" },
    { id: 9, name: "Ramen Arashi", address: "105–1000 7 Avenue", coordinates: [-115.3612579, 51.0901345], walkingMetres: 317, detail: "Ramen Arashi started in Banff and serves regional Japanese ramen at its 7 Avenue shop. The menu includes pork-bone tonkotsu, soy-based shoyu and black sesame tan tan.", website: "https://www.ramenarashi.ca/locations/view/" },
    { id: 10, name: "Fergus & Bix", address: "101–733 Main Street", coordinates: [-115.3603479, 51.0890802], walkingMetres: 351, detail: "A Main Street restaurant and beer market with Canmore breweries like Sheepdog and Grizzly Paw on tap. The kitchen serves prime-rib burgers and Alberta beef dip alongside smaller plates like bánh mì sliders. Seating is 18+ from 3 p.m.", website: "https://fergusandbix.com/" },
    { id: 21, name: "Rocky Mountain Bagel Co.", address: "102–830 Main Street", coordinates: [-115.3626568, 51.0893464], walkingMetres: 514, detail: "The bagels are baked daily in Canmore. Have one with a spread or as a breakfast sandwich at the Main Street café, or grab a bag to take back to the lodge.", website: "https://thebagel.ca/" },
    { id: 22, name: "Eclipse Coffee Roasters", address: "817 Main Street", coordinates: [-115.3619924, 51.0890193], walkingMetres: 454, detail: "The downtown café of a Canmore specialty roaster has a fireplace inside and mountain views from the patio. Stop for a pour-over or take home a bag of beans.", website: "https://eclipsecoffeeroasters.com/pages/locations" },
    { id: 47, name: "Beamer’s Coffee Bar", address: "120–737 7 Avenue", coordinates: [-115.3607355, 51.0887654], walkingMetres: 430, detail: "Beamer's has been serving coffee in Canmore since 1994. Its 7 Avenue shop pours espresso drinks and coffee made with Beamer's own line of beans.", website: "https://www.beamerscoffee.ca/" },
    { id: 30, name: "JK Bakery Café", address: "121–1000 7 Avenue", coordinates: [-115.3612348, 51.0902232], walkingMetres: 287, detail: "This family bakery makes its bread and pastries from scratch. At the downtown café across from the Civic Centre, you can sit down for lunch or pick up something from the bakery case.", website: "https://jkbakery.ca/pages/contact-us" },
    { id: 33, name: "The Scoopin’ Moose", address: "722 Main Street", coordinates: [-115.3598308, 51.0893378], walkingMetres: 305, detail: "A walk-up ice cream shop on Main Street for a waffle cone, sundae or milkshake.", website: "https://www.facebook.com/ScoopinMoose/" },
    { id: 34, name: "Old School Bus Ice Cream", address: "725 10 Street", coordinates: [-115.3600419, 51.0903053], walkingMetres: 193, detail: "A seasonal ice cream stand on 10 Street that serves classic scoops out of a converted yellow school bus.", website: "https://www.facebook.com/people/Old-School-Bus-Ice-Cream/100063489856062/" },
    { id: 38, name: "The Drake Restaurant & Bar", address: "909 Railway Avenue", coordinates: [-115.3547783, 51.0896564], walkingMetres: 425, detail: "The Drake serves pub food and has plenty going on after dinner. Check its calendar for live bands, trivia or karaoke.", website: "https://www.drakecanmore.ca/" },
    { id: 39, name: "Rose & Crown", address: "749 Railway Avenue", coordinates: [-115.3540326, 51.0893521], walkingMetres: 485, detail: "A longtime Canmore pub with a big patio beside the creek and mountain views from your table. Inside, the pub hosts live music and jam nights.", website: "https://www.therosecanmore.com/" },
    { id: 48, name: "Georgetown Inn Pub", address: "1101 Bow Valley Trail", coordinates: [-115.3500927, 51.0907414], walkingMetres: 905, detail: "An English-style pub inside the Georgetown Inn, known for its fish and chips. Sit by the wood fireplace indoors or grab a table by a fire pit on the patio.", website: "https://www.georgetowninn.ca/georgetown_dining.htm" },
    { id: 40, name: "Kain Tayo", address: "725 9 Street", coordinates: [-115.3600019, 51.0902057], walkingMetres: 205, detail: "Look for the door off the alley. Chef Christian Agir serves street food from around the world in this small, relaxed dining room. Expect Filipino flavours alongside dishes like the house sukiyaki fries.", website: "https://www.kaintayocanmore.com/" },
    { id: 41, name: "Mumbai Local Indian Cuisine", address: "101–837 Main Street", coordinates: [-115.3628608, 51.0890861], walkingMetres: 515, detail: "Mumbai-inspired street snacks, tandoor dishes and curries on Main Street, with a dedicated vegetarian section on the menu.", website: "https://www.mumbailocalcanmore.ca/" },
    { id: 42, name: "Mountain Juice Café", address: "105B–837 Main Street", coordinates: [-115.3631233, 51.0888499], walkingMetres: 590, detail: "A juice bar for fresh-pressed juice and made-to-order smoothies, with dairy-free choices and add-ins if you want them. You can get a latte here, too.", website: "https://www.mountainjuicecafe.com/" },
    { id: 43, name: "Bridgette Bar", address: "1030 Spring Creek Drive", coordinates: [-115.3481733, 51.0837786], walkingMetres: 1301, detail: "A restaurant and cocktail bar in Spring Creek where you can order pizzas and larger plates to share. Children are welcome in the dining room, and the lounge is 18+.", website: "https://www.bridgettebar.com/canmore" },
    { id: 44, name: "Gaucho Brazilian BBQ", address: "629 Main Street", coordinates: [-115.3577201, 51.0890052], walkingMetres: 264, detail: "At this Brazilian barbecue, servers bring skewers to the table and carve grilled meats onto your plate. Sides and salads come with the all-you-can-eat rodízio meal.", website: "https://www.brazilianbbq.ca/" },
  ],
};

// Drive times are rounded from Valhalla and OSRM routes to each destination's parking access.
const entertainmentGroup: PlaceGroup = {
  title: "Entertainment",
  places: [
    { id: 11, name: "artsPlace", address: "950 8 Avenue", coordinates: [-115.3623888, 51.0898854], walkingMetres: 411, detail: "Canmore's community arts centre is a place to catch a live show or a film, or spend an afternoon making something in a hands-on art class.", website: "https://artsplacecanmore.com/contact" },
    { id: 12, name: "Canmore Museum & Geoscience Centre", address: "902B 7 Avenue", coordinates: [-115.3599335, 51.0898917], walkingMetres: 246, detail: "A small downtown museum that explores Canmore's coal-mining past and the geology of the Bow Valley through local objects, photos and rock specimens.", website: "https://www.canmoremuseum.com/canmore-museum/" },
    { id: 13, name: "Quarry Lake Park", address: "Spray Lakes Road", coordinates: [-115.3729024, 51.0757912], walkingMetres: 3042, drive: { minutes: "5–7", coordinates: [-115.373825, 51.077907] }, detail: "A former quarry turned mountain lake, with walking trails and views of Ha Ling and the Rundle Range. It's a popular spot for a picnic or a summer swim. The separate off-leash dog park is worth a visit for the mountain views alone.", website: "https://www.canmore.ca/your-community/recreation/outdoor-recreation/parks-playgrounds-sport-fields" },
    { id: 14, name: "Canmore Nordic Centre", address: "1988 Olympic Way", coordinates: [-115.3854395, 51.0902037], walkingMetres: 3550, drive: { minutes: "6–9", coordinates: [-115.385186, 51.090317] }, detail: "The 1988 Olympic venue still grooms trails for cross-country skiing and hosts biathlon. In summer, ride forested singletrack or practise at the mountain bike skills park.", website: "https://www.albertaparks.ca/parks/kananaskis/canmore-nordic-centre-pp/" },
    { id: 46, name: "Grassi Lakes", address: "Grassi Lakes Day Use Area, Spray Lakes Road", coordinates: [-115.394091, 51.081495], walkingMetres: 4832, drive: { minutes: "10–12", coordinates: [-115.394091, 51.081495] }, detail: "Two small mountain lakes above Canmore. From the day-use parking area, choose the gentler Upper Trail or the steeper Interpretive Trail when open.", website: "https://www.albertaparks.ca/parks/kananaskis/canmore-nordic-centre-pp/park-facilities/day-use/grassi-lakes/" },
    { id: 15, name: "Riverside Park", address: "River Road", coordinates: [-115.3649138, 51.0876821], walkingMetres: 849, detail: "Bring a picnic to the grass by the Bow River, or pause here on a riverside walk. You can see Ha Ling and the Three Sisters from the park.", website: "https://www.canmore.ca/your-community/recreation/outdoor-recreation/parks-playgrounds-sport-fields" },
    { id: 23, name: "Snowy Owl Sled Dog Tours", address: "109–829 10 Street", coordinates: [-115.3627857, 51.0903616], walkingMetres: 375, detail: "The downtown booking office for guided winter dog-sled tours and summer dog-cart outings in the Bow Valley and Kananaskis.", website: "https://www.snowyowltours.com/contact/" },
    { id: 35, name: "Elevation Place", address: "700 Railway Avenue", coordinates: [-115.3510984, 51.0890066], walkingMetres: 766, detail: "Spend a rainy afternoon at the indoor pool or climbing gym. The same building houses a fitness centre and the public library.", website: "https://www.canmore.ca/your-community/recreation/indoor-recreation" },
  ],
};

const outdoorGearGroup: PlaceGroup = {
  title: "Outdoor Gear, Skis, Snowboards & Bikes",
  places: [
    { id: 17, name: "Gear Up", address: "1302 Bow Valley Trail", coordinates: [-115.3522363, 51.0917171], walkingMetres: 651, detail: "Gear Up rents e-bikes and backcountry gear, including touring skis and avalanche equipment. The workshop also does stone-grind tunes for skis and snowboards.", website: "https://gearupsport.com/" },
    { id: 24, name: "Valhalla Pure Outfitters", address: "726 Main Street", coordinates: [-115.3599328, 51.089398], walkingMetres: 311, detail: "This Main Street outfitter carries hiking boots, technical layers and packs for days in the mountains, along with tents and other camping gear.", website: "https://vpo.ca/stores/vpo-canmore" },
    { id: 25, name: "Sports Experts", address: "100–1080 Railway Avenue", coordinates: [-115.3559181, 51.0915883], walkingMetres: 343, detail: "Pick up athletic shoes, clothing and gear for a range of sports. The service counter sharpens skates, tunes skis and repairs bikes.", website: "https://www.sportsexperts.ca/en-CA/stores/s-sports-experts-canmore/792" },
    { id: 31, name: "Vertical Addiction", address: "1300 Railway Avenue", coordinates: [-115.3582537, 51.093656], walkingMetres: 616, detail: "A specialist shop for climbing, mountaineering and ski touring. The staff can help you choose gear for your plans or fit your ski boots.", website: "https://vertical-addiction.com/pages/contact-us" },
    { id: 32, name: "SkiUphill | RunUphill", address: "4C–906 Bow Valley Trail", coordinates: [-115.3499259, 51.089592], walkingMetres: 964, detail: "This shop specializes in backcountry skiing and trail running. Come in to try on trail shoes or get touring boots fitted.", website: "https://skiuphill.ca/pages/stores/rockies" },
    { id: 16, name: "Sports Garage", address: "125B–1 Industrial Place", coordinates: [-115.3610324, 51.0978673], walkingMetres: 1291, detail: "Browse new and consigned sports and outdoor gear in the same shop. Sports Garage also tunes skis and snowboards and rents e-bikes seasonally.", website: "https://sportsgarage.ca/" },
    { id: 36, name: "Canadian Tire", address: "1110 Gateway Avenue", coordinates: [-115.3550534, 51.0927508], walkingMetres: 505, detail: "A larger store for camping gear and everyday supplies. Pick up a cooler or camp cookware alongside hardware, sporting goods and automotive supplies.", website: "https://www.canadiantire.ca/en/store-details/ab/canmore-ab-469.html" },
    { id: 26, name: "Rebound Cycle", address: "902 Main Street", coordinates: [-115.3637388, 51.0894036], walkingMetres: 570, detail: "Rebound rents hybrid bikes for riding around town, mountain bikes for the trails and electric versions of both. The shop also carries parts and does repairs.", website: "https://www.reboundcycle.com/rentals/rentals-pg205.htm" },
    { id: 27, name: "Pedego Electric Bikes", address: "100–1350 Railway Avenue", coordinates: [-115.3573965, 51.0940507], walkingMetres: 687, detail: "Pedego is an electric-bike shop where you can rent one for a ride around Canmore, shop for your own or bring a bike in for service.", website: "https://pedegoelectricbikes.ca/pedego_dealers/pedego-canmore/" },
  ],
};

const groceryGroup: PlaceGroup = {
  title: "Grocery & Pharmacy",
  places: [
    { id: 18, name: "Save-On-Foods", address: "2–950 Railway Avenue", coordinates: [-115.3539761, 51.0911784], walkingMetres: 431, detail: "Pick up fresh produce and something from the deli for an easy meal at the lodge. This full-size supermarket also has an in-store pharmacy.", website: "https://www.saveonfoods.com/sm/pickup/rsid/2244/store" },
    { id: 19, name: "Safeway", address: "1200 Railway Avenue", coordinates: [-115.356301, 51.0936177], walkingMetres: 616, detail: "Safeway has a bakery and prepared meals alongside the usual grocery aisles. There's an in-store pharmacy, too.", website: "https://www.safeway.ca/stores/safeway-canmore" },
    { id: 20, name: "Rusticana Grocery", address: "2–801 Main Street", coordinates: [-115.3610834, 51.0890623], walkingMetres: 390, detail: "This little Main Street grocer stocks local products, fresh produce, artisan bread and deli fare. Pick up picnic supplies or a frozen dinner to heat up at the lodge." },
    { id: 28, name: "Quikieh Asian Grocery", address: "5A–1306 Bow Valley Trail", coordinates: [-115.35292, 51.09226], walkingMetres: 632, detail: "A small Asian grocery with an emphasis on Filipino pantry staples. Look here for noodles, sauces and snacks." },
    { id: 45, name: "Nutters Everyday Naturals", address: "900 Railway Avenue", coordinates: [-115.3539583, 51.0903777], walkingMetres: 454, detail: "A specialty grocery and health food shop for natural foods, bulk pantry staples and supplements.", website: "https://www.nutters.com/stores" },
    { id: 37, name: "Shoppers Drug Mart", address: "933 Railway Avenue", coordinates: [-115.35574268, 51.09036622], walkingMetres: 311, detail: "A pharmacy and drugstore on Railway Avenue for prescriptions, toiletries and everyday supplies.", website: "https://www.shoppersdrugmart.ca/en/stores/2332-shoppers-drug-mart-canmore/" },
  ],
};

const hospital: Place = { id: 29, name: "Canmore General Hospital", address: "1100 Hospital Place", coordinates: [-115.3505167, 51.0930793], walkingMetres: 757, detail: "About 9 min on foot", website: "https://www.albertahealthservices.ca/findhealth/facility.aspx?id=1000951" };

export const directoryGroups = [diningGroup, entertainmentGroup, outdoorGearGroup, groceryGroup];

export const places = [...directoryGroups.flatMap((group) => group.places), hospital];

// An equirectangular projection is sufficient for this view of Canmore.
export const longitudeScale = Math.cos(lodgeCoordinates[1] * Math.PI / 180);

export function getDirections(destination: Coordinates | string, travelMode: "walking" | "driving") {
  const destinationParam = typeof destination === "string"
    ? encodeURIComponent(destination)
    : `${destination[1]},${destination[0]}`;
  const url = `https://www.google.com/maps/dir/?api=1&destination=${destinationParam}`;
  const [lodgeLongitude, lodgeLatitude] = lodgeCoordinates;
  return `${url}&origin=${lodgeLatitude},${lodgeLongitude}&travelmode=${travelMode}`;
}
