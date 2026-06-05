/*
  server.js — Pakistan Tourism Website Backend
  Run: node server.js
  Open: http://localhost:3000
*/

const express = require('express');
const { MongoClient, ServerApiVersion } = require('mongodb');

const app = express();
app.use(express.json());
app.use(express.static(__dirname));

// =============================================
//   MongoDB Atlas Connection
// =============================================
const MONGO_URI = "mongodb+srv://2500008_db_user:pakistan123@cluster0.lez42cd.mongodb.net/?appName=Cluster0";
const DB_NAME   = "pakistan_tourism";

let db;

MongoClient.connect(MONGO_URI, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
  tls: true,
  tlsAllowInvalidCertificates: false,
})
.then(client => {
  db = client.db(DB_NAME);
  console.log("✅ Connected to MongoDB Atlas!");
  console.log("✅ Database: " + DB_NAME);
})
.catch(err => {
  console.error("❌ MongoDB connection failed:", err.message);
});

// Middleware — check if DB is ready
function checkDB(req, res, next) {
  if (!db) {
    return res.json({ success: false, message: 'Database not connected yet. Please wait and try again.' });
  }
  next();
}

// =============================================
//   REVIEWS
// =============================================
app.get('/api/reviews', checkDB, async (req, res) => {
  try {
    const reviews = await db.collection('reviews').find({}).sort({ date: -1 }).limit(6).toArray();
    res.json({ success: true, data: reviews });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
});

app.post('/api/reviews', checkDB, async (req, res) => {
  try {
    const { name, destination, rating, review } = req.body;
    if (!name || !review || !rating) return res.json({ success: false, message: 'Missing required fields' });
    const result = await db.collection('reviews').insertOne({ name, destination, rating, review, date: new Date() });
    res.json({ success: true, insertedId: result.insertedId });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
});

// =============================================
//   BOOKINGS
// =============================================
app.post('/api/bookings', checkDB, async (req, res) => {
  try {
    const { name, email, phone, destination, travelDate, persons, message } = req.body;
    if (!name || !email || !phone || !destination || !travelDate || !persons)
      return res.json({ success: false, message: 'Missing required fields' });
    const result = await db.collection('bookings').insertOne({
      name, email, phone, destination, travelDate, persons, message,
      status: 'Pending', createdAt: new Date()
    });
    res.json({ success: true, insertedId: result.insertedId });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
});

// =============================================
//   CONTACTS
// =============================================
app.post('/api/contacts', checkDB, async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;
    if (!name || !email || !message) return res.json({ success: false, message: 'Missing required fields' });
    const result = await db.collection('contacts').insertOne({ name, email, subject, message, date: new Date() });
    res.json({ success: true, insertedId: result.insertedId });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
});

// =============================================
//   USERS — REGISTER & LOGIN
// =============================================
app.post('/api/register', checkDB, async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.json({ success: false, message: 'Missing required fields' });
    if (password.length < 6) return res.json({ success: false, message: 'Password must be at least 6 characters' });
    const existing = await db.collection('users').findOne({ email });
    if (existing) return res.json({ success: false, message: 'Email already registered!' });
    const result = await db.collection('users').insertOne({ name, email, password, role: 'user', createdAt: new Date() });
    res.json({ success: true, insertedId: result.insertedId });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
});

app.post('/api/login', checkDB, async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.json({ success: false, message: 'Missing email or password' });
    const user = await db.collection('users').findOne({ email, password });
    if (user) {
      res.json({ success: true, name: user.name, email: user.email });
    } else {
      res.json({ success: false, message: 'Invalid email or password!' });
    }
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
});

// =============================================
//   START SERVER
// =============================================
app.listen(3000, () => {
  console.log("🚀 Server running at http://localhost:3000");
});
