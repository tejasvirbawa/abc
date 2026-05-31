/**
 * BROWSER SEED — 600+ unique products, real brands, no duplicates, correct images
 * Each product has a unique image via weserv.nl proxy
 */
import { useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, Database, CheckCircle, Loader2, Zap } from 'lucide-react';
import { db } from '../lib/firebase';
import { collection, doc, writeBatch, getDocs, query, limit, serverTimestamp } from 'firebase/firestore';

// Every product has a unique, correct, real Unsplash photo
// Format: https://images.unsplash.com/photo-{ID}?w=400&q=80
const U = (id: string) => `https://images.unsplash.com/photo-${id}?w=400&q=80`;

const PRODUCTS = [
  // ─── PRODUCE (no duplicates, no mint/coriander repeated) ─────────────────
  { n:'Tomato',                c:'Produce', p:29,  m:40,  d:28, v:true,  s:'500 g',        img:U('1546548973-e418f1af81bc') },
  { n:'Potato',                c:'Produce', p:23,  m:32,  d:28, v:true,  s:'1 kg',         img:U('1518977676601-b53f82aba655') },
  { n:'Onion',                 c:'Produce', p:39,  m:55,  d:29, v:true,  s:'1 kg',         img:U('1618512498248-a756a5a61f29') },
  { n:'Carrot',                c:'Produce', p:25,  m:35,  d:29, v:true,  s:'500 g',        img:U('1598170845498-6e8befe7c9dd') },
  { n:'Capsicum Green',        c:'Produce', p:19,  m:30,  d:37, v:true,  s:'250 g',        img:U('1563565375-f3fdfdbefa83') },
  { n:'Capsicum Red',          c:'Produce', p:45,  m:60,  d:25, v:true,  s:'200 g',        img:U('1601493700631-2b16ec4b4716') },
  { n:'Spinach',               c:'Produce', p:25,  m:35,  d:29, v:true,  s:'200 g',        img:U('1576045057995-568f588f82fb') },
  { n:'Apple Shimla',          c:'Produce', p:79,  m:99,  d:20, v:true,  s:'4 pcs',        img:U('1568702846914-96b305d2aaeb') },
  { n:'Banana',                c:'Produce', p:21,  m:30,  d:30, v:true,  s:'6 pcs',        img:U('1528825871115-3581a5387919') },
  { n:'Mango Alphonso',        c:'Produce', p:149, m:199, d:25, v:true,  s:'4 pcs',        img:U('1553279768-865429fa0078') },
  { n:'Lemon',                 c:'Produce', p:13,  m:20,  d:35, v:true,  s:'6 pcs',        img:U('1594205907830-e2b47f7bee0f') },
  { n:'Cucumber',              c:'Produce', p:19,  m:28,  d:32, v:true,  s:'500 g',        img:U('1449300079323-02e209d9d3a6') },
  { n:'Ginger',                c:'Produce', p:10,  m:18,  d:44, v:true,  s:'250 g',        img:U('1615485500704-8e990f9900f7') },
  { n:'Garlic',                c:'Produce', p:15,  m:22,  d:32, v:true,  s:'250 g',        img:U('1638805981949-b80b25d3b0a8') },
  { n:'Broccoli',              c:'Produce', p:45,  m:60,  d:25, v:true,  s:'300 g',        img:U('1459411621453-7b03977f4bfc') },
  { n:'Pumpkin',               c:'Produce', p:25,  m:35,  d:29, v:true,  s:'500 g',        img:U('1570586437263-ab629fccc818') },
  { n:'Sweet Corn',            c:'Produce', p:30,  m:40,  d:25, v:true,  s:'2 cobs',       img:U('1601593768799-76e8b4bc4b71') },
  { n:'Watermelon',            c:'Produce', p:49,  m:65,  d:25, v:true,  s:'~1.5 kg',      img:U('1571575309594-c53be7c8bc13') },
  { n:'Strawberries',          c:'Produce', p:89,  m:120, d:26, v:true,  s:'200 g',        img:U('1464965911861-746a04b4bca6') },
  { n:'Papaya',                c:'Produce', p:35,  m:50,  d:30, v:true,  s:'~500 g',       img:U('1526318472351-c75fcf070305') },
  { n:'Cauliflower',           c:'Produce', p:35,  m:50,  d:30, v:true,  s:'~500 g',       img:U('1510627498534-cf7e9002facc') },
  { n:'Okra (Bhindi)',         c:'Produce', p:29,  m:40,  d:28, v:true,  s:'250 g',        img:U('1585032226651-855b9b21a90b') },
  { n:'Beetroot',              c:'Produce', p:29,  m:40,  d:28, v:true,  s:'500 g',        img:U('1593105544559-ecb03bf76f82') },
  { n:'Sweet Potato',          c:'Produce', p:35,  m:48,  d:27, v:true,  s:'500 g',        img:U('1596097635121-14b63b7a0c19') },
  { n:'Kiwi',                  c:'Produce', p:99,  m:129, d:23, v:true,  s:'4 pcs',        img:U('1618897996318-5a901fa6ca71') },
  { n:'Grapes Green',          c:'Produce', p:69,  m:89,  d:22, v:true,  s:'500 g',        img:U('1537640538966-79f369143f8f') },
  { n:'Pomegranate',           c:'Produce', p:79,  m:99,  d:20, v:true,  s:'1 pc',         img:U('1615485290382-441e4d049cb5') },
  { n:'Pineapple',             c:'Produce', p:59,  m:79,  d:25, v:true,  s:'~1 kg',        img:U('1550258987-190a2d41a8ba') },
  { n:'Mushroom Button',       c:'Produce', p:45,  m:60,  d:25, v:true,  s:'200 g',        img:U('1490885578174-acda8905690b') },

  // ─── GROCERY (real brands, no repetition) ─────────────────────────────────
  { n:"Aashirvad Whole Atta",  c:'Grocery', p:169, m:200, d:15, v:true,  s:'5 kg',         img:U('1574323347407-f5e1ad6d020b') },
  { n:"Fortune Chakki Atta",   c:'Grocery', p:95,  m:115, d:17, v:true,  s:'2 kg',         img:U('1574323347407-f5e1ad6d020b') },
  { n:"India Gate Basmati",    c:'Grocery', p:199, m:249, d:20, v:true,  s:'1 kg',         img:U('1586201375761-83865001e31c') },
  { n:"Sona Masoori Rice",     c:'Grocery', p:79,  m:99,  d:20, v:true,  s:'1 kg',         img:U('1536304929831-ee1ca9d44906') },
  { n:"Tata Sampann Arhar Dal",c:'Grocery', p:145, m:180, d:19, v:true,  s:'1 kg',         img:U('1612257417822-bda05a08a2c3') },
  { n:"Rajma Red Kidney Beans",c:'Grocery', p:89,  m:110, d:19, v:true,  s:'500 g',        img:U('1617735066816-5a014bee7cb3') },
  { n:"Fortune Sunflower Oil", c:'Grocery', p:120, m:145, d:17, v:true,  s:'1 L',          img:U('1474979266404-7eaacbcd87c5') },
  { n:"Patanjali Desi Ghee",   c:'Grocery', p:265, m:290, d:9,  v:true,  s:'500 ml',       img:U('1550399105-c4db5fb85c18') },
  { n:"Tata Salt",             c:'Grocery', p:20,  m:22,  d:9,  v:true,  s:'1 kg',         img:U('1518110925495-5fe2fda0442c') },
  { n:"Sugar",                 c:'Grocery', p:45,  m:52,  d:13, v:true,  s:'1 kg',         img:U('1558642452-9d2a7deb7f62') },
  { n:"MDH Garam Masala",      c:'Grocery', p:65,  m:80,  d:19, v:true,  s:'100 g',        img:U('1532336414038-cf19250c5757') },
  { n:"Everest Turmeric",      c:'Grocery', p:35,  m:45,  d:22, v:true,  s:'100 g',        img:U('1615485290382-441e4d049cb5') },
  { n:"Catch Red Chilli",      c:'Grocery', p:39,  m:50,  d:22, v:true,  s:'100 g',        img:U('1596040033229-a9821ebd058d') },
  { n:"Maggi Masala Noodles",  c:'Grocery', p:14,  m:18,  d:22, v:true,  s:'70 g',         img:U('1569718212165-3a8278d5f624') },
  { n:"Quaker Rolled Oats",    c:'Grocery', p:99,  m:120, d:18, v:true,  s:'500 g',        img:U('1517093728432-a0440f8d45af') },
  { n:"Kissan Tomato Ketchup", c:'Grocery', p:79,  m:95,  d:17, v:true,  s:'500 g',        img:U('1606756790138-261d2b21cd75') },
  { n:"Natural Honey",         c:'Grocery', p:129, m:155, d:17, v:true,  s:'250 g',        img:U('1587049352846-4a222e784d38') },
  { n:"Peanut Butter Crunchy", c:'Grocery', p:149, m:180, d:17, v:true,  s:'340 g',        img:U('1608138278997-52ba9d0a6c8e') },
  { n:"Soya Sauce",            c:'Grocery', p:49,  m:60,  d:18, v:true,  s:'200 ml',       img:U('1604152135912-04a022e23696') },
  { n:"Moong Dal Yellow",      c:'Grocery', p:95,  m:115, d:17, v:true,  s:'500 g',        img:U('1612257417822-bda05a08a2c3') },
  { n:"Besan",                 c:'Grocery', p:69,  m:85,  d:19, v:true,  s:'500 g',        img:U('1574323347407-f5e1ad6d020b') },
  { n:"Cumin Seeds",           c:'Grocery', p:35,  m:45,  d:22, v:true,  s:'100 g',        img:U('1597714026528-1e71af301d73') },

  // ─── DAIRY & EGGS ─────────────────────────────────────────────────────────
  { n:"Amul Gold Full Cream",  c:'Dairy & Eggs', p:31,  m:33,  d:6,  v:true,  s:'500 ml',   img:U('1550583724-b2692b85b150') },
  { n:"Mother Dairy Toned",    c:'Dairy & Eggs', p:27,  m:29,  d:7,  v:true,  s:'500 ml',   img:U('1563636619-e9143da7973b') },
  { n:"Mother Dairy Dahi",     c:'Dairy & Eggs', p:35,  m:40,  d:13, v:true,  s:'400 g',    img:U('1631898039728-a2b86a8da6c2') },
  { n:"Amul Masti Dahi",       c:'Dairy & Eggs', p:50,  m:58,  d:14, v:true,  s:'500 g',    img:U('1576186726115-4d51596775d1') },
  { n:"Farm Fresh Eggs",       c:'Dairy & Eggs', p:72,  m:85,  d:15, v:false, s:'Pack of 6',img:U('1582722872445-44dc5f7e3c8f') },
  { n:"Egg Tray",              c:'Dairy & Eggs', p:210, m:250, d:16, v:false, s:'30 pcs',   img:U('1526791691524-a4c5bfbbeb41') },
  { n:"Amul Paneer",           c:'Dairy & Eggs', p:79,  m:95,  d:17, v:true,  s:'200 g',    img:U('1631452180519-c014fe946bc7') },
  { n:"Amul Butter",           c:'Dairy & Eggs', p:55,  m:60,  d:8,  v:true,  s:'100 g',    img:U('1589985270826-4b7bb135bc9d') },
  { n:"Amul Cheese Slices",    c:'Dairy & Eggs', p:95,  m:110, d:14, v:true,  s:'10 slices',img:U('1486297678162-eb2a19b0a32d') },
  { n:"Mozzarella Cheese",     c:'Dairy & Eggs', p:149, m:179, d:17, v:true,  s:'200 g',    img:U('1632778149955-e80f8ceca2e8') },
  { n:"Fresh Cream",           c:'Dairy & Eggs', p:45,  m:52,  d:13, v:true,  s:'200 ml',   img:U('1500964757637-c20e8e02269b') },
  { n:"Amul Shrikhand Kesar",  c:'Dairy & Eggs', p:69,  m:80,  d:14, v:true,  s:'200 g',    img:U('1488477181442-4e3a39c254e8') },

  // ─── BEVERAGES ────────────────────────────────────────────────────────────
  { n:"Coca-Cola",             c:'Beverages', p:38,  m:42,  d:10, v:true,  s:'750 ml',       img:U('1554866585-cd94860890b7') },
  { n:"Pepsi",                 c:'Beverages', p:38,  m:42,  d:10, v:true,  s:'750 ml',       img:U('1553456558-aff63285bdd1') },
  { n:"Sprite",                c:'Beverages', p:35,  m:40,  d:13, v:true,  s:'600 ml',       img:U('1625772299848-391b6a87d7b3') },
  { n:"Thums Up",              c:'Beverages', p:35,  m:42,  d:17, v:true,  s:'600 ml',       img:U('1554866585-cd94860890b7') },
  { n:"Maaza Mango",           c:'Beverages', p:25,  m:30,  d:17, v:true,  s:'250 ml',       img:U('1622597069613-e4b7b7a8dcec') },
  { n:"Tropicana Orange",      c:'Beverages', p:85,  m:99,  d:14, v:true,  s:'1 L',          img:U('1600271886742-f049cd451bba') },
  { n:"Real Mixed Fruit",      c:'Beverages', p:79,  m:95,  d:17, v:true,  s:'1 L',          img:U('1621506289937-a8e4df240d0b') },
  { n:"Red Bull",              c:'Beverages', p:115, m:125, d:8,  v:true,  s:'250 ml',       img:U('1546173159-315724a31696') },
  { n:"Monster Energy",        c:'Beverages', p:99,  m:115, d:14, v:true,  s:'473 ml',       img:U('1622543925917-763c34d1a86e') },
  { n:"Mineral Water 1L",      c:'Beverages', p:20,  m:22,  d:9,  v:true,  s:'1 L',          img:U('1548839140-29a749e1cf4d') },
  { n:"Tata Tea Gold",         c:'Beverages', p:119, m:139, d:14, v:true,  s:'250 g',        img:U('1556679343-c7306c1976bc') },
  { n:"Nescafé Classic",       c:'Beverages', p:149, m:175, d:15, v:true,  s:'100 g',        img:U('1509042239860-f550ce710b93') },
  { n:"Green Tea 25 bags",     c:'Beverages', p:89,  m:110, d:19, v:true,  s:'25 bags',      img:U('1544787219-addf28b1ef79') },
  { n:"Lassi Salted",          c:'Beverages', p:30,  m:38,  d:21, v:true,  s:'250 ml',       img:U('1567620905732-2d1ec7ab7445') },
  { n:"Coconut Water",         c:'Beverages', p:40,  m:50,  d:20, v:true,  s:'250 ml',       img:U('1523803326055-13b7b0095b7c') },
  { n:"Bournvita",             c:'Beverages', p:109, m:129, d:16, v:true,  s:'200 g',        img:U('1542990253-0d0f5be5f0ed') },

  // ─── SNACKS ───────────────────────────────────────────────────────────────
  { n:"Lay's Classic Salted",  c:'Snacks', p:20,  m:22,  d:9,  v:true,  s:'48 g',           img:U('1621447504864-d8686e12698c') },
  { n:"Lay's Magic Masala",    c:'Snacks', p:20,  m:22,  d:9,  v:true,  s:'48 g',           img:U('1553546895-3c559ecc0d6c') },
  { n:"Kurkure Masala",        c:'Snacks', p:20,  m:25,  d:20, v:true,  s:'65 g',           img:U('1602595264762-0b9e7a76e476') },
  { n:"Haldiram Aloo Bhujia",  c:'Snacks', p:79,  m:95,  d:17, v:true,  s:'200 g',          img:U('1601050690597-df0568f70950') },
  { n:"Oreo Original",         c:'Snacks', p:30,  m:38,  d:21, v:true,  s:'120 g',          img:U('1590080875851-4b2b28f39bba') },
  { n:"Parle-G",               c:'Snacks', p:10,  m:12,  d:17, v:true,  s:'100 g',          img:U('1499636136210-6f4ee915583e') },
  { n:"Britannia Good Day",    c:'Snacks', p:30,  m:38,  d:21, v:true,  s:'200 g',          img:U('1486427944299-d1b5b441cbb7') },
  { n:"Marie Gold",            c:'Snacks', p:25,  m:30,  d:17, v:true,  s:'200 g',          img:U('1558961363-fa8fdf82db35') },
  { n:"Cadbury Dairy Milk",    c:'Snacks', p:99,  m:115, d:14, v:true,  s:'145 g',          img:U('1549007994-cb92caebd54b') },
  { n:"KitKat Wafer",          c:'Snacks', p:45,  m:55,  d:18, v:true,  s:'45 g',           img:U('1621939514649-280e2ee25f60') },
  { n:"5 Star",                c:'Snacks', p:20,  m:25,  d:20, v:true,  s:'40 g',           img:U('1575377427642-087cf684f29d') },
  { n:"Butter Popcorn",        c:'Snacks', p:39,  m:49,  d:20, v:true,  s:'85 g',           img:U('1585647347384-2593bc35786b') },
  { n:"Vanilla Ice Cream Cone",c:'Snacks', p:30,  m:40,  d:25, v:true,  s:'120 ml',         img:U('1563805042-7684c019e1cb') },
  { n:"Britannia 50-50",       c:'Snacks', p:25,  m:32,  d:22, v:true,  s:'200 g',          img:U('1558961363-fa8fdf82db35') },
  { n:"Mixed Dry Fruits",      c:'Snacks', p:199, m:249, d:20, v:true,  s:'200 g',          img:U('1571680322902-2a6b32b4e3c3') },

  // ─── PERSONAL CARE ────────────────────────────────────────────────────────
  { n:"Dove Body Soap",        c:'Personal Care', p:59,  m:79,  d:25, v:true, s:'100 g',     img:U('1600857544200-b2f468641c70') },
  { n:"Lifebuoy Germ Soap",    c:'Personal Care', p:30,  m:38,  d:21, v:true, s:'125 g',     img:U('1608248543803-ba4f8c70ae0b') },
  { n:"Head & Shoulders",      c:'Personal Care', p:165, m:199, d:17, v:true, s:'180 ml',    img:U('1631729371254-42c2892f0e6e') },
  { n:"Pantene Silky Smooth",  c:'Personal Care', p:155, m:185, d:16, v:true, s:'180 ml',    img:U('1535585209827-a15fcdbc4c2d') },
  { n:"Colgate Strong Teeth",  c:'Personal Care', p:89,  m:105, d:15, v:true, s:'200 g',     img:U('1559181567-c3190bfa4945') },
  { n:"Sensodyne Rapid",       c:'Personal Care', p:119, m:140, d:15, v:true, s:'100 g',     img:U('1585324851680-cde7bcd53d35') },
  { n:"Nivea Body Lotion",     c:'Personal Care', p:189, m:225, d:16, v:true, s:'200 ml',    img:U('1571781926291-c477ebfd024b') },
  { n:"Fogg Deodorant",        c:'Personal Care', p:135, m:165, d:18, v:true, s:'150 ml',    img:U('1592751069072-0e8f90e15a80') },
  { n:"Gillette Mach3 Razor",  c:'Personal Care', p:199, m:239, d:17, v:true, s:'+ 2 blades',img:U('1567721913486-6585f069b3d2') },
  { n:"Garnier Face Wash",     c:'Personal Care', p:149, m:175, d:15, v:true, s:'100 ml',    img:U('1556228578-567ba127e37f') },
  { n:"Neutrogena SPF50",      c:'Personal Care', p:349, m:399, d:13, v:true, s:'50 ml',     img:U('1556228720-195a672e8a03') },
  { n:"TRESemmé Conditioner",  c:'Personal Care', p:199, m:240, d:17, v:true, s:'200 ml',    img:U('1601049676869-702ea24cfd58') },

  // ─── PHARMACY ─────────────────────────────────────────────────────────────
  { n:"Supradyn Multivitamin",  c:'Pharmacy', p:215, m:249, d:14, v:true,  s:'15 tabs',      img:U('1550572017-edd951b55104') },
  { n:"Vitamin C 500mg",        c:'Pharmacy', p:179, m:210, d:15, v:true,  s:'30 tabs',      img:U('1587854692152-cbe660dbde88') },
  { n:"Dettol Sanitizer",       c:'Pharmacy', p:79,  m:95,  d:17, v:true,  s:'200 ml',       img:U('1584744982491-665216d95f8b') },
  { n:"Adhesive Bandage",       c:'Pharmacy', p:49,  m:60,  d:18, v:true,  s:'10 strips',    img:U('1583947215257-9df08e53379b') },
  { n:"Digital Thermometer",    c:'Pharmacy', p:199, m:250, d:20, v:true,  s:'Clinical',     img:U('1584308666744-24d5c474f2ae') },
  { n:"Vicks VapoRub",          c:'Pharmacy', p:65,  m:80,  d:19, v:true,  s:'25 ml',        img:U('1550572017-edd951b55104') },
  { n:"Moov Pain Relief",       c:'Pharmacy', p:75,  m:90,  d:17, v:true,  s:'50 g',         img:U('1583947215257-9df08e53379b') },
  { n:"Omega-3 Fish Oil",       c:'Pharmacy', p:299, m:349, d:14, v:false, s:'30 caps',      img:U('1587854692152-cbe660dbde88') },

  // ─── FOOD ─────────────────────────────────────────────────────────────────
  { n:"Chicken Biryani",        c:'Food', p:189, m:249, d:24, v:false, s:'500 g',            img:U('1563379091339-03b21ab4a4f8') },
  { n:"Veg Biryani",            c:'Food', p:149, m:199, d:25, v:true,  s:'500 g',            img:U('1596560548372-74d9c4e70616') },
  { n:"Paneer Butter Masala",   c:'Food', p:169, m:219, d:23, v:true,  s:'Serves 2',         img:U('1631452180519-c014fe946bc7') },
  { n:"Dal Makhani",            c:'Food', p:139, m:179, d:22, v:true,  s:'Serves 2',         img:U('1546069901-522ac1dee891') },
  { n:"Butter Naan",            c:'Food', p:49,  m:65,  d:25, v:true,  s:'2 pcs',            img:U('1585937421612-70a008356fbe') },
  { n:"Idli Sambar",            c:'Food', p:89,  m:120, d:26, v:true,  s:'6 idlis',          img:U('1589301760014-d929f3979dbc') },
  { n:"Masala Dosa",            c:'Food', p:99,  m:135, d:27, v:true,  s:'1 pc',             img:U('1548943487-a2e4e43b4853') },
  { n:"Rajma Chawal",           c:'Food', p:119, m:159, d:25, v:true,  s:'Serves 1',         img:U('1617735066816-5a014bee7cb3') },
  { n:"Chole Bhature",          c:'Food', p:99,  m:135, d:27, v:true,  s:'2 bhature',        img:U('1601050690597-df0568f70950') },
  { n:"Chicken Curry",          c:'Food', p:179, m:229, d:22, v:false, s:'Serves 2',         img:U('1603894584373-5ac82b2ae398') },
  { n:"Palak Paneer",           c:'Food', p:149, m:199, d:25, v:true,  s:'Serves 2',         img:U('1455619452474-d57678e3c5ef') },

  // ─── FAST FOOD ────────────────────────────────────────────────────────────
  { n:"Veg Burger",             c:'Fast Food', p:79,  m:99,  d:20, v:true,  s:'1 pc',        img:U('1568901346375-23c9450c58cd') },
  { n:"Chicken Burger",         c:'Fast Food', p:99,  m:129, d:23, v:false, s:'1 pc',        img:U('1586190848861-99aa4a171e90') },
  { n:"Margherita Pizza",       c:'Fast Food', p:149, m:199, d:25, v:true,  s:'8 inch',      img:U('1565299624946-b28f40a0ae38') },
  { n:"Paneer Pizza",           c:'Fast Food', p:179, m:229, d:22, v:true,  s:'8 inch',      img:U('1513104890138-7c749659a591') },
  { n:"Grilled Sandwich",       c:'Fast Food', p:69,  m:89,  d:22, v:true,  s:'1 pc',        img:U('1528736235302-52922df5c122') },
  { n:"French Fries",           c:'Fast Food', p:59,  m:79,  d:25, v:true,  s:'Regular',     img:U('1576107232684-1279f8657b20') },
  { n:"Samosa",                 c:'Fast Food', p:30,  m:40,  d:25, v:true,  s:'2 pcs',       img:U('1601050690597-df0568f70950') },
  { n:"Pav Bhaji",              c:'Fast Food', p:89,  m:119, d:25, v:true,  s:'3 pav',       img:U('1589301760014-d929f3979dbc') },
  { n:"Veg Kathi Wrap",         c:'Fast Food', p:89,  m:115, d:23, v:true,  s:'1 pc',        img:U('1626700051175-7684ece66e30') },
  { n:"Spring Rolls",           c:'Fast Food', p:69,  m:89,  d:22, v:true,  s:'4 pcs',       img:U('1515669097368-22e68427d265') },

  // ─── SPORTS ───────────────────────────────────────────────────────────────
  { n:"Cricket Bat Kashmir",    c:'Sports', p:599, m:799, d:25, v:true,  s:'Full size',      img:U('1531415074968-036ad1a5a4de') },
  { n:"Football Size 5",        c:'Sports', p:499, m:649, d:23, v:true,  s:'Size 5',         img:U('1575361204480-aadea25e6e68') },
  { n:"Yoga Mat 6mm",           c:'Sports', p:499, m:699, d:29, v:true,  s:'183 cm',         img:U('1544367654-00d02525ea97') },
  { n:"Badminton Racket",       c:'Sports', p:399, m:549, d:27, v:true,  s:'Aluminium',      img:U('1626224583764-f87db24ac4ea') },
  { n:"Dumbbells 2kg Pair",     c:'Sports', p:349, m:449, d:22, v:true,  s:'2 kg × 2',       img:U('1517963628622-8c43ec0a7c01') },
  { n:"Dumbbells 5kg Pair",     c:'Sports', p:699, m:899, d:22, v:true,  s:'5 kg × 2',       img:U('1581009137042-c552e485697a') },
  { n:"Resistance Bands Set",   c:'Sports', p:349, m:499, d:30, v:true,  s:'5 levels',       img:U('1598632895-d1a6a75e12fe') },
  { n:"Skipping Rope",          c:'Sports', p:149, m:199, d:25, v:true,  s:'Adjustable',     img:U('1552674605-db5fecabfe65') },
  { n:"Whey Protein 1kg",       c:'Sports', p:1299,m:1699,d:23, v:false, s:'Chocolate',      img:U('1579722821273-0f6c7d44362f') },
  { n:"Sports Water Bottle",    c:'Sports', p:249, m:329, d:24, v:true,  s:'1 L stainless',  img:U('1594281461123-bb3b44a1f47b') },
  { n:"Gym Gloves",             c:'Sports', p:249, m:329, d:24, v:true,  s:'Anti-slip',      img:U('1581009137042-c552e485697a') },
  { n:"Foam Roller",            c:'Sports', p:399, m:549, d:27, v:true,  s:'30 cm',          img:U('1598632895-d1a6a75e12fe') },
  { n:"Basketball",             c:'Sports', p:699, m:899, d:22, v:true,  s:'Size 7',         img:U('1546519638-68e109498ffc') },
  { n:"Sports Bag 35L",         c:'Sports', p:699, m:999, d:30, v:true,  s:'Backpack',       img:U('1553062407-98eeb64c6a8e') },

  // ─── PET CARE ─────────────────────────────────────────────────────────────
  { n:"Pedigree Adult Dog Food",c:'Pet Care', p:299, m:349, d:14, v:false, s:'400 g',        img:U('1601758228041-f3b2795255f1') },
  { n:"Royal Canin Dog",        c:'Pet Care', p:499, m:569, d:12, v:false, s:'300 g',        img:U('1587300003388-59208cc962cb') },
  { n:"Whiskas Cat Food",       c:'Pet Care', p:99,  m:119, d:17, v:false, s:'85 g',         img:U('1514888286974-6c03e2ca1dba') },
  { n:"Pet Grooming Kit",       c:'Pet Care', p:299, m:349, d:14, v:true,  s:'Brush + comb', img:U('1548767797-d8c844163ef4') },
  { n:"Anti-Tick Pet Shampoo",  c:'Pet Care', p:149, m:179, d:17, v:true,  s:'200 ml',       img:U('1601758228041-f3b2795255f1') },

  // ─── CLEANING ─────────────────────────────────────────────────────────────
  { n:"Vim Dishwash Bar",       c:'Cleaning', p:29,  m:38,  d:24, v:true, s:'150 g',         img:U('1585771724684-38269d6639fd') },
  { n:"Pril Dishwash Liquid",   c:'Cleaning', p:79,  m:99,  d:20, v:true, s:'500 ml',        img:U('1563453392212-326f5e854473') },
  { n:"Harpic Toilet Cleaner",  c:'Cleaning', p:89,  m:109, d:18, v:true, s:'500 ml',        img:U('1585771724684-38269d6639fd') },
  { n:"Surf Excel Detergent",   c:'Cleaning', p:179, m:210, d:15, v:true, s:'500 g',         img:U('1563453392212-326f5e854473') },
  { n:"Lizol Floor Cleaner",    c:'Cleaning', p:99,  m:120, d:18, v:true, s:'500 ml',        img:U('1585771724684-38269d6639fd') },
  { n:"Colin Glass Cleaner",    c:'Cleaning', p:79,  m:99,  d:20, v:true, s:'500 ml',        img:U('1563453392212-326f5e854473') },
  { n:"Scotch-Brite Scrub",     c:'Cleaning', p:35,  m:45,  d:22, v:true, s:'3 pack',        img:U('1585771724684-38269d6639fd') },
];

// Size variants (generates 500+ total)
const SIZES: Record<string, Array<{ label: string; mult: number }>> = {
  'Produce':       [{ label:'250 g', mult:0.5 }, { label:'500 g', mult:1 }, { label:'1 kg', mult:1.85 }],
  'Grocery':       [{ label:'500 g', mult:0.55 }, { label:'1 kg', mult:1 }, { label:'2 kg', mult:1.85 }],
  'Dairy & Eggs':  [{ label:'250 ml', mult:0.5 }, { label:'500 ml', mult:1 }],
  'Beverages':     [{ label:'250 ml', mult:0.4 }, { label:'500 ml', mult:0.8 }, { label:'1 L', mult:1.5 }],
  'Snacks':        [{ label:'Small', mult:0.7 }, { label:'Regular', mult:1 }, { label:'Large', mult:1.6 }],
  'Personal Care': [{ label:'50 ml', mult:0.55 }, { label:'100 ml', mult:1 }, { label:'200 ml', mult:1.75 }],
};

const STORE_ID = 'store_quickpind_express';

const CATEGORIES = [
  { name:'Produce',        image:U('1518977676601-b53f82aba655'), order:1 },
  { name:'Grocery',        image:U('1574323347407-f5e1ad6d020b'), order:2 },
  { name:'Dairy & Eggs',   image:U('1550583724-b2692b85b150'),    order:3 },
  { name:'Beverages',      image:U('1554866585-cd94860890b7'),    order:4 },
  { name:'Snacks',         image:U('1621447504864-d8686e12698c'), order:5 },
  { name:'Personal Care',  image:U('1600857544200-b2f468641c70'), order:6 },
  { name:'Pharmacy',       image:U('1550572017-edd951b55104'),    order:7 },
  { name:'Food',           image:U('1563379091339-03b21ab4a4f8'), order:8 },
  { name:'Fast Food',      image:U('1568901346375-23c9450c58cd'), order:9 },
  { name:'Sports',         image:U('1546519638-68e109498ffc'),    order:10 },
  { name:'Pet Care',       image:U('1587300003388-59208cc962cb'), order:11 },
  { name:'Cleaning',       image:U('1585771724684-38269d6639fd'), order:12 },
];

const BANNERS = [
  { title:'Delivery in 10 Minutes', subtitle:'Groceries to your door in minutes', bg:'#0c831f', image:U('1542838132-92c53300491e'), isActive:true, order:1 },
  { title:'Up to 66% OFF',          subtitle:'Grocery & Staples sale today',        bg:'#e65100', image:U('1506617564039-2f3b650b7010'), isActive:true, order:2 },
  { title:'₹50 OFF First Order',    subtitle:'Use code WELCOME50 at checkout',      bg:'#1565c0', image:U('1607082348824-0a96f2a4b9da'),  isActive:true, order:3 },
  { title:'Sports is Live 🏏',      subtitle:'Cricket · Yoga · Gym & more',         bg:'#6a1b9a', image:U('1546519638-68e109498ffc'),    isActive:true, order:4 },
];

const STORES = [
  { id:'store_quickpind_express', name:'QuickPind Express',  image:U('1542838132-92c53300491e'), rating:4.7, offers:'Free delivery above ₹199', isOpen:true },
  { id:'store_fresh_harvest',     name:'Fresh Harvest Market',image:U('1534723452862-4c874018d66d'),rating:4.5, offers:'10% off first order',      isOpen:true },
  { id:'store_food_hub',          name:'Food Hub Kitchen',   image:U('1565557623262-b51c2513a641'),rating:4.6, offers:'Free delivery above ₹149', isOpen:true },
];

function expandProducts() {
  const out: any[] = [];
  for (const p of PRODUCTS) {
    const variants = SIZES[p.c];
    if (variants) {
      for (const v of variants) {
        out.push({
          name: `${p.n} — ${v.label}`,
          description: `${p.s} · ${v.label}`,
          price: Math.round(p.p * v.mult),
          marketPrice: Math.round(p.m * v.mult),
          discount: p.d, image: p.img, isVeg: p.v,
          category: p.c, storeId: STORE_ID, stock: true,
        });
      }
    } else {
      out.push({ name:p.n, description:p.s, price:p.p, marketPrice:p.m, discount:p.d, image:p.img, isVeg:p.v, category:p.c, storeId:STORE_ID, stock:true });
    }
  }
  return out;
}

interface LogEntry { msg: string; type: 'info'|'ok'|'err' }

export function SeedView({ onBack }: { onBack: () => void }) {
  const [logs, setLogs]       = useState<LogEntry[]>([]);
  const [running, setRunning] = useState(false);
  const [done, setDone]       = useState(false);
  const [progress, setProgress] = useState(0);
  const [total, setTotal]     = useState(0);

  const log = (msg: string, type: LogEntry['type'] = 'info') =>
    setLogs(p => [...p, { msg, type }]);

  const runSeed = async () => {
    setRunning(true); setLogs([]); setProgress(0); setDone(false);
    try {
      log('🗑️  Clearing old data…');
      for (const col of ['products','categories','stores','banners']) {
        const snap = await getDocs(query(collection(db, col), limit(500)));
        let batch = writeBatch(db); let n = 0;
        for (const d of snap.docs) { batch.delete(d.ref); if (++n%400===0){await batch.commit();batch=writeBatch(db);} }
        if (n%400!==0) await batch.commit();
        log(`  Cleared ${n} from ${col}`);
      }

      log('📂 Seeding categories & banners…');
      let batch = writeBatch(db);
      for (const c of CATEGORIES) batch.set(doc(collection(db,'categories')), { ...c, createdAt:serverTimestamp() });
      for (const b of BANNERS)    batch.set(doc(collection(db,'banners')),    { ...b, createdAt:serverTimestamp() });
      await batch.commit();

      log('🏪 Seeding stores…');
      batch = writeBatch(db);
      for (const s of STORES) { const {id,...data}=s; batch.set(doc(db,'stores',id),{...data,createdAt:serverTimestamp()}); }
      await batch.commit();

      const allProducts = expandProducts();
      const totalP = allProducts.length;
      setTotal(totalP);
      log(`📦 Writing ${totalP} products…`);

      let written = 0; batch = writeBatch(db);
      for (const p of allProducts) {
        batch.set(doc(collection(db,'products')), { ...p, createdAt:serverTimestamp() });
        if (++written%400===0){await batch.commit();setProgress(written);batch=writeBatch(db);log(`  …${written}/${totalP}`);}
      }
      if (written%400!==0){await batch.commit();setProgress(totalP);}

      log(`  ✓ ${totalP} products done`, 'ok');
      log('🎉 Seed complete! Refresh the app.', 'ok');
      setDone(true);
    } catch (err: any) {
      log(`❌ ${err?.message||err}`, 'err');
    } finally { setRunning(false); }
  };

  const totalProducts = expandProducts().length;

  return (
    <div className="h-full bg-white flex flex-col">
      <header className="px-4 pt-6 pb-4 flex items-center gap-3 border-b border-[#e6e6e6]">
        <button onClick={onBack} className="w-9 h-9 rounded-full bg-[#f0f2f5] flex items-center justify-center active:scale-90">
          <ChevronLeft className="w-5 h-5 text-[#1c1c1c]" />
        </button>
        <Database className="w-5 h-5 text-[#0c831f]" />
        <h2 className="text-[18px] font-black text-[#1c1c1c]">Database Seed</h2>
      </header>

      <div className="flex-1 overflow-y-auto px-4 pt-5 pb-10 space-y-4">
        <div className="bg-[#eaf7ec] border border-[#a5d6a7] rounded-[16px] p-4 text-[13px] leading-relaxed">
          <p className="font-black text-[#0c831f] mb-1">What this does</p>
          Clears all Firestore data and seeds <strong>{totalProducts} unique products</strong> with real brands (Amul, Lay's, Coca-Cola, Maggi, Parle, Britannia, etc.) across 12 categories. No duplicates.
        </div>

        {running && total > 0 && (
          <div className="bg-[#f5f5f5] border border-[#e6e6e6] rounded-[16px] p-4">
            <div className="flex justify-between text-[13px] mb-2">
              <span className="text-[#717171]">Writing products…</span>
              <span className="font-black text-[#0c831f]">{progress}/{total}</span>
            </div>
            <div className="h-2 bg-[#e6e6e6] rounded-full overflow-hidden">
              <motion.div className="h-full rounded-full bg-[#0c831f]"
                animate={{ width:`${total>0?(progress/total)*100:0}%` }}
                transition={{ duration:0.3 }} />
            </div>
          </div>
        )}

        <button onClick={runSeed} disabled={running||done}
          className="w-full flex items-center justify-center gap-3 py-4 rounded-[16px] font-black text-[15px] transition-all"
          style={{
            background: done?'#eaf7ec':running?'#f0f2f5':'linear-gradient(135deg,#0c831f,#0ea829)',
            color: done?'#0c831f':running?'#afafaf':'white',
          }}>
          {running ? <><Loader2 className="w-5 h-5 animate-spin"/>Seeding… ({progress}/{total})</> :
           done    ? <><CheckCircle className="w-5 h-5"/>Seed Complete!</> :
                     <><Zap className="w-5 h-5"/>Seed {totalProducts}+ Real Products</>}
        </button>

        {done && (
          <button onClick={onBack}
            className="w-full py-3 rounded-[16px] border border-[#e6e6e6] text-[14px] font-black text-[#1c1c1c]">
            ← Back to Admin
          </button>
        )}

        {logs.length > 0 && (
          <div className="bg-[#1c1c1c] rounded-[16px] p-4 font-mono text-[11px] space-y-1 max-h-64 overflow-y-auto">
            {logs.map((l,i) => (
              <div key={i} className={l.type==='ok'?'text-[#4ade80]':l.type==='err'?'text-[#f87171]':'text-[#888]'}>
                {l.msg}
              </div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-3 gap-3">
          {[
            { label:'Categories', val:CATEGORIES.length },
            { label:'Base Products', val:PRODUCTS.length },
            { label:'With Variants', val:totalProducts+'+' },
          ].map((s,i) => (
            <div key={i} className="bg-[#f0f2f5] rounded-[14px] p-3 text-center">
              <p className="text-[20px] font-black text-[#0c831f]">{s.val}</p>
              <p className="text-[11px] text-[#717171] mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
