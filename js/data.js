/* =========================================================
   data.js  –  CampusBite starting data
   ---------------------------------------------------------
   This file only DEFINES the starting data: the café menu,
   student deals, the poll and the admin account.
   There are NO sample students and NO sample orders.
   storage.js copies this data into LocalStorage the first time
   the website is opened (or when the admin uses "Reset All Data").
   After that, the website reads from LocalStorage, so admin
   changes are kept.
   ========================================================= */

// ---------- Menu categories (in display order) ----------
const CATEGORIES = [
  "Parathas & Rolls",
  "Burgers",
  "Desi Food",
  "Snacks",
  "Pizza & Pasta",
  "Drinks",
  "Desserts"
];

// ---------- Images the admin can choose from ----------
// Each image is a local SVG file in assets/images/.
// To use a real photo, put it in assets/images/ and change the path.
const IMAGE_LIBRARY = [
  "assets/images/paratha.svg",
  "assets/images/chocolate-paratha.svg",
  "assets/images/paratha-roll.svg",
  "assets/images/burger.svg",
  "assets/images/zinger-burger.svg",
  "assets/images/biryani.svg",
  "assets/images/karahi.svg",
  "assets/images/daal-chawal.svg",
  "assets/images/samosa.svg",
  "assets/images/fries.svg",
  "assets/images/loaded-fries.svg",
  "assets/images/bun-kebab.svg",
  "assets/images/nuggets.svg",
  "assets/images/pizza.svg",
  "assets/images/pasta.svg",
  "assets/images/chai.svg",
  "assets/images/cold-coffee.svg",
  "assets/images/juice.svg",
  "assets/images/soft-drink.svg",
  "assets/images/milkshake.svg",
  "assets/images/brownie.svg",
  "assets/images/cake.svg",
  "assets/images/ice-cream.svg",
  "assets/images/combo-solo.svg",
  "assets/images/combo-duo.svg",
  "assets/images/combo-group.svg"
];

/* ---------- Reusable customization option sets ----------
   Every option group has:
     title   – shown to the student, e.g. "Extras"
     type    – "single"   = choose exactly one (radio buttons)
               "multiple" = choose any number (checkboxes)
     choices – list of { label, price }  (price is EXTRA money in Rs.)
   An item only shows the option groups written inside it,
   so chai never shows burger options.                        */

const SAVOURY_PARATHA_EXTRAS = [
  {
    title: "Extras",
    type: "multiple",
    choices: [
      { label: "Extra Butter", price: 30 },
      { label: "Extra Cheese", price: 60 },
      { label: "Fried Egg", price: 50 },
      { label: "Raita on the side", price: 40 }
    ]
  }
];

const CHICKEN_PARATHA_OPTIONS = [
  {
    title: "Spice Level",
    type: "single",
    choices: [
      { label: "Mild", price: 0 },
      { label: "Medium", price: 0 },
      { label: "Spicy", price: 0 }
    ]
  },
  {
    title: "Extras",
    type: "multiple",
    choices: [
      { label: "Extra Cheese", price: 60 },
      { label: "Extra Chicken", price: 90 },
      { label: "Extra Sauce", price: 20 },
      { label: "No Onions", price: 0 }
    ]
  }
];

const BURGER_OPTIONS = [
  {
    title: "Patty",
    type: "single",
    choices: [
      { label: "Single Patty", price: 0 },
      { label: "Double Patty", price: 180 }
    ]
  },
  {
    title: "Extras",
    type: "multiple",
    choices: [
      { label: "Extra Cheese", price: 60 },
      { label: "Extra Sauce", price: 20 },
      { label: "Jalapenos", price: 40 },
      { label: "Remove Mayonnaise", price: 0 },
      { label: "Remove Onions", price: 0 }
    ]
  },
  {
    title: "Make it a Meal",
    type: "multiple",
    choices: [
      { label: "Add Regular Fries", price: 150 },
      { label: "Add Soft Drink", price: 100 }
    ]
  }
];

const DRINK_SIZE = {
  title: "Size",
  type: "single",
  choices: [
    { label: "Regular", price: 0 },
    { label: "Large", price: 80 }
  ]
};

const TEA_OPTIONS = [
  {
    title: "Sugar",
    type: "single",
    choices: [
      { label: "Normal Sugar", price: 0 },
      { label: "Less Sugar", price: 0 },
      { label: "No Sugar", price: 0 }
    ]
  },
  {
    title: "Cup",
    type: "single",
    choices: [
      { label: "Regular Cup", price: 0 },
      { label: "Large Mug", price: 40 }
    ]
  }
];

const PIZZA_OPTIONS = [
  {
    title: "Size",
    type: "single",
    choices: [
      { label: "Small (7\")", price: 0 },
      { label: "Medium (10\")", price: 350 },
      { label: "Large (13\")", price: 750 }
    ]
  },
  {
    title: "Extras",
    type: "multiple",
    choices: [
      { label: "Extra Cheese", price: 120 },
      { label: "Extra Chicken", price: 150 },
      { label: "Olives", price: 60 },
      { label: "Stuffed Crust", price: 200 }
    ]
  }
];

// ---------- The menu ----------
// prepTime is in minutes. popularity is a starting score used for sorting.
const SAMPLE_MENU = [
  // Parathas & Rolls
  { id: "m01", name: "Plain Paratha", category: "Parathas & Rolls", description: "Crispy layered paratha cooked on the tawa with desi ghee.", price: 80, prepTime: 5, available: true, popularity: 64, image: "assets/images/paratha.svg", options: SAVOURY_PARATHA_EXTRAS },
  { id: "m02", name: "Aloo Paratha", category: "Parathas & Rolls", description: "Stuffed with spiced mashed potatoes, served with chutney.", price: 150, prepTime: 7, available: true, popularity: 71, image: "assets/images/paratha.svg", options: SAVOURY_PARATHA_EXTRAS },
  { id: "m03", name: "Lachha Paratha", category: "Parathas & Rolls", description: "Flaky, many-layered paratha, perfect with chai.", price: 120, prepTime: 6, available: true, popularity: 40, image: "assets/images/paratha.svg", options: SAVOURY_PARATHA_EXTRAS },
  { id: "m04", name: "Chicken Cheese Paratha", category: "Parathas & Rolls", description: "Paratha filled with spicy chicken and melted mozzarella.", price: 350, prepTime: 10, available: true, popularity: 88, image: "assets/images/paratha.svg", options: CHICKEN_PARATHA_OPTIONS },
  { id: "m05", name: "Chicken Paratha Roll", category: "Parathas & Rolls", description: "Tikka chicken, onions and mint chutney rolled in a paratha.", price: 320, prepTime: 8, available: true, popularity: 92, image: "assets/images/paratha-roll.svg", options: CHICKEN_PARATHA_OPTIONS },
  {
    id: "m06", name: "Chocolate Paratha", category: "Parathas & Rolls", description: "Sweet paratha with a warm chocolate spread filling.", price: 250, prepTime: 7, available: true, popularity: 55, image: "assets/images/chocolate-paratha.svg",
    options: [{ title: "Toppings", type: "multiple", choices: [{ label: "Extra Chocolate", price: 50 }, { label: "Banana Slices", price: 40 }, { label: "Crushed Nuts", price: 60 }] }]
  },

  // Burgers
  { id: "m07", name: "Reggy Burger", category: "Burgers", description: "The classic campus burger with a shami-style patty, egg and sauces.", price: 280, prepTime: 8, available: true, popularity: 60, image: "assets/images/burger.svg", options: BURGER_OPTIONS },
  { id: "m08", name: "Zinger Burger", category: "Burgers", description: "Crispy fried chicken fillet, lettuce and signature mayo.", price: 450, prepTime: 10, available: true, popularity: 98, image: "assets/images/zinger-burger.svg", options: BURGER_OPTIONS },
  { id: "m09", name: "Crunch Burger", category: "Burgers", description: "Extra crunchy coated chicken with spicy sauce.", price: 420, prepTime: 10, available: true, popularity: 75, image: "assets/images/zinger-burger.svg", options: BURGER_OPTIONS },
  { id: "m10", name: "Chicken Cheese Burger", category: "Burgers", description: "Grilled chicken patty topped with a double slice of cheese.", price: 500, prepTime: 12, available: true, popularity: 70, image: "assets/images/burger.svg", options: BURGER_OPTIONS },

  // Desi Food
  {
    id: "m11", name: "Chicken Biryani", category: "Desi Food", description: "Fragrant spicy rice with chicken, served with raita and salad.", price: 380, prepTime: 4, available: true, popularity: 95, image: "assets/images/biryani.svg",
    options: [{ title: "Portion", type: "single", choices: [{ label: "Regular Plate", price: 0 }, { label: "Full Plate", price: 180 }] }, { title: "Extras", type: "multiple", choices: [{ label: "Extra Raita", price: 40 }, { label: "Extra Chicken Piece", price: 120 }, { label: "Shami Kebab", price: 70 }] }]
  },
  {
    id: "m12", name: "Chicken Pulao", category: "Desi Food", description: "Mild, aromatic yakhni pulao with tender chicken.", price: 350, prepTime: 4, available: true, popularity: 58, image: "assets/images/biryani.svg",
    options: [{ title: "Portion", type: "single", choices: [{ label: "Regular Plate", price: 0 }, { label: "Full Plate", price: 160 }] }, { title: "Extras", type: "multiple", choices: [{ label: "Extra Raita", price: 40 }, { label: "Shami Kebab", price: 70 }] }]
  },
  {
    id: "m13", name: "Chicken Karahi", category: "Desi Food", description: "Tomato-based karahi cooked fresh, with two naans.", price: 650, prepTime: 18, available: true, popularity: 50, image: "assets/images/karahi.svg",
    options: [{ title: "Bread", type: "single", choices: [{ label: "2 Naan", price: 0 }, { label: "2 Roghni Naan", price: 60 }, { label: "Rice instead", price: 0 }] }, { title: "Spice Level", type: "single", choices: [{ label: "Medium", price: 0 }, { label: "Spicy", price: 0 }] }]
  },
  { id: "m14", name: "Daal Chawal", category: "Desi Food", description: "Comforting yellow daal with steamed rice and achaar.", price: 250, prepTime: 3, available: true, popularity: 62, image: "assets/images/daal-chawal.svg", options: [{ title: "Extras", type: "multiple", choices: [{ label: "Extra Daal", price: 60 }, { label: "Salad", price: 30 }] }] },

  // Snacks
  { id: "m15", name: "Samosa (2 pcs)", category: "Snacks", description: "Crispy aloo samosas with imli and green chutney.", price: 80, prepTime: 2, available: true, popularity: 85, image: "assets/images/samosa.svg", options: [{ title: "Filling", type: "single", choices: [{ label: "Aloo", price: 0 }, { label: "Chicken", price: 40 }] }] },
  {
    id: "m16", name: "French Fries", category: "Snacks", description: "Golden salted fries, crispy outside and soft inside.", price: 200, prepTime: 6, available: true, popularity: 90, image: "assets/images/fries.svg",
    options: [{ title: "Size", type: "single", choices: [{ label: "Regular", price: 0 }, { label: "Large", price: 100 }] }, { title: "Seasoning", type: "single", choices: [{ label: "Salted", price: 0 }, { label: "Masala", price: 0 }, { label: "Peri Peri", price: 20 }] }]
  },
  { id: "m17", name: "Loaded Fries", category: "Snacks", description: "Fries topped with chicken, cheese sauce and jalapenos.", price: 380, prepTime: 9, available: true, popularity: 80, image: "assets/images/loaded-fries.svg", options: [{ title: "Extras", type: "multiple", choices: [{ label: "Extra Cheese Sauce", price: 60 }, { label: "Extra Chicken", price: 90 }] }] },
  { id: "m18", name: "Bun Kebab", category: "Snacks", description: "Karachi-style bun kebab with egg, chutney and onions.", price: 180, prepTime: 5, available: true, popularity: 66, image: "assets/images/bun-kebab.svg", options: [{ title: "Extras", type: "multiple", choices: [{ label: "Extra Egg", price: 40 }, { label: "Cheese Slice", price: 50 }] }] },
  { id: "m19", name: "Chicken Nuggets (6 pcs)", category: "Snacks", description: "Crunchy breaded chicken nuggets with a dip.", price: 350, prepTime: 7, available: true, popularity: 57, image: "assets/images/nuggets.svg", options: [{ title: "Dip", type: "single", choices: [{ label: "Ketchup", price: 0 }, { label: "Garlic Mayo", price: 0 }, { label: "BBQ Sauce", price: 0 }] }] },

  // Pizza & Pasta
  { id: "m20", name: "Chicken Tikka Pizza", category: "Pizza & Pasta", description: "Tikka chicken, onions and green chillies on a cheesy base.", price: 650, prepTime: 15, available: true, popularity: 68, image: "assets/images/pizza.svg", options: PIZZA_OPTIONS },
  { id: "m21", name: "Chicken Fajita Pizza", category: "Pizza & Pasta", description: "Fajita chicken, capsicum and onions with mozzarella.", price: 650, prepTime: 15, available: true, popularity: 63, image: "assets/images/pizza.svg", options: PIZZA_OPTIONS },
  { id: "m22", name: "Alfredo Pasta", category: "Pizza & Pasta", description: "Creamy white sauce pasta with grilled chicken.", price: 550, prepTime: 12, available: true, popularity: 59, image: "assets/images/pasta.svg", options: [{ title: "Extras", type: "multiple", choices: [{ label: "Extra Chicken", price: 120 }, { label: "Extra Cheese", price: 80 }, { label: "Garlic Bread", price: 100 }] }] },
  { id: "m23", name: "Macaroni", category: "Pizza & Pasta", description: "Desi-style spicy macaroni with vegetables.", price: 300, prepTime: 8, available: true, popularity: 45, image: "assets/images/pasta.svg", options: [{ title: "Add Chicken", type: "single", choices: [{ label: "No Chicken", price: 0 }, { label: "Add Chicken", price: 100 }] }] },

  // Drinks
  { id: "m24", name: "Doodh Patti", category: "Drinks", description: "Strong milky tea brewed the desi way.", price: 100, prepTime: 4, available: true, popularity: 93, image: "assets/images/chai.svg", options: TEA_OPTIONS },
  { id: "m25", name: "Chai", category: "Drinks", description: "Classic cup of tea, the official fuel of morning lectures.", price: 80, prepTime: 3, available: true, popularity: 89, image: "assets/images/chai.svg", options: TEA_OPTIONS },
  { id: "m26", name: "Cold Coffee", category: "Drinks", description: "Chilled blended coffee with ice cream.", price: 300, prepTime: 4, available: true, popularity: 77, image: "assets/images/cold-coffee.svg", options: [DRINK_SIZE, { title: "Extras", type: "multiple", choices: [{ label: "Extra Shot", price: 60 }, { label: "Chocolate Syrup", price: 40 }] }] },
  { id: "m27", name: "Fresh Juice", category: "Drinks", description: "Freshly squeezed seasonal fruit juice.", price: 250, prepTime: 4, available: true, popularity: 48, image: "assets/images/juice.svg", options: [{ title: "Flavour", type: "single", choices: [{ label: "Orange", price: 0 }, { label: "Mango", price: 30 }, { label: "Apple", price: 0 }] }, DRINK_SIZE] },
  { id: "m28", name: "Soft Drink", category: "Drinks", description: "Chilled 345 ml can.", price: 120, prepTime: 1, available: true, popularity: 74, image: "assets/images/soft-drink.svg", options: [{ title: "Flavour", type: "single", choices: [{ label: "Cola", price: 0 }, { label: "Lemon-Lime", price: 0 }, { label: "Orange", price: 0 }] }] },
  { id: "m29", name: "Milkshake", category: "Drinks", description: "Thick shake topped with whipped cream.", price: 320, prepTime: 5, available: true, popularity: 61, image: "assets/images/milkshake.svg", options: [{ title: "Flavour", type: "single", choices: [{ label: "Chocolate", price: 0 }, { label: "Strawberry", price: 0 }, { label: "Oreo", price: 40 }] }, DRINK_SIZE] },

  // Desserts
  { id: "m30", name: "Fudge Brownie", category: "Desserts", description: "Rich, gooey chocolate brownie.", price: 200, prepTime: 2, available: true, popularity: 67, image: "assets/images/brownie.svg", options: [{ title: "Extras", type: "multiple", choices: [{ label: "Add Ice Cream Scoop", price: 90 }, { label: "Chocolate Sauce", price: 30 }] }] },
  { id: "m31", name: "Chocolate Cake Slice", category: "Desserts", description: "Moist chocolate cake with ganache.", price: 250, prepTime: 2, available: true, popularity: 52, image: "assets/images/cake.svg", options: [] },
  { id: "m32", name: "Ice Cream Cup", category: "Desserts", description: "Two scoops of creamy ice cream.", price: 180, prepTime: 2, available: false, popularity: 49, image: "assets/images/ice-cream.svg", options: [{ title: "Flavour", type: "single", choices: [{ label: "Vanilla", price: 0 }, { label: "Chocolate", price: 0 }, { label: "Mango", price: 0 }] }] }
];

// ---------- Student Deals ----------
// originalPrice = what the items would cost separately. dealPrice = what students pay.
const SAMPLE_DEALS = [
  {
    id: "d01", name: "The Solo Survivor", serves: "1", tagline: "One person, one break, zero regrets.",
    items: ["1 Zinger Burger", "1 Regular Fries", "1 Soft Drink"],
    originalPrice: 770, dealPrice: 620, prepTime: 10, active: true, popularity: 34, image: "assets/images/combo-solo.svg",
    options: [
      { title: "Burger", type: "single", choices: [{ label: "Zinger", price: 0 }, { label: "Crunch", price: 0 }, { label: "Chicken Cheese", price: 50 }] },
      { title: "Drink", type: "single", choices: [{ label: "Cola", price: 0 }, { label: "Lemon-Lime", price: 0 }, { label: "Orange", price: 0 }] },
      { title: "Extras", type: "multiple", choices: [{ label: "Extra Cheese", price: 60 }, { label: "Upgrade to Large Fries", price: 80 }] }
    ]
  },
  {
    id: "d02", name: "Midterm Madness", serves: "1", tagline: "Study fuel for the night before the paper.",
    items: ["1 Chicken Cheese Paratha", "1 Doodh Patti"],
    originalPrice: 450, dealPrice: 380, prepTime: 10, active: true, popularity: 21, image: "assets/images/paratha.svg",
    options: [
      { title: "Paratha", type: "single", choices: [{ label: "Chicken Cheese", price: 0 }, { label: "Aloo", price: 0 }, { label: "Chocolate", price: 0 }] },
      { title: "Tea", type: "single", choices: [{ label: "Doodh Patti", price: 0 }, { label: "Chai", price: 0 }, { label: "Cold Coffee", price: 150 }] }
    ]
  },
  {
    id: "d03", name: "The Bestie Bundle", serves: "2", tagline: "For you and the friend who always says 'just a bite'.",
    items: ["2 Chicken Paratha Rolls", "1 Large Fries", "2 Soft Drinks"],
    originalPrice: 1180, dealPrice: 950, prepTime: 10, active: true, popularity: 29, image: "assets/images/combo-duo.svg",
    options: [
      { title: "Rolls", type: "single", choices: [{ label: "2 Chicken Rolls", price: 0 }, { label: "1 Chicken + 1 Zinger Burger", price: 120 }] },
      { title: "Fries Seasoning", type: "single", choices: [{ label: "Salted", price: 0 }, { label: "Masala", price: 0 }, { label: "Peri Peri", price: 20 }] },
      { title: "Drinks", type: "single", choices: [{ label: "2 Cola", price: 0 }, { label: "2 Lemon-Lime", price: 0 }, { label: "1 Cola + 1 Orange", price: 0 }] }
    ]
  },
  {
    id: "d04", name: "Assignment Warriors", serves: "2", tagline: "Late lab, early deadline, good food.",
    items: ["2 Chicken Biryani", "2 Raita", "2 Soft Drinks"],
    originalPrice: 1080, dealPrice: 880, prepTime: 5, active: true, popularity: 18, image: "assets/images/biryani.svg",
    options: [
      { title: "Rice", type: "single", choices: [{ label: "Biryani", price: 0 }, { label: "Pulao", price: 0 }, { label: "1 Biryani + 1 Pulao", price: 0 }] },
      { title: "Extras", type: "multiple", choices: [{ label: "2 Shami Kebabs", price: 120 }] }
    ]
  },
  {
    id: "d05", name: "The Trio Trouble", serves: "3", tagline: "Three friends, one table, no leftovers.",
    items: ["3 Zinger Burgers", "2 Regular Fries", "3 Soft Drinks"],
    originalPrice: 2110, dealPrice: 1690, prepTime: 12, active: true, popularity: 26, image: "assets/images/combo-duo.svg",
    options: [
      { title: "Burgers", type: "single", choices: [{ label: "3 Zinger", price: 0 }, { label: "3 Crunch", price: 0 }, { label: "Mix: 2 Zinger + 1 Reggy", price: -100 }] },
      { title: "Extras", type: "multiple", choices: [{ label: "Cheese on all burgers", price: 150 }, { label: "Upgrade to Loaded Fries", price: 250 }] }
    ]
  },
  {
    id: "d06", name: "Group of Chaos", serves: "4-5", tagline: "Loud table. Big order. Great memories.",
    items: ["1 Large Chicken Tikka Pizza", "4 Chicken Paratha Rolls", "2 Large Fries", "1.5 L Soft Drink"],
    originalPrice: 3650, dealPrice: 2900, prepTime: 16, active: true, popularity: 15, image: "assets/images/combo-group.svg",
    options: [
      { title: "Pizza Flavour", type: "single", choices: [{ label: "Chicken Tikka", price: 0 }, { label: "Chicken Fajita", price: 0 }] },
      { title: "Drink", type: "single", choices: [{ label: "Cola 1.5 L", price: 0 }, { label: "Lemon-Lime 1.5 L", price: 0 }] },
      { title: "Extras", type: "multiple", choices: [{ label: "Stuffed Crust", price: 200 }, { label: "Extra Cheese on Pizza", price: 120 }] }
    ]
  },
  {
    id: "d07", name: "The Entire Backbench", serves: "6-8", tagline: "Feeds the whole last row (and the class rep).",
    items: ["2 Large Pizzas", "6 Zinger Burgers", "3 Large Fries", "2 x 1.5 L Soft Drinks"],
    originalPrice: 6900, dealPrice: 5500, prepTime: 20, active: true, popularity: 9, image: "assets/images/combo-group.svg",
    options: [
      { title: "Pizzas", type: "single", choices: [{ label: "2 Chicken Tikka", price: 0 }, { label: "2 Fajita", price: 0 }, { label: "1 Tikka + 1 Fajita", price: 0 }] },
      { title: "Burgers", type: "single", choices: [{ label: "6 Zinger", price: 0 }, { label: "6 Crunch", price: 0 }] },
      { title: "Extras", type: "multiple", choices: [{ label: "6 Brownies", price: 1000 }, { label: "Cheese on all burgers", price: 300 }] }
    ]
  }
];

// ---------- The only predefined account: the café admin ----------
// Students are NOT predefined: they create their own accounts on register.html.
// Passwords are never saved as plain text. We save a SHA-256 "hash" instead
// (see hashPassword() in common.js). This is the hash of the admin password "admin123".
const ADMIN_ACCOUNT = {
  id: "u-admin",
  name: "Café Admin",
  studentId: "ADMIN",
  email: "admin@campusbite.pk",
  passwordHash: "240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9",
  role: "admin",
  registeredAt: ""
};

// ---------- Student poll for tomorrow's special ----------
// All options start with 0 votes; real votes come from students.
const SAMPLE_POLL = {
  pollId: "poll-1",
  question: "What should be tomorrow's special?",
  options: [
    { id: "p1", name: "Chicken Shawarma", votes: 0 },
    { id: "p2", name: "Chana Chaat", votes: 0 },
    { id: "p3", name: "Club Sandwich", votes: 0 },
    { id: "p4", name: "Gol Gappay", votes: 0 }
  ]
};

const SAMPLE_FOOD_OF_THE_DAY = "m11"; // Chicken Biryani
