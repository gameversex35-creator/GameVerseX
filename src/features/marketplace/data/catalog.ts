import type { MarketCategory, MarketCategorySlug, MarketProduct } from '../types/marketplace.types';
import keyboardMouseImg from '../assets/images/mkt_keyboard_mouse_1798635413331.jpg';
import monitorChairImg from '../assets/images/mkt_monitor_chair_1798635413642.jpg';
import merchApparelImg from '../assets/images/mkt_merch_apparel_1798635415168.jpg';
import deskAccessoriesImg from '../assets/images/mkt_desk_accessories_1798635415271.jpg';
import mechanicalKeyboardImg from '../assets/images/prod_mechanical_keyboard.jpg';
import rgbMouseImg from '../assets/images/prod_rgb_mouse.jpg';
import wirelessHeadsetImg from '../assets/images/prod_wireless_headset.jpg';
import gamingControllerImg from '../assets/images/prod_gaming_controller.jpg';
import gamingMicrophoneImg from '../assets/images/prod_gaming_microphone.jpg';
import gamingMonitorImg from '../assets/images/prod_gaming_monitor.jpg';
import gamingChairImg from '../assets/images/prod_gaming_chair.jpg';
import rgbMousepadImg from '../assets/images/prod_rgb_mousepad_1798637209651.jpg';
import rgbDeskLightImg from '../assets/images/prod_rgb_desk_light_1798637212381.jpg';
import laptopCoolingPadImg from '../assets/images/prod_laptop_cooling_pad_1798637211284.jpg';
import gamingTshirtImg from '../assets/images/prod_gaming_tshirt.jpg';
import gamingHoodieImg from '../assets/images/prod_gaming_hoodie.jpg';
import gamingCapImg from '../assets/images/prod_gaming_cap.jpg';
import gamingPosterImg from '../assets/images/prod_gaming_poster_1798637210628.jpg';
import gamingDeskMatImg from '../assets/images/prod_gaming_desk_mat_1798637211310.jpg';
import controllerStandImg from '../assets/images/prod_controller_stand.jpg';
import headphoneStandImg from '../assets/images/prod_headphone_stand.jpg';
import mouseBungeeImg from '../assets/images/prod_mouse_bungee.jpg';
import gamingWebcamImg from '../assets/images/prod_gaming_webcam.jpg';
import gamingGlovesImg from '../assets/images/prod_gaming_gloves_1798637212599.jpg';

/**
 * Local catalog mirroring the MongoDB `categories` and `products` schemas.
 * Uses static ES module imports so Vite bundles all 24 assets in production builds.
 */
export const MARKET_IMAGES = {
  keyboardMouse: keyboardMouseImg,
  monitorChair: monitorChairImg,
  merchApparel: merchApparelImg,
  deskAccessories: deskAccessoriesImg,
} as const;

/**
 * Distinct per-product studio photography (zero duplicates across all 20 products).
 */
export const MARKET_PRODUCT_IMAGES = {
  mechanicalKeyboard: mechanicalKeyboardImg,
  rgbMouse: rgbMouseImg,
  wirelessHeadset: wirelessHeadsetImg,
  gamingController: gamingControllerImg,
  gamingMicrophone: gamingMicrophoneImg,
  gamingMonitor: gamingMonitorImg,
  gamingChair: gamingChairImg,
  rgbMousepad: rgbMousepadImg,
  rgbDeskLight: rgbDeskLightImg,
  laptopCoolingPad: laptopCoolingPadImg,
  gamingTshirt: gamingTshirtImg,
  gamingHoodie: gamingHoodieImg,
  gamingCap: gamingCapImg,
  gamingPoster: gamingPosterImg,
  gamingDeskMat: gamingDeskMatImg,
  controllerStand: controllerStandImg,
  headphoneStand: headphoneStandImg,
  mouseBungee: mouseBungeeImg,
  gamingWebcam: gamingWebcamImg,
  gamingGloves: gamingGlovesImg,
} as const;

export const MARKET_CATEGORIES: readonly MarketCategory[] = [
  {
    _id: 'cat-gaming-accessories',
    slug: 'gaming-accessories',
    name: 'Gaming Accessories',
    description: 'Mechanical keyboards, mice, wireless headsets, controllers, and studio microphones.',
    imageUrl: MARKET_IMAGES.keyboardMouse,
    imageAlt: 'Matte-black mechanical gaming keyboard and ultralight wireless mouse on dark basalt',
    subcategories: [
      'Mechanical Gaming Keyboard',
      'RGB Gaming Mouse',
      'Wireless Gaming Headset',
      'Gaming Controller',
      'Gaming Microphone',
    ],
  },
  {
    _id: 'cat-gaming-setup',
    slug: 'gaming-setup',
    name: 'Gaming Setup',
    description: 'Displays, ergonomic chairs, illuminated mousepads, desk lighting, and laptop cooling.',
    imageUrl: MARKET_IMAGES.monitorChair,
    imageAlt: 'Curved OLED gaming monitor and ergonomic mesh chair in a minimalist dark desk setup',
    subcategories: [
      'Gaming Monitor',
      'Gaming Chair',
      'RGB Mousepad',
      'RGB Desk Light',
      'Laptop Cooling Pad',
    ],
  },
  {
    _id: 'cat-gaming-merchandise',
    slug: 'gaming-merchandise',
    name: 'Gaming Merchandise',
    description: 'Heavyweight tees, hoodies, structured caps, art posters, and extended desk mats.',
    imageUrl: MARKET_IMAGES.merchApparel,
    imageAlt: 'Matte-black heavyweight hoodie, folded charcoal t-shirt, and cap on dark concrete',
    subcategories: [
      'Gaming T-Shirt',
      'Gaming Hoodie',
      'Gaming Cap',
      'Gaming Poster',
      'Gaming Desk Mat',
    ],
  },
  {
    _id: 'cat-gaming-gear',
    slug: 'gaming-gear',
    name: 'Gaming Gear',
    description: 'Controller stands, headphone docks, mouse bungees, webcams, and precision gloves.',
    imageUrl: MARKET_IMAGES.deskAccessories,
    imageAlt: 'Gunmetal headphone stand, controller charging dock, 4K webcam, and mouse bungee',
    subcategories: [
      'Controller Stand',
      'Headphone Stand',
      'Mouse Bungee',
      'Gaming Webcam',
      'Gaming Gloves',
    ],
  },
] as const;

export const MARKET_CATEGORY_MAP: Record<MarketCategorySlug, MarketCategory> =
  MARKET_CATEGORIES.reduce(
    (acc, category) => {
      acc[category.slug] = category;
      return acc;
    },
    {} as Record<MarketCategorySlug, MarketCategory>,
  );

export const MARKET_PRODUCTS: readonly MarketProduct[] = [
  // ---- GAMING ACCESSORIES (5) ----
  {
    _id: 'prd-acc-001',
    slug: 'mechanical-gaming-keyboard',
    sku: 'GVX-ACC-KB75',
    name: 'Mechanical Gaming Keyboard',
    categorySlug: 'gaming-accessories',
    subcategory: 'Mechanical Gaming Keyboard',
    priceInr: 7499,
    shortDescription: '75% CNC aluminum frame with hot-swappable linear switches and muted per-key backlighting.',
    description: 'Built on a gasket-mounted aluminum chassis for crisp acoustics and minimal desk footprint. Features hot-swappable mechanical switches, PBT double-shot keycaps, detachable braided USB-C cable, and configurable cool-tone per-key lighting.',
    availability: 'in_stock',
    imageUrl: MARKET_PRODUCT_IMAGES.mechanicalKeyboard,
    imageAlt: 'Matte-black 75% anodized aluminum mechanical gaming keyboard',
    gallery: [MARKET_PRODUCT_IMAGES.mechanicalKeyboard],
    specs: [
      { label: 'Layout', value: '75% Compact (82 Keys)' },
      { label: 'Frame', value: 'Anodized Aluminum' },
      { label: 'Switches', value: 'Hot-Swappable Linear' },
      { label: 'Connectivity', value: 'USB-C Wired / 2.4 GHz' },
      { label: 'Keycaps', value: 'Double-Shot PBT' },
    ],
    isFeatured: true,
    isTrending: true,
    createdAt: '2026-12-20T10:00:00Z',
  },
  {
    _id: 'prd-acc-002',
    slug: 'rgb-gaming-mouse',
    sku: 'GVX-ACC-MS01',
    name: 'RGB Gaming Mouse',
    categorySlug: 'gaming-accessories',
    subcategory: 'RGB Gaming Mouse',
    priceInr: 3999,
    shortDescription: 'Ultralight 56g honeycomb shell with 26,000 DPI optical sensor and subtle perimeter lighting.',
    description: 'Engineered for zero-drag competitive tracking with PTFE virgin-grade skates, optical micro-switches rated for 80 million clicks, and customizable low-glare RGB edge lighting.',
    availability: 'in_stock',
    imageUrl: MARKET_PRODUCT_IMAGES.rgbMouse,
    imageAlt: 'Ultralight matte-black ergonomic RGB gaming mouse on dark basalt',
    gallery: [MARKET_PRODUCT_IMAGES.rgbMouse],
    specs: [
      { label: 'Weight', value: '56 g' },
      { label: 'Sensor', value: '26,000 DPI Optical' },
      { label: 'Polling Rate', value: 'Up to 1000 Hz' },
      { label: 'Battery Life', value: 'Up to 70 Hours' },
    ],
    isTrending: true,
    createdAt: '2026-12-18T10:00:00Z',
  },
  {
    _id: 'prd-acc-003',
    slug: 'wireless-gaming-headset',
    sku: 'GVX-ACC-HS02',
    name: 'Wireless Gaming Headset',
    categorySlug: 'gaming-accessories',
    subcategory: 'Wireless Gaming Headset',
    priceInr: 8999,
    shortDescription: 'Low-latency 2.4 GHz spatial audio headset with memory-foam cushions and dual-mode Bluetooth.',
    description: '50mm neodymium drivers tuned for directional clarity in tactical titles and warm cinematic depth for story campaigns. Retractable noise-canceling mic keeps squad comms crisp.',
    availability: 'in_stock',
    imageUrl: MARKET_PRODUCT_IMAGES.wirelessHeadset,
    imageAlt: 'Matte-black wireless over-ear gaming headset on dark studio background',
    gallery: [MARKET_PRODUCT_IMAGES.wirelessHeadset],
    specs: [
      { label: 'Drivers', value: '50 mm Neodymium' },
      { label: 'Connectivity', value: '2.4 GHz / Bluetooth 5.3' },
      { label: 'Battery', value: 'Up to 42 Hours' },
      { label: 'Weight', value: '285 g' },
    ],
    isFeatured: true,
    createdAt: '2026-12-16T10:00:00Z',
  },
  {
    _id: 'prd-acc-004',
    slug: 'gaming-controller',
    sku: 'GVX-ACC-CT04',
    name: 'Gaming Controller',
    categorySlug: 'gaming-accessories',
    subcategory: 'Gaming Controller',
    priceInr: 4999,
    shortDescription: 'Drift-resistant hall-effect analog sticks with textured grips and remappable rear paddles.',
    description: 'Designed for multi-platform PC and console play, featuring precision hall-effect joysticks, adjustable hair-trigger locks, tactile mechanical face buttons, and low-latency wireless sync.',
    availability: 'low_stock',
    imageUrl: MARKET_PRODUCT_IMAGES.gamingController,
    imageAlt: 'Sculpted matte-black precision wireless gaming controller with gunmetal accents',
    gallery: [MARKET_PRODUCT_IMAGES.gamingController],
    specs: [
      { label: 'Thumbsticks', value: 'Hall-Effect Anti-Drift' },
      { label: 'Rear Paddles', value: '2 Remappable Paddles' },
      { label: 'Compatibility', value: 'PC / Android / Console' },
      { label: 'Charging', value: 'USB-C Fast Charge' },
    ],
    isNewArrival: true,
    createdAt: '2026-12-26T10:00:00Z',
  },
  {
    _id: 'prd-acc-005',
    slug: 'gaming-microphone',
    sku: 'GVX-ACC-MC01',
    name: 'Gaming Microphone',
    categorySlug: 'gaming-accessories',
    subcategory: 'Gaming Microphone',
    priceInr: 6499,
    shortDescription: 'Broadcast-grade cardioid dynamic microphone with internal shock mount and zero-latency monitoring.',
    description: 'Isolates vocal presence while rejecting mechanical keyboard clicks and room echo. Includes USB-C plug-and-play operation, XLR upgrade path, and capacitive tap-to-mute control.',
    availability: 'in_stock',
    imageUrl: MARKET_PRODUCT_IMAGES.gamingMicrophone,
    imageAlt: 'Matte-black broadcast dynamic gaming microphone on a low-profile boom arm',
    gallery: [MARKET_PRODUCT_IMAGES.gamingMicrophone],
    specs: [
      { label: 'Polar Pattern', value: 'Cardioid Dynamic' },
      { label: 'Outputs', value: 'USB-C & XLR' },
      { label: 'Sample Rate', value: '24-bit / 96 kHz' },
      { label: 'Monitoring', value: '3.5 mm Zero-Latency' },
    ],
    isNewArrival: true,
    createdAt: '2026-12-25T10:00:00Z',
  },

  // ---- GAMING SETUP (5) ----
  {
    _id: 'prd-set-001',
    slug: 'gaming-monitor',
    sku: 'GVX-SET-MN34',
    name: 'Gaming Monitor',
    categorySlug: 'gaming-setup',
    subcategory: 'Gaming Monitor',
    priceInr: 42999,
    shortDescription: '34-inch curved WQHD OLED display delivering 175 Hz refresh rate and 0.03 ms response time.',
    description: 'True infinite contrast meets tournament speed. Features a slim frameless bezel, factory-calibrated 99% DCI-P3 coverage, adaptive sync compatibility, and height-adjustable matte stand.',
    availability: 'in_stock',
    imageUrl: MARKET_PRODUCT_IMAGES.gamingMonitor,
    imageAlt: 'Frameless 34-inch curved OLED gaming monitor on dark studio surface',
    gallery: [MARKET_PRODUCT_IMAGES.gamingMonitor],
    specs: [
      { label: 'Panel', value: '34" Curved OLED' },
      { label: 'Resolution', value: '3440 × 1440 (WQHD)' },
      { label: 'Refresh Rate', value: '175 Hz' },
      { label: 'Response Time', value: '0.03 ms GtG' },
    ],
    isFeatured: true,
    isTrending: true,
    createdAt: '2026-12-22T10:00:00Z',
  },
  {
    _id: 'prd-set-002',
    slug: 'gaming-chair',
    sku: 'GVX-SET-CH01',
    name: 'Gaming Chair',
    categorySlug: 'gaming-setup',
    subcategory: 'Gaming Chair',
    priceInr: 24999,
    shortDescription: 'Breathable ergonomic mesh seating with dynamic lumbar tracking and 4D anodized armrests.',
    description: 'Engineered for marathon sessions without trapping heat. Built on a reinforced aluminum base with synchronous tilt tension, adjustable seat depth, and quiet dual-wheel casters.',
    availability: 'in_stock',
    imageUrl: MARKET_PRODUCT_IMAGES.gamingChair,
    imageAlt: 'Matte-black ergonomic mesh gaming chair against a dark studio backdrop',
    gallery: [MARKET_PRODUCT_IMAGES.gamingChair],
    specs: [
      { label: 'Material', value: 'High-Tension Mesh' },
      { label: 'Lumbar Support', value: 'Dynamic Self-Adjusting' },
      { label: 'Armrests', value: '4D Adjustable' },
      { label: 'Max Load', value: '135 kg' },
    ],
    createdAt: '2026-12-14T10:00:00Z',
  },
  {
    _id: 'prd-set-003',
    slug: 'rgb-mousepad',
    sku: 'GVX-SET-MP01',
    name: 'RGB Mousepad',
    categorySlug: 'gaming-setup',
    subcategory: 'RGB Mousepad',
    priceInr: 1799,
    shortDescription: 'Micro-weave speed surface with recessed stitched fiber-optic edge lighting and non-slip base.',
    description: 'Balances fast glide initiation with confident stopping power across low-DPI flicks. Low-profile USB control block keeps the cable tidy at the back edge of your desk.',
    availability: 'in_stock',
    imageUrl: MARKET_PRODUCT_IMAGES.rgbMousepad,
    imageAlt: 'Standalone dark micro-weave gaming mousepad with glowing edge lighting on basalt',
    gallery: [MARKET_PRODUCT_IMAGES.rgbMousepad],
    specs: [
      { label: 'Dimensions', value: '800 × 300 × 4 mm' },
      { label: 'Surface', value: 'Micro-Weave Cloth' },
      { label: 'Lighting', value: 'Diffused Edge RGB' },
      { label: 'Base', value: 'High-Density Rubber' },
    ],
    createdAt: '2026-12-12T10:00:00Z',
  },
  {
    _id: 'prd-set-004',
    slug: 'rgb-desk-light',
    sku: 'GVX-SET-LT01',
    name: 'RGB Desk Light',
    categorySlug: 'gaming-setup',
    subcategory: 'RGB Desk Light',
    priceInr: 3299,
    shortDescription: 'Asymmetric monitor light bar eliminating screen glare with adjustable bias lighting.',
    description: 'Dual-zone illumination pairs a crisp neutral-white desk wash (2700K–6500K) with rear ambient bias lighting to reduce eye strain during late-night gaming sessions.',
    availability: 'low_stock',
    imageUrl: MARKET_PRODUCT_IMAGES.rgbDeskLight,
    imageAlt: 'Minimalist LED monitor desk light bar with warm task wash and ambient rear glow',
    gallery: [MARKET_PRODUCT_IMAGES.rgbDeskLight],
    specs: [
      { label: 'Color Temp', value: '2700 K – 6500 K' },
      { label: 'Rear Bias', value: 'Adjustable Ambient RGB' },
      { label: 'CRI Rating', value: 'Ra ≥ 95' },
      { label: 'Mount', value: 'Weighted Monitor Clamp' },
    ],
    isNewArrival: true,
    createdAt: '2026-12-24T10:00:00Z',
  },
  {
    _id: 'prd-set-005',
    slug: 'laptop-cooling-pad',
    sku: 'GVX-SET-CP01',
    name: 'Laptop Cooling Pad',
    categorySlug: 'gaming-setup',
    subcategory: 'Laptop Cooling Pad',
    priceInr: 2499,
    shortDescription: 'Perforated aluminum deck with dual silent high-airflow fans and six-angle elevation.',
    description: 'Built for 14" to 17" gaming laptops. Memory-foam perimeter seals direct cool air straight into chassis intakes, lowering sustained CPU/GPU temperatures under heavy workloads.',
    availability: 'in_stock',
    imageUrl: MARKET_PRODUCT_IMAGES.laptopCoolingPad,
    imageAlt: 'Perforated matte aluminum laptop cooling pad with dual fans on dark slate',
    gallery: [MARKET_PRODUCT_IMAGES.laptopCoolingPad],
    specs: [
      { label: 'Compatibility', value: '14" – 17.3" Laptops' },
      { label: 'Fan Config', value: 'Dual 140 mm Quiet Fans' },
      { label: 'Noise Floor', value: '24 dBA Max' },
      { label: 'Angles', value: '6 Height Levels' },
    ],
    createdAt: '2026-12-10T10:00:00Z',
  },

  // ---- GAMING MERCHANDISE (5) ----
  {
    _id: 'prd-mer-001',
    slug: 'gaming-t-shirt',
    sku: 'GVX-MER-TS01',
    name: 'Gaming T-Shirt',
    categorySlug: 'gaming-merchandise',
    subcategory: 'Gaming T-Shirt',
    priceInr: 1299,
    shortDescription: '240 GSM combed cotton crew neck in deep charcoal with understated tonal seam detailing.',
    description: 'Tailored with a clean relaxed drop-shoulder fit that transitions effortlessly from desk sessions to everyday wear. Pre-shrunk heavyweight jersey retains structure wash after wash.',
    availability: 'in_stock',
    imageUrl: MARKET_PRODUCT_IMAGES.gamingTshirt,
    imageAlt: 'Folded charcoal heavyweight cotton crew-neck gaming t-shirt on dark slate',
    gallery: [MARKET_PRODUCT_IMAGES.gamingTshirt],
    specs: [
      { label: 'Fabric', value: '240 GSM 100% Cotton' },
      { label: 'Fit', value: 'Relaxed Everyday' },
      { label: 'Color', value: 'Washed Charcoal' },
      { label: 'Sizes', value: 'S / M / L / XL / XXL' },
    ],
    createdAt: '2026-12-09T10:00:00Z',
  },
  {
    _id: 'prd-mer-002',
    slug: 'gaming-hoodie',
    sku: 'GVX-MER-HD01',
    name: 'Gaming Hoodie',
    categorySlug: 'gaming-merchandise',
    subcategory: 'Gaming Hoodie',
    priceInr: 2899,
    shortDescription: '420 GSM matte-black French terry hoodie finished with minimal architectural silver stitching.',
    description: 'Designed with a double-lined structured hood, concealed side-seam pockets, and heavyweight ribbed cuffs. Soft brushed interior keeps you comfortable in air-conditioned setups.',
    availability: 'in_stock',
    imageUrl: MARKET_PRODUCT_IMAGES.gamingHoodie,
    imageAlt: 'Matte-black heavyweight cotton gaming hoodie with geometric silver stitching',
    gallery: [MARKET_PRODUCT_IMAGES.gamingHoodie],
    specs: [
      { label: 'Fabric', value: '420 GSM French Terry' },
      { label: 'Color', value: 'Obsidian Black' },
      { label: 'Detail', value: 'Tonal Geometric Stitching' },
      { label: 'Sizes', value: 'S / M / L / XL / XXL' },
    ],
    isFeatured: true,
    isTrending: true,
    createdAt: '2026-12-19T10:00:00Z',
  },
  {
    _id: 'prd-mer-003',
    slug: 'gaming-cap',
    sku: 'GVX-MER-CP01',
    name: 'Gaming Cap',
    categorySlug: 'gaming-merchandise',
    subcategory: 'Gaming Cap',
    priceInr: 999,
    shortDescription: 'Structured 6-panel obsidian cotton-twill cap with contrast stitch seams and matte buckle.',
    description: 'Low-profile crown geometry paired with a pre-curved visor and breathable embroidered eyelets. Adjustable rear strap secures a clean tailored fit.',
    availability: 'in_stock',
    imageUrl: MARKET_PRODUCT_IMAGES.gamingCap,
    imageAlt: 'Structured obsidian baseball cap with subtle geometric stitching',
    gallery: [MARKET_PRODUCT_IMAGES.gamingCap],
    specs: [
      { label: 'Material', value: 'Brushed Cotton Twill' },
      { label: 'Profile', value: 'Structured 6-Panel' },
      { label: 'Closure', value: 'Matte Metal Strap' },
      { label: 'Size', value: 'One Size Adjustable' },
    ],
    createdAt: '2026-12-08T10:00:00Z',
  },
  {
    _id: 'prd-mer-004',
    slug: 'gaming-poster',
    sku: 'GVX-MER-PS01',
    name: 'Gaming Poster',
    categorySlug: 'gaming-merchandise',
    subcategory: 'Gaming Poster',
    priceInr: 799,
    shortDescription: 'A2 archival matte art print on 250 GSM museum paper celebrating minimal dark sci-fi architecture.',
    description: 'Printed with pigment-based inks for deep velvet blacks and crisp shadow gradations without glare. Ships rolled in a rigid protective tube ready for framing.',
    availability: 'out_of_stock',
    imageUrl: MARKET_PRODUCT_IMAGES.gamingPoster,
    imageAlt: 'Framed A2 minimalist dark sci-fi architectural gaming poster on concrete wall',
    gallery: [MARKET_PRODUCT_IMAGES.gamingPoster],
    specs: [
      { label: 'Dimensions', value: 'A2 (420 × 594 mm)' },
      { label: 'Paper Stock', value: '250 GSM Matte Archival' },
      { label: 'Finish', value: 'Anti-Glare Uncoated' },
      { label: 'Frame', value: 'Sold Separately' },
    ],
    createdAt: '2026-12-05T10:00:00Z',
  },
  {
    _id: 'prd-mer-005',
    slug: 'gaming-desk-mat',
    sku: 'GVX-MER-DM01',
    name: 'Gaming Desk Mat',
    categorySlug: 'gaming-merchandise',
    subcategory: 'Gaming Desk Mat',
    priceInr: 1499,
    shortDescription: 'Extended XXL 900×400 mm charcoal desk mat with water-resistant woven top and flat-stitched border.',
    description: 'Frames your keyboard and mouse in one cohesive neutral surface that softens typing acoustics and protects hardwood or matte laminate desks.',
    availability: 'in_stock',
    imageUrl: MARKET_PRODUCT_IMAGES.gamingDeskMat,
    imageAlt: 'Standalone extended XXL charcoal woven gaming desk mat with stitched edges',
    gallery: [MARKET_PRODUCT_IMAGES.gamingDeskMat],
    specs: [
      { label: 'Dimensions', value: '900 × 400 × 4 mm' },
      { label: 'Edge', value: 'Low-Profile Stitched' },
      { label: 'Coating', value: 'Spill-Resistant Weave' },
      { label: 'Color', value: 'Deep Slate Charcoal' },
    ],
    isNewArrival: true,
    createdAt: '2026-12-23T10:00:00Z',
  },

  // ---- GAMING GEAR (5) ----
  {
    _id: 'prd-gar-001',
    slug: 'controller-stand',
    sku: 'GVX-GAR-CS01',
    name: 'Controller Stand',
    categorySlug: 'gaming-gear',
    subcategory: 'Controller Stand',
    priceInr: 1599,
    shortDescription: 'Weighted gunmetal aluminum stand contoured to cradle modern wireless controllers cleanly.',
    description: 'CNC-milled with soft silicone contact pads and a discreet rear cable channel so your controller stays charged, protected, and displayed cleanly beside your monitor.',
    availability: 'in_stock',
    imageUrl: MARKET_PRODUCT_IMAGES.controllerStand,
    imageAlt: 'Sculpted dark gunmetal wireless controller stand on basalt stone',
    gallery: [MARKET_PRODUCT_IMAGES.controllerStand],
    specs: [
      { label: 'Material', value: 'Weighted Aluminum' },
      { label: 'Cradle Pads', value: 'Anti-Scratch Silicone' },
      { label: 'Cable Channel', value: 'Integrated Rear Pass' },
      { label: 'Weight', value: '420 g' },
    ],
    createdAt: '2026-12-11T10:00:00Z',
  },
  {
    _id: 'prd-gar-002',
    slug: 'headphone-stand',
    sku: 'GVX-GAR-HS01',
    name: 'Headphone Stand',
    categorySlug: 'gaming-gear',
    subcategory: 'Headphone Stand',
    priceInr: 1899,
    shortDescription: 'Minimalist dual-post aluminum headset stand with curved headband rest and balanced base.',
    description: 'Distributes weight evenly across the curved top cradle to prevent headband creasing while clearing desk real estate. Matches dark matte aluminum peripherals seamlessly.',
    availability: 'in_stock',
    imageUrl: MARKET_PRODUCT_IMAGES.headphoneStand,
    imageAlt: 'Minimalist matte-black aluminum headphone stand holding over-ear headphones',
    gallery: [MARKET_PRODUCT_IMAGES.headphoneStand],
    specs: [
      { label: 'Height', value: '255 mm' },
      { label: 'Construction', value: 'Bead-Blasted Aluminum' },
      { label: 'Base Pad', value: 'Anti-Slip Micro-Grip' },
      { label: 'Compatibility', value: 'Universal Over-Ear' },
    ],
    isTrending: true,
    createdAt: '2026-12-17T10:00:00Z',
  },
  {
    _id: 'prd-gar-003',
    slug: 'mouse-bungee',
    sku: 'GVX-GAR-MB01',
    name: 'Mouse Bungee',
    categorySlug: 'gaming-gear',
    subcategory: 'Mouse Bungee',
    priceInr: 1299,
    shortDescription: 'Weighted spring-arm cable manager eliminating drag and snagging on wired gaming mice.',
    description: 'Delivers near-wireless freedom for ultralight wired mice. Flexible rust-proof spring arm adapts smoothly to fast low-sensitivity sweeps without tipping.',
    availability: 'in_stock',
    imageUrl: MARKET_PRODUCT_IMAGES.mouseBungee,
    imageAlt: 'Sleek dark mouse bungee guiding a braided gaming mouse cable',
    gallery: [MARKET_PRODUCT_IMAGES.mouseBungee],
    specs: [
      { label: 'Spring Arm', value: 'Flexible High-Tension' },
      { label: 'Cable Slot', value: 'Silicone Grip (2.5–4 mm)' },
      { label: 'Base Weight', value: '295 g' },
      { label: 'Finish', value: 'Matte Gunmetal' },
    ],
    createdAt: '2026-12-07T10:00:00Z',
  },
  {
    _id: 'prd-gar-004',
    slug: 'gaming-webcam',
    sku: 'GVX-GAR-WC01',
    name: 'Gaming Webcam',
    categorySlug: 'gaming-gear',
    subcategory: 'Gaming Webcam',
    priceInr: 5999,
    shortDescription: 'Compact 4K/30 or 1080p/60 streaming camera with low-light CMOS sensor and privacy shutter.',
    description: 'Multi-element glass optics paired with smart auto-exposure deliver natural skin tones even in dimly lit dark-room setups. Includes integrated clip mount and tripod thread.',
    availability: 'in_stock',
    imageUrl: MARKET_PRODUCT_IMAGES.gamingWebcam,
    imageAlt: 'Compact dark 4K streaming webcam on a minimalist basalt surface',
    gallery: [MARKET_PRODUCT_IMAGES.gamingWebcam],
    specs: [
      { label: 'Resolution', value: '4K 30 fps / 1080p 60 fps' },
      { label: 'Field of View', value: '82° Wide Angle' },
      { label: 'Focus', value: 'Fast Phase Autofocus' },
      { label: 'Privacy', value: 'Sliding Physical Cover' },
    ],
    isNewArrival: true,
    createdAt: '2026-12-27T10:00:00Z',
  },
  {
    _id: 'prd-gar-005',
    slug: 'gaming-gloves',
    sku: 'GVX-GAR-GL01',
    name: 'Gaming Gloves',
    categorySlug: 'gaming-gear',
    subcategory: 'Gaming Gloves',
    priceInr: 899,
    shortDescription: 'Breathable silver-fiber compression sleeves and finger tips reducing mousepad friction.',
    description: 'Moisture-wicking micro-knit weave keeps palms dry and eliminates wrist stickiness across glass or cloth pads while maintaining full touchscreen and keycap tactility.',
    availability: 'in_stock',
    imageUrl: MARKET_PRODUCT_IMAGES.gamingGloves,
    imageAlt: 'Pair of sleek matte-black silver-fiber esports gaming gloves on dark basalt',
    gallery: [MARKET_PRODUCT_IMAGES.gamingGloves],
    specs: [
      { label: 'Material', value: 'Nylon / Spandex / Silver Fiber' },
      { label: 'Fit', value: 'Snug Compression Knit' },
      { label: 'Grip Zone', value: 'Micro-Textured Palms' },
      { label: 'Care', value: 'Hand Washable' },
    ],
    createdAt: '2026-12-06T10:00:00Z',
  },
] as const;

export function getProductBySlug(slug: string): MarketProduct | undefined {
  return MARKET_PRODUCTS.find((product) => product.slug === slug);
}

export function getProductById(id: string): MarketProduct | undefined {
  return MARKET_PRODUCTS.find((product) => product._id === id);
}

export function getRelatedProducts(product: MarketProduct, limit = 3): MarketProduct[] {
  const sameCategory = MARKET_PRODUCTS.filter(
    (item) => item._id !== product._id && item.categorySlug === product.categorySlug,
  );
  const others = MARKET_PRODUCTS.filter(
    (item) => item._id !== product._id && item.categorySlug !== product.categorySlug,
  );
  return [...sameCategory, ...others].slice(0, limit);
}

export function isValidCategorySlug(slug: string | undefined): slug is MarketCategorySlug {
  return (
    slug === 'gaming-accessories' ||
    slug === 'gaming-setup' ||
    slug === 'gaming-merchandise' ||
    slug === 'gaming-gear'
  );
}
