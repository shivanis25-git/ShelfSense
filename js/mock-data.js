/**
 * ShelfSense - Sample Seed Data Generator
 * Provides realistic preloaded inventory items and historical waste analytics.
 * Dates are dynamically generated relative to current date so test data is always fresh & realistic.
 */

function formatDateOffset(offsetDays) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getInitialSampleItems() {
  return [
    {
      id: "item_101",
      name: "Amul Fresh Paneer",
      category: "Groceries",
      quantity: "200g",
      expiryDate: formatDateOffset(2), // Expiring in 2 days -> Yellow
      addedDate: formatDateOffset(-5),
      location: "Refrigerator",
      notes: "High priority: cook for dinner or freeze"
    },
    {
      id: "item_102",
      name: "Whole Wheat Sandwich Bread",
      category: "Groceries",
      quantity: "1 loaf (400g)",
      expiryDate: formatDateOffset(1), // Expiring in 1 day -> Yellow
      addedDate: formatDateOffset(-4),
      location: "Pantry Shelf",
      notes: "Make French toast or bread upma tomorrow morning"
    },
    {
      id: "item_103",
      name: "Augmentin 625 Duo (Antibiotics)",
      category: "Medicine",
      quantity: "4 tablets",
      expiryDate: formatDateOffset(-4), // Expired 4 days ago -> Red
      addedDate: formatDateOffset(-30),
      location: "First Aid Box",
      notes: "Do not flush down toilet. Follow safe pharmacy disposal."
    },
    {
      id: "item_104",
      name: "Organic Cow Milk",
      category: "Groceries",
      quantity: "1 Litre",
      expiryDate: formatDateOffset(0), // Expires Today -> Yellow
      addedDate: formatDateOffset(-2),
      location: "Refrigerator Door",
      notes: "Boil immediately; use for tea or kheer"
    },
    {
      id: "item_105",
      name: "Paracetamol (Crocin 650mg)",
      category: "Medicine",
      quantity: "1 strip (10 tabs)",
      expiryDate: formatDateOffset(140), // Safe -> Green
      addedDate: formatDateOffset(-20),
      location: "First Aid Box",
      notes: "Standard fever medication"
    },
    {
      id: "item_106",
      name: "Ciprofloxacin Eye Drops 0.3%",
      category: "Medicine",
      quantity: "5 ml bottle",
      expiryDate: formatDateOffset(-2), // Expired 2 days ago -> Red
      addedDate: formatDateOffset(-32),
      location: "Bathroom Cabinet",
      notes: "Opened 30+ days ago. Discard to prevent ocular bacterial infection!"
    },
    {
      id: "item_107",
      name: "Nivea Sun Protect SPF 50",
      category: "Skincare",
      quantity: "125 ml",
      expiryDate: formatDateOffset(180), // Safe -> Green
      addedDate: formatDateOffset(-45),
      location: "Dresser",
      notes: "Daily broad-spectrum sunscreen"
    },
    {
      id: "item_108",
      name: "Ripe Bananas",
      category: "Groceries",
      quantity: "6 pieces",
      expiryDate: formatDateOffset(3), // Expiring in 3 days -> Yellow
      addedDate: formatDateOffset(-2),
      location: "Dining Fruit Basket",
      notes: "Use in pancakes or smoothie if peel starts spotting"
    },
    {
      id: "item_109",
      name: "Vitamin C 10% Brightening Serum",
      category: "Skincare",
      quantity: "30 ml",
      expiryDate: formatDateOffset(-10), // Expired 10 days ago -> Red
      addedDate: formatDateOffset(-120),
      location: "Dresser Drawer",
      notes: "Solution oxidized to amber color. Discard."
    },
    {
      id: "item_110",
      name: "Fresh Greek Yogurt / Curd",
      category: "Groceries",
      quantity: "400g tub",
      expiryDate: formatDateOffset(5), // Expiring in 5 days -> Yellow
      addedDate: formatDateOffset(-2),
      location: "Refrigerator",
      notes: "Ideal for smoothies, raita, or marinating paneer"
    },
    {
      id: "item_111",
      name: "Cough Relief Syrup (Benadryl)",
      category: "Medicine",
      quantity: "100 ml",
      expiryDate: formatDateOffset(85), // Safe -> Green
      addedDate: formatDateOffset(-10),
      location: "First Aid Box",
      notes: "Store below 25°C in a dry place"
    },
    {
      id: "item_112",
      name: "Hydrating Hyaluronic Acid Gel",
      category: "Skincare",
      quantity: "50g",
      expiryDate: formatDateOffset(320), // Safe -> Green
      addedDate: formatDateOffset(-15),
      location: "Dresser",
      notes: "Keep cap tightly closed"
    }
  ];
}

function getInitialAnalyticsData() {
  // 6 months historical analytics for Chart.js
  const months = ["June", "July", "August", "September", "October", "November"];
  return {
    months: months,
    itemsSaved: [18, 22, 27, 24, 31, 28],
    itemsWasted: [7, 5, 4, 6, 3, 2],
    estimatedSavingsINR: 1850 // Current month savings estimated
  };
}
