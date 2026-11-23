/**
 * ShelfSense - Smart Action & Recipe Recommendation Engine
 * Provides context-aware quick recipes for expiring food and safe disposal protocols for medicines/skincare.
 */

const SMART_RECOMMENDATIONS = {
  // Food & Grocery Recipe Suggestions
  recipes: {
    paneer: {
      title: "Quick Paneer Bhurji / Tikka Skewers",
      time: "15 mins",
      difficulty: "Easy",
      tag: "High Protein",
      ingredients: ["Paneer (crumbled/cubed)", "Onions", "Tomatoes", "Green Chilies", "Cumin", "Turmeric & Garam Masala"],
      instructions: [
        "Sauté chopped onions, green chilies, and tomatoes in a pan with cumin seeds.",
        "Add turmeric, chili powder, and salt; cook until oil releases.",
        "Toss in crumbled paneer, cook for 3-4 minutes on medium flame, and garnish with fresh coriander."
      ],
      tip: "Paneer spoils rapidly once opened. Cook thoroughly today or freeze after lightly pan-frying."
    },
    bread: {
      title: "Golden French Toast or Spiced Bread Upma",
      time: "10 mins",
      difficulty: "Very Easy",
      tag: "Zero Waste",
      ingredients: ["Bread slices", "Eggs or Gram flour (Besan)", "Milk/Water", "Spices or Cinnamon/Honey"],
      instructions: [
        "Savory Upma: Tear stale bread into bite-sized chunks. Sauté mustard seeds, curry leaves, onions, and turmeric in oil; toss in bread with a splash of water.",
        "Sweet French Toast: Whisk egg with milk and cinnamon. Dip bread slices and sear in butter until golden brown on both sides."
      ],
      tip: "Day-old slightly dry bread absorbs batter better without turning soggy."
    },
    milk: {
      title: "Turmeric Golden Latte or Instant Rice Kheer",
      time: "12 mins",
      difficulty: "Easy",
      tag: "Soothing Drink",
      ingredients: ["Milk", "Turmeric powder", "Black pepper", "Honey / Jaggery", "Cardamom"],
      instructions: [
        "Pour milk into a saucepan and bring to a gentle boil.",
        "Whisk in 1/2 tsp turmeric powder, a pinch of black pepper, and crushed cardamom.",
        "Simmer for 3 minutes, remove from heat, stir in honey, and enjoy hot before bed."
      ],
      tip: "Perform a quick boil test: if milk curdles, discard it immediately. Otherwise, boil completely."
    },
    banana: {
      title: "3-Ingredient Fluffy Banana Pancakes",
      time: "10 mins",
      difficulty: "Easy",
      tag: "Breakfast Favorite",
      ingredients: ["2 Ripe Bananas", "1 Egg (or 1/2 cup oat flour)", "Pinch of Cinnamon"],
      instructions: [
        "Mash the ripe bananas thoroughly in a bowl using a fork.",
        "Whisk in egg (or oat flour) and cinnamon until a smooth batter forms.",
        "Pour ladle-fulls onto a greased non-stick skillet; cook 2 minutes each side until browned."
      ],
      tip: "Overripe speckled bananas are sweetest and easiest to bake with. Alternatively, peel and freeze for smoothies."
    },
    tomato: {
      title: "Rich Tomato Pasta Sauce or Fresh Salsa",
      time: "15 mins",
      difficulty: "Easy",
      tag: "Versatile Staple",
      ingredients: ["Ripe Tomatoes", "Garlic", "Olive Oil", "Oregano / Basil", "Salt & Pepper"],
      instructions: [
        "Chop ripe tomatoes and sauté minced garlic in warm olive oil.",
        "Add tomatoes, cover, and simmer for 10-12 minutes until softened into a jammy consistency.",
        "Season with herbs, black pepper, and a pinch of sugar; toss with warm pasta or use as pizza spread."
      ],
      tip: "Soft, wrinkly tomatoes have the most concentrated umami flavor for warm sauces and soups."
    },
    yogurt: {
      title: "Spiced Masala Chaas (Buttermilk) or Mint Raita",
      time: "5 mins",
      difficulty: "Very Easy",
      tag: "Digestive Booster",
      ingredients: ["Yogurt/Curd", "Cold Water", "Roasted Cumin", "Black Salt", "Mint / Coriander"],
      instructions: [
        "Blend 1 cup yogurt with 1 cup chilled water, roasted cumin powder, and black salt.",
        "Add fresh mint leaves and pulse for 15 seconds until frothy.",
        "Serve chilled as an instant probiotic refresher."
      ],
      tip: "Sour yogurt can also be used as a natural batter fermenter for dosas, idlis, or kadhi."
    },
    spinach: {
      title: "Garlic Sautéed Palak or Quick Green Smoothie",
      time: "8 mins",
      difficulty: "Easy",
      tag: "Nutrient Dense",
      ingredients: ["Spinach Leaves", "Garlic cloves", "Olive oil or Ghee", "Chili flakes"],
      instructions: [
        "Wash leaves thoroughly in cold water to remove any grit.",
        "Heat oil in a pan, fry sliced garlic until fragrant and light golden.",
        "Add spinach; cook uncovered for 3-4 minutes until just wilted. Season with sea salt and chili flakes."
      ],
      tip: "Wilted spinach cooks down to 10% of its volume. Use the entire bunch in one delicious serving!"
    },
    eggs: {
      title: "Classic Vegetable Frittata or Shakshuka",
      time: "15 mins",
      difficulty: "Medium",
      tag: "High Protein",
      ingredients: ["Eggs", "Bell peppers / Onions", "Cheese", "Olive oil", "Herbs"],
      instructions: [
        "Whisk 3-4 eggs with salt, pepper, and a splash of milk.",
        "Sauté leftover diced vegetables in an oven-safe skillet until tender.",
        "Pour beaten eggs over vegetables, top with cheese, and cook on low heat until firm and set."
      ],
      tip: "Water Float Test: Place egg in a glass of water. If it sinks, it's fresh. If it stands on end, use soon. If it floats to the surface, discard immediately!"
    },
    cheese: {
      title: "Crispy Grilled Cheese or Baked Macaroni",
      time: "10 mins",
      difficulty: "Easy",
      tag: "Comfort Food",
      ingredients: ["Cheese slices/grated", "Bread", "Butter", "Pepper"],
      instructions: [
        "Butter two slices of bread generously on the outside.",
        "Place cheese between unbuttered sides and cook on medium-low heat until bread is golden and cheese is molten."
      ],
      tip: "Hard cheeses with minor surface spots can have the spot cut away (1 inch around), but discard soft cheeses with mold."
    },
    apple: {
      title: "Warm Cinnamon Baked Apples",
      time: "12 mins",
      difficulty: "Easy",
      tag: "Healthy Dessert",
      ingredients: ["Apples (sliced)", "Cinnamon", "Honey or Brown Sugar", "Butter"],
      instructions: [
        "Slice apples and toss in a pan with 1 tsp butter, cinnamon, and honey.",
        "Sauté for 6-8 minutes until soft and caramelized. Serve warm with oatmeal or yogurt."
      ],
      tip: "Slightly soft apples soften into velvety stewed fruit in minutes."
    }
  },

  // Safe Disposal Protocols for Medical Items
  medicalDisposal: {
    antibiotic: {
      title: "Antibiotics Disposal Protocol",
      warningLevel: "CRITICAL",
      rules: [
        "NEVER flush down toilets or pour down sinks—this breeds antibiotic-resistant superbugs in municipal waterways.",
        "Return to local pharmacy take-back drop boxes whenever possible.",
        "Household Trash Method: Mix intact pills with unpalatable waste (used coffee grounds, cat litter, dirt), seal inside a leakproof container/plastic bag, and place into household trash.",
        "Scratch out or peel off personal information and prescription details on the packaging."
      ]
    },
    painkiller: {
      title: "Analgesics / Paracetamol Disposal",
      warningLevel: "HIGH",
      rules: [
        "Expired paracetamol or NSAIDs can cause liver toxicity or renal complications due to degraded chemical compounds.",
        "Keep strictly out of reach of children and pets while preparing for disposal.",
        "Do not crush tablets. Seal in a zip-lock pouch with unpalatable matter and discard in general dry non-recyclable waste.",
        "Dispose of the foil blister packs in separate medical waste or dry plastic waste bins."
      ]
    },
    eyedrops: {
      title: "Ophthalmic (Eye/Ear Drops) Safety Warning",
      warningLevel: "CRITICAL",
      rules: [
        "DANGER: Most eye drops expire strictly 28 to 30 days AFTER OPENING due to bacterial contamination risks.",
        "Using expired or contaminated eye drops can lead to severe corneal infections or vision impairment.",
        "Empty liquid into an absorbent paper towel or coffee grounds and discard in garbage. Do not reuse the dropper bottle."
      ]
    },
    syrup: {
      title: "Liquid Suspensions & Cough Syrups",
      warningLevel: "MEDIUM",
      rules: [
        "Do not pour thick medicinal syrups directly down the drain as chemicals contaminate the sewage treatment process.",
        "Pour liquid into a sealed sealable container filled with sawdust, kitty litter, or dirt to solidify.",
        "Recycle the rinsed glass or plastic bottle only after removing all personal label information."
      ]
    },
    ointment: {
      title: "Topical Creams & Ointments",
      warningLevel: "MEDIUM",
      rules: [
        "Active ingredients degrade and may cause contact dermatitis or skin burns if used past expiration.",
        "Squeeze remainder into a disposable paper towel and place into dry household garbage.",
        "Discard the empty tube with capped lid in designated solid waste."
      ]
    },
    defaultMedicine: {
      title: "General Household Medicine Disposal",
      warningLevel: "HIGH",
      rules: [
        "Never consume medicines past their printed expiration date.",
        "Participate in local hospital/pharmacy medicine take-back events.",
        "If disposing at home: keep tablets in original blisters, seal inside an opaque bag with unappealing waste, and discard in general garbage.",
        "Black out all patient names and prescription numbers on outer boxes."
      ]
    }
  },

  // Skincare Expiry & Safety Rules
  skincareDisposal: {
    sunscreen: {
      title: "Expired Sunscreen Alert",
      warningLevel: "HIGH",
      guideline: "Expired sunscreen undergoes chemical breakdown of active UV filters (Avobenzone, Zinc Oxide), offering ZERO sun protection and causing severe sunburns and skin irritation. Discard immediately if past expiry or if watery/separated."
    },
    serum: {
      title: "Active Serums (Vitamin C, Retinol, AHA/BHA)",
      warningLevel: "MEDIUM",
      guideline: "Vitamin C turns dark yellow/brown upon oxidation and Retinols lose potency rapidly. Oxidized serums generate free radicals that can trigger breakouts and hyperpigmentation. Discard if color, viscosity, or smell changes."
    },
    cream: {
      title: "Moisturizers & Lotions",
      warningLevel: "LOW",
      guideline: "Jars exposed to fingers breed fungal and bacterial colonies over time. If separated into watery layers or smelling sour, repurpose solely for leather shoe polish or discard safely."
    },
    defaultSkincare: {
      title: "Cosmetics & Skincare Guidelines",
      warningLevel: "LOW",
      guideline: "Check the PAO (Period After Opening) symbol (e.g., 6M, 12M). Products used around eyes or open skin should be discarded promptly when expired."
    }
  }
};

/**
 * Finds matching smart action recommendation for an item
 * @param {Object} item - { name, category, status }
 * @returns {Object|null}
 */
function getSmartRecommendation(item) {
  if (!item || !item.name) return null;
  const name = item.name.toLowerCase();
  const category = (item.category || '').toLowerCase();

  // Groceries / Food -> Recipe suggestions
  if (category.includes('grocer') || category.includes('food') || category.includes('beverage')) {
    for (const [key, recipe] of Object.entries(SMART_RECOMMENDATIONS.recipes)) {
      if (name.includes(key)) {
        return {
          type: 'recipe',
          icon: '🍳',
          badgeText: 'Smart Recipe',
          title: recipe.title,
          data: recipe
        };
      }
    }
    // Generic food fallback
    return {
      type: 'recipe',
      icon: '🍲',
      badgeText: 'Kitchen Tip',
      title: `Quick meal idea for ${item.name}`,
      data: {
        title: `Fast Pantry Fusion: ${item.name}`,
        time: "10-15 mins",
        difficulty: "Easy",
        tag: "Prevent Waste",
        ingredients: [item.name, "Olive oil / Butter", "Salt & Pepper", "Favorite seasonings"],
        instructions: [
          `Inspect ${item.name} for freshness, aroma, and texture.`,
          "Incorporate into today's stir-fry, soup, sandwich, or stew before it loses quality.",
          "If you cannot consume it today, portion and freeze immediately to extend shelf life by 2-3 months."
        ],
        tip: "Consuming items within their safe window saves money and prevents household greenhouse gas emissions."
      }
    };
  }

  // Medicines -> Safe Disposal / Warning
  if (category.includes('med')) {
    if (name.includes('antibiotic') || name.includes('amoxicillin') || name.includes('azithromycin') || name.includes('augmentin')) {
      return {
        type: 'medical',
        icon: '🛡️',
        badgeText: 'Safe Disposal',
        title: SMART_RECOMMENDATIONS.medicalDisposal.antibiotic.title,
        data: SMART_RECOMMENDATIONS.medicalDisposal.antibiotic
      };
    }
    if (name.includes('paracetamol') || name.includes('crocin') || name.includes('dolo') || name.includes('ibuprofen') || name.includes('aspirin') || name.includes('combiflam')) {
      return {
        type: 'medical',
        icon: '💊',
        badgeText: 'Medical Safety',
        title: SMART_RECOMMENDATIONS.medicalDisposal.painkiller.title,
        data: SMART_RECOMMENDATIONS.medicalDisposal.painkiller
      };
    }
    if (name.includes('drop') || name.includes('eye') || name.includes('ear') || name.includes('tears')) {
      return {
        type: 'medical',
        icon: '👁️',
        badgeText: 'High Alert',
        title: SMART_RECOMMENDATIONS.medicalDisposal.eyedrops.title,
        data: SMART_RECOMMENDATIONS.medicalDisposal.eyedrops
      };
    }
    if (name.includes('syrup') || name.includes('suspension') || name.includes('tonic') || name.includes('cough')) {
      return {
        type: 'medical',
        icon: '🧴',
        badgeText: 'Safe Disposal',
        title: SMART_RECOMMENDATIONS.medicalDisposal.syrup.title,
        data: SMART_RECOMMENDATIONS.medicalDisposal.syrup
      };
    }
    if (name.includes('cream') || name.includes('gel') || name.includes('ointment')) {
      return {
        type: 'medical',
        icon: '🧴',
        badgeText: 'Safe Disposal',
        title: SMART_RECOMMENDATIONS.medicalDisposal.ointment.title,
        data: SMART_RECOMMENDATIONS.medicalDisposal.ointment
      };
    }
    return {
      type: 'medical',
      icon: '🛡️',
      badgeText: 'Disposal Protocol',
      title: SMART_RECOMMENDATIONS.medicalDisposal.defaultMedicine.title,
      data: SMART_RECOMMENDATIONS.medicalDisposal.defaultMedicine
    };
  }

  // Skincare
  if (category.includes('skin') || category.includes('cosmetic') || category.includes('beauty')) {
    if (name.includes('sunscreen') || name.includes('spf') || name.includes('sun')) {
      return {
        type: 'skincare',
        icon: '☀️',
        badgeText: 'Dermatology Alert',
        title: SMART_RECOMMENDATIONS.skincareDisposal.sunscreen.title,
        data: SMART_RECOMMENDATIONS.skincareDisposal.sunscreen
      };
    }
    if (name.includes('serum') || name.includes('retinol') || name.includes('vitamin c') || name.includes('acid')) {
      return {
        type: 'skincare',
        icon: '🧪',
        badgeText: 'Potency Warning',
        title: SMART_RECOMMENDATIONS.skincareDisposal.serum.title,
        data: SMART_RECOMMENDATIONS.skincareDisposal.serum
      };
    }
    return {
      type: 'skincare',
      icon: '✨',
      badgeText: 'Skincare Safety',
      title: SMART_RECOMMENDATIONS.skincareDisposal.defaultSkincare.title,
      data: SMART_RECOMMENDATIONS.skincareDisposal.defaultSkincare
    };
  }

  return null;
}
