const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const PORT = 5000;

// Update: Using the active Wi-Fi IP address from your ipconfig output
const IP_ADDRESS = '172.21.248.64'; 

// Middleware
app.use(cors());
app.use(express.json());

// --- 1. MONGODB CONNECTION ---
// Database connection for the 'EvouqueBeauty' application
mongoose.connect('mongodb://127.0.0.1:27017/EvouqueBeauty')
  .then(() => console.log('✅ Connected to MongoDB Successfully'))
  .catch(err => console.error('❌ MongoDB Connection Error:', err));

// --- 2. USER MODEL (Schema) ---
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  membershipId: { type: String, unique: true },
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);

// --- 3. ROUTES ---

// A. SIGNUP ROUTE
app.post('/signup', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check if the user already exists in the database
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: "Email already exists" });
    }

    // Generate a unique 5-digit membership ID
    const randomID = Math.floor(10000 + Math.random() * 90000);
    const membershipId = `EV-${randomID}`;

    const newUser = new User({
      name,
      email,
      password, 
      membershipId
    });

    await newUser.save();
    console.log(`[DB]: New User Created - ${name}`);
    res.status(201).json({ success: true, user: newUser });

  } catch (error) {
    res.status(500).json({ success: false, message: "Server Error during Signup" });
  }
});

// B. LOGIN ROUTE
app.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user by matching both email and password
    const user = await User.findOne({ email, password });

    if (user) {
      console.log(`[DB]: Login Successful for - ${user.name}`);
      res.status(200).json({ success: true, user });
    } else {
      res.status(401).json({ success: false, message: "Invalid email or password" });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: "Server Error during Login" });
  }
});

// C. LOGOUT ROUTE
app.post('/logout', async (req, res) => {
  try {
    const { email } = req.body;
    console.log(`[DB]: User Logged Out - ${email}`);
    res.status(200).json({ success: true, message: "Logged out successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Logout error" });
  }
});

// --- 4. START SERVER ---
// Listening on '0.0.0.0' allows connections from other devices on your network
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Evouque Backend running on http://${IP_ADDRESS}:${PORT}`);
});