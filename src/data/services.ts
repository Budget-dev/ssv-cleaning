export type ServiceCategoryId =
  | 'all'
  | 'deep-cleaning'
  | 'kitchen'
  | 'bathroom'
  | 'sofa'
  | 'gardening'
  | 'water-tank';

export type AppPage = 'home' | 'about' | 'services' | 'gallery' | 'contact';

export const SSV_BUSINESS = {
  name: 'SSV Home Cleaning Services',
  shortName: 'SSV Home Cleaning',
  city: 'Hyderabad, Telangana',
  phoneDisplay: '+91 77299 46387',
  phoneHref: 'tel:+917729946387',
  whatsappHref: 'https://wa.me/917729946387',
  hours: 'Open 7 days, 8 AM – 8 PM',
  tagline: "Hyderabad's Home Cleaning Specialists",
};

export const HYDERABAD_AREAS = [
  'Gachibowli',
  'Hitech City',
  'Madhapur',
  'Kondapur',
  'Miyapur',
  'Kukatpally',
  'Jubilee Hills',
  'Banjara Hills',
  'Secunderabad',
  'Uppal',
  'LB Nagar',
  'Manikonda',
  'Nallagandla',
  'Attapur',
];

export const SSV_VALUES = [
  {
    title: 'Trust',
    desc: 'Verified staff you can feel comfortable letting into your home.',
  },
  {
    title: 'Sustainability',
    desc: 'Eco-friendly products that are safe for your family and pets.',
  },
  {
    title: 'Transparency',
    desc: 'Clear pricing communicated before any work begins — no surprises.',
  },
  {
    title: 'Punctuality',
    desc: 'We show up on schedule, respecting your time across Hyderabad.',
  },
];

export const SSV_EQUIPMENT = [
  {
    title: 'HEPA Vacuum Systems',
    desc: 'For deep dust and allergen removal from carpets, mattresses, and upholstery.',
  },
  {
    title: 'Steam Cleaning Equipment',
    desc: 'High-temperature, chemical-free sanitization for kitchens and bathrooms.',
  },
  {
    title: 'Eco-Certified Cleaning Agents',
    desc: 'Biodegradable, non-toxic solutions safe for children, pets, and daily use.',
  },
  {
    title: 'Microfiber Tools',
    desc: 'Color-coded, scratch-free cleaning for delicate glass, chrome, and stone.',
  },
];

export const SSV_TESTIMONIALS = [
  {
    initial: 'A',
    name: 'Anitha R.',
    area: 'Gachibowli',
    quote:
      'The team was punctual and thorough with our kitchen deep clean. Booking over WhatsApp was simple.',
  },
  {
    initial: 'V',
    name: 'Venkat K.',
    area: 'Kondapur',
    quote:
      'Booked a move-in cleaning for our new flat in Kondapur. The place was spotless before we moved our furniture in.',
  },
  {
    initial: 'S',
    name: 'Sunitha M.',
    area: 'Madhapur',
    quote:
      'Good water tank cleaning service, arrived on the day we called. Would book again.',
  },
];

export const GALLERY_ITEMS = [
  {
    id: 'gal-1',
    category: 'Living Room',
    title: 'Full Home Deep Cleaning — Gachibowli',
    subtitle: 'Floor scrubbing, HEPA sofa extraction & sunlit glass polish',
    image: '/images/deep-cleaning.jpg',
  },
  {
    id: 'gal-2',
    category: 'Kitchen',
    title: 'Modular Kitchen Degreasing — Kondapur',
    subtitle: 'Chimney filter, stainless hood & marble countertop restoration',
    image: '/images/kitchen-cleaning.jpg',
  },
  {
    id: 'gal-3',
    category: 'Bathroom',
    title: 'Spa Bathroom Descaling — Jubilee Hills',
    subtitle: 'Hard-water glass stain removal & chrome fixture shine',
    image: '/images/bathroom-cleaning.jpg',
  },
  {
    id: 'gal-4',
    category: 'Living Room',
    title: 'Sofa & Upholstery Shampoo — Madhapur',
    subtitle: 'Hot-water injection extraction & allergen removal',
    image: '/images/sofa-cleaning.jpg',
  },
  {
    id: 'gal-5',
    category: 'Garden',
    title: 'Villa Lawn & Patio Care — Banjara Hills',
    subtitle: 'Hedge shaping, lawn mowing & stone pathway pressure wash',
    image: '/images/gardening.jpg',
  },
];

export interface ServiceVariant {
  id: string;
  label: string;
  price: number;
  duration: string;
}

export interface ServiceFeatureBadge {
  icon: 'shield' | 'home' | 'leaf' | 'clock';
  label: string;
}

export interface ServiceProcessStep {
  step: string;
  title: string;
  role: string;
  detail: string;
  tools: string;
}

export interface CleaningService {
  id: string;
  category: Exclude<ServiceCategoryId, 'all'>;
  categoryLabel: string;
  title: string;
  subtitle: string;
  heroQuote: string;
  badge: string;
  rating: number;
  reviews: number;
  basePrice: number;
  originalPrice: number;
  crewSize: string;
  durationRange: string;
  image: string;
  gallery: string[];
  accentColor: string;
  gradient: string;
  shortDesc: string;
  description: string;
  featureBadges: ServiceFeatureBadge[];
  includes: string[];
  howWeDoIt: ServiceProcessStep[];
  unitLabel: string;
  variants: ServiceVariant[];
  isPopular?: boolean;
}

export interface HeroBannerSlide {
  id: string;
  serviceId: string;
  badge: string;
  eyebrow: string;
  headlineTop: string;
  headlineAccent: string;
  subcopy: string;
  ctaLabel: string;
  promoTag: string;
  image: string;
  accentHex: string;
  badgeBg: string;
}

export const SERVICE_CATEGORIES: {
  id: ServiceCategoryId;
  label: string;
  shortLabel: string;
  thumb: string;
}[] = [
  {
    id: 'all',
    label: 'All Services',
    shortLabel: 'All',
    thumb: '/images/deep-cleaning.jpg',
  },
  {
    id: 'deep-cleaning',
    label: 'Deep Cleaning',
    shortLabel: 'Deep Clean',
    thumb: '/images/deep-cleaning.jpg',
  },
  {
    id: 'kitchen',
    label: 'Kitchen Cleaning',
    shortLabel: 'Kitchen',
    thumb: '/images/kitchen-cleaning.jpg',
  },
  {
    id: 'bathroom',
    label: 'Bathroom Cleaning',
    shortLabel: 'Bathroom',
    thumb: '/images/bathroom-cleaning.jpg',
  },
  {
    id: 'sofa',
    label: 'Sofa Cleaning',
    shortLabel: 'Sofa Care',
    thumb: '/images/sofa-cleaning.jpg',
  },
  {
    id: 'gardening',
    label: 'Home Gardening',
    shortLabel: 'Gardening',
    thumb: '/images/gardening.jpg',
  },
  {
    id: 'water-tank',
    label: 'Water Tank',
    shortLabel: 'Water Tank',
    thumb: '/images/bathroom-cleaning.jpg',
  },
];

export const HERO_BANNERS: HeroBannerSlide[] = [
  {
    id: 'banner-deep',
    serviceId: 'full-home-deep-clean',
    badge: '14+ Hyderabad Areas',
    eyebrow: "HYDERABAD'S HOME CLEANING SPECIALISTS",
    headlineTop: 'A Cleaner Home',
    headlineAccent: 'A Happier You',
    subcopy:
      'Trusted cleaning services for homes and offices across Hyderabad. Fresh spaces, healthier living.',
    ctaLabel: 'Book a Cleaning',
    promoTag: 'Starts at ₹2,499',
    image: '/images/deep-cleaning.jpg',
    accentHex: '#4A7031',
    badgeBg: 'from-[#2D4726] to-[#4A7031]',
  },
  {
    id: 'banner-kitchen',
    serviceId: 'modular-kitchen-degrease',
    badge: 'Grease-Free Shine',
    eyebrow: 'SSV KITCHEN DE-GREASING',
    headlineTop: 'Spotless Kitchens',
    headlineAccent: 'Zero Grease',
    subcopy:
      'De-greasing of chimneys, hobs, cabinets, tiles, and countertops for a hygienic cooking space.',
    ctaLabel: 'Book Kitchen Clean',
    promoTag: 'Starts at ₹1,299',
    image: '/images/kitchen-cleaning.jpg',
    accentHex: '#3A5A32',
    badgeBg: 'from-[#1F331B] to-[#4A7031]',
  },
  {
    id: 'banner-bathroom',
    serviceId: 'spa-bathroom-sanitization',
    badge: '99.9% Germ-Free',
    eyebrow: 'SSV BATHROOM SANITIZATION',
    headlineTop: 'Crystal Clear Glass',
    headlineAccent: 'Spa Freshness',
    subcopy:
      'Descaling, tile and grout cleaning, and high-temp sanitization of bathroom fittings and fixtures.',
    ctaLabel: 'Book Bathroom Clean',
    promoTag: 'Starts at ₹699',
    image: '/images/bathroom-cleaning.jpg',
    accentHex: '#557A46',
    badgeBg: 'from-[#2D4726] to-[#6B8E4E]',
  },
  {
    id: 'banner-sofa',
    serviceId: 'sofa-upholstery-shampoo',
    badge: 'Same-Day Slots',
    eyebrow: 'SOFA & UPHOLSTERY CARE',
    headlineTop: 'Fresh Plush Sofas',
    headlineAccent: 'Allergen Free',
    subcopy:
      'HEPA vacuuming, shampooing, and stain treatment for sofas, mattresses, and carpets at your doorstep.',
    ctaLabel: 'Book Sofa Care',
    promoTag: 'Starts at ₹799',
    image: '/images/sofa-cleaning.jpg',
    accentHex: '#4A7031',
    badgeBg: 'from-[#1F331B] to-[#557A46]',
  },
  {
    id: 'banner-garden',
    serviceId: 'home-gardening-lawn-care',
    badge: 'Eco Lawn & Patio',
    eyebrow: 'SSV GARDENING & PATIO CARE',
    headlineTop: 'Lush Green Yards',
    headlineAccent: 'Neat & Thriving',
    subcopy:
      'Precision hedge trimming, lawn mowing, repotting, organic compost & patio pressure washing across Hyderabad.',
    ctaLabel: 'Book Gardening',
    promoTag: 'Starts at ₹999',
    image: '/images/gardening.jpg',
    accentHex: '#3A5A32',
    badgeBg: 'from-[#1F331B] to-[#4A7031]',
  },
];

export const CLEANING_SERVICES: CleaningService[] = [
  {
    id: 'full-home-deep-clean',
    category: 'deep-cleaning',
    categoryLabel: 'Deep Cleaning',
    title: 'Home Deep Cleaning',
    subtitle: 'Floor-to-ceiling cleaning of every room',
    heroQuote: 'A Healthier Home, A Happier You',
    badge: 'Most Booked',
    rating: 4.9,
    reviews: 1240,
    basePrice: 2499,
    originalPrice: 3299,
    crewSize: '2 – 4 Professionals',
    durationRange: '3 – 5 Hours',
    image: '/images/deep-cleaning.jpg',
    gallery: [
      '/images/deep-cleaning.jpg',
      '/images/kitchen-cleaning.jpg',
      '/images/bathroom-cleaning.jpg',
      '/images/sofa-cleaning.jpg',
    ],
    accentColor: '#3A5A32',
    gradient: 'from-[#1F331B] to-[#4A7031]',
    shortDesc: 'Floor-to-ceiling cleaning of every room, including hard-to-reach corners, fans, and switchboards.',
    description:
      'Our Home Deep Cleaning service ensures a spotless and germ-free home. We clean every corner with single-disc floor scrubbing, HEPA upholstery extraction, and high-temp sanitization using eco-friendly products safe for kids and pets.',
    featureBadges: [
      { icon: 'shield', label: 'Hygienic Cleaning' },
      { icon: 'home', label: 'Complete Home Care' },
      { icon: 'leaf', label: 'Safe for Family' },
      { icon: 'clock', label: 'On-Time Service' },
    ],
    includes: [
      'Dusting & Surface Cleaning',
      'Kitchen & Bathroom Deep Clean',
      'Floor Scrubbing & Corner Detailing',
      'HEPA Vacuum & Eco Sanitization',
    ],
    howWeDoIt: [
      {
        step: '01',
        title: 'Dry HEPA Dusting & Cobweb Clearing',
        role: 'Lead Technician & Support Crew',
        detail: 'High-reach telescopic dusting of ceiling fans, AC vents, wardrobes, and window tracks without scattering dust.',
        tools: 'HEPA Vacuum · Microfiber Wands',
      },
      {
        step: '02',
        title: 'Kitchen & Bathroom Intensive Scrubbing',
        role: 'Kitchen & Bath Specialist',
        detail: 'Enzymatic degreasing on chimneys and tiles paired with hard-water descaling on glass and chrome taps.',
        tools: 'Steam Cleaner · Non-Acidic Descalers',
      },
      {
        step: '03',
        title: 'Mechanized Floor Buffing & Balcony Wash',
        role: '2 Floor Care Specialists',
        detail: 'Single-disc rotary scrubbing across marble, tile, and granite floors with wet suction drying.',
        tools: 'Single-Disc Scrubber · Wet-Dry Vacuum',
      },
      {
        step: '04',
        title: 'Touchpoint Sanitization & Final Walkthrough',
        role: 'Supervisor Inspection',
        detail: 'Switchboards, door handles, and mirrors polished with you during our 18-point quality check.',
        tools: 'Eco-Certified Sanitizer · Checklist',
      },
    ],
    unitLabel: 'Units',
    isPopular: true,
    variants: [
      { id: '1bhk', label: '1 BHK', price: 2499, duration: '3 – 4 Hours' },
      { id: '2bhk', label: '2 BHK', price: 3499, duration: '4 – 5 Hours' },
      { id: '3bhk', label: '3 BHK', price: 4499, duration: '5 – 6 Hours' },
      { id: 'villa', label: '4 BHK / Villa', price: 6299, duration: '7 – 8 Hours' },
    ],
  },
  {
    id: 'modular-kitchen-degrease',
    category: 'kitchen',
    categoryLabel: 'Kitchen Cleaning',
    title: 'Kitchen Cleaning',
    subtitle: 'Chimneys, hobs, cabinets & tiles',
    heroQuote: 'Zero Grease, Pure Cooking Joy',
    badge: 'Best Seller',
    rating: 4.9,
    reviews: 890,
    basePrice: 1299,
    originalPrice: 1799,
    crewSize: '2 Professionals',
    durationRange: '2 – 3 Hours',
    image: '/images/kitchen-cleaning.jpg',
    gallery: [
      '/images/kitchen-cleaning.jpg',
      '/images/deep-cleaning.jpg',
      '/images/bathroom-cleaning.jpg',
    ],
    accentColor: '#4A7031',
    gradient: 'from-[#2D4726] to-[#4A7031]',
    shortDesc: 'De-greasing of chimneys, hobs, cabinets, tiles and countertops for a hygienic cooking space.',
    description:
      'Stubborn cooking oil and soot vanish with our food-safe enzymatic degreasers and pressurized steam equipment. We clean exhaust fans, chimney mesh/baffle filters, backsplash grout, sink plumbing, and cabinet shutters inside-out.',
    featureBadges: [
      { icon: 'shield', label: 'Oil & Grease Removal' },
      { icon: 'home', label: 'Food-Safe Formulas' },
      { icon: 'leaf', label: 'Steam Sanitized' },
      { icon: 'clock', label: 'Zero Mess Cleanup' },
    ],
    includes: [
      'Chimney filter & hood degreasing',
      'Gas hob, burners & backsplash descaling',
      'Cabinet exterior & shelf sanitization',
      'Sink, faucet & countertop polishing',
    ],
    howWeDoIt: [
      {
        step: '01',
        title: 'Filter Dismantling & Hot Degrease Soak',
        role: 'Kitchen Specialist',
        detail: 'Chimney baffle/mesh filters and exhaust blades are removed and soaked in warm food-grade enzymatic degreaser.',
        tools: 'Enzymatic Degreaser · Soft Brass Brush',
      },
      {
        step: '02',
        title: 'High-Temp Steam Backsplash & Hob Clean',
        role: 'Assistant Technician',
        detail: 'Pressurized steam melts baked-on oil around gas burners, wall tiles, and modular drawer channels.',
        tools: 'Steam Jet · Scratch-Free Pads',
      },
      {
        step: '03',
        title: 'Cabinet Interior, Loft & Pantry Wipe',
        role: 'Kitchen Team (2 Crew)',
        detail: 'Dry vacuuming of crumbs inside drawers followed by hygienic antibacterial wipe-down of laminate & acrylic shutters.',
        tools: 'HEPA Crevice Tool · Color Microfiber',
      },
      {
        step: '04',
        title: 'Steel Polish & Re-Assembly Test',
        role: 'Lead Technician',
        detail: 'Sink, faucet, and hood buffed to a mirror shine; chimney suction and burners checked before handover.',
        tools: 'SS Polish · Microfiber Buff',
      },
    ],
    unitLabel: 'Kitchens',
    isPopular: true,
    variants: [
      { id: 'compact', label: 'Standard', price: 1299, duration: '2 Hours' },
      { id: 'with-chimney', label: 'With Chimney', price: 1699, duration: '2.5 Hours' },
      { id: 'full-appliances', label: 'Full + Fridge/Oven', price: 2199, duration: '3.5 Hours' },
    ],
  },
  {
    id: 'spa-bathroom-sanitization',
    category: 'bathroom',
    categoryLabel: 'Bathroom Cleaning',
    title: 'Bathroom Cleaning',
    subtitle: 'Descaling, grout & fixture sanitization',
    heroQuote: 'Crystal Glass, Spa Freshness',
    badge: '99.9% Germ-Free',
    rating: 4.8,
    reviews: 1054,
    basePrice: 699,
    originalPrice: 999,
    crewSize: '1 – 2 Professionals',
    durationRange: '60 – 90 Mins',
    image: '/images/bathroom-cleaning.jpg',
    gallery: [
      '/images/bathroom-cleaning.jpg',
      '/images/deep-cleaning.jpg',
      '/images/kitchen-cleaning.jpg',
    ],
    accentColor: '#557A46',
    gradient: 'from-[#2D4726] to-[#6B8E4E]',
    shortDesc: 'Descaling, tile and grout cleaning, and sanitization of fittings and fixtures.',
    description:
      'Restore showroom sparkle to your bathrooms. Our technicians remove tough Hyderabad hard-water limescale on glass partitions and chrome mixers, rotary-scrub floor and wall tiles, steam-sanitize commodes, and leave zero harsh chemical odor.',
    featureBadges: [
      { icon: 'shield', label: '99.9% Germ-Free' },
      { icon: 'home', label: 'Hard-Water Descale' },
      { icon: 'leaf', label: 'Fume-Free Safe' },
      { icon: 'clock', label: '60 Min Express' },
    ],
    includes: [
      'Glass partition hard-water stain removal',
      'Wall & floor tile grout machine scrub',
      'Chrome taps, showerheads & mirror polish',
      'High-temp steam toilet & drain sanitization',
    ],
    howWeDoIt: [
      {
        step: '01',
        title: 'Fixture & Shower Glass Limescale Treatment',
        role: 'Bathroom Care Specialist',
        detail: 'Fume-free organic descaling foam coats hard-water spots on glass doors, showerheads, and chrome mixers.',
        tools: 'Organic Descaler · Non-Scratch Pad',
      },
      {
        step: '02',
        title: 'Orbital Tile & Grout Scrubbing',
        role: 'Bathroom Care Specialist',
        detail: 'Hand-held rotary brush powers out soap scum and yellowing along tile joints and floor corners.',
        tools: 'Handheld Orbital Scrubber · Grout Brush',
      },
      {
        step: '03',
        title: 'High-Temperature Steam Disinfection',
        role: 'Sanitization Tech',
        detail: 'Commodes, washbasins, exhaust fans, and floor traps are disinfected using pressurized dry steam.',
        tools: '140°C Steam Cleaner · Bio-Clean',
      },
      {
        step: '04',
        title: 'Dry Wipe, Mirror Polish & Fresh Mist',
        role: 'Quality Check',
        detail: 'All chrome fittings and mirrors dried streak-free with a mild lemongrass botanical finish.',
        tools: 'Squeegee · Lint-Free Microfiber',
      },
    ],
    unitLabel: 'Bathrooms',
    isPopular: true,
    variants: [
      { id: '1bath', label: '1 Bathroom', price: 699, duration: '60 Mins' },
      { id: '2bath', label: '2 Bathrooms', price: 1299, duration: '110 Mins' },
      { id: '3bath', label: '3 Bathrooms', price: 1849, duration: '2.5 Hours' },
    ],
  },
  {
    id: 'sofa-upholstery-shampoo',
    category: 'sofa',
    categoryLabel: 'Sofa Cleaning',
    title: 'Sofa & Upholstery Cleaning',
    subtitle: 'Shampooing & stain treatment',
    heroQuote: 'Plush Cushions, Allergen Free',
    badge: 'Quick Dry',
    rating: 4.9,
    reviews: 760,
    basePrice: 799,
    originalPrice: 1199,
    crewSize: '2 Professionals',
    durationRange: '45 – 90 Mins',
    image: '/images/sofa-cleaning.jpg',
    gallery: [
      '/images/sofa-cleaning.jpg',
      '/images/deep-cleaning.jpg',
      '/images/kitchen-cleaning.jpg',
    ],
    accentColor: '#4A7031',
    gradient: 'from-[#1F331B] to-[#557A46]',
    shortDesc: 'Shampooing and stain treatment for sofas, mattresses, and carpets.',
    description:
      'Breathe easier on spotless cushions. Using industrial HEPA extraction and low-moisture botanical foam, we lift embedded dust mites, coffee spills, pet hair, and odors from fabric, velvet, or leatherette sofas without soaking the foam core.',
    featureBadges: [
      { icon: 'shield', label: 'Allergen Extraction' },
      { icon: 'home', label: 'Fabric & Velvet Safe' },
      { icon: 'leaf', label: 'Botanical Foam' },
      { icon: 'clock', label: 'Dries in 2–3 Hrs' },
    ],
    includes: [
      'Dry HEPA dust & allergen extraction',
      'Fabric-safe foam agitation & spot lift',
      'Wet vacuum extraction (dries in 3 hrs)',
      'Cushion deodorizing & fabric conditioning',
    ],
    howWeDoIt: [
      {
        step: '01',
        title: 'Deep Dry HEPA Vacuuming & Crevice Prep',
        role: 'Upholstery Tech 1',
        detail: 'High-suction HEPA nozzle pulls trapped dust mites, crumbs, and pet dander from cushion seams and backrest folds.',
        tools: 'HEPA Upholstery Vacuum · Crevice Nozzle',
      },
      {
        step: '02',
        title: 'Targeted Spot Stain Pre-Treatment',
        role: 'Upholstery Tech 2',
        detail: 'Tea, coffee, ink, and food marks are treated with pH-neutral fabric spotters tested on a hidden edge first.',
        tools: 'pH-Neutral Spotter · Soft Horsehair Brush',
      },
      {
        step: '03',
        title: 'Low-Moisture Foam Shampoo & Injection Extraction',
        role: '2-Person Extraction Crew',
        detail: 'Gentle rotary foam lifts deep dirt before our powerful extractor pulls 90%+ moisture back out immediately.',
        tools: 'Kärcher-Class Spray Extractor · Soft Pad',
      },
      {
        step: '04',
        title: 'Fabric Conditioning & Air-Dry Finish',
        role: 'Lead Technician',
        detail: 'Cushions are groomed smoothly and misted with allergen-safe fabric refresher — ready to sit within 2–3 hours.',
        tools: 'Fabric Comb · Botanical Deodorizer',
      },
    ],
    unitLabel: 'Sets',
    isPopular: true,
    variants: [
      { id: '3seat', label: '3 Seater', price: 799, duration: '45 Mins' },
      { id: '5seat', label: '5 Seater', price: 1199, duration: '75 Mins' },
      { id: 'lshape', label: 'L-Shape / 7 Seat', price: 1599, duration: '95 Mins' },
    ],
  },
  {
    id: 'home-gardening-lawn-care',
    category: 'gardening',
    categoryLabel: 'Home Gardening',
    title: 'Garden, Lawn & Patio Care',
    subtitle: 'Trimming, weeding, potting & wash',
    heroQuote: 'Lush Green Yards, Neat & Thriving',
    badge: 'Eco Care',
    rating: 4.8,
    reviews: 430,
    basePrice: 999,
    originalPrice: 1399,
    crewSize: '2 – 3 Horticulturists',
    durationRange: '1.5 – 3 Hours',
    image: '/images/gardening.jpg',
    gallery: [
      '/images/gardening.jpg',
      '/images/deep-cleaning.jpg',
    ],
    accentColor: '#3A5A32',
    gradient: 'from-[#1F331B] to-[#4A7031]',
    shortDesc: 'Lawn mowing, hedge shaping, soil aeration, organic compost & patio jet wash.',
    description:
      'Keep your outdoor oasis lush and tidy all year round. Our trained horticulturists handle lawn mowing, ornamental hedge trimming, weed clearing, pot repotting with organic nutrients, and pressure-washing of garden stone pathways.',
    featureBadges: [
      { icon: 'shield', label: 'Trained Gardeners' },
      { icon: 'home', label: 'Full Patio Cleanup' },
      { icon: 'leaf', label: '100% Organic Care' },
      { icon: 'clock', label: 'Waste Bagged Clean' },
    ],
    includes: [
      'Precision lawn mowing & edge trimming',
      'Hedge pruning & dead-leaf clearing',
      'Organic compost & pest-safe misting',
      'Patio & stone pathway pressure wash',
    ],
    howWeDoIt: [
      {
        step: '01',
        title: 'Weed Clearing & Soil Bed Aeration',
        role: 'Lead Horticulturist',
        detail: 'Root-level weed extraction across flower beds, planters, and lawn edges without disturbing ornamental roots.',
        tools: 'Hand Weeder · Soil Fork',
      },
      {
        step: '02',
        title: 'Lawn Mowing & Ornamental Hedge Shaping',
        role: 'Lawn & Pruning Crew (2)',
        detail: 'Uniform grass cutting and crisp architectural shaping of bougainvillea, ficus hedges, and balcony shrubs.',
        tools: 'Rotary Mower · Telescopic Secateurs',
      },
      {
        step: '03',
        title: 'Organic Composting & Neem Pest Shield',
        role: 'Horticulture Specialist',
        detail: 'Top-dressing potted plants and beds with vermicompost plus gentle neem-oil spray for leaf health.',
        tools: 'Organic Vermicompost · Pressure Sprayer',
      },
      {
        step: '04',
        title: 'Patio Pressure Wash & Green Waste Bagging',
        role: 'Full Garden Team',
        detail: 'Stone pathways washed free of moss and clippings neatly bagged for tidy outdoor living.',
        tools: 'Jet Washer · Biodegradable Waste Bags',
      },
    ],
    unitLabel: 'Sessions',
    isPopular: true,
    variants: [
      { id: 'balcony', label: 'Balcony / Terrace', price: 999, duration: '90 Mins' },
      { id: 'lawn', label: 'Standard Lawn', price: 1699, duration: '2.5 Hours' },
      { id: 'estate', label: 'Full Villa Garden', price: 2799, duration: '4 Hours' },
    ],
  },
  {
    id: 'water-tank-cleaning',
    category: 'water-tank',
    categoryLabel: 'Water Tank',
    title: 'Water Tank Cleaning',
    subtitle: 'Overhead & underground sanitization',
    heroQuote: 'Pure Flowing Water Every Day',
    badge: 'Same-Day',
    rating: 4.9,
    reviews: 615,
    basePrice: 899,
    originalPrice: 1299,
    crewSize: '2 Technicians',
    durationRange: '60 – 90 Mins',
    image: '/images/bathroom-cleaning.jpg',
    gallery: [
      '/images/bathroom-cleaning.jpg',
      '/images/deep-cleaning.jpg',
    ],
    accentColor: '#3A5A32',
    gradient: 'from-[#1F331B] to-[#6B8E4E]',
    shortDesc: 'Sludge removal and sanitization of overhead and underground water tanks.',
    description:
      'Ensure safe, clean water for your family. Our multi-stage mechanized process drains sludge, high-pressure washes tank walls, vacuums residual dirt, and applies food-grade antibacterial sanitization for overhead Sintex/RCC and sump tanks.',
    featureBadges: [
      { icon: 'shield', label: '6-Stage Mechanized' },
      { icon: 'home', label: 'Zero Contamination' },
      { icon: 'leaf', label: 'Food-Grade Safe' },
      { icon: 'clock', label: '60 Min Turnaround' },
    ],
    includes: [
      'Complete dewatering & sludge removal',
      'High-pressure rotary wall & floor wash',
      'Vacuum suction of residual sediment',
      'Antibacterial safe-water sanitization',
    ],
    howWeDoIt: [
      {
        step: '01',
        title: 'Motorized Dewatering & Inlet Safety Lock',
        role: 'Tank Technician 1',
        detail: 'Submersible pump drains remaining water while inlet float valves are inspected and secured.',
        tools: 'Submersible Dewatering Pump',
      },
      {
        step: '02',
        title: 'Manual Sludge Desilting & Rotary Pressure Jet',
        role: '2-Person Crew',
        detail: 'Silt and algae biofilm scrubbed off tank walls and corners using high-pressure clean-water jets.',
        tools: 'High-Pressure Jet · Clean Nylon Brushes',
      },
      {
        step: '03',
        title: 'Industrial Wet-Vacuum Residue Extraction',
        role: 'Tank Technician 2',
        detail: 'Every drop of dirty wash water and fine sand sediment is vacuumed dry from the tank floor.',
        tools: 'Industrial Wet Vacuum',
      },
      {
        step: '04',
        title: 'Food-Grade Sanitization & Fresh Rinse',
        role: 'Lead Technician',
        detail: 'Non-toxic food-safe antibacterial mist applied to inner walls, rinsed, and ready for fresh water refill.',
        tools: 'Food-Grade Sanitizer · UV/Chlorine-Free Check',
      },
    ],
    unitLabel: 'Tanks',
    isPopular: false,
    variants: [
      { id: '1000l', label: 'Up to 1000L', price: 899, duration: '60 Mins' },
      { id: '2000l', label: '1000L – 2000L', price: 1299, duration: '90 Mins' },
      { id: 'sump', label: 'Sump + Overhead', price: 1999, duration: '2 Hours' },
    ],
  },
  {
    id: 'move-in-deep-clean',
    category: 'deep-cleaning',
    categoryLabel: 'Deep Cleaning',
    title: 'Apartment & Villa Cleaning',
    subtitle: 'Move-in, move-out & periodic upkeep',
    heroQuote: 'Unpack Into Pure Perfection',
    badge: 'New Home',
    rating: 4.9,
    reviews: 512,
    basePrice: 2899,
    originalPrice: 3699,
    crewSize: '3 – 5 Professionals',
    durationRange: '4 – 7 Hours',
    image: '/images/deep-cleaning.jpg',
    gallery: [
      '/images/deep-cleaning.jpg',
      '/images/bathroom-cleaning.jpg',
      '/images/kitchen-cleaning.jpg',
    ],
    accentColor: '#1F331B',
    gradient: 'from-[#1F331B] to-[#4A7031]',
    shortDesc: 'Full-property cleaning for move-in, move-out, or periodic upkeep across Hyderabad.',
    description:
      'Moving into a freshly painted or new apartment in Hyderabad? Our multi-person crew removes stubborn paint drops, silicone marks, fine construction dust inside wardrobes and lofts, and deep-sanitizes every bath and kitchen before your furniture arrives.',
    featureBadges: [
      { icon: 'shield', label: 'Post-Paint Cleanup' },
      { icon: 'home', label: 'Inside All Cupboards' },
      { icon: 'leaf', label: 'Move-In Ready' },
      { icon: 'clock', label: 'Dedicated 4+ Crew' },
    ],
    includes: [
      'Paint-speck & sticker residue scraping',
      'Inside empty wardrobes, lofts & drawers',
      'Floor buffing & high-dusting',
      'Complete kitchen & bath disinfection',
    ],
    howWeDoIt: [
      {
        step: '01',
        title: 'Fine Cement & Paint Residue Detailing',
        role: '2 Finishing Technicians',
        detail: 'Safe glass-blade removal of paint splatters, POP dust, and builder stickers from windows, tiles, and hinges.',
        tools: 'Safety Scrapers · Solvent-Free Removers',
      },
      {
        step: '02',
        title: 'Interior Wardrobe, Loft & Sliding Track Clean',
        role: 'Cabinetry Specialist',
        detail: 'Vacuuming sawdust from drawer rails and wiping all shelf interiors dry with antibacterial mist.',
        tools: 'HEPA Vacuum · Detail Brushes',
      },
      {
        step: '03',
        title: 'Full Kitchen, Bathroom & Balcony Wash',
        role: '2 Sanitation Techs',
        detail: 'Steam sanitization of brand-new sanitaryware, modular counters, utility drains, and glass railings.',
        tools: 'Steam Unit · Microfiber Kits',
      },
      {
        step: '04',
        title: 'Single-Disc Floor Buff & Keys Handover',
        role: 'Team Supervisor',
        detail: 'Floor buffing removes contractor haze so your new home shines before movers arrive.',
        tools: 'Floor Scrubber · Gloss Pads',
      },
    ],
    unitLabel: 'Homes',
    isPopular: false,
    variants: [
      { id: '1bhk', label: '1 BHK', price: 2899, duration: '4 Hours' },
      { id: '2bhk', label: '2 BHK', price: 3899, duration: '5.5 Hours' },
      { id: '3bhk', label: '3 BHK', price: 4899, duration: '7 Hours' },
    ],
  },
  {
    id: 'carpet-mattress-care',
    category: 'sofa',
    categoryLabel: 'Sofa Cleaning',
    title: 'Carpet, Rug & Mattress Care',
    subtitle: 'Deep stain lift & allergen removal',
    heroQuote: 'Deeper Sleep, Cleaner Air',
    badge: 'Allergy Shield',
    rating: 4.9,
    reviews: 410,
    basePrice: 849,
    originalPrice: 1199,
    crewSize: '1 – 2 Professionals',
    durationRange: '45 – 75 Mins',
    image: '/images/sofa-cleaning.jpg',
    gallery: [
      '/images/sofa-cleaning.jpg',
      '/images/deep-cleaning.jpg',
    ],
    accentColor: '#4A7031',
    gradient: 'from-[#2D4726] to-[#84A955]',
    shortDesc: 'Gentle fiber shampooing for area rugs & deep dust-mite extraction for mattresses.',
    description:
      'Protect your family from hidden allergens in rugs and mattresses. Our dual-action HEPA beater brush and low-moisture botanical shampoo lift sweat marks, odors, and dust mites while keeping fibers plush and quick to dry.',
    featureBadges: [
      { icon: 'shield', label: 'Dust-Mite Extraction' },
      { icon: 'home', label: 'Both Sides Cleaned' },
      { icon: 'leaf', label: 'Hypoallergenic' },
      { icon: 'clock', label: 'Same-Day Ready' },
    ],
    includes: [
      'Deep vibration dust-mite extraction',
      'Spot stain pre-treatment',
      'Low-moisture rotary shampoo',
      'Fresh botanical deodorizing mist',
    ],
    howWeDoIt: [
      {
        step: '01',
        title: 'Vibration HEPA Dust-Mite Extraction',
        role: 'Upholstery Specialist',
        detail: 'High-frequency vibrating head dislodges fine skin flakes and allergens trapped inside mattress quilting or rug pile.',
        tools: 'Vibrating HEPA Head · UV Sanitizer',
      },
      {
        step: '02',
        title: 'Organic Enzyme Stain Pre-Spotting',
        role: 'Upholstery Specialist',
        detail: 'Targeted spot treatment gently breaks down organic spills and yellowing without bleaching fibers.',
        tools: 'Hypoallergenic Enzyme Spotter',
      },
      {
        step: '03',
        title: 'Low-Moisture Shampoo & Vacuum Pull',
        role: '2-Person Team (Large Sets)',
        detail: 'Rich dry-foam scrub followed by immediate high-suction extraction so mattresses can be used the same evening.',
        tools: 'Extraction Unit · Soft Rotary Head',
      },
      {
        step: '04',
        title: 'Botanical Deodorize & Pile Grooming',
        role: 'Quality Check',
        detail: 'Gentle eucalyptus mist neutralizes stale odors and leaves rugs brushed evenly.',
        tools: 'Fiber Brush · Botanical Mist',
      },
    ],
    unitLabel: 'Items',
    isPopular: false,
    variants: [
      { id: 'single', label: '1 Rug / Single Bed', price: 849, duration: '45 Mins' },
      { id: 'queen', label: 'Queen / Large Rug', price: 1199, duration: '60 Mins' },
      { id: 'king', label: 'King + 2 Cushions', price: 1499, duration: '75 Mins' },
    ],
  },
];

export const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Book',
    desc: 'Pick services online, call, or WhatsApp us at +91 77299 46387 with your Hyderabad address.',
  },
  {
    step: '02',
    title: 'Clean',
    desc: 'Our trained, verified team arrives on schedule with professional HEPA & steam equipment.',
  },
  {
    step: '03',
    title: 'Inspect',
    desc: 'Walk through every room, kitchen, bath, sofa, or garden with our quality checklist.',
  },
  {
    step: '04',
    title: 'Enjoy',
    desc: 'Walk into a spotless, sanitized home — and book your next clean whenever you need it.',
  },
];

export const FAQ_ITEMS = [
  {
    q: 'Which areas in Hyderabad do you cover?',
    a: 'We currently serve Gachibowli, Hitech City, Madhapur, Kondapur, Miyapur, Kukatpally, Jubilee Hills, Banjara Hills, Secunderabad, Uppal, LB Nagar, Manikonda, Nallagandla, Attapur, and surrounding parts of Hyderabad.',
  },
  {
    q: 'Do you provide same-day home cleaning service?',
    a: 'Yes, same-day appointments are available in most serviceable areas, subject to team availability. Call or WhatsApp us at +91 77299 46387 to check a slot for today.',
  },
  {
    q: 'What cleaning products do you use?',
    a: 'Our team uses professional-grade, eco-certified cleaning products and HEPA/steam equipment suited to each surface, safe for children, pets, and people with allergies.',
  },
  {
    q: 'How do I get a price quote?',
    a: 'Add services to your Booking Bag for an instant estimate, or call/WhatsApp us with your home size and our team will share a clear quote before booking.',
  },
];
