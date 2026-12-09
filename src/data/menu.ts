import { MenuItem } from '../types';

export const HERO_IMAGE = '/src/assets/images/hero_bakery_counter_1796362896749.jpg';

export const MENU_ITEMS: MenuItem[] = [
  // Featured Photo Showcase — Bakery
  {
    id: 'cultured-butter-croissant',
    name: 'Cultured Butter Croissant',
    category: 'viennoiserie',
    categoryLabel: 'Viennoiserie',
    price: 5.25,
    description:
      'Three-day laminated dough folded with Normandy cultured butter for a shatteringly crisp honeycombed crumb.',
    ingredients: 'Organic bread flour, Normandy cultured butter, wildflower milk, sea salt',
    allergens: 'Wheat, Dairy',
    image: '/src/assets/images/menu_butter_croissant_1796362897594.jpg',
    featured: true,
    tag: 'Morning Favorite',
    options: {
      label: 'Selection',
      choices: [
        { name: 'Classic Butter Croissant', priceDelta: 0 },
        { name: 'Croissant + Cardamom Knot Duo', priceDelta: 4.5 },
      ],
    },
  },
  {
    id: 'heritage-country-sourdough',
    name: 'Heritage Country Boule',
    category: 'sourdough',
    categoryLabel: 'Sourdough',
    price: 9.5,
    description:
      '24-hour cold-fermented country loaf made with stone-milled Red Fife wheat, dark rye, and wild house levain.',
    ingredients: 'Stone-milled Red Fife flour, organic whole rye, filtered water, flaky sea salt',
    allergens: 'Wheat',
    image: '/src/assets/images/menu_country_sourdough_1796362897221.jpg',
    featured: true,
    tag: '8:30 AM Bake',
    options: {
      label: 'Preparation',
      choices: [
        { name: 'Whole Loaf (Unsliced)', priceDelta: 0 },
        { name: 'Whole Loaf (Thick Sliced)', priceDelta: 0 },
        { name: 'Half Loaf', priceDelta: -4.25 },
      ],
    },
  },
  {
    id: 'fig-almond-frangipane-tart',
    name: 'Black Mission Fig & Almond Tart',
    category: 'viennoiserie',
    categoryLabel: 'Patisserie',
    price: 7.5,
    description:
      'Toasted Marcona almond frangipane baked in crisp pâte sucrée, finished with fresh figs and lemon thyme.',
    ingredients: 'Almond meal, cultured butter, organic eggs, Black Mission figs, thyme',
    allergens: 'Wheat, Dairy, Tree Nuts, Eggs',
    image: '/src/assets/images/menu_almond_galette_1796362898334.jpg',
    featured: true,
    tag: 'Seasonal',
  },

  // Featured Photo Showcase — Espresso & Tea Bar
  {
    id: 'double-cortado',
    name: 'Double Espresso Cortado',
    category: 'coffee',
    categoryLabel: 'Espresso Bar',
    price: 4.75,
    description:
      'Equal parts washed Ethiopian double ristretto and silky steamed local dairy with notes of bergamot and cacao.',
    ingredients: 'Single-origin espresso, local pasture-raised milk',
    image: '/src/assets/images/menu_espresso_cortado_1796362898189.jpg',
    featured: true,
    options: {
      label: 'Milk',
      choices: [
        { name: 'Whole Pasture Milk', priceDelta: 0 },
        { name: 'Barista Oat Milk', priceDelta: 0.75 },
        { name: 'House Almond Milk', priceDelta: 0.75 },
      ],
    },
  },
  {
    id: 'uji-ceremonial-matcha',
    name: 'Uji Ceremonial Iced Matcha',
    category: 'coffee',
    categoryLabel: 'Tea & Matcha',
    price: 6.25,
    description:
      'First-harvest stone-ground Uji green tea hand-whisked to order and poured over crystal ice and cold oat milk.',
    ingredients: 'First-harvest Uji matcha, filtered water, chilled milk',
    image: '/src/assets/images/menu_matcha_latte_1796362897992.jpg',
    featured: true,
    options: {
      label: 'Milk & Temperature',
      choices: [
        { name: 'Iced with Oat Milk', priceDelta: 0 },
        { name: 'Iced with Whole Milk', priceDelta: 0 },
        { name: 'Hot with Oat Milk', priceDelta: 0 },
      ],
    },
  },

  // Daily Ledger Items (Typographic Menu)
  {
    id: 'cardamom-braided-knot',
    name: 'Swedish Cardamom Knot',
    category: 'viennoiserie',
    categoryLabel: 'Viennoiserie',
    price: 5.5,
    description: 'Brioche dough braided with freshly mortared green cardamom seeds and pearl sugar.',
    ingredients: 'Brioche dough, green cardamom, vanilla bean, pearl sugar',
    allergens: 'Wheat, Dairy, Eggs',
  },
  {
    id: 'pain-au-chocolat',
    name: 'Valrhona Pain au Chocolat',
    category: 'viennoiserie',
    categoryLabel: 'Viennoiserie',
    price: 5.75,
    description: 'Flaky laminated pastry wrapped around two batons of 70% Guanaja dark chocolate.',
    ingredients: 'Laminated pastry, Normandy butter, 70% dark chocolate',
    allergens: 'Wheat, Dairy, Soy',
  },
  {
    id: 'brown-butter-kouign-amann',
    name: 'Sea Salt Kouign-Amann',
    category: 'viennoiserie',
    categoryLabel: 'Viennoiserie',
    price: 5.75,
    description: 'Caramelized Breton pastry folded with brown butter, organic cane sugar, and Maldon salt.',
    ingredients: 'Bread flour, brown butter, organic sugar, Maldon sea salt',
    allergens: 'Wheat, Dairy',
  },
  {
    id: 'seeded-nordic-rye',
    name: 'Seeded Nordic Rye Loaf',
    category: 'sourdough',
    categoryLabel: 'Sourdough',
    price: 10.0,
    description: 'Dense, malty dark rye studded with toasted sunflower, flax, pumpkin, and fennel seeds.',
    ingredients: 'Whole dark rye, cracked wheat berries, toasted seeds, dark malt',
    allergens: 'Wheat',
  },
  {
    id: 'rosemary-sea-salt-focaccia',
    name: 'Olive Oil & Rosemary Focaccia',
    category: 'sourdough',
    categoryLabel: 'Sourdough',
    price: 8.5,
    description: 'High-hydration slab baked in cold-pressed olive oil with garden rosemary and flaky salt.',
    ingredients: 'High-extraction flour, extra virgin olive oil, rosemary, sea salt',
    allergens: 'Wheat',
  },
  {
    id: 'baguette-de-tradition',
    name: 'Baguette de Tradition',
    category: 'sourdough',
    categoryLabel: 'Sourdough',
    price: 4.75,
    description: 'Crisp golden crust and creamy open interior fermented slowly with liquid poolish.',
    ingredients: 'French T65 flour, water, wild starter, sea salt',
    allergens: 'Wheat',
  },
  {
    id: 'hand-poured-filter',
    name: 'Single-Origin Pour Over',
    category: 'coffee',
    categoryLabel: 'Espresso Bar',
    price: 5.5,
    description: 'Brewed cleanly through V60 filter. Currently pouring Huila Pink Bourbon — white peach & honey.',
    ingredients: 'Rotating single-origin whole bean coffee, remineralized water',
    options: {
      label: 'Temperature',
      choices: [
        { name: 'Hot (10 oz)', priceDelta: 0 },
        { name: 'Flash Chilled over Ice (12 oz)', priceDelta: 0.5 },
      ],
    },
  },
  {
    id: 'flat-white',
    name: 'Velvet Flat White',
    category: 'coffee',
    categoryLabel: 'Espresso Bar',
    price: 5.25,
    description: 'Double espresso stretched with fine microfoam for a balanced, naturally sweet cup.',
    ingredients: 'House seasonal espresso, milk of choice',
    options: {
      label: 'Milk',
      choices: [
        { name: 'Whole Pasture Milk', priceDelta: 0 },
        { name: 'Barista Oat Milk', priceDelta: 0.75 },
      ],
    },
  },
  {
    id: 'raw-honey-latte',
    name: 'Wildflower Honey & Oat Latte',
    category: 'coffee',
    categoryLabel: 'Espresso Bar',
    price: 6.25,
    description: 'Warm espresso poured over local raw Oregon wildflower honey, cinnamon, and steamed oat milk.',
    ingredients: 'Espresso, raw wildflower honey, oat milk, Ceylon cinnamon',
    options: {
      label: 'Temperature',
      choices: [
        { name: 'Hot (12 oz)', priceDelta: 0 },
        { name: 'Iced (14 oz)', priceDelta: 0.5 },
      ],
    },
  },
];

export const CRAFT_PILLARS = [
  {
    number: '01',
    title: 'Wild Levain Fermentation',
    detail:
      'Every sourdough loaf ferments slowly for twenty-four hours in cool cedar-lined proofing boxes, unlocking complex flavor and gentle digestibility without commercial yeast.',
  },
  {
    number: '02',
    title: 'Stone-Milled Regional Grain',
    detail:
      'We mill organic Red Fife, Khorasan, and dark rye berries within days of mixing so the volatile wheat oils and sweet nutty aroma remain intact in the final crumb.',
  },
  {
    number: '03',
    title: 'Small-Lot Direct Roasting',
    detail:
      'Our espresso and filter coffees are roasted in twelve-kilogram batches each Tuesday, highlighting bright acidity and clean caramelized sweetness without dark-roast bitterness.',
  },
];

export const BAKE_SCHEDULE = [
  { time: '07:00 AM', batch: 'Croissants, Cardamom Knots & Kouign-Amann' },
  { time: '08:30 AM', batch: 'Country Sourdough Boules & Tradition Baguettes' },
  { time: '10:30 AM', batch: 'Seeded Nordic Rye & Seasonal Fig Frangipane Tarts' },
  { time: '11:30 AM', batch: 'Olive Oil Rosemary Focaccia & Tartines' },
];
