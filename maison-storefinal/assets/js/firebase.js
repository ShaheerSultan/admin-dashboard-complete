/* ============================================================
   NOVA STORE — Firebase Configuration & Data Helpers
   Firebase v10 Compat (CDN, no build tools required)
   ============================================================
   SETUP INSTRUCTIONS:
   1. Go to https://console.firebase.google.com
   2. Create (or open) your project
   3. Project Settings → General → "Your apps" → Add Web App (</>)
   4. Copy the config object and paste it below, replacing placeholders
   5. Go to Firestore Database → Create database → Start in test mode
   6. (Optional) Run seedProducts() in the browser console to add sample data
   ============================================================ */

const firebaseConfig = {
  apiKey:            "AIzaSyByPSF1BWnda59-XUl8QdnQuylkDssnTeM",
  authDomain:        "ecomerce-app-258f7.firebaseapp.com",
  projectId:         "ecomerce-app-258f7",
  storageBucket:     "ecomerce-app-258f7.firebasestorage.app",
  messagingSenderId: "138195248040",
  appId:             "1:138195248040:web:45fa8c87fab485ba65b39d"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

/* ── COLLECTION NAMES ── */
const PRODUCTS_COL = 'products';
const ORDERS_COL   = 'orders';

/* ============================================================
   PRODUCTS
   ============================================================ */

/** Fetch all products (newest first) */
async function fbGetProducts() {
  const snap = await db.collection(PRODUCTS_COL).orderBy('createdAt', 'desc').get();
  return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

/** Add a new product, returns the new Firestore doc ID */
async function fbAddProduct(data) {
  const ref = await db.collection(PRODUCTS_COL).add({
    ...data,
    createdAt: firebase.firestore.FieldValue.serverTimestamp()
  });
  return ref.id;
}

/** Update product fields by Firestore doc ID */
async function fbUpdateProduct(id, data) {
  await db.collection(PRODUCTS_COL).doc(id).update({
    ...data,
    updatedAt: firebase.firestore.FieldValue.serverTimestamp()
  });
}

/** Delete a product by Firestore doc ID */
async function fbDeleteProduct(id) {
  await db.collection(PRODUCTS_COL).doc(id).delete();
}

/** Live listener — callback fires immediately and on every change */
function fbListenProducts(callback) {
  return db.collection(PRODUCTS_COL)
    .orderBy('createdAt', 'desc')
    .onSnapshot(snap => callback(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
}

/* ============================================================
   ORDERS
   ============================================================ */

/** Fetch all orders (newest first) */
async function fbGetOrders() {
  const snap = await db.collection(ORDERS_COL).orderBy('timestamp', 'desc').get();
  return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

/**
 * Save a new order to Firestore
 * @param {Object} orderData – { customer, items, total, payment, notes }
 * @returns {string} Firestore doc ID shown to customer as order number
 */
async function fbAddOrder(orderData) {
  const ref = await db.collection(ORDERS_COL).add({
    ...orderData,
    status:    'Pending',
    timestamp: firebase.firestore.FieldValue.serverTimestamp()
  });
  return ref.id;
}

/** Update the status field of an existing order */
async function fbUpdateOrderStatus(id, status) {
  await db.collection(ORDERS_COL).doc(id).update({ status });
}

/** Live listener for orders */
function fbListenOrders(callback) {
  return db.collection(ORDERS_COL)
    .orderBy('timestamp', 'desc')
    .onSnapshot(snap => callback(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
}

/* ============================================================
   SEED DATA
   Run seedProducts() once from the browser console if Firestore
   is empty and you want the 8 default demo products.
   ============================================================ */
async function seedProducts() {
  const existing = await fbGetProducts();
  if (existing.length) { console.log('Products already exist — skipping seed.'); return; }
  const samples = [
    { name:'Minimal Ceramic Vase',   category:'Home',      price:4800,  originalPrice:6000, image:'https://images.unsplash.com/photo-1578500351865-d6c3706f46bc?w=500&q=80', badge:'Bestseller', stock:24,  description:'Hand-thrown ceramic vase with a matte glaze finish.' },
    { name:'Linen Throw Pillow',     category:'Home',      price:2200,  originalPrice:null, image:'https://images.unsplash.com/photo-1540574163026-643ea20ade25?w=500&q=80', badge:null,         stock:50,  description:'Soft linen pillow with feather insert.' },
    { name:'Handwoven Basket Tray',  category:'Home',      price:3500,  originalPrice:4200, image:'https://images.unsplash.com/photo-1555529771-7888783a18d3?w=500&q=80', badge:'Sale',        stock:15,  description:'Natural seagrass tray, handwoven by artisans.' },
    { name:'Terrazzo Side Table',    category:'Furniture', price:18500, originalPrice:null, image:'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=500&q=80', badge:'New',         stock:8,   description:'Lightweight terrazzo top on powder-coated steel frame.' },
    { name:'Knitted Wool Blanket',   category:'Textiles',  price:5600,  originalPrice:null, image:'https://images.unsplash.com/photo-1580301762395-21ce84d00bc6?w=500&q=80', badge:null,         stock:30,  description:'Extra-chunky merino wool throw blanket.' },
    { name:'Matte Black Candle Set', category:'Decor',     price:1800,  originalPrice:2400, image:'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500&q=80', badge:'Sale',        stock:60,  description:'Set of 3 soy wax candles in matte black vessels.' },
    { name:'Rattan Wall Mirror',     category:'Decor',     price:7200,  originalPrice:null, image:'https://images.unsplash.com/photo-1609709295948-17d77cb2a69b?w=500&q=80', badge:null,         stock:12,  description:'Round mirror with a natural rattan frame.' },
    { name:'Stoneware Coffee Mug',   category:'Kitchen',   price:950,   originalPrice:null, image:'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=500&q=80', badge:'Bestseller', stock:100, description:'Handmade stoneware mug, microwave & dishwasher safe.' },
  ];
  for (const p of samples) await fbAddProduct(p);
  console.log('✅ Seed complete — 8 products added to Firestore.');
}
