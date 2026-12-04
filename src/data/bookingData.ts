export type JourneyServiceId =
  | 'home-cleaning'
  | 'office-cleaning'
  | 'garden-maintenance'
  | 'lawn-care'
  | 'deep-cleaning';

export type BookingTrackingStatus =
  | 'Confirmed'
  | 'Assigned'
  | 'On the way'
  | 'Started'
  | 'Completed';

export const TRACKING_STATUS_ORDER: BookingTrackingStatus[] = [
  'Confirmed',
  'Assigned',
  'On the way',
  'Started',
  'Completed',
];

export interface JourneyServiceOption {
  id: JourneyServiceId;
  title: string;
  tagline: string;
  image: string;
  startingLabel: string;
  isGardening: boolean;
}

export const JOURNEY_SERVICES: JourneyServiceOption[] = [
  {
    id: 'home-cleaning',
    title: 'Home Cleaning',
    tagline: 'Regular or full-house cleaning for 1 BHK to Villas',
    image: '/images/deep-cleaning.jpg',
    startingLabel: 'From ₹1,499',
    isGardening: false,
  },
  {
    id: 'office-cleaning',
    title: 'Office Cleaning',
    tagline: 'Workstations, cabins, pantry & washrooms',
    image: '/images/kitchen-cleaning.jpg',
    startingLabel: 'Based on sq ft / Quote',
    isGardening: false,
  },
  {
    id: 'garden-maintenance',
    title: 'Garden Maintenance',
    tagline: 'Plant care, pruning, weeding & garden cleanup',
    image: '/images/gardening.jpg',
    startingLabel: 'From ₹999',
    isGardening: true,
  },
  {
    id: 'lawn-care',
    title: 'Lawn Care',
    tagline: 'Grass cutting, edging & seasonal lawn upkeep',
    image: '/images/gardening.jpg',
    startingLabel: 'Area & frequency based',
    isGardening: true,
  },
  {
    id: 'deep-cleaning',
    title: 'Deep Cleaning',
    tagline: 'Intensive top-to-bottom sanitization & machine scrub',
    image: '/images/sofa-cleaning.jpg',
    startingLabel: 'From ₹2,499',
    isGardening: false,
  },
];

export interface RequirementOption {
  id: string;
  label: string;
  sublabel?: string;
  basePrice: number;
  requiresQuote?: boolean;
}

export const SERVICE_REQUIREMENTS: Record<JourneyServiceId, RequirementOption[]> = {
  'home-cleaning': [
    { id: '1bhk', label: '1 BHK', sublabel: 'Up to 700 sq ft', basePrice: 1499 },
    { id: '2bhk', label: '2 BHK', sublabel: '700 – 1,200 sq ft', basePrice: 2199 },
    { id: '3bhk', label: '3 BHK', sublabel: '1,200 – 1,800 sq ft', basePrice: 2899 },
    { id: '4bhk', label: '4 BHK', sublabel: '1,800 – 2,600 sq ft', basePrice: 3799 },
    { id: 'villa', label: 'Villa / Independent House', sublabel: '2,600+ sq ft', basePrice: 5299 },
  ],
  'deep-cleaning': [
    { id: '1bhk', label: '1 BHK', sublabel: 'Full deep scrub', basePrice: 2499 },
    { id: '2bhk', label: '2 BHK', sublabel: 'Full deep scrub', basePrice: 3499 },
    { id: '3bhk', label: '3 BHK', sublabel: 'Full deep scrub', basePrice: 4499 },
    { id: '4bhk', label: '4 BHK', sublabel: 'Full deep scrub', basePrice: 5699 },
    { id: 'villa', label: 'Villa / Independent House', sublabel: 'Custom inspection option', basePrice: 7499 },
  ],
  'office-cleaning': [
    { id: 'under-1000', label: 'Small Office (< 1,000 sq ft)', sublabel: 'Up to 15 desks', basePrice: 2499 },
    { id: '1000-2500', label: 'Medium Office (1,000 – 2,500 sq ft)', sublabel: '15 – 40 desks', basePrice: 4499 },
    { id: '2500-5000', label: 'Large Office (2,500 – 5,000 sq ft)', sublabel: '40 – 80 desks', basePrice: 7999 },
    { id: '5000-plus', label: 'Corporate Floor (5,000+ sq ft)', sublabel: 'Custom site inspection', basePrice: 0, requiresQuote: true },
  ],
  'garden-maintenance': [
    { id: 'small-garden', label: 'Small garden', sublabel: 'Up to 300 sq ft', basePrice: 999 },
    { id: 'medium-garden', label: 'Medium garden', sublabel: '300 – 800 sq ft', basePrice: 1699 },
    { id: 'large-garden', label: 'Large garden', sublabel: '800 – 2,000 sq ft', basePrice: 2799 },
    { id: 'terrace-garden', label: 'Terrace garden', sublabel: 'Pots & rooftop beds', basePrice: 1499 },
    { id: 'custom-garden', label: 'Custom / Estate Landscaping', sublabel: 'Free site quote', basePrice: 0, requiresQuote: true },
  ],
  'lawn-care': [
    { id: 'small-lawn', label: 'Small garden lawn', sublabel: 'One-time mow & trim', basePrice: 999 },
    { id: 'medium-lawn', label: 'Medium garden lawn', sublabel: 'Mow, edge & weed clear', basePrice: 1699 },
    { id: 'large-lawn', label: 'Large garden lawn', sublabel: 'Full turf & hedge care', basePrice: 2699 },
    { id: 'terrace-lawn', label: 'Terrace garden / Artificial turf', sublabel: 'Deep brush & wash', basePrice: 1299 },
    { id: 'lawn-maintenance', label: 'Monthly Lawn Maintenance', sublabel: 'Bi-weekly visits (Quote)', basePrice: 0, requiresQuote: true },
  ],
};

export const ADDITIONAL_REQUIREMENTS: Record<'cleaning' | 'gardening', { id: string; label: string; price: number }[]> = {
  cleaning: [
    { id: 'balcony', label: 'Balcony & Utility Wash', price: 399 },
    { id: 'chimney', label: 'Kitchen Chimney Degreasing', price: 599 },
    { id: 'fridge', label: 'Refrigerator Interior Clean', price: 349 },
    { id: 'sofa-addon', label: '3-Seater Sofa Shampoo', price: 799 },
    { id: 'water-tank', label: 'Overhead Water Tank (1000L)', price: 899 },
  ],
  gardening: [
    { id: 'organic-compost', label: 'Organic Compost & Soil Enrichment', price: 499 },
    { id: 'pest-spray', label: 'Neem & Eco Pest Control Spray', price: 399 },
    { id: 'repotting', label: 'Pot Repotting (Up to 8 pots)', price: 549 },
    { id: 'patio-wash', label: 'Patio & Stone Pathway Jet Wash', price: 699 },
    { id: 'green-waste', label: 'Green Waste Bagging & Disposal', price: 299 },
  ],
};

export interface WorkTypeOption {
  id: string;
  label: string;
  desc: string;
  multiplier: number;
}

export const WORK_TYPES: Record<'cleaning' | 'gardening', WorkTypeOption[]> = {
  cleaning: [
    { id: 'regular', label: 'Regular cleaning', desc: 'Sweeping, mopping, dusting & surface wipe', multiplier: 0.85 },
    { id: 'deep', label: 'Deep cleaning', desc: 'Machine scrub, corners, fans & sanitization', multiplier: 1.0 },
    { id: 'bathroom', label: 'Bathroom cleaning', desc: 'Hard-water descaling, tiles & steam clean', multiplier: 0.7 },
    { id: 'kitchen', label: 'Kitchen cleaning', desc: 'Chimney, hob, backsplash & cabinet degreasing', multiplier: 0.75 },
    { id: 'full-house', label: 'Full house cleaning', desc: 'Complete interior, kitchen & bathrooms', multiplier: 1.1 },
    { id: 'move-in-out', label: 'Move-in / Move-out cleaning', desc: 'Empty-home paint & residue deep clean', multiplier: 1.2 },
  ],
  gardening: [
    { id: 'plant-maintenance', label: 'Plant maintenance', desc: 'Watering check, deadheading & soil loosening', multiplier: 0.9 },
    { id: 'grass-cutting', label: 'Grass cutting', desc: 'Even lawn mowing & border edging', multiplier: 1.0 },
    { id: 'trimming-pruning', label: 'Trimming and pruning', desc: 'Hedge shaping & branch trimming', multiplier: 1.05 },
    { id: 'weed-removal', label: 'Weed removal', desc: 'Root-level weed clearing across beds', multiplier: 0.95 },
    { id: 'complete-cleanup', label: 'Complete garden cleanup', desc: 'Mowing, pruning, weeding & patio wash', multiplier: 1.25 },
  ],
};

export interface TimeSlotOption {
  id: string;
  label: string;
  availableStaff: number;
}

export const TIME_SLOTS: TimeSlotOption[] = [
  { id: '09-11', label: '9:00 AM – 11:00 AM', availableStaff: 4 },
  { id: '11-13', label: '11:00 AM – 1:00 PM', availableStaff: 3 },
  { id: '14-16', label: '2:00 PM – 4:00 PM', availableStaff: 2 },
  { id: '16-18', label: '4:00 PM – 6:00 PM', availableStaff: 3 },
];

export interface StaffMember {
  id: string;
  name: string;
  role: string;
  specialty: 'Cleaning' | 'Gardening' | 'All-Rounder';
  phone: string;
  available: boolean;
  rating: number;
}

export const DEFAULT_STAFF: StaffMember[] = [
  {
    id: 'staff-1',
    name: 'Rajesh Kumar',
    role: 'Senior Deep Cleaning Lead',
    specialty: 'Cleaning',
    phone: '+91 98480 11223',
    available: true,
    rating: 4.9,
  },
  {
    id: 'staff-2',
    name: 'Lakshmi Devi',
    role: 'Kitchen & Bath Specialist',
    specialty: 'Cleaning',
    phone: '+91 98480 22334',
    available: true,
    rating: 4.9,
  },
  {
    id: 'staff-3',
    name: 'Suresh Reddy',
    role: 'Horticulture & Lawn Expert',
    specialty: 'Gardening',
    phone: '+91 98480 33445',
    available: true,
    rating: 4.8,
  },
  {
    id: 'staff-4',
    name: 'Ramesh Naik',
    role: 'Sofa & Upholstery Technician',
    specialty: 'All-Rounder',
    phone: '+91 98480 44556',
    available: false,
    rating: 4.8,
  },
];

export interface SavedAddress {
  tag: 'Home' | 'Office' | 'Other';
  pinCode: string;
  houseNo: string;
  streetArea: string;
  landmark: string;
  city: string;
}

export const DEMO_SAVED_ADDRESSES: SavedAddress[] = [
  {
    tag: 'Home',
    pinCode: '500032',
    houseNo: 'Flat 402, Palm Residency',
    streetArea: 'Telecom Nagar, Gachibowli',
    landmark: 'Near Biodiversity Park',
    city: 'Hyderabad',
  },
  {
    tag: 'Office',
    pinCode: '500081',
    houseNo: '3rd Floor, Cyber Pearl',
    streetArea: 'Hitech City, Madhapur',
    landmark: 'Opposite Mindspace Gate 2',
    city: 'Hyderabad',
  },
  {
    tag: 'Other',
    pinCode: '500084',
    houseNo: 'Villa 14, Green Meadows',
    streetArea: 'Kondapur',
    landmark: 'Near Botanical Garden',
    city: 'Hyderabad',
  },
];

export interface SavedLocationEntry {
  tag: string;
  streetArea: string;
  pinCode: string;
  city: string;
  lat: number;
  lng: number;
  savedAt: string;
}

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  phone: string;
  role: 'customer' | 'admin';
  savedLocations?: SavedLocationEntry[];
  createdAt: string;
}

export interface BookingRecord {
  bookingId: string;
  userId?: string;
  userEmail?: string;
  serviceId: JourneyServiceId;
  serviceTitle: string;
  propertySize: string;
  workType: string;
  additionalServices: string[];
  address: {
    tag: string;
    pinCode: string;
    houseNo: string;
    streetArea: string;
    landmark: string;
    city: string;
    coords?: { lat: number; lng: number };
  };
  date: string;
  timeSlot: string;
  customer: {
    name: string;
    mobile: string;
    otpVerified: boolean;
    instructions: string;
    photos: string[];
  };
  pricing: {
    estimatedPrice: number;
    isQuoteRequest: boolean;
  };
  paymentMethod: 'UPI' | 'Credit / Debit Card' | 'Cash' | 'Free Quote';
  status: BookingTrackingStatus;
  assignedStaff?: {
    id: string;
    name: string;
    phone: string;
    role: string;
  };
  verificationPhotos?: {
    before?: string;
    after?: string;
  };
  notifications?: string[];
  review?: {
    rating: number;
    comment: string;
  };
  createdAt: string;
}

export function getServiceImageForBooking(serviceId: JourneyServiceId): string {
  const match = JOURNEY_SERVICES.find((s) => s.id === serviceId);
  return match?.image || '/images/deep-cleaning.jpg';
}

export const DEFAULT_BOOKINGS: BookingRecord[] = [
  {
    bookingId: 'SSV-HYD-842190',
    serviceId: 'deep-cleaning',
    serviceTitle: 'Deep Cleaning',
    propertySize: '3 BHK',
    workType: 'Full house cleaning',
    additionalServices: ['Kitchen Chimney Degreasing', 'Balcony & Utility Wash'],
    address: {
      tag: 'Home',
      pinCode: '500032',
      houseNo: 'Flat 604, My Home Avatar',
      streetArea: 'Narsingi, Gachibowli',
      landmark: 'Near Outer Ring Road Exit 18',
      city: 'Hyderabad',
      coords: { lat: 17.3924, lng: 78.3612 },
    },
    date: 'Saturday, Dec 5',
    timeSlot: '9:00 AM – 11:00 AM',
    customer: {
      name: 'Anitha Reddy',
      mobile: '+91 98480 41290',
      otpVerified: true,
      instructions: 'Pet-friendly eco solution preferred. Focus on modular kitchen chimney and master bath glass.',
      photos: [],
    },
    pricing: {
      estimatedPrice: 5650,
      isQuoteRequest: false,
    },
    paymentMethod: 'UPI',
    status: 'Confirmed',
    notifications: [
      'WhatsApp & SMS sent to +91 98480 41290: Booking SSV-HYD-842190 confirmed for Saturday, Dec 5 (9:00 AM – 11:00 AM).',
    ],
    createdAt: new Date(Date.now() - 22 * 60 * 1000).toISOString(),
  },
  {
    bookingId: 'SSV-HYD-793514',
    serviceId: 'home-cleaning',
    serviceTitle: 'Home Cleaning',
    propertySize: '2 BHK',
    workType: 'Kitchen cleaning',
    additionalServices: ['Refrigerator Interior Clean', '3-Seater Sofa Shampoo'],
    address: {
      tag: 'Home',
      pinCode: '500084',
      houseNo: 'Tower B, 1102, SMR Vinay Iconia',
      streetArea: 'Kondapur',
      landmark: 'Opposite Chirec International School',
      city: 'Hyderabad',
      coords: { lat: 17.4664, lng: 78.3521 },
    },
    date: 'Friday, Dec 4',
    timeSlot: '2:00 PM – 4:00 PM',
    customer: {
      name: 'Venkatesh Rao',
      mobile: '+91 90001 88412',
      otpVerified: true,
      instructions: 'Gate pass registered at Main Security under SSV Cleaning. Please bring HEPA sofa nozzle.',
      photos: [],
    },
    pricing: {
      estimatedPrice: 2658,
      isQuoteRequest: false,
    },
    paymentMethod: 'Credit / Debit Card',
    status: 'On the way',
    assignedStaff: {
      id: 'staff-2',
      name: 'Lakshmi Devi',
      phone: '+91 98480 22334',
      role: 'Kitchen & Bath Specialist',
    },
    notifications: [
      'WhatsApp/SMS: Lakshmi Devi is on the way to SMR Vinay Iconia, Kondapur.',
      'Booking SSV-HYD-793514 assigned to Lakshmi Devi.',
    ],
    createdAt: new Date(Date.now() - 140 * 60 * 1000).toISOString(),
  },
  {
    bookingId: 'SSV-HYD-761082',
    serviceId: 'garden-maintenance',
    serviceTitle: 'Garden Maintenance',
    propertySize: 'Medium garden',
    workType: 'Complete garden cleanup',
    additionalServices: ['Organic Compost & Soil Enrichment', 'Patio & Stone Pathway Jet Wash'],
    address: {
      tag: 'Home',
      pinCode: '500033',
      houseNo: 'Plot 48, Road No. 36',
      streetArea: 'Jubilee Hills',
      landmark: 'Near Peddamma Gudi Temple',
      city: 'Hyderabad',
      coords: { lat: 17.4319, lng: 78.4071 },
    },
    date: 'Friday, Dec 4',
    timeSlot: '11:00 AM – 1:00 PM',
    customer: {
      name: 'Srinivasulu Naidu',
      mobile: '+91 98490 77310',
      otpVerified: true,
      instructions: 'Trim bougainvillea along compound wall and jet-wash limestone courtyard.',
      photos: [],
    },
    pricing: {
      estimatedPrice: 3156,
      isQuoteRequest: false,
    },
    paymentMethod: 'Cash',
    status: 'Started',
    assignedStaff: {
      id: 'staff-3',
      name: 'Suresh Reddy',
      phone: '+91 98480 33445',
      role: 'Horticulture & Lawn Expert',
    },
    notifications: [
      'WhatsApp/SMS: Suresh Reddy started Garden Maintenance at Plot 48, Jubilee Hills.',
    ],
    createdAt: new Date(Date.now() - 290 * 60 * 1000).toISOString(),
  },
];

