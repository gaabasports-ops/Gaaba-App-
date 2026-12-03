import type { ColorOption, Spec } from './types';

// ---------------------------------------------------------------------------
// Placeholder content for Gaaba Sport. Everything here is inserted on first
// boot and can be edited, hidden or deleted from the admin dashboard.
// ---------------------------------------------------------------------------

export type SeedProduct = {
  slug: string;
  sku: string;
  name: string;
  subtitle: string;
  description: string;
  category: string;
  price: number;
  sale?: number;
  stock: number;
  sizes: string[];
  colors: ColorOption[];
  image: string;
  badge?: string;
  featured?: boolean;
  isNew?: boolean;
  specs: Spec[];
  delivery?: string;
};

const BLACK: ColorOption = { name: 'Black', hex: '#111111' };
const RED: ColorOption = { name: 'Red', hex: '#E10600' };
const BONE: ColorOption = { name: 'Bone', hex: '#E9E4D8' };
const BLACK_RED: ColorOption = { name: 'Black / Red', hex: '#111111' };
const RED_BLACK: ColorOption = { name: 'Red / Black', hex: '#E10600' };
const BONE_BLACK: ColorOption = { name: 'Bone / Black', hex: '#E9E4D8' };

export const SEED_CATEGORIES = [
  {
    slug: 'boxing-gloves',
    name: 'Boxing Gloves',
    description: 'Fight, training, sparring and bag gloves built around hand safety and clean technique.',
    image: 'seed/products/pro-fight-gloves-1.jpg',
    featured: true,
  },
  {
    slug: 'hand-wraps',
    name: 'Hand Wraps',
    description: 'The first layer of protection. Competition and everyday cotton wraps.',
    image: 'seed/products/hand-wraps-red-1.jpg',
    featured: true,
  },
  {
    slug: 'punching-bags',
    name: 'Punching Bags',
    description: 'Heavy bags, speed bags and double-end bags engineered for real rebound.',
    image: 'seed/products/heavy-bag-1.jpg',
    featured: true,
  },
  {
    slug: 'head-guards',
    name: 'Head Guards',
    description: 'Open-face and face-saver protection that keeps your vision clear.',
    image: 'seed/products/head-guard-black-1.jpg',
    featured: true,
  },
  {
    slug: 'mouth-guards',
    name: 'Mouth Guards',
    description: 'Dual-layer boil-and-bite protection with a breathing channel.',
    image: 'seed/products/mouth-guard-1.jpg',
    featured: false,
  },
  {
    slug: 'apparel',
    name: 'Apparel',
    description: 'Training tees, tanks, hoodies and fight shorts made for daily work.',
    image: 'seed/products/tee-1.jpg',
    featured: true,
  },
  {
    slug: 'shoes',
    name: 'Shoes',
    description: 'High-top support and low-cut speed. Grip that lets you pivot with confidence.',
    image: 'seed/products/shoes-high-1.jpg',
    featured: false,
  },
  {
    slug: 'gym-equipment',
    name: 'Gym Equipment',
    description: 'Ropes, mitts, timers and the tools that turn a space into a gym.',
    image: 'seed/products/focus-mitts-1.jpg',
    featured: true,
  },
  {
    slug: 'accessories',
    name: 'Accessories',
    description: 'Bags, bottles and the small details that keep a fighter organised.',
    image: 'seed/products/gym-bag-1.jpg',
    featured: false,
  },
];

export const SEED_PRODUCTS: SeedProduct[] = [
  {
    slug: 'pro-fight-gloves',
    sku: 'GB-GLV-PRO',
    name: 'Pro Fight Gloves',
    subtitle: 'Competition-grade leather. Built for the night itself.',
    description:
      'Hand-stitched full-grain leather over four layers of high-density shock foam. The wrist cuff locks in on the punch, the attached thumb keeps your hand honest, and the compact fist shape rewards clean technique. Approved for competition and shaped for speed.',
    category: 'boxing-gloves',
    price: 129,
    sale: 109,
    stock: 34,
    sizes: ['10 oz', '12 oz'],
    colors: [BLACK_RED, RED_BLACK],
    image: 'pro-fight-gloves',
    badge: 'Best Seller',
    featured: true,
    isNew: true,
    specs: [
      { label: 'Weight', value: '10 oz / 12 oz' },
      { label: 'Shell', value: 'Full-grain cowhide leather' },
      { label: 'Padding', value: '4-layer high-density shock foam' },
      { label: 'Closure', value: 'Lace-up with hook-and-loop lock' },
      { label: 'Thumb', value: 'Attached safety thumb' },
      { label: 'Use', value: 'Competition · Fight night' },
    ],
    delivery: 'Ships within 24 hours. Free delivery on orders over $150.',
  },
  {
    slug: 'training-gloves',
    sku: 'GB-GLV-TRN',
    name: 'Training Gloves',
    subtitle: 'The glove you reach for six days a week.',
    description:
      'Dense padding that protects your knuckles on the bag, a breathable palm that keeps the interior dry, and a wide wrist strap that never quits. This is the daily driver for bag work, pad rounds and conditioning.',
    category: 'boxing-gloves',
    price: 79,
    stock: 58,
    sizes: ['12 oz', '14 oz', '16 oz'],
    colors: [BLACK, RED],
    image: 'training-gloves',
    badge: 'Everyday',
    featured: true,
    isNew: true,
    specs: [
      { label: 'Weight', value: '12 oz / 14 oz / 16 oz' },
      { label: 'Shell', value: 'Premium synthetic leather' },
      { label: 'Padding', value: '3-layer medium-density foam' },
      { label: 'Closure', value: 'Wide hook-and-loop strap' },
      { label: 'Palm', value: 'Ventilated mesh panel' },
      { label: 'Use', value: 'Bag work · Pads · Conditioning' },
    ],
    delivery: 'Ships within 24 hours. Free delivery on orders over $150.',
  },
  {
    slug: 'sparring-gloves',
    sku: 'GB-GLV-SPR',
    name: 'Sparring Gloves',
    subtitle: 'Extra padding for the rounds that get rough.',
    description:
      'Softened impact foam protects both you and your partner without turning your punches to mush. A rounded knuckle profile spreads contact, and the reinforced cuff holds the wrist through every exchange.',
    category: 'boxing-gloves',
    price: 99,
    stock: 21,
    sizes: ['14 oz', '16 oz'],
    colors: [BONE_BLACK, BLACK],
    image: 'sparring-gloves',
    featured: true,
    specs: [
      { label: 'Weight', value: '14 oz / 16 oz' },
      { label: 'Shell', value: 'Full-grain leather' },
      { label: 'Padding', value: '5-layer soft impact foam' },
      { label: 'Closure', value: 'Hook-and-loop strap' },
      { label: 'Thumb', value: 'Attached safety thumb' },
      { label: 'Use', value: 'Sparring · Partner drills' },
    ],
  },
  {
    slug: 'bag-gloves',
    sku: 'GB-GLV-BAG',
    name: 'Bag Gloves',
    subtitle: 'Stripped back for the heavy bag.',
    description:
      'Compact, light and shaped to throw volume. Reinforced knuckle padding takes the sting out of hard bag rounds while the open cuff keeps your wrists cool in long sessions.',
    category: 'boxing-gloves',
    price: 49,
    stock: 46,
    sizes: ['10 oz', '12 oz'],
    colors: [BLACK_RED],
    image: 'bag-gloves',
    isNew: true,
    specs: [
      { label: 'Weight', value: '10 oz / 12 oz' },
      { label: 'Shell', value: 'Synthetic leather' },
      { label: 'Padding', value: '2-layer firm knuckle foam' },
      { label: 'Closure', value: 'Hook-and-loop strap' },
      { label: 'Use', value: 'Heavy bag · Speed bag' },
    ],
  },
  {
    slug: 'competition-hand-wraps',
    sku: 'GB-WRP-CMP',
    name: 'Competition Hand Wraps 4.5 m',
    subtitle: 'Full-length support that locks the wrist without cutting circulation.',
    description:
      'Competition-length semi-elastic cotton with a thumb loop and a wide hook-and-loop closure. The weave holds tension through hard rounds and washes clean without losing shape.',
    category: 'hand-wraps',
    price: 14,
    stock: 120,
    sizes: ['4.5 m'],
    colors: [RED, BLACK],
    image: 'hand-wraps-red',
    badge: 'Fight Camp',
    featured: true,
    specs: [
      { label: 'Length', value: '4.5 m (180 in)' },
      { label: 'Width', value: '5 cm' },
      { label: 'Material', value: 'Semi-elastic cotton blend' },
      { label: 'Closure', value: 'Wide hook-and-loop' },
      { label: 'Care', value: 'Machine wash cold, air dry' },
    ],
  },
  {
    slug: 'cotton-hand-wraps',
    sku: 'GB-WRP-CTN',
    name: 'Cotton Hand Wraps 2.5 m',
    subtitle: 'Everyday training wraps. Fresh pair in the bag, always.',
    description:
      'Durable, washable and priced so you never train in a damp wrap again. Soft cotton that conforms to the hand from the first session.',
    category: 'hand-wraps',
    price: 9,
    sale: 7,
    stock: 160,
    sizes: ['2.5 m'],
    colors: [BLACK, RED],
    image: 'hand-wraps-black',
    specs: [
      { label: 'Length', value: '2.5 m (98 in)' },
      { label: 'Width', value: '5 cm' },
      { label: 'Material', value: '100% cotton' },
      { label: 'Closure', value: 'Hook-and-loop' },
      { label: 'Care', value: 'Machine wash cold, air dry' },
    ],
  },
  {
    slug: 'heavy-bag-150',
    sku: 'GB-BAG-HVY',
    name: 'Heavy Bag 150 cm',
    subtitle: 'A bag that fights back.',
    description:
      'Forty-five kilos of compressed textile filling inside a reinforced leather shell. Four steel chains and a swivel keep it centred while you work. Built for gyms that never close.',
    category: 'punching-bags',
    price: 249,
    sale: 219,
    stock: 9,
    sizes: ['150 cm'],
    colors: [BLACK],
    image: 'heavy-bag',
    badge: 'Sale',
    featured: true,
    specs: [
      { label: 'Height', value: '150 cm' },
      { label: 'Diameter', value: '38 cm' },
      { label: 'Weight', value: 'Approx. 45 kg' },
      { label: 'Shell', value: 'Reinforced leather' },
      { label: 'Hanging', value: '4 steel chains + swivel' },
      { label: 'Use', value: 'Home gym · Commercial gym' },
    ],
    delivery: 'Heavy item — ships via tracked freight in 2–3 business days.',
  },
  {
    slug: 'speed-bag',
    sku: 'GB-BAG-SPD',
    name: 'Speed Bag',
    subtitle: 'Tight rebound. Clean rhythm. Fast hands.',
    description:
      'A balanced teardrop with a consistent rebound that rewards rhythm over force. Includes a steel swivel and a height-adjustable hanging strap.',
    category: 'punching-bags',
    price: 59,
    stock: 27,
    sizes: ['Medium'],
    colors: [BLACK_RED],
    image: 'speed-bag',
    isNew: true,
    specs: [
      { label: 'Size', value: 'Medium (25 × 18 cm)' },
      { label: 'Shell', value: 'Leather' },
      { label: 'Mount', value: 'Swivel + strap included' },
      { label: 'Use', value: 'Speed · Timing · Shoulder endurance' },
    ],
  },
  {
    slug: 'double-end-bag',
    sku: 'GB-BAG-DBL',
    name: 'Double-End Bag',
    subtitle: 'Timing, accuracy and head movement in one.',
    description:
      'A small, fast target on adjustable elastic straps. Set the tension for your height and use it to sharpen defence, counter timing and footwork.',
    category: 'punching-bags',
    price: 69,
    stock: 18,
    sizes: [],
    colors: [BLACK_RED],
    image: 'double-end-bag',
    specs: [
      { label: 'Diameter', value: '20 cm' },
      { label: 'Straps', value: '2 adjustable elastic cords' },
      { label: 'Hardware', value: 'Hooks and eyelet screws included' },
      { label: 'Use', value: 'Accuracy · Defence · Timing' },
    ],
  },
  {
    slug: 'pro-head-guard',
    sku: 'GB-HDG-PRO',
    name: 'Pro Head Guard',
    subtitle: 'Open-face protection that never blocks your vision.',
    description:
      'Shock-absorbing cheek and forehead padding with a wide peripheral field of view. The chin strap stays where you put it, and the crown ventilation keeps the head cool in long rounds.',
    category: 'head-guards',
    price: 89,
    stock: 14,
    sizes: ['S/M', 'L/XL'],
    colors: [BLACK, RED],
    image: 'head-guard-black',
    featured: true,
    isNew: true,
    specs: [
      { label: 'Shell', value: 'Full-grain leather' },
      { label: 'Padding', value: 'Multi-density shock foam' },
      { label: 'Fit', value: 'Rear hook-and-loop + chin strap' },
      { label: 'Sizes', value: 'S/M (52–57 cm) · L/XL (58–62 cm)' },
      { label: 'Use', value: 'Sparring · Competition' },
    ],
  },
  {
    slug: 'face-saver-head-guard',
    sku: 'GB-HDG-FAC',
    name: 'Face Saver Head Guard',
    subtitle: 'Full-face cage protection for hard sparring.',
    description:
      'A steel-caged face bar over high-density padding gives maximum protection for the nose, jaw and cheekbones. Built for hard rounds and amateur competition.',
    category: 'head-guards',
    price: 109,
    stock: 7,
    sizes: ['S/M', 'L/XL'],
    colors: [RED_BLACK, BLACK],
    image: 'head-guard-red',
    specs: [
      { label: 'Shell', value: 'Full-grain leather' },
      { label: 'Face bar', value: 'Powder-coated steel cage' },
      { label: 'Padding', value: 'High-density shock foam' },
      { label: 'Use', value: 'Hard sparring · Amateur competition' },
    ],
  },
  {
    slug: 'pro-mouth-guard',
    sku: 'GB-MTH-PRO',
    name: 'Pro Mouth Guard',
    subtitle: 'Dual-layer protection. Fits in under a minute.',
    description:
      'A boil-and-bite guard with a shock-absorbing outer layer and a soft inner layer that moulds to your teeth. The breathing channel lets you breathe through the nose and mouth at the same time.',
    category: 'mouth-guards',
    price: 24,
    sale: 19,
    stock: 73,
    sizes: ['Adult', 'Youth'],
    colors: [BLACK_RED],
    image: 'mouth-guard',
    badge: 'Sale',
    specs: [
      { label: 'Type', value: 'Boil-and-bite, dual layer' },
      { label: 'Fit', value: 'Remouldable up to 3 times' },
      { label: 'Included', value: 'Vented storage case' },
      { label: 'Use', value: 'Sparring · Competition · Training' },
    ],
  },
  {
    slug: 'mouth-guard-case',
    sku: 'GB-MTH-CSE',
    name: 'Mouth Guard Case',
    subtitle: 'Hygienic, vented and easy to find in the bag.',
    description:
      'A hard-shell case with ventilation slots and a secure latch. Keeps your guard clean between sessions and fits every Gaaba mouth guard.',
    category: 'mouth-guards',
    price: 12,
    stock: 95,
    sizes: [],
    colors: [BLACK, RED],
    image: 'mouth-guard-case',
    specs: [
      { label: 'Material', value: 'BPA-free hard polymer' },
      { label: 'Ventilation', value: '6 airflow slots' },
      { label: 'Cleaning', value: 'Dishwasher safe (top rack)' },
    ],
  },
  {
    slug: 'fight-tee',
    sku: 'GB-APP-TEE',
    name: 'Fight Tee',
    subtitle: 'Lightweight. Sweat-wicking. Stays put when you move.',
    description:
      'An athletic cut in a four-way stretch performance fabric that pulls sweat off the skin and dries fast. Flatlock seams mean no chafing under a hoodie or a bag.',
    category: 'apparel',
    price: 34,
    stock: 88,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [BLACK, BONE, RED],
    image: 'tee',
    featured: true,
    isNew: true,
    specs: [
      { label: 'Fabric', value: '92% polyester · 8% elastane' },
      { label: 'Weight', value: '150 gsm' },
      { label: 'Fit', value: 'Athletic' },
      { label: 'Care', value: 'Cold wash, do not iron print' },
    ],
  },
  {
    slug: 'training-tank',
    sku: 'GB-APP-TNK',
    name: 'Training Tank',
    subtitle: 'Full range of motion for roadwork and conditioning.',
    description:
      'Deep armholes and a racerback cut give the shoulders complete freedom. Breathable, quick-drying and light enough for summer roadwork.',
    category: 'apparel',
    price: 29,
    stock: 64,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [BLACK, BONE],
    image: 'tank',
    specs: [
      { label: 'Fabric', value: '100% recycled polyester mesh' },
      { label: 'Weight', value: '130 gsm' },
      { label: 'Fit', value: 'Athletic' },
      { label: 'Care', value: 'Cold wash, hang dry' },
    ],
  },
  {
    slug: 'corner-hoodie',
    sku: 'GB-APP-HOD',
    name: 'Corner Hoodie',
    subtitle: 'Heavyweight fleece for the walk to the gym and the cooldown after.',
    description:
      'A 400 gsm cotton-poly fleece with a structured hood, reinforced cuffs and a deep kangaroo pocket. Built to be worn hard and washed often.',
    category: 'apparel',
    price: 74,
    sale: 59,
    stock: 31,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [BLACK, BONE],
    image: 'hoodie',
    badge: 'Sale',
    featured: true,
    specs: [
      { label: 'Fabric', value: '80% cotton · 20% polyester fleece' },
      { label: 'Weight', value: '400 gsm' },
      { label: 'Fit', value: 'Relaxed athletic' },
      { label: 'Care', value: 'Cold wash inside out' },
    ],
  },
  {
    slug: 'fight-shorts',
    sku: 'GB-APP-SHT',
    name: 'Fight Shorts',
    subtitle: 'Wide waistband. High slits. Made for movement.',
    description:
      'A satin-matte fabric with four-way stretch, a wide elastic waistband that sits flat, and high side slits for unrestricted footwork. Reinforced stitching where it matters.',
    category: 'apparel',
    price: 54,
    stock: 42,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [BLACK_RED, RED_BLACK],
    image: 'shorts',
    isNew: true,
    specs: [
      { label: 'Fabric', value: 'Satin-matte stretch polyester' },
      { label: 'Waistband', value: '6 cm elastic' },
      { label: 'Inseam', value: '18 cm' },
      { label: 'Care', value: 'Cold wash, hang dry' },
    ],
  },
  {
    slug: 'high-top-boxing-shoes',
    sku: 'GB-SHO-HGH',
    name: 'High-Top Boxing Shoes',
    subtitle: 'Ankle support, grip and a featherweight upper.',
    description:
      'A thin, grippy rubber sole gives you full contact with the canvas, while the high collar and midfoot strap lock the ankle for sharp pivots and lateral movement.',
    category: 'shoes',
    price: 139,
    stock: 16,
    sizes: ['EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44', 'EU 45', 'EU 46'],
    colors: [BLACK_RED],
    image: 'shoes-high',
    featured: true,
    specs: [
      { label: 'Cut', value: 'High-top with midfoot strap' },
      { label: 'Upper', value: 'Breathable engineered mesh' },
      { label: 'Sole', value: '3 mm non-marking rubber' },
      { label: 'Weight', value: '265 g (EU 42)' },
      { label: 'Use', value: 'Sparring · Competition · Bag work' },
    ],
  },
  {
    slug: 'speed-low-boxing-shoes',
    sku: 'GB-SHO-LOW',
    name: 'Speed Low Boxing Shoes',
    subtitle: 'Low-cut profile for speed and footwork.',
    description:
      'A low collar frees the ankle for quick direction changes. Breathable mesh, a reinforced toe box and the same thin, high-traction sole as our high-top.',
    category: 'shoes',
    price: 119,
    stock: 12,
    sizes: ['EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44', 'EU 45'],
    colors: [RED_BLACK, BLACK],
    image: 'shoes-low',
    isNew: true,
    specs: [
      { label: 'Cut', value: 'Low-top' },
      { label: 'Upper', value: 'Breathable mesh with TPU overlays' },
      { label: 'Sole', value: '3 mm non-marking rubber' },
      { label: 'Weight', value: '230 g (EU 42)' },
      { label: 'Use', value: 'Footwork · Conditioning · Bag work' },
    ],
  },
  {
    slug: 'speed-jump-rope',
    sku: 'GB-GYM-ROP',
    name: 'Speed Jump Rope',
    subtitle: 'Ball-bearing handles and a cable that whips through double-unders.',
    description:
      'A coated steel cable with tool-free length adjustment and knurled aluminium handles on ball bearings. Fast enough for double-unders, tough enough for daily conditioning.',
    category: 'gym-equipment',
    price: 22,
    stock: 105,
    sizes: ['3 m adjustable'],
    colors: [BLACK_RED],
    image: 'jump-rope',
    specs: [
      { label: 'Cable', value: '2.4 mm coated steel' },
      { label: 'Handles', value: 'Knurled aluminium, ball bearings' },
      { label: 'Length', value: 'Adjustable up to 3 m' },
      { label: 'Use', value: 'Conditioning · Footwork · Warm-up' },
    ],
  },
  {
    slug: 'pro-focus-mitts',
    sku: 'GB-GYM-MIT',
    name: 'Pro Focus Mitts',
    subtitle: 'Curved, shock-absorbing and built for real combinations.',
    description:
      'A curved striking surface with a dense foam core that protects the coach without deadening the punch. A wide wrist strap and a snug finger channel keep the mitts secure through fast combinations.',
    category: 'gym-equipment',
    price: 64,
    stock: 23,
    sizes: [],
    colors: [BLACK_RED],
    image: 'focus-mitts',
    featured: true,
    specs: [
      { label: 'Sold as', value: 'Pair' },
      { label: 'Shell', value: 'Full-grain leather' },
      { label: 'Padding', value: 'High-density foam core' },
      { label: 'Wrist', value: 'Hook-and-loop strap' },
      { label: 'Use', value: 'Pad work · Coaching' },
    ],
  },
  {
    slug: 'gym-timer',
    sku: 'GB-GYM-TMR',
    name: 'Gym Timer',
    subtitle: 'Round. Rest. Warning. Visible from anywhere in the gym.',
    description:
      'A four-digit LED interval timer with programmable rounds, rest periods and a warning beep. Mount it on the wall, plug it in and run the room on schedule.',
    category: 'gym-equipment',
    price: 119,
    sale: 99,
    stock: 4,
    sizes: [],
    colors: [BLACK],
    image: 'gym-timer',
    badge: 'Sale',
    specs: [
      { label: 'Display', value: '4-digit LED, 10 cm digits' },
      { label: 'Programs', value: 'Up to 12 rounds · 5 s – 99 min' },
      { label: 'Sound', value: 'Buzzer with warning signal' },
      { label: 'Power', value: 'Mains adapter (included)' },
      { label: 'Mount', value: 'Wall bracket included' },
    ],
  },
  {
    slug: 'gym-bag',
    sku: 'GB-ACC-BAG',
    name: 'Gym Bag',
    subtitle: 'A 45 L duffel with a ventilated glove compartment.',
    description:
      'A separate vented pocket keeps used gloves away from clean clothes, a waterproof pocket holds the wet kit, and the padded shoulder strap stays comfortable on the walk home.',
    category: 'accessories',
    price: 69,
    stock: 29,
    sizes: ['45 L'],
    colors: [BLACK, RED_BLACK],
    image: 'gym-bag',
    featured: true,
    isNew: true,
    specs: [
      { label: 'Capacity', value: '45 L' },
      { label: 'Dimensions', value: '58 × 30 × 28 cm' },
      { label: 'Fabric', value: '900D water-resistant polyester' },
      { label: 'Pockets', value: 'Vented glove pocket · Wet pocket · 2 side pockets' },
    ],
  },
  {
    slug: 'shaker-bottle',
    sku: 'GB-ACC-BTL',
    name: 'Shaker Bottle',
    subtitle: '700 ml, leak-proof, dishwasher-safe.',
    description:
      'A wide-mouth bottle with a secure flip cap, an integrated mixing grid and a grip that works with hand wraps on. Because hydration is part of the work.',
    category: 'accessories',
    price: 16,
    stock: 140,
    sizes: ['700 ml'],
    colors: [BLACK, RED],
    image: 'water-bottle',
    specs: [
      { label: 'Capacity', value: '700 ml' },
      { label: 'Material', value: 'BPA-free Tritan' },
      { label: 'Care', value: 'Dishwasher safe' },
    ],
  },
];

export const SEED_KIT_LEVELS = [
  {
    slug: 'beginner',
    name: 'Beginner',
    tagline: 'First month in the gym',
    description: 'Everything you need to walk in ready: safe gloves, wraps, a mouth guard and a rope for conditioning.',
  },
  {
    slug: 'amateur',
    name: 'Amateur',
    tagline: 'Sparring and competing',
    description: 'Step up to competition-grade protection and proper fight shorts for regular sparring and amateur bouts.',
  },
  {
    slug: 'pro',
    name: 'Pro',
    tagline: 'Fight camp, every day',
    description: 'The full camp kit: fight gloves, sparring gloves, pro head guard, shoes and coaching mitts.',
  },
  {
    slug: 'coach',
    name: 'Coach / Gym',
    tagline: 'Outfitting a corner or a room',
    description: 'Tools for the coach and the gym floor: mitts, timer, and bags that can take commercial use.',
  },
];

export const SEED_BUNDLES = [
  {
    slug: 'first-round-kit',
    name: 'First Round Kit',
    level: 'beginner',
    discipline: 'boxing',
    description: 'The four essentials for your first month of training. Nothing missing, nothing wasted.',
    image: 'seed/products/training-gloves-1.jpg',
    items: [
      { product: 'training-gloves', quantity: 1 },
      { product: 'cotton-hand-wraps', quantity: 2 },
      { product: 'pro-mouth-guard', quantity: 1 },
      { product: 'speed-jump-rope', quantity: 1 },
    ],
    bundle_price: 89,
    featured: true,
  },
  {
    slug: 'contender-kit',
    name: 'Contender Kit',
    level: 'amateur',
    discipline: 'boxing',
    description: 'For the boxer who has started sparring and wants competition-grade protection in the bag.',
    image: 'seed/products/sparring-gloves-1.jpg',
    items: [
      { product: 'sparring-gloves', quantity: 1 },
      { product: 'competition-hand-wraps', quantity: 2 },
      { product: 'pro-head-guard', quantity: 1 },
      { product: 'pro-mouth-guard', quantity: 1 },
      { product: 'fight-shorts', quantity: 1 },
      { product: 'speed-jump-rope', quantity: 1 },
    ],
    bundle_price: 249,
    featured: true,
  },
  {
    slug: 'championship-kit',
    name: 'Championship Kit',
    level: 'pro',
    discipline: 'boxing',
    description: 'The complete fight-camp setup. Fight gloves, sparring gloves, full protection, shoes and mitts.',
    image: 'seed/products/pro-fight-gloves-1.jpg',
    items: [
      { product: 'pro-fight-gloves', quantity: 1 },
      { product: 'sparring-gloves', quantity: 1 },
      { product: 'competition-hand-wraps', quantity: 3 },
      { product: 'pro-head-guard', quantity: 1 },
      { product: 'pro-mouth-guard', quantity: 1 },
      { product: 'fight-shorts', quantity: 1 },
      { product: 'high-top-boxing-shoes', quantity: 1 },
      { product: 'pro-focus-mitts', quantity: 1 },
    ],
    bundle_price: 529,
    featured: true,
  },
  {
    slug: 'corner-kit',
    name: 'Corner Kit',
    level: 'coach',
    discipline: 'boxing',
    description: 'Everything a coach needs to run a room: mitts, a timer and three bags for every kind of work.',
    image: 'seed/products/heavy-bag-1.jpg',
    items: [
      { product: 'pro-focus-mitts', quantity: 1 },
      { product: 'gym-timer', quantity: 1 },
      { product: 'heavy-bag-150', quantity: 1 },
      { product: 'speed-bag', quantity: 1 },
      { product: 'double-end-bag', quantity: 1 },
    ],
    bundle_price: 459,
    featured: true,
  },
];

export const SEED_DISCOUNTS = [
  {
    code: 'FIGHT10',
    description: '10% off orders over $50',
    type: 'percent',
    value: 10,
    min_order: 50,
    max_uses: 0,
  },
  {
    code: 'FIRSTROUND',
    description: '$15 off your first order over $75',
    type: 'fixed',
    value: 15,
    min_order: 75,
    max_uses: 500,
  },
  {
    code: 'CHAMP20',
    description: '20% off fight camp orders over $250',
    type: 'percent',
    value: 20,
    min_order: 250,
    max_uses: 100,
  },
];

export const SEED_CAMPAIGNS = [
  {
    title: 'Winter Fight Camp',
    subtitle: 'Up to 25% off gloves, bags and protection. Free shipping over $150.',
    badge: 'SEASONAL',
    description: 'Eight weeks of camp start with the right kit. Save on fight-grade gloves, heavy bags and protective gear — and use code FIGHT10 at checkout for an extra 10% off.',
    image: 'seed/editorial/hero-2.jpg',
    cta_text: 'Shop The Sale',
    cta_link: '/shop?sale=1',
    discount_code: 'FIGHT10',
    placement: 'announcement',
  },
  {
    title: 'New Season Drop',
    subtitle: 'Fight shorts, shoes and apparel — engineered for the work.',
    badge: 'NEW IN',
    description: 'The new apparel and footwear range is live. Lightweight fabrics, reinforced seams, and the Gaaba standard on every piece.',
    image: 'seed/editorial/hero-3.jpg',
    cta_text: 'See New Arrivals',
    cta_link: '/shop?sort=newest',
    discount_code: '',
    placement: 'home',
  },
];

export const SEED_BANNERS = [
  {
    placement: 'hero',
    eyebrow: 'GAABA SPORT · COMBAT COLLECTION',
    title: 'TRAIN HARD. FIGHT STRONG.',
    subtitle:
      'Fight-grade gloves, wraps and gym equipment built for daily work. No gimmicks. No shortcuts. Just gear that holds up round after round.',
    image: 'seed/editorial/hero-1.jpg',
    cta_text: 'Shop The Collection',
    cta_link: '/shop',
    cta2_text: 'Build Your Kit',
    cta2_link: '/build-your-kit',
    badge: 'New Season',
  },
  {
    placement: 'promo',
    eyebrow: 'BUNDLES',
    title: 'Build Your Kit',
    subtitle: 'Pick your level. Get the right gear. Save up to 15% on the bundle.',
    image: 'seed/editorial/hero-2.jpg',
    cta_text: 'Start Building',
    cta_link: '/build-your-kit',
    cta2_text: '',
    cta2_link: '',
    badge: 'Save up to 15%',
  },
  {
    placement: 'promo',
    eyebrow: 'PDF CATALOG',
    title: 'The 2026 Catalog',
    subtitle: 'Every product, spec and price in one file. Preview it or take it offline.',
    image: 'seed/editorial/hero-3.jpg',
    cta_text: 'Download Catalog',
    cta_link: '/catalogs',
    cta2_text: '',
    cta2_link: '',
    badge: 'PDF',
  },
];

export const SEED_CATALOGS = [
  {
    slug: 'main-product-catalog',
    title: 'Main Product Catalog',
    description: 'The complete Gaaba Sport range — every category, specification and price in one file.',
    version: '2026.1',
    filter: 'all',
    cover: 'seed/editorial/hero-1.jpg',
    featured: true,
    sort: 1,
  },
  {
    slug: 'boxing-gloves-catalog',
    title: 'Boxing Gloves Catalog',
    description: 'Fight, training, sparring and bag gloves with weight guides and construction details.',
    version: '2026.1',
    filter: 'boxing-gloves',
    cover: 'seed/products/pro-fight-gloves-1.jpg',
    featured: false,
    sort: 2,
  },
  {
    slug: 'gym-equipment-catalog',
    title: 'Gym Equipment Catalog',
    description: 'Punching bags, focus mitts, timers and conditioning tools for home gyms and clubs.',
    version: '2026.1',
    filter: 'equipment',
    cover: 'seed/products/heavy-bag-1.jpg',
    featured: false,
    sort: 3,
  },
  {
    slug: 'wholesale-catalog',
    title: 'Wholesale Catalog',
    description: 'Trade pricing, case quantities and MOQ guidance for gyms, retailers and distributors.',
    version: '2026.1',
    filter: 'wholesale',
    cover: 'seed/editorial/hero-3.jpg',
    featured: false,
    sort: 4,
  },
  {
    slug: 'seasonal-offers',
    title: 'Seasonal Offers',
    description: 'Current sale items, bundles and campaign codes — updated for the winter fight camp.',
    version: 'Winter 2026',
    filter: 'sale',
    cover: 'seed/editorial/hero-2.jpg',
    featured: false,
    sort: 5,
  },
];

export const SEED_BLOG = [
  {
    slug: 'three-round-conditioning-workout',
    title: 'The 3-Round Conditioning Workout Every Boxer Needs',
    category: 'Workouts',
    author: 'Coach Tariq Mehmood',
    read_time: '6 min read',
    cover_image: 'seed/editorial/hero-2.jpg',
    excerpt: 'Three rounds, twelve minutes, no equipment beyond a rope and a bag. Do this three times a week and watch your gas tank change.',
    content: `Conditioning is not something you buy. It is something you build, one boring round at a time. This session takes twelve minutes and it will expose exactly where your fitness is.

## The session

- **Round 1 — Rope (3:00).** Three minutes of continuous skipping. Stay on the balls of your feet, keep the elbows close, and do not let the rhythm break. If you trip, reset and keep going.
- **Round 2 — Bag (3:00).** Three minutes of volume punching. Work in sets of ten: jab-cross, then hook-cross, then body-body-head. Your job is not power. Your job is to keep throwing when your shoulders are burning.
- **Round 3 — Shadowboxing (3:00).** Three minutes of movement with no equipment. Slip, pivot, throw, reset. Breathe through the nose. If you cannot speak a full sentence at the end, you are working at the right intensity.

> Rest sixty seconds between rounds. Sixty seconds, not "until I feel ready".

## Why it works

The rope builds the calf and shoulder endurance that keeps your guard up in the late rounds. The bag round trains you to throw with tired arms — the place most amateurs lose their shape. The shadowboxing round puts it together with footwork and breathing.

## How to progress

Add fifteen seconds to each round every two weeks, or cut the rest to forty-five seconds. Do not add weight. Do not add complexity. Repeat the same session until it feels easy, then make it longer.

## The rule

If you only do the rounds you enjoy, you are training your preferences, not your weaknesses. Three times a week. Twelve minutes. No negotiation.`,
  },
  {
    slug: 'how-to-choose-your-first-pair-of-boxing-gloves',
    title: "Beginner's Guide: How to Choose Your First Pair of Boxing Gloves",
    category: 'Beginner Guides',
    author: 'Gaaba Sport',
    read_time: '5 min read',
    cover_image: 'seed/products/training-gloves-1.jpg',
    excerpt: 'Weight, padding, closure and fit — the four things that actually matter when you buy your first pair.',
    content: `Your first pair of gloves is the most important equipment decision you will make. Buy the wrong ones and your knuckles, wrists and confidence all pay for it.

## 1. Weight comes first

Glove weight is measured in ounces, and the number tells you how much padding is in the glove — not how strong you are.

- **10 oz** — competition and speed work for experienced fighters.
- **12 oz** — light bag work and pad rounds.
- **14 oz** — the most versatile everyday weight.
- **16 oz** — sparring and heavy bag work. The standard for safety.

> If you are buying one pair for everything, buy 14 oz. If you plan to spar, buy 16 oz.

## 2. Padding decides the purpose

Training gloves use medium-density foam that balances protection and feedback. Sparring gloves use softer, thicker foam because you are hitting a person. Bag gloves are compact and firm for volume. Do not use a bag glove to spar. Ever.

## 3. Closure: strap or lace

Hook-and-loop straps are fast and convenient — ideal for training. Lace-up gloves give a more precise, locked-in fit and are standard on fight night. Our Pro Fight Gloves use a hybrid: lace-up support with a hook-and-loop lock so you can still get them on alone.

## 4. Fit

Make a fist. The glove should feel snug with no empty space at the fingertips, and the wrist should be supported without pinching. If your thumb rubs the side of the glove, size up.

## The short answer

Start with 14 oz or 16 oz training gloves and a pair of wraps. Add fight gloves when you are competing. Your hands are the only thing between your work and the bag — protect them properly.`,
  },
  {
    slug: 'how-to-care-for-your-gloves',
    title: 'How to Care for Your Gloves (And Make Them Last)',
    category: 'Glove Care',
    author: 'Gaaba Sport',
    read_time: '4 min read',
    cover_image: 'seed/products/pro-fight-gloves-2.jpg',
    excerpt: 'Sweat is the enemy. Five habits that keep leather soft, padding honest and your gloves smelling like a gym instead of a locker.',
    content: `Gloves do not wear out from punching. They wear out from sweat, heat and neglect. Treat them well and a good pair will last years.

## After every session

- **Air them out.** Open the cuff wide and leave the gloves in a ventilated room. Never seal them in a plastic bag or a closed duffel.
- **Wipe the inside.** A damp cloth removes salt and bacteria before it soaks into the padding.
- **Use a deodoriser.** Cedar blocks or a glove dryer absorb moisture without cooking the leather.

## Once a week

Wipe the exterior with a slightly damp cloth, then a small amount of leather conditioner on leather gloves. Do not soak them. Do not use harsh cleaners.

## Never

- Never machine wash boxing gloves.
- Never leave them in direct sunlight or on a radiator.
- Never train in wet wraps — that moisture goes straight into the padding.

## Storage

Keep them on a shelf or a glove rack with the cuffs open. If you train daily, rotate between two pairs so each one gets a full day to dry.

> The cheapest way to make your gloves last is to dry them properly tonight.`,
  },
  {
    slug: 'coach-tariq-on-building-discipline',
    title: 'From the Corner: Coach Tariq on Building Discipline',
    category: 'Athlete Stories',
    author: 'Gaaba Sport',
    read_time: '7 min read',
    cover_image: 'seed/editorial/hero-1.jpg',
    excerpt: 'Twenty-two years in the corner. One rule: show up before you are motivated, and let the work create the motivation.',
    content: `Coach Tariq Mehmood has run corners for twenty-two years. He has worked with national champions and with eight-year-olds who cannot yet tie their laces. He treats both the same.

## "Motivation is a lie"

> "Nobody is motivated at five-thirty in the morning. The ones who make it are the ones who decided the night before. Motivation follows action. It never leads it."

## The three habits

- **Arrive early.** Ten minutes before the session starts, wraps on, rope in hand. The warm-up is the first test of the day.
- **Finish the round.** If the timer says three minutes, you work three minutes. Not two-fifty because the last thirty seconds were hard.
- **Write it down.** One line after every session: what you did, what hurt, what you will fix.

## On equipment

"I tell my fighters to buy the best protection they can afford and the cheapest everything else. Good gloves keep your hands. Good wraps keep your wrists. A fancy bag does not make you better — it just makes your apartment smaller."

## On the Gaaba kit

"We tested the Pro Fight Gloves through a full camp. The wrist support held through twelve rounds of sparring and the leather did not break down. That is all I ask of a glove: that it disappears and lets the fighter work."

## The takeaway

Discipline is not a personality. It is a schedule you keep when nobody is watching. Set the alarm. Pack the bag. Go.`,
  },
  {
    slug: 'bag-gloves-vs-training-gloves-vs-sparring-gloves',
    title: "Bag Gloves vs. Training Gloves vs. Sparring Gloves: What's the Difference?",
    category: 'Product Advice',
    author: 'Gaaba Sport',
    read_time: '5 min read',
    cover_image: 'seed/products/bag-gloves-1.jpg',
    excerpt: 'Three gloves, three jobs. Here is how to match the glove to the work — and why using the wrong one costs you.',
    content: `Every glove is a tool for a specific job. Use the wrong tool and you either hurt yourself or the person in front of you.

## Bag gloves

Compact, light and firm. Built for volume on the heavy bag and the speed bag. They protect the knuckles but offer less overall padding, so they are not safe for sparring.

## Training gloves

The all-rounder. Medium-density foam, good wrist support and a durable shell. Use them for bag rounds, pad work, shadowboxing and conditioning. If you own one pair, this is it.

## Sparring gloves

Softer, thicker foam that absorbs impact for both fighters. Heavier — usually 14 oz or 16 oz — so that your partner gets more protection. Always wear wraps underneath.

## Fight gloves

Lighter, tighter and built for speed. Lace-up closure for a precise fit. These are for competition, not for the bag.

## The rules

- Never spar in bag gloves.
- Never hit the heavy bag in lace-up fight gloves unless you have a coach wrapping your hands.
- Always wear wraps. Gloves are built to work with them.

> Buy for the work you do most, not the work you plan to do someday.`,
  },
  {
    slug: 'how-to-wrap-your-hands',
    title: 'How to Wrap Your Hands in 60 Seconds',
    category: 'Beginner Guides',
    author: 'Gaaba Sport',
    read_time: '4 min read',
    cover_image: 'seed/products/hand-wraps-red-1.jpg',
    excerpt: 'The wrap is the foundation of every punch. Follow this sequence until you can do it without thinking.',
    content: `Wraps protect the small bones of the hand and stabilise the wrist. Done right, they also make the glove fit better. Done wrong, they cut off circulation or leave the knuckles exposed.

## The sequence

- **1. Thumb loop.** Hook the loop over your thumb and lay the wrap across the back of the hand. The printed side faces out.
- **2. Wrist.** Wrap twice around the wrist, keeping it snug but not tight.
- **3. Knuckles.** Go across the back of the hand and around the knuckles three times.
- **4. Fingers.** Wrap once between each finger — index to pinky — coming back around the knuckles each time.
- **5. Thumb.** One loop around the thumb to lock it in.
- **6. Palm.** Wrap the palm once to pull the wrap tight.
- **7. Finish.** Cross the back of the hand, wrap the wrist twice more and secure the hook-and-loop.

## Checks

Make a fist. The wrap should feel firm, with no gaps over the knuckles and no tingling in the fingers. If your hand goes numb, it is too tight — unwind and start again.

> A wrap that is too loose is as useless as no wrap at all. Aim for "firm handshake" pressure.

## Care

Wash wraps after every two or three sessions, air dry, and keep a spare pair in the bag. Two pairs of wraps is the minimum for anyone training four or more times a week.`,
  },
];

export const SEED_FAQS = [
  {
    category: 'Orders',
    question: 'How long does delivery take?',
    answer:
      'Orders placed before 2 PM ship the same working day. Standard delivery takes 3–5 business days and express delivery 1–2 business days. Heavy items such as punching bags ship via tracked freight in 2–3 business days.',
  },
  {
    category: 'Orders',
    question: 'How do I track my order?',
    answer:
      'Use the Track Order page with your order number and email address. Once your order ships, the tracking number and carrier appear there as well.',
  },
  {
    category: 'Products',
    question: 'What size gloves should I buy?',
    answer:
      'For general training choose 14 oz. For sparring choose 16 oz. For competition, 10 oz or 12 oz depending on your weight class and the rules of the event. If you are unsure, message us on WhatsApp with your weight and we will recommend a size.',
  },
  {
    category: 'Products',
    question: 'Do I need hand wraps with my gloves?',
    answer:
      'Yes. Gloves are designed to be worn over wraps. Wraps protect the small bones of the hand, stabilise the wrist and keep the inside of your gloves clean.',
  },
  {
    category: 'Returns',
    question: 'What is your return policy?',
    answer:
      'Unused items in original packaging can be returned within 30 days of delivery for a full refund or exchange. For hygiene reasons, mouth guards and opened hand wraps cannot be returned.',
  },
  {
    category: 'Payments',
    question: 'Which payment methods do you accept?',
    answer:
      'We accept cash on delivery, bank transfer and card payments. Available options are shown at checkout and may vary by destination.',
  },
  {
    category: 'Wholesale',
    question: 'Do you offer wholesale or gym pricing?',
    answer:
      'Yes. Download the Wholesale Catalog for trade pricing, case quantities and minimum order quantities. For custom orders or gym outfitting, contact us directly and we will prepare a quote.',
  },
  {
    category: 'Products',
    question: 'How do I care for leather gloves?',
    answer:
      'Air them out after every session, wipe the inside with a damp cloth and condition the leather occasionally. Never machine wash, soak or leave gloves in direct sunlight. See our glove care guide in the blog for the full routine.',
  },
];

export const SEED_POLICIES = [
  {
    slug: 'shipping-policy',
    title: 'Shipping Policy',
    content: `## Dispatch

Orders placed before 2 PM local time are dispatched the same working day. Orders placed on weekends or public holidays are dispatched on the next working day.

## Delivery times

- **Standard delivery** — 3–5 business days.
- **Express delivery** — 1–2 business days.
- **Heavy items** (punching bags, gym equipment) — 2–3 business days via tracked freight.

## Shipping costs

Orders over $150 ship free. Standard delivery is $9 and express delivery is $24. International orders are quoted at checkout and may be subject to local duties and taxes.

## Tracking

Every order receives a tracking number when it ships. Use the Track Order page to follow your delivery.`,
  },
  {
    slug: 'returns-policy',
    title: 'Returns & Exchanges',
    content: `## 30-day returns

Unused items in their original packaging can be returned within 30 days of delivery for a full refund or an exchange.

## Hygiene exclusions

For hygiene reasons we cannot accept returns on mouth guards, opened hand wraps or any item that has been used in training.

## How to return

Contact us with your order number and the item you wish to return. We will send a return authorisation and the return address. Return shipping is the customer's responsibility unless the item arrived damaged or incorrect.

## Refunds

Refunds are issued to the original payment method within 5 business days of the return being received and inspected.`,
  },
  {
    slug: 'privacy-policy',
    title: 'Privacy Policy',
    content: `## What we collect

We collect the information you give us when you place an order, create an account, subscribe to our newsletter or contact us: your name, email address, phone number and shipping address.

## How we use it

We use your information to process and deliver orders, to provide customer support, to send order updates and — only if you opt in — to send marketing emails.

## Sharing

We share your address and contact details with delivery partners so that your order can reach you. We never sell personal data.

## Your rights

You may request access to, correction of, or deletion of your personal data at any time by contacting us. You can unsubscribe from marketing emails with one click.

## Security

Passwords are stored using strong cryptographic hashing, sessions are signed and transmitted over encrypted connections, and access to customer data is restricted to authorised staff.`,
  },
  {
    slug: 'terms-of-service',
    title: 'Terms of Service',
    content: `## Orders

Placing an order is an offer to buy. We may decline an order if an item is out of stock, priced incorrectly or if we suspect fraud.

## Pricing

Prices are shown in the currency selected on the site. Sale prices apply for the period stated. Discount codes cannot be combined unless stated.

## Product use

Boxing and combat-sports equipment is intended for use by trained individuals in a suitable environment. Always use hand wraps, follow your coach's guidance and inspect equipment before use.

## Limitation of liability

To the extent permitted by law, Gaaba Sport is not liable for injury arising from misuse of equipment, or for indirect or consequential losses.

## Changes

We may update these terms from time to time. The version published on this page applies to orders placed after it is posted.`,
  },
];

export const SEED_SHOWCASE = [
  {
    type: 'fighter',
    name: 'Bilal "The Hammer" Raza',
    role_title: 'Welterweight · 14-2 (10 KO)',
    location: 'Sialkot, Pakistan',
    description: 'Two-time national champion and Gaaba athlete since 2021. Fights in the Pro Fight Gloves and trains in the Championship Kit.',
    image: 'seed/editorial/hero-2.jpg',
    link: '/product/pro-fight-gloves',
    stats: [
      { label: 'Record', value: '14-2' },
      { label: 'KOs', value: '10' },
      { label: 'Rounds', value: '96' },
    ],
    event_date: '',
    featured: true,
  },
  {
    type: 'fighter',
    name: 'Zoya Khan',
    role_title: 'Featherweight · 9-0 (4 KO)',
    location: 'Lahore, Pakistan',
    description: 'Undefeated amateur standout. Known for volume punching and a six-round gas tank built on the 3-round conditioning session.',
    image: 'seed/editorial/hero-3.jpg',
    link: '/product/training-gloves',
    stats: [
      { label: 'Record', value: '9-0' },
      { label: 'KOs', value: '4' },
      { label: 'Stance', value: 'Orthodox' },
    ],
    event_date: '',
    featured: true,
  },
  {
    type: 'trainer',
    name: 'Coach Tariq Mehmood',
    role_title: 'Head Coach · 22 years in the corner',
    location: 'Sialkot, Pakistan',
    description: 'Runs the Gaaba development squad. Believes in five-thirty mornings, sixty-second rests and mitts that can take a real punch.',
    image: 'seed/editorial/hero-1.jpg',
    link: '/blog/coach-tariq-on-building-discipline',
    stats: [
      { label: 'Years', value: '22' },
      { label: 'Fighters', value: '140+' },
      { label: 'Champions', value: '11' },
    ],
    event_date: '',
    featured: true,
  },
  {
    type: 'trainer',
    name: 'Coach Sana Mir',
    role_title: 'Strength & Conditioning',
    location: 'Islamabad, Pakistan',
    description: 'Builds the engines. Every Gaaba athlete works her rope and conditioning blocks before they touch a bag.',
    image: 'seed/editorial/hero-2.jpg',
    link: '/blog/three-round-conditioning-workout',
    stats: [
      { label: 'Specialty', value: 'Conditioning' },
      { label: 'Athletes', value: '60+' },
    ],
    event_date: '',
    featured: false,
  },
  {
    type: 'gym',
    name: 'Iron Corner Boxing Club',
    role_title: 'Partner Gym · 220 members',
    location: 'Lahore, Pakistan',
    description: 'Outfitted with Gaaba heavy bags, speed bags and a full ring. Home of the Contender Kit programme.',
    image: 'seed/products/heavy-bag-1.jpg',
    link: '/catalogs',
    stats: [
      { label: 'Members', value: '220' },
      { label: 'Rings', value: '2' },
      { label: 'Bags', value: '24' },
    ],
    event_date: '',
    featured: true,
  },
  {
    type: 'gym',
    name: 'Round Zero Gym',
    role_title: 'Partner Gym · Beginners welcome',
    location: 'Sialkot, Pakistan',
    description: 'A community gym built around first-timers. Every new member leaves with the First Round Kit.',
    image: 'seed/products/speed-bag-1.jpg',
    link: '/build-your-kit',
    stats: [
      { label: 'Members', value: '130' },
      { label: 'Coaches', value: '5' },
    ],
    event_date: '',
    featured: false,
  },
  {
    type: 'event',
    name: 'Gaaba Fight Night 04',
    role_title: 'Eight bouts · One ring',
    location: 'Sialkot, Pakistan',
    description: 'Our quarterly showcase of local talent. All fighters compete in Gaaba Pro Fight Gloves.',
    image: 'seed/editorial/hero-1.jpg',
    link: '/contact',
    stats: [
      { label: 'Bouts', value: '8' },
      { label: 'Capacity', value: '1,200' },
    ],
    event_date: '2027-02-14',
    featured: true,
  },
  {
    type: 'event',
    name: 'Sialkot Open Sparring Series',
    role_title: 'Monthly open rounds',
    location: 'Sialkot, Pakistan',
    description: 'Supervised open sparring for amateurs and coaches. Bring your own kit or borrow from the Gaaba corner.',
    image: 'seed/editorial/hero-3.jpg',
    link: '/contact',
    stats: [
      { label: 'Rounds', value: '40+' },
      { label: 'Gyms', value: '9' },
    ],
    event_date: '2027-01-18',
    featured: false,
  },
  {
    type: 'sponsor',
    name: 'Apex Nutrition',
    role_title: 'Official Nutrition Partner',
    location: 'Pakistan',
    description: 'Fuelling the Gaaba squad through every camp with recovery and hydration products.',
    image: '',
    link: '/contact',
    stats: [{ label: 'Partner since', value: '2023' }],
    event_date: '',
    featured: true,
  },
  {
    type: 'sponsor',
    name: 'RingSide Recovery',
    role_title: 'Recovery Partner',
    location: 'Pakistan',
    description: 'Physio and recovery support for Gaaba athletes between camps.',
    image: '',
    link: '/contact',
    stats: [{ label: 'Partner since', value: '2024' }],
    event_date: '',
    featured: true,
  },
];

export const SEED_REVIEWS = [
  {
    product: 'pro-fight-gloves',
    customer_name: 'Bilal R.',
    rating: 5,
    title: 'Wrist support is the best I have used',
    body: 'Fought two bouts in these. The cuff locks in and the leather has not broken down after a full camp.',
    featured: true,
  },
  {
    product: 'training-gloves',
    customer_name: 'Hamza S.',
    rating: 5,
    title: 'Six months of daily bag work',
    body: 'Still holding shape. Padding has not flattened and the strap has not stretched out. Worth every rupee.',
    featured: true,
  },
  {
    product: 'heavy-bag-150',
    customer_name: 'Iron Corner Boxing Club',
    rating: 5,
    title: 'Four bags, zero problems',
    body: 'We installed four in the gym. Chains and stitching are solid and the filling has not sagged.',
    featured: true,
  },
  {
    product: 'competition-hand-wraps',
    customer_name: 'Zoya K.',
    rating: 5,
    title: 'Finally a wrap that stays tight',
    body: 'The semi-elastic weave holds through three rounds without cutting off circulation.',
    featured: true,
  },
  {
    product: 'pro-head-guard',
    customer_name: 'Usman A.',
    rating: 4,
    title: 'Great vision, snug fit',
    body: 'Peripheral vision is wide and the chin strap stays put. Took a week to break in.',
    featured: true,
  },
  {
    product: 'fight-shorts',
    customer_name: 'Daniyal M.',
    rating: 5,
    title: 'Light and they do not ride up',
    body: 'The side slits give real freedom for footwork. Waistband sits flat.',
    featured: false,
  },
  {
    product: 'pro-focus-mitts',
    customer_name: 'Coach Tariq',
    rating: 5,
    title: 'They take a punch',
    body: 'I throw a lot of hard combinations. The foam protects my hands and the mitts stay secure.',
    featured: true,
  },
  {
    product: 'gym-bag',
    customer_name: 'Ayesha N.',
    rating: 4,
    title: 'Fits everything',
    body: 'Gloves, wraps, shoes, change of clothes. The vented pocket keeps the gloves away from the rest.',
    featured: false,
  },
];
