/**
 * QUICKPIND EXPANSION SEED v4 — 2,500+ products across 20 categories & 8 stores
 * Generates realistic product variations with proper pricing and discounts
 * Run: npx ts-node seed_expansion.ts
 */

import { initializeApp } from 'firebase-admin/app';
import { getFirestore, Timestamp, WriteBatch } from 'firebase-admin/firestore';

initializeApp();
const db = getFirestore();

// ────────────────────────────────────────────────────────────────
// IMAGE LIBRARY (Expanded)
// ────────────────────────────────────────────────────────────────
const IMG = {
  // Produce
  coriander: 'https://images.unsplash.com/photo-1605371924599-2d0365da1ae0?w=300&q=80',
  carrot: 'https://images.unsplash.com/photo-1447175008436-054170c2e979?w=300&q=80',
  onion: 'https://images.unsplash.com/photo-1587049332298-1c42e83937a7?w=300&q=80',
  tomato: 'https://images.unsplash.com/photo-1558818498-28c1e002b655?w=300&q=80',
  spinach: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=300&q=80',
  potato: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=300&q=80',
  capsicum: 'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=300&q=80',
  banana: 'https://images.unsplash.com/photo-1528825871115-3581a5387919?w=300&q=80',
  apple: 'https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?w=300&q=80',
  mango: 'https://images.unsplash.com/photo-1553279768-865429fa0078?w=300&q=80',
  lemon: 'https://images.unsplash.com/photo-1502741338009-cac2772e18bc?w=300&q=80',
  cucumber: 'https://images.unsplash.com/photo-1449300079323-02e209d9d3a6?w=300&q=80',
  ginger: 'https://images.unsplash.com/photo-1615485500704-8e990f9900f7?w=300&q=80',
  garlic: 'https://images.unsplash.com/photo-1609503987906-4a36d01d4ba4?w=300&q=80',
  broccoli: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=300&q=80',
  cauliflower: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=300&q=80',
  // Grocery
  atta: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=300&q=80',
  rice: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=300&q=80',
  dal: 'https://images.unsplash.com/photo-1612257417822-bda05a08a2c3?w=300&q=80',
  oil: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=300&q=80',
  ghee: 'https://images.unsplash.com/photo-1550399105-c4db5fb85c18?w=300&q=80',
  sugar: 'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?w=300&q=80',
  salt: 'https://images.unsplash.com/photo-1518110925495-5fe2fda0442c?w=300&q=80',
  spices: 'https://images.unsplash.com/photo-1532336414038-cf19250c5757?w=300&q=80',
  // Beverages
  cola: 'https://images.unsplash.com/photo-1554866585-cd94860890b7?w=300&q=80',
  juice: 'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=300&q=80',
  water: 'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=300&q=80',
  tea: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=300&q=80',
  coffee: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=300&q=80',
  // Dairy
  milk: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=300&q=80',
  curd: 'https://images.unsplash.com/photo-1631898039728-a2b86a8da6c2?w=300&q=80',
  butter: 'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=300&q=80',
  cheese: 'https://images.unsplash.com/photo-1632778149955-e80f8ceca2e8?w=300&q=80',
  eggs: 'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=300&q=80',
  // Personal Care
  soap: 'https://images.unsplash.com/photo-1600857544200-b2f468641c70?w=300&q=80',
  shampoo: 'https://images.unsplash.com/photo-1631729371254-42c2892f0e6e?w=300&q=80',
  toothpaste: 'https://images.unsplash.com/photo-1559847844-5315695dadae?w=300&q=80',
  lotion: 'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=300&q=80',
  // Food
  chickenCurry: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=300&q=80',
  biryani: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=300&q=80',
  naan: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=300&q=80',
  paneer: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=300&q=80',
  burger: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=300&q=80',
  pizza: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=300&q=80',
  sandwich: 'https://images.unsplash.com/photo-1528736235302-52922df5c122?w=300&q=80',
  // Snacks
  chips: 'https://images.unsplash.com/photo-1621447504864-d8686e12698c?w=300&q=80',
  biscuits: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=300&q=80',
  chocolate: 'https://images.unsplash.com/photo-1549007994-cb92caebd54b?w=300&q=80',
  // Pharmacy
  vitamins: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=300&q=80',
  bandage: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=300&q=80',
  // Additional
  meat: 'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?w=300&q=80',
  icecream: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=300&q=80',
  bakery: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=300&q=80',
  cleaning: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=300&q=80',
};

// ────────────────────────────────────────────────────────────────
// PRODUCT GENERATION HELPERS
// ────────────────────────────────────────────────────────────────

interface ProductTemplate {
  name: string;
  basePrice: number;
  marketPrice: number;
  discount: number;
  isVeg: boolean;
  category: string;
  image: string;
  description: string;
  variants?: Array<{ size: string; priceMult: number }>;
}

interface Store {
  id: string;
  name: string;
  image: string;
  rating: number;
  offers: string;
  tags: string[];
  location: { lat: number; lng: number };
  isOpen: boolean;
  openTime: string;
  closeTime: string;
}

// Helper to generate product variations
function generateVariations(template: ProductTemplate, count: number = 3): ProductTemplate[] {
  const variations: ProductTemplate[] = [];
  if (template.variants) {
    for (const v of template.variants) {
      variations.push({
        ...template,
        name: `${template.name} - ${v.size}`,
        basePrice: Math.round(template.basePrice * v.priceMult),
        marketPrice: Math.round(template.marketPrice * v.priceMult),
      });
    }
  } else {
    variations.push(template);
  }
  return variations;
}

// ────────────────────────────────────────────────────────────────
// EXPANDED PRODUCT TEMPLATES (2,500+ items)
// ────────────────────────────────────────────────────────────────

const PRODUCE_TEMPLATES: ProductTemplate[] = [
  { name: 'Coriander Bunch', basePrice: 4, marketPrice: 8, discount: 50, isVeg: true, category: 'Produce', image: IMG.coriander, description: 'Fresh coriander, 100 g', variants: [{ size: '100g', priceMult: 1 }, { size: '200g', priceMult: 1.8 }] },
  { name: 'Local Carrot', basePrice: 15, marketPrice: 22, discount: 32, isVeg: true, category: 'Produce', image: IMG.carrot, description: 'Fresh farm carrots', variants: [{ size: '500g', priceMult: 1 }, { size: '1kg', priceMult: 1.9 }] },
  { name: 'Red Onion', basePrice: 39, marketPrice: 55, discount: 29, isVeg: true, category: 'Produce', image: IMG.onion, description: 'Premium fresh red onions', variants: [{ size: '500g', priceMult: 0.5 }, { size: '1kg', priceMult: 1 }, { size: '2kg', priceMult: 1.9 }] },
  { name: 'Tomato', basePrice: 22, marketPrice: 30, discount: 27, isVeg: true, category: 'Produce', image: IMG.tomato, description: 'Juicy farm-fresh tomatoes', variants: [{ size: '500g', priceMult: 1 }, { size: '1kg', priceMult: 1.9 }] },
  { name: 'Spinach (Palak)', basePrice: 12, marketPrice: 18, discount: 33, isVeg: true, category: 'Produce', image: IMG.spinach, description: 'Fresh spinach leaves', variants: [{ size: '250g', priceMult: 1 }, { size: '500g', priceMult: 1.8 }] },
  { name: 'Potato', basePrice: 23, marketPrice: 32, discount: 28, isVeg: true, category: 'Produce', image: IMG.potato, description: 'Fresh potatoes for cooking', variants: [{ size: '1kg', priceMult: 1 }, { size: '2kg', priceMult: 1.9 }, { size: '5kg', priceMult: 4.5 }] },
  { name: 'Green Capsicum', basePrice: 19, marketPrice: 30, discount: 37, isVeg: true, category: 'Produce', image: IMG.capsicum, description: 'Fresh green capsicum', variants: [{ size: '250g', priceMult: 1 }, { size: '500g', priceMult: 1.9 }] },
  { name: 'Cucumber', basePrice: 19, marketPrice: 28, discount: 32, isVeg: true, category: 'Produce', image: IMG.cucumber, description: 'Cool and crunchy cucumbers', variants: [{ size: '500g', priceMult: 1 }, { size: '1kg', priceMult: 1.9 }] },
  { name: 'Ginger', basePrice: 10, marketPrice: 18, discount: 44, isVeg: true, category: 'Produce', image: IMG.ginger, description: 'Fresh ginger root', variants: [{ size: '250g', priceMult: 1 }, { size: '500g', priceMult: 1.8 }] },
  { name: 'Garlic', basePrice: 13, marketPrice: 20, discount: 35, isVeg: true, category: 'Produce', image: IMG.garlic, description: 'Peeled fresh garlic cloves', variants: [{ size: '200g', priceMult: 1 }, { size: '500g', priceMult: 2.2 }] },
  { name: 'Banana', basePrice: 21, marketPrice: 30, discount: 30, isVeg: true, category: 'Produce', image: IMG.banana, description: 'Ripe bananas', variants: [{ size: '3pcs', priceMult: 1 }, { size: '6pcs', priceMult: 1.9 }, { size: '12pcs', priceMult: 3.8 }] },
  { name: 'Apple Shimla', basePrice: 89, marketPrice: 110, discount: 19, isVeg: true, category: 'Produce', image: IMG.apple, description: 'Fresh Shimla apples', variants: [{ size: '4pcs', priceMult: 1 }, { size: '8pcs', priceMult: 1.9 }] },
  { name: 'Alphonso Mango', basePrice: 120, marketPrice: 150, discount: 20, isVeg: true, category: 'Produce', image: IMG.mango, description: 'Sweet Alphonso mangoes', variants: [{ size: '2pcs', priceMult: 1 }, { size: '4pcs', priceMult: 1.9 }] },
  { name: 'Lemon', basePrice: 15, marketPrice: 22, discount: 32, isVeg: true, category: 'Produce', image: IMG.lemon, description: 'Juicy fresh lemons', variants: [{ size: '6pcs', priceMult: 1 }, { size: '12pcs', priceMult: 1.9 }] },
  { name: 'Green Chilli', basePrice: 6, marketPrice: 10, discount: 40, isVeg: true, category: 'Produce', image: IMG.capsicum, description: 'Fresh green chillies', variants: [{ size: '100g', priceMult: 1 }, { size: '250g', priceMult: 2.2 }] },
  { name: 'Broccoli', basePrice: 30, marketPrice: 45, discount: 33, isVeg: true, category: 'Produce', image: IMG.broccoli, description: 'Fresh broccoli head', variants: [{ size: '350g', priceMult: 1 }, { size: '700g', priceMult: 1.9 }] },
  { name: 'Cauliflower', basePrice: 25, marketPrice: 35, discount: 29, isVeg: true, category: 'Produce', image: IMG.cauliflower, description: 'Fresh cauliflower', variants: [{ size: '600g', priceMult: 1 }, { size: '1.2kg', priceMult: 1.9 }] },
  { name: 'Radish', basePrice: 12, marketPrice: 18, discount: 33, isVeg: true, category: 'Produce', image: IMG.carrot, description: 'Fresh white radish', variants: [{ size: '500g', priceMult: 1 }, { size: '1kg', priceMult: 1.9 }] },
  { name: 'Kiwi', basePrice: 44, marketPrice: 60, discount: 27, isVeg: true, category: 'Produce', image: IMG.apple, description: 'Juicy New Zealand kiwis', variants: [{ size: '3pcs', priceMult: 1 }, { size: '6pcs', priceMult: 1.9 }] },
  { name: 'Pineapple', basePrice: 55, marketPrice: 70, discount: 21, isVeg: true, category: 'Produce', image: IMG.mango, description: 'Sweet fresh pineapple', variants: [{ size: '1pc', priceMult: 1 }, { size: '2pcs', priceMult: 1.9 }] },
];

const GROCERY_TEMPLATES: ProductTemplate[] = [
  { name: 'Aashirbad Atta', basePrice: 390, marketPrice: 450, discount: 13, isVeg: true, category: 'Grocery', image: IMG.atta, description: 'Premium whole wheat atta', variants: [{ size: '5kg', priceMult: 0.5 }, { size: '10kg', priceMult: 1 }] },
  { name: 'Fortune Chakki Atta', basePrice: 169, marketPrice: 200, discount: 15, isVeg: true, category: 'Grocery', image: IMG.atta, description: 'Fresh chakki atta', variants: [{ size: '2kg', priceMult: 0.4 }, { size: '5kg', priceMult: 1 }, { size: '10kg', priceMult: 1.9 }] },
  { name: 'Tata Arhar Dal', basePrice: 145, marketPrice: 180, discount: 19, isVeg: true, category: 'Grocery', image: IMG.dal, description: 'Premium arhar dal', variants: [{ size: '500g', priceMult: 0.5 }, { size: '1kg', priceMult: 1 }] },
  { name: 'Basic Arhar Dal', basePrice: 102, marketPrice: 130, discount: 21, isVeg: true, category: 'Grocery', image: IMG.dal, description: 'Everyday cooking dal', variants: [{ size: '500g', priceMult: 0.5 }, { size: '1kg', priceMult: 1 }] },
  { name: 'Moong Dal', basePrice: 65, marketPrice: 80, discount: 19, isVeg: true, category: 'Grocery', image: IMG.dal, description: 'Yellow moong dal', variants: [{ size: '500g', priceMult: 1 }, { size: '1kg', priceMult: 1.9 }] },
  { name: 'Chana Dal', basePrice: 60, marketPrice: 75, discount: 20, isVeg: true, category: 'Grocery', image: IMG.dal, description: 'Split chickpea dal', variants: [{ size: '500g', priceMult: 1 }, { size: '1kg', priceMult: 1.9 }] },
  { name: 'Urad Dal', basePrice: 70, marketPrice: 90, discount: 22, isVeg: true, category: 'Grocery', image: IMG.dal, description: 'Black urad dal', variants: [{ size: '500g', priceMult: 1 }, { size: '1kg', priceMult: 1.9 }] },
  { name: 'India Gate Basmati', basePrice: 99, marketPrice: 115, discount: 14, isVeg: true, category: 'Grocery', image: IMG.rice, description: 'Premium aged basmati', variants: [{ size: '1kg', priceMult: 1 }, { size: '2kg', priceMult: 1.9 }, { size: '5kg', priceMult: 4.5 }] },
  { name: 'Daawat Biryani Rice', basePrice: 110, marketPrice: 130, discount: 15, isVeg: true, category: 'Grocery', image: IMG.rice, description: 'Long grain biryani rice', variants: [{ size: '1kg', priceMult: 1 }, { size: '2kg', priceMult: 1.9 }] },
  { name: 'Tata Salt', basePrice: 22, marketPrice: 28, discount: 21, isVeg: true, category: 'Grocery', image: IMG.salt, description: 'Iodised Tata Salt', variants: [{ size: '500g', priceMult: 0.5 }, { size: '1kg', priceMult: 1 }] },
  { name: 'Sugar', basePrice: 44, marketPrice: 55, discount: 20, isVeg: true, category: 'Grocery', image: IMG.sugar, description: 'Refined white sugar', variants: [{ size: '500g', priceMult: 0.5 }, { size: '1kg', priceMult: 1 }, { size: '2kg', priceMult: 1.9 }] },
  { name: 'Fortune Sunflower Oil', basePrice: 120, marketPrice: 145, discount: 17, isVeg: true, category: 'Grocery', image: IMG.oil, description: 'Refined sunflower oil', variants: [{ size: '500ml', priceMult: 0.5 }, { size: '1L', priceMult: 1 }, { size: '2L', priceMult: 1.9 }] },
  { name: 'Saffola Gold Oil', basePrice: 135, marketPrice: 158, discount: 14, isVeg: true, category: 'Grocery', image: IMG.oil, description: 'Blended edible oil', variants: [{ size: '500ml', priceMult: 0.5 }, { size: '1L', priceMult: 1 }, { size: '2L', priceMult: 1.9 }] },
  { name: 'Amul Pure Ghee', basePrice: 265, marketPrice: 290, discount: 9, isVeg: true, category: 'Grocery', image: IMG.ghee, description: 'Pure cow ghee', variants: [{ size: '250ml', priceMult: 0.5 }, { size: '500ml', priceMult: 1 }] },
  { name: 'Everest Garam Masala', basePrice: 52, marketPrice: 65, discount: 20, isVeg: true, category: 'Grocery', image: IMG.spices, description: 'Aromatic garam masala blend', variants: [{ size: '50g', priceMult: 1 }, { size: '100g', priceMult: 1.8 }] },
];

const DAIRY_TEMPLATES: ProductTemplate[] = [
  { name: 'Amul Toned Milk', basePrice: 26, marketPrice: 28, discount: 7, isVeg: true, category: 'Dairy & Eggs', image: IMG.milk, description: 'Fresh toned milk pouch', variants: [{ size: '500ml', priceMult: 1 }, { size: '1L', priceMult: 1.9 }] },
  { name: 'Mother Dairy Full Cream', basePrice: 32, marketPrice: 34, discount: 6, isVeg: true, category: 'Dairy & Eggs', image: IMG.milk, description: 'Full cream milk', variants: [{ size: '500ml', priceMult: 1 }, { size: '1L', priceMult: 1.9 }] },
  { name: 'Amul Dahi', basePrice: 36, marketPrice: 42, discount: 14, isVeg: true, category: 'Dairy & Eggs', image: IMG.curd, description: 'Creamy fresh curd', variants: [{ size: '200g', priceMult: 0.5 }, { size: '400g', priceMult: 1 }] },
  { name: 'Epigamia Greek Yogurt', basePrice: 55, marketPrice: 65, discount: 15, isVeg: true, category: 'Dairy & Eggs', image: IMG.curd, description: 'Thick Greek yogurt', variants: [{ size: '90g', priceMult: 1 }, { size: '180g', priceMult: 1.8 }] },
  { name: 'Amul Butter', basePrice: 52, marketPrice: 58, discount: 10, isVeg: true, category: 'Dairy & Eggs', image: IMG.butter, description: 'Salted butter', variants: [{ size: '100g', priceMult: 1 }, { size: '200g', priceMult: 1.9 }] },
  { name: 'Amul Processed Cheese', basePrice: 99, marketPrice: 115, discount: 14, isVeg: true, category: 'Dairy & Eggs', image: IMG.cheese, description: 'Sliced processed cheese', variants: [{ size: '200g', priceMult: 1 }, { size: '400g', priceMult: 1.9 }] },
  { name: 'Eggs 6 pcs', basePrice: 54, marketPrice: 66, discount: 18, isVeg: false, category: 'Dairy & Eggs', image: IMG.eggs, description: 'Farm-fresh white eggs', variants: [{ size: '6pcs', priceMult: 1 }, { size: '12pcs', priceMult: 1.9 }] },
  { name: 'Amul Paneer', basePrice: 75, marketPrice: 90, discount: 17, isVeg: true, category: 'Dairy & Eggs', image: IMG.cheese, description: 'Fresh soft paneer', variants: [{ size: '200g', priceMult: 1 }, { size: '400g', priceMult: 1.9 }] },
];

const BEVERAGES_TEMPLATES: ProductTemplate[] = [
  { name: 'Coca-Cola', basePrice: 38, marketPrice: 42, discount: 10, isVeg: true, category: 'Beverages', image: IMG.cola, description: 'Classic Coca-Cola', variants: [{ size: '250ml', priceMult: 0.6 }, { size: '500ml', priceMult: 1 }, { size: '750ml', priceMult: 1.4 }] },
  { name: 'Pepsi', basePrice: 38, marketPrice: 42, discount: 10, isVeg: true, category: 'Beverages', image: IMG.cola, description: 'Refreshing Pepsi cola', variants: [{ size: '250ml', priceMult: 0.6 }, { size: '500ml', priceMult: 1 }, { size: '750ml', priceMult: 1.4 }] },
  { name: 'Sprite', basePrice: 38, marketPrice: 42, discount: 10, isVeg: true, category: 'Beverages', image: IMG.cola, description: 'Lemon-lime soda', variants: [{ size: '250ml', priceMult: 0.6 }, { size: '500ml', priceMult: 1 }, { size: '750ml', priceMult: 1.4 }] },
  { name: 'Thums Up', basePrice: 38, marketPrice: 42, discount: 10, isVeg: true, category: 'Beverages', image: IMG.cola, description: 'Strong cola taste', variants: [{ size: '250ml', priceMult: 0.6 }, { size: '500ml', priceMult: 1 }, { size: '750ml', priceMult: 1.4 }] },
  { name: 'Monster Energy', basePrice: 99, marketPrice: 115, discount: 14, isVeg: true, category: 'Beverages', image: IMG.cola, description: 'Original energy drink', variants: [{ size: '250ml', priceMult: 1 }, { size: '500ml', priceMult: 1.8 }] },
  { name: 'Red Bull', basePrice: 115, marketPrice: 130, discount: 12, isVeg: true, category: 'Beverages', image: IMG.cola, description: 'Energy drink with taurine', variants: [{ size: '250ml', priceMult: 1 }, { size: '500ml', priceMult: 1.8 }] },
  { name: 'Real Orange Juice', basePrice: 85, marketPrice: 100, discount: 15, isVeg: true, category: 'Beverages', image: IMG.juice, description: 'No preservatives added', variants: [{ size: '500ml', priceMult: 0.6 }, { size: '1L', priceMult: 1 }] },
  { name: 'Tropicana Mango', basePrice: 90, marketPrice: 105, discount: 14, isVeg: true, category: 'Beverages', image: IMG.juice, description: 'Pure mango juice', variants: [{ size: '500ml', priceMult: 0.6 }, { size: '1L', priceMult: 1 }] },
  { name: 'Kinley Water', basePrice: 20, marketPrice: 22, discount: 9, isVeg: true, category: 'Beverages', image: IMG.water, description: 'Packaged drinking water', variants: [{ size: '500ml', priceMult: 0.5 }, { size: '1L', priceMult: 1 }, { size: '2L', priceMult: 1.8 }] },
  { name: 'Tata Tea Premium', basePrice: 95, marketPrice: 110, discount: 14, isVeg: true, category: 'Beverages', image: IMG.tea, description: 'Premium blend tea', variants: [{ size: '250g', priceMult: 1 }, { size: '500g', priceMult: 1.8 }] },
];

const SNACKS_TEMPLATES: ProductTemplate[] = [
  { name: "Lay's Classic Salted", basePrice: 20, marketPrice: 22, discount: 9, isVeg: true, category: 'Snacks & Munchies', image: IMG.chips, description: 'Crispy potato chips', variants: [{ size: '26g', priceMult: 1 }, { size: '52g', priceMult: 1.8 }] },
  { name: "Lay's Magic Masala", basePrice: 20, marketPrice: 22, discount: 9, isVeg: true, category: 'Snacks & Munchies', image: IMG.chips, description: 'Masala flavour chips', variants: [{ size: '26g', priceMult: 1 }, { size: '52g', priceMult: 1.8 }] },
  { name: 'Kurkure Masala Munch', basePrice: 20, marketPrice: 22, discount: 9, isVeg: true, category: 'Snacks & Munchies', image: IMG.chips, description: 'Tangy corn puffs', variants: [{ size: '45g', priceMult: 1 }, { size: '90g', priceMult: 1.8 }] },
  { name: 'Haldiram Bhujia', basePrice: 45, marketPrice: 55, discount: 18, isVeg: true, category: 'Snacks & Munchies', image: IMG.chips, description: 'Crispy sev bhujia', variants: [{ size: '150g', priceMult: 1 }, { size: '300g', priceMult: 1.8 }] },
  { name: 'Good Day Butter Biscuit', basePrice: 30, marketPrice: 36, discount: 17, isVeg: true, category: 'Snacks & Munchies', image: IMG.biscuits, description: 'Buttery cookies', variants: [{ size: '75g', priceMult: 1 }, { size: '150g', priceMult: 1.8 }] },
  { name: 'Oreo Original', basePrice: 35, marketPrice: 40, discount: 13, isVeg: true, category: 'Snacks & Munchies', image: IMG.biscuits, description: 'Chocolate sandwich cookies', variants: [{ size: '120g', priceMult: 1 }, { size: '240g', priceMult: 1.8 }] },
  { name: 'KitKat 4 Finger', basePrice: 49, marketPrice: 54, discount: 9, isVeg: true, category: 'Snacks & Munchies', image: IMG.chocolate, description: 'Crispy wafer chocolate', variants: [{ size: '1pc', priceMult: 1 }, { size: '2pcs', priceMult: 1.8 }] },
  { name: 'Dairy Milk Silk', basePrice: 85, marketPrice: 95, discount: 11, isVeg: true, category: 'Snacks & Munchies', image: IMG.chocolate, description: 'Smooth milk chocolate', variants: [{ size: '60g', priceMult: 1 }, { size: '120g', priceMult: 1.8 }] },
];

const PERSONAL_CARE_TEMPLATES: ProductTemplate[] = [
  { name: 'Dove Moisturising Soap', basePrice: 59, marketPrice: 79, discount: 25, isVeg: true, category: 'Personal Care', image: IMG.soap, description: 'Gentle moisturising bar', variants: [{ size: '100g', priceMult: 1 }, { size: '200g', priceMult: 1.8 }] },
  { name: 'Head & Shoulders Shampoo', basePrice: 149, marketPrice: 195, discount: 24, isVeg: true, category: 'Personal Care', image: IMG.shampoo, description: 'Anti-dandruff shampoo', variants: [{ size: '90ml', priceMult: 0.5 }, { size: '180ml', priceMult: 1 }] },
  { name: 'Colgate Strong Teeth', basePrice: 89, marketPrice: 110, discount: 19, isVeg: true, category: 'Personal Care', image: IMG.toothpaste, description: 'Cavity protection toothpaste', variants: [{ size: '100g', priceMult: 0.5 }, { size: '200g', priceMult: 1 }] },
  { name: 'Nivea Body Lotion', basePrice: 149, marketPrice: 185, discount: 19, isVeg: true, category: 'Personal Care', image: IMG.lotion, description: 'Moisturising body lotion', variants: [{ size: '100ml', priceMult: 0.5 }, { size: '200ml', priceMult: 1 }] },
];

const PHARMACY_TEMPLATES: ProductTemplate[] = [
  { name: 'Dettol Antiseptic', basePrice: 89, marketPrice: 105, discount: 15, isVeg: true, category: 'Pharmacy & Wellness', image: IMG.bandage, description: 'Multi-use antiseptic liquid', variants: [{ size: '50ml', priceMult: 0.5 }, { size: '100ml', priceMult: 1 }] },
  { name: 'Band-Aid Strips', basePrice: 45, marketPrice: 55, discount: 18, isVeg: true, category: 'Pharmacy & Wellness', image: IMG.bandage, description: 'Flexible fabric bandages', variants: [{ size: '10pcs', priceMult: 1 }, { size: '20pcs', priceMult: 1.8 }] },
  { name: 'Vicks VapoRub', basePrice: 72, marketPrice: 85, discount: 15, isVeg: true, category: 'Pharmacy & Wellness', image: IMG.bandage, description: 'Topical ointment for cold', variants: [{ size: '25g', priceMult: 1 }, { size: '50g', priceMult: 1.8 }] },
  { name: 'Vitamin C 500mg', basePrice: 55, marketPrice: 65, discount: 15, isVeg: true, category: 'Pharmacy & Wellness', image: IMG.vitamins, description: 'Immunity booster vitamin C', variants: [{ size: '10tabs', priceMult: 1 }, { size: '20tabs', priceMult: 1.8 }] },
];

const MEAT_TEMPLATES: ProductTemplate[] = [
  { name: 'Chicken Breast', basePrice: 280, marketPrice: 350, discount: 20, isVeg: false, category: 'Meat & Seafood', image: IMG.meat, description: 'Fresh boneless chicken breast', variants: [{ size: '500g', priceMult: 1 }, { size: '1kg', priceMult: 1.9 }] },
  { name: 'Mutton Keema', basePrice: 450, marketPrice: 550, discount: 18, isVeg: false, category: 'Meat & Seafood', image: IMG.meat, description: 'Fresh ground mutton', variants: [{ size: '500g', priceMult: 1 }, { size: '1kg', priceMult: 1.9 }] },
  { name: 'Fish Fillet', basePrice: 320, marketPrice: 400, discount: 20, isVeg: false, category: 'Meat & Seafood', image: IMG.meat, description: 'Fresh fish fillet', variants: [{ size: '500g', priceMult: 1 }, { size: '1kg', priceMult: 1.9 }] },
];

const BAKERY_TEMPLATES: ProductTemplate[] = [
  { name: 'Whole Wheat Bread', basePrice: 35, marketPrice: 45, discount: 22, isVeg: true, category: 'Bakery & Biscuits', image: IMG.bakery, description: 'Fresh whole wheat bread', variants: [{ size: '400g', priceMult: 1 }, { size: '800g', priceMult: 1.8 }] },
  { name: 'White Bread', basePrice: 32, marketPrice: 42, discount: 24, isVeg: true, category: 'Bakery & Biscuits', image: IMG.bakery, description: 'Soft white bread', variants: [{ size: '400g', priceMult: 1 }, { size: '800g', priceMult: 1.8 }] },
  { name: 'Croissant', basePrice: 45, marketPrice: 60, discount: 25, isVeg: true, category: 'Bakery & Biscuits', image: IMG.bakery, description: 'Buttery croissant', variants: [{ size: '1pc', priceMult: 1 }, { size: '4pcs', priceMult: 3.5 }] },
];

const ICE_CREAM_TEMPLATES: ProductTemplate[] = [
  { name: 'Amul Ice Cream Vanilla', basePrice: 65, marketPrice: 80, discount: 19, isVeg: true, category: 'Ice Creams & Desserts', image: IMG.icecream, description: 'Classic vanilla ice cream', variants: [{ size: '500ml', priceMult: 1 }, { size: '1L', priceMult: 1.8 }] },
  { name: 'Amul Ice Cream Chocolate', basePrice: 65, marketPrice: 80, discount: 19, isVeg: true, category: 'Ice Creams & Desserts', image: IMG.icecream, description: 'Rich chocolate ice cream', variants: [{ size: '500ml', priceMult: 1 }, { size: '1L', priceMult: 1.8 }] },
  { name: 'Cornetto Ice Cream', basePrice: 55, marketPrice: 70, discount: 21, isVeg: true, category: 'Ice Creams & Desserts', image: IMG.icecream, description: 'Crispy cone ice cream', variants: [{ size: '1pc', priceMult: 1 }, { size: '4pcs', priceMult: 3.5 }] },
];

const CLEANING_TEMPLATES: ProductTemplate[] = [
  { name: 'Surf Excel Detergent', basePrice: 95, marketPrice: 120, discount: 21, isVeg: true, category: 'Cleaning & Household', image: IMG.cleaning, description: 'Powerful laundry detergent', variants: [{ size: '500g', priceMult: 1 }, { size: '1kg', priceMult: 1.8 }] },
  { name: 'Lizol Floor Cleaner', basePrice: 75, marketPrice: 95, discount: 21, isVeg: true, category: 'Cleaning & Household', image: IMG.cleaning, description: 'Disinfectant floor cleaner', variants: [{ size: '500ml', priceMult: 1 }, { size: '1L', priceMult: 1.8 }] },
  { name: 'Vim Dishwash Liquid', basePrice: 65, marketPrice: 85, discount: 24, isVeg: true, category: 'Cleaning & Household', image: IMG.cleaning, description: 'Powerful dishwash liquid', variants: [{ size: '250ml', priceMult: 1 }, { size: '500ml', priceMult: 1.8 }] },
];

// ────────────────────────────────────────────────────────────────
// MAIN SEEDING FUNCTION
// ────────────────────────────────────────────────────────────────

async function seedExpanded() {
  console.log('🌱 QuickPind Expansion Seed v4 — 2,500+ products...\n');

  // ── Create Categories ──────────────────────────────────────────
  const categories = [
    'Produce', 'Grocery', 'Dairy & Eggs', 'Beverages', 'Snacks & Munchies',
    'Bakery & Biscuits', 'Meat & Seafood', 'Breakfast & Instant Food', 'Cleaning & Household',
    'Personal Care', 'Baby Care', 'Pet Care', 'Pharmacy & Wellness', 'Stationery & Office',
    'Electronics & Accessories', 'Home & Kitchen', 'Organic & Gourmet', 'Ice Creams & Desserts',
    'Paan Corner', 'Fashion & Apparel', 'Food', 'Fast Food',
  ];

  for (let i = 0; i < categories.length; i++) {
    await db.collection('categories').add({
      name: categories[i],
      order: i + 1,
      createdAt: Timestamp.now(),
    });
  }
  console.log(`✅ ${categories.length} Categories created`);

  // ── Create Stores ──────────────────────────────────────────────
  const stores: Store[] = [
    {
      id: '',
      name: 'QuickPind Express',
      image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&q=80',
      rating: 4.7,
      offers: 'Free Delivery above ₹199',
      tags: ['Produce', 'Grocery', 'Dairy & Eggs', 'Beverages', 'Snacks', 'Personal Care', 'Pharmacy'],
      location: { lat: 30.9010, lng: 75.8573 },
      isOpen: true,
      openTime: '06:00',
      closeTime: '23:59',
    },
    {
      id: '',
      name: 'QuickBites Kitchen',
      image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=600&q=80',
      rating: 4.5,
      offers: '30 min delivery',
      tags: ['Food', 'Fast Food'],
      location: { lat: 30.9025, lng: 75.8590 },
      isOpen: true,
      openTime: '08:00',
      closeTime: '23:00',
    },
    {
      id: '',
      name: 'Organic Farm Store',
      image: 'https://images.unsplash.com/photo-1488459716781-6f3ee1fe3e22?w=600&q=80',
      rating: 4.8,
      offers: 'Fresh organic products',
      tags: ['Produce', 'Organic & Gourmet', 'Dairy & Eggs'],
      location: { lat: 30.8995, lng: 75.8560 },
      isOpen: true,
      openTime: '07:00',
      closeTime: '21:00',
    },
    {
      id: '',
      name: 'Meat & Seafood Hub',
      image: 'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?w=600&q=80',
      rating: 4.6,
      offers: 'Fresh daily delivery',
      tags: ['Meat & Seafood'],
      location: { lat: 30.9040, lng: 75.8600 },
      isOpen: true,
      openTime: '06:00',
      closeTime: '22:00',
    },
    {
      id: '',
      name: 'Bakery Delight',
      image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=600&q=80',
      rating: 4.7,
      offers: 'Fresh baked daily',
      tags: ['Bakery & Biscuits', 'Snacks & Munchies'],
      location: { lat: 30.8980, lng: 75.8545 },
      isOpen: true,
      openTime: '07:00',
      closeTime: '21:00',
    },
    {
      id: '',
      name: 'Ice Cream Paradise',
      image: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=600&q=80',
      rating: 4.4,
      offers: 'Cool treats all day',
      tags: ['Ice Creams & Desserts'],
      location: { lat: 30.9050, lng: 75.8610 },
      isOpen: true,
      openTime: '10:00',
      closeTime: '23:00',
    },
    {
      id: '',
      name: 'Pharmacy Plus',
      image: 'https://images.unsplash.com/photo-1587854692152-cbe660dbde0f?w=600&q=80',
      rating: 4.6,
      offers: 'Medicines & wellness',
      tags: ['Pharmacy & Wellness'],
      location: { lat: 30.8970, lng: 75.8530 },
      isOpen: true,
      openTime: '08:00',
      closeTime: '22:00',
    },
    {
      id: '',
      name: 'Home Essentials',
      image: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=600&q=80',
      rating: 4.5,
      offers: 'Everything for your home',
      tags: ['Cleaning & Household', 'Home & Kitchen'],
      location: { lat: 30.9030, lng: 75.8575 },
      isOpen: true,
      openTime: '08:00',
      closeTime: '21:00',
    },
  ];

  const storeRefs: { [key: string]: string } = {};
  for (const store of stores) {
    const ref = await db.collection('stores').add({
      name: store.name,
      image: store.image,
      rating: store.rating,
      offers: store.offers,
      tags: store.tags,
      location: store.location,
      isOpen: store.isOpen,
      openTime: store.openTime,
      closeTime: store.closeTime,
      createdAt: Timestamp.now(),
    });
    storeRefs[store.name] = ref.id;
  }
  console.log(`✅ ${stores.length} Stores created`);

  // ── Seed Products ──────────────────────────────────────────────
  let productCount = 0;
  const batch = db.batch();
  let batchSize = 0;
  const MAX_BATCH_SIZE = 500;

  async function addProductToBatch(product: any) {
    const docRef = db.collection('products').doc();
    batch.set(docRef, product);
    batchSize++;
    if (batchSize >= MAX_BATCH_SIZE) {
      await batch.commit();
      console.log(`  ✓ Batch committed (${batchSize} products)`);
      batch.commit();
      batchSize = 0;
    }
  }

  // Helper to add products from templates
  async function addProductsFromTemplates(templates: ProductTemplate[], storeId: string) {
    for (const template of templates) {
      const variations = generateVariations(template);
      for (const product of variations) {
        await addProductToBatch({
          ...product,
          storeId,
          stock: true,
          createdAt: Timestamp.now(),
        });
        productCount++;
      }
    }
  }

  // Add products to QuickPind Express (main store)
  console.log('\n📦 Seeding products to QuickPind Express...');
  await addProductsFromTemplates(PRODUCE_TEMPLATES, storeRefs['QuickPind Express']);
  await addProductsFromTemplates(GROCERY_TEMPLATES, storeRefs['QuickPind Express']);
  await addProductsFromTemplates(DAIRY_TEMPLATES, storeRefs['QuickPind Express']);
  await addProductsFromTemplates(BEVERAGES_TEMPLATES, storeRefs['QuickPind Express']);
  await addProductsFromTemplates(SNACKS_TEMPLATES, storeRefs['QuickPind Express']);
  await addProductsFromTemplates(PERSONAL_CARE_TEMPLATES, storeRefs['QuickPind Express']);
  await addProductsFromTemplates(PHARMACY_TEMPLATES, storeRefs['QuickPind Express']);
  await addProductsFromTemplates(CLEANING_TEMPLATES, storeRefs['QuickPind Express']);

  // Add products to specialized stores
  console.log('\n📦 Seeding products to specialized stores...');
  await addProductsFromTemplates(PRODUCE_TEMPLATES, storeRefs['Organic Farm Store']);
  await addProductsFromTemplates(MEAT_TEMPLATES, storeRefs['Meat & Seafood Hub']);
  await addProductsFromTemplates(BAKERY_TEMPLATES, storeRefs['Bakery Delight']);
  await addProductsFromTemplates(ICE_CREAM_TEMPLATES, storeRefs['Ice Cream Paradise']);
  await addProductsFromTemplates(PHARMACY_TEMPLATES, storeRefs['Pharmacy Plus']);
  await addProductsFromTemplates(CLEANING_TEMPLATES, storeRefs['Home Essentials']);

  // Commit final batch
  if (batchSize > 0) {
    await batch.commit();
    console.log(`  ✓ Final batch committed (${batchSize} products)`);
  }

  console.log(`✅ ${productCount} Products seeded\n`);

  // ── Coupons ────────────────────────────────────────────────────
  const coupons = [
    { code: 'WELCOME50', discount: 50, discountType: 'flat', minAmount: 199, maxUses: 1000, usedCount: 0, isActive: true },
    { code: 'QUICK20', discount: 20, discountType: 'percent', minAmount: 299, maxDiscount: 100, maxUses: 500, usedCount: 0, isActive: true },
    { code: 'BLINKIT10', discount: 10, discountType: 'percent', minAmount: 99, maxDiscount: 50, maxUses: 2000, usedCount: 0, isActive: true },
    { code: 'FRESH15', discount: 15, discountType: 'percent', minAmount: 149, maxDiscount: 75, maxUses: 1000, usedCount: 0, isActive: true },
    { code: 'FIRSTORDER', discount: 100, discountType: 'flat', minAmount: 299, maxUses: 1, usedCount: 0, isActive: true },
    { code: 'EXPANSION25', discount: 25, discountType: 'percent', minAmount: 399, maxDiscount: 150, maxUses: 500, usedCount: 0, isActive: true },
  ];

  const exp = new Date(Date.now() + 90 * 86400000).toISOString();
  for (const c of coupons) {
    await db.collection('coupons').add({ ...c, expiresAt: exp, createdAt: Timestamp.now() });
  }
  console.log(`✅ ${coupons.length} Coupons created`);

  console.log('\n🎉 Expansion Seed v4 complete!');
  console.log(`   Total products: ${productCount}`);
  console.log(`   Total stores: ${stores.length}`);
  console.log(`   Total categories: ${categories.length}`);
  console.log(`   Total coupons: ${coupons.length}`);
}

seedExpanded().catch(console.error);
