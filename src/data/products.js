export const BRAND = {
  name: 'SOLÉA',
  tagline: 'Cold-Pressed Valencia Citrus',
  email: 'hello@soleapress.com',
  phone: '+34 960 412 880',
  address: 'Camino del Naranjal 18, 46024 Valencia, Spain',
  instagram: 'https://instagram.com',
  youtube: 'https://youtube.com',
  twitter: 'https://x.com',
};

export const NAV_LINKS = [
  { label: 'Experience', href: '#reveal' },
  { label: 'Ingredients', href: '#ingredients' },
  { label: 'Why Soléa', href: '#why-us' },
  { label: 'Collection', href: '#showcase' },
  { label: 'Story', href: '#story' },
];

export const SCROLL_STAGES = [
  {
    id: 'emergence',
    index: '01',
    kicker: 'THE SILHOUETTE',
    title: 'Carved in Amber Light',
    copy: 'Heavy flint glass chilled to 2°C, holding the exact luminosity of dawn-picked Valencia oranges.',
    range: [0.02, 0.18],
  },
  {
    id: 'elevation',
    index: '02',
    kicker: 'THE VESSEL',
    title: 'Zero Additives. Pure Suspension.',
    copy: 'Every curve is engineered to protect delicate citrus aromatics and refract natural golden light.',
    range: [0.22, 0.36],
  },
  {
    id: 'unscrew',
    index: '03',
    kicker: 'THE SEAL',
    title: 'Precision Twist Release',
    copy: 'Ribbed brushed aluminum lifted straight off cold-formed glass threads — preserving first-press freshness.',
    range: [0.40, 0.56],
  },
  {
    id: 'ignition',
    index: '04',
    kicker: 'THE LAUNCH',
    title: 'Pressure & Brightness',
    copy: 'No pasteurization. No concentrate. Just unbridled orchard energy suspended at the moment of opening.',
    range: [0.58, 0.72],
  },
  {
    id: 'eruption',
    index: '05',
    kicker: 'THE CROWN',
    title: 'Silk-Spun Citrus Halo',
    copy: 'A luminous splash of unfiltered pulp and golden nectar bursting upward in razor-sharp motion.',
    range: [0.74, 0.87],
  },
  {
    id: 'orbit',
    index: '06',
    kicker: 'THE ESSENCE',
    title: 'Sun-Ripened Orbit',
    copy: 'Six whole Valencia oranges per bottle — balanced acidity, honeyed mid-palate, crystalline finish.',
    range: [0.89, 1.0],
  },
];

export const TASTING_NOTES = [
  {
    id: 'valencia',
    label: 'Late-Harvest Valencia',
    detail: 'Picked between March and June at 12.4° Brix for peak natural sweetness and vibrant perfume.',
    stat: '12.4°',
    statLabel: 'Natural Brix',
  },
  {
    id: 'coldpress',
    label: 'Hydraulic Cold-Press',
    detail: 'Pressed within 6 hours of picking under 4,000 PSI without blades or heat, keeping vitamin C intact.',
    stat: '2°C',
    statLabel: 'Press Temp',
  },
  {
    id: 'unfiltered',
    label: 'Living Citrus Pulp',
    detail: 'Gently strained to retain silky micro-pulp and essential peel oils for layered texture.',
    stat: '0g',
    statLabel: 'Added Sugar',
  },
  {
    id: 'singleorigin',
    label: 'Single-Grove Origin',
    detail: 'Sourced from coastal limestone orchards east of Valencia kissed by Mediterranean breeze.',
    stat: '6',
    statLabel: 'Oranges / 500ml',
  },
];

export const WHY_FEATURES = [
  {
    id: 'fresh',
    icon: 'Sun',
    title: '100% Fresh Orange Juice',
    description:
      'Never from concentrate, never flash-pasteurized. Every drop comes straight from whole sun-ripened Valencia fruit.',
    metric: '100%',
    metricLabel: 'Whole Fruit',
  },
  {
    id: 'natural',
    icon: 'Leaf',
    title: 'Natural Ingredients',
    description:
      'A single-word ingredient list: oranges. Nothing hidden, nothing diluted, nothing engineered in a lab.',
    metric: '1',
    metricLabel: 'Ingredient',
  },
  {
    id: 'nocolor',
    icon: 'Droplets',
    title: 'No Artificial Colours',
    description:
      'That glowing molten amber hue belongs solely to beta-carotene and natural citrus pigments at peak harvest.',
    metric: '0',
    metricLabel: 'Synthetics',
  },
  {
    id: 'taste',
    icon: 'Sparkles',
    title: 'Refreshing Taste',
    description:
      'Crisp floral aromatics open into velvet sweetness and a clean zesty finish that wakes the entire palate.',
    metric: '6 hrs',
    metricLabel: 'Pick to Bottle',
  },
];

export const PROOF_STATS = [
  { value: 6, suffix: '', label: 'Valencia oranges in every 500ml' },
  { value: 0, suffix: 'g', label: 'Refined sugars or preservatives' },
  { value: 2, suffix: '°C', label: 'Continuous cold-chain pressing' },
  { value: 100, suffix: '%', label: 'Recyclable flint glass vessels' },
];

export const PRODUCTS = [
  {
    id: 'shot-250',
    name: 'Morning Shot',
    volume: '250 ML',
    subtitle: 'Single-serve cold-pressed vitality',
    price: 5.5,
    image: '/images/showcase-250.jpg',
    badge: 'Daily Ritual',
    oranges: '3 Valencia Oranges',
    servings: '1 Serving',
    description:
      'Precision-sized for early starts and travel bags. Sealed in heavy flint glass with our brushed aluminum screw cap.',
    nutrition: [
      { label: 'Energy', value: '110 kcal' },
      { label: 'Natural Sugars', value: '21 g' },
      { label: 'Vitamin C', value: '124 mg (138% DV)' },
      { label: 'Potassium', value: '450 mg' },
      { label: 'Added Sugar', value: '0 g' },
    ],
    origin: 'Alzira Coastal Grove, Valencia',
    shelfLife: 'Keep chilled (2–4°C) · Enjoy within 5 days of opening',
  },
  {
    id: 'classic-500',
    name: 'Signature Press',
    volume: '500 ML',
    subtitle: 'Our flagship cold-pressed vessel',
    price: 9.0,
    image: '/images/showcase-500.jpg',
    badge: 'Most Loved',
    oranges: '6 Valencia Oranges',
    servings: '2 Servings',
    featured: true,
    description:
      'The iconic bottle from our film — luminous golden juice, delicate micro-pulp, and balanced blossom acidity.',
    nutrition: [
      { label: 'Energy', value: '220 kcal' },
      { label: 'Natural Sugars', value: '42 g' },
      { label: 'Vitamin C', value: '248 mg (275% DV)' },
      { label: 'Potassium', value: '900 mg' },
      { label: 'Added Sugar', value: '0 g' },
    ],
    origin: 'Cullera & Alzira Estates, Valencia',
    shelfLife: 'Keep chilled (2–4°C) · Enjoy within 5 days of opening',
  },
  {
    id: 'carafe-1000',
    name: 'Table Carafe',
    volume: '1 L',
    subtitle: 'Designed for slow weekend tables',
    price: 16.0,
    image: '/images/showcase-1000.jpg',
    badge: 'Share Size',
    oranges: '12 Valencia Oranges',
    servings: '4 Servings',
    description:
      'A tall sculptural decanter crafted to live at the center of brunch tables, pouring radiant sunlight glass after glass.',
    nutrition: [
      { label: 'Energy', value: '440 kcal' },
      { label: 'Natural Sugars', value: '84 g' },
      { label: 'Vitamin C', value: '496 mg (550% DV)' },
      { label: 'Potassium', value: '1,800 mg' },
      { label: 'Added Sugar', value: '0 g' },
    ],
    origin: 'Single-Estate Reserve, Valencia',
    shelfLife: 'Keep chilled (2–4°C) · Enjoy within 4 days of opening',
  },
];

export const HARVEST_TIMELINE = [
  {
    time: '05:00',
    title: 'Dawn Harvest',
    detail: 'Fruit is hand-clipped while orchard air is cool to preserve peak volatile peel oils.',
  },
  {
    time: '08:00',
    title: 'Spring-Water Rinse',
    detail: 'Whole oranges pass through chilled mineral mist baths without wax or harsh brushing.',
  },
  {
    time: '11:00',
    title: 'Cold Hydraulic Press',
    detail: 'Slow-pressed at 2°C under gentle stone-grade pressure for silk texture and zero bitterness.',
  },
  {
    time: '14:00',
    title: 'Sealed in Glass',
    detail: 'Immediately bottled in recyclable flint glass, crowned with brushed aluminum, and shipped cold.',
  },
];
