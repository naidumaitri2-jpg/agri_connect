require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const path = require("path");

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const JWT_SECRET = process.env.JWT_SECRET || "development_only_change_this_secret";

app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

let dbReady = false;

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  role: {
    type: String,
    enum: ["farmer", "customer", "equipment-owner", "seller", "transport-provider"],
    default: "farmer"
  }
}, { timestamps: true });

const listingSchema = new mongoose.Schema({
  type: { type: String, enum: ["produce", "equipment", "input", "waste"], required: true },
  title: { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, trim: true, maxlength: 600, default: "" },
  price: { type: Number, min: 0, default: 0 },
  unit: { type: String, trim: true, maxlength: 30, default: "unit" },
  quantity: { type: String, trim: true, maxlength: 60, default: "" },
  location: { type: String, trim: true, maxlength: 100, default: "" },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true });

const requestSchema = new mongoose.Schema({
  type: { type: String, required: true, maxlength: 40 },
  title: { type: String, required: true, trim: true, maxlength: 120 },
  details: { type: String, trim: true, maxlength: 800, default: "" },
  location: { type: String, trim: true, maxlength: 120, default: "" },
  status: { type: String, enum: ["pending", "accepted", "completed"], default: "pending" },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true });

const User = mongoose.models.User || mongoose.model("User", userSchema);
const Listing = mongoose.models.Listing || mongoose.model("Listing", listingSchema);
const Request = mongoose.models.Request || mongoose.model("Request", requestSchema);

function auth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) return res.status(401).json({ message: "Please sign in to sync this action." });
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.userId = payload.userId;
    next();
  } catch {
    return res.status(401).json({ message: "Your session has expired. Please sign in again." });
  }
}

function databaseRequired(req, res, next) {
  if (!dbReady) {
    return res.status(503).json({ message: "MongoDB is not connected. You can still explore the app in demo mode." });
  }
  next();
}

app.get("/api/health", (req, res) => {
  res.json({
    app: "Agri Connect",
    version: "2.0.0",
    database: dbReady ? "connected" : "demo-mode"
  });
});

app.post("/api/auth/register", databaseRequired, async (req, res) => {
  try {
    const { name, email, password, role } = req.body || {};
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email and password are required." });
    }
    if (String(password).length < 8) {
      return res.status(400).json({ message: "Password must contain at least 8 characters." });
    }
    const normalizedEmail = String(email).trim().toLowerCase();
    if (await User.findOne({ email: normalizedEmail })) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }
    const passwordHash = await bcrypt.hash(String(password), 12);
    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      passwordHash,
      role: ["farmer", "customer", "equipment-owner", "seller", "transport-provider"].includes(role) ? role : "farmer"
    });
    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: "7d" });
    res.status(201).json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (error) {
    res.status(500).json({ message: "Could not create account.", detail: error.message });
  }
});

app.post("/api/auth/login", databaseRequired, async (req, res) => {
  try {
    const { email, password } = req.body || {};
    const user = await User.findOne({ email: String(email || "").trim().toLowerCase() });
    if (!user || !(await bcrypt.compare(String(password || ""), user.passwordHash))) {
      return res.status(401).json({ message: "Email or password is incorrect." });
    }
    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: "7d" });
    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (error) {
    res.status(500).json({ message: "Could not sign in." });
  }
});

app.get("/api/listings", databaseRequired, async (req, res) => {
  try {
    const filter = {};
    if (["produce", "equipment", "input", "waste"].includes(req.query.type)) {
      filter.type = req.query.type;
    }
    const listings = await Listing.find(filter)
      .sort({ createdAt: -1 })
      .limit(100)
      .populate("owner", "name");
    res.json(listings);
  } catch {
    res.status(500).json({ message: "Could not load listings." });
  }
});

app.post("/api/listings", auth, databaseRequired, async (req, res) => {
  try {
    const { type, title, description, price, unit, quantity, location } = req.body || {};
    if (!["produce", "equipment", "input", "waste"].includes(type) || !title) {
      return res.status(400).json({ message: "Choose a valid listing type and enter a title." });
    }
    const listing = await Listing.create({
      type,
      title: String(title).trim(),
      description,
      price: Number(price) || 0,
      unit,
      quantity,
      location,
      owner: req.userId
    });
    res.status(201).json(listing);
  } catch {
    res.status(500).json({ message: "Could not save listing." });
  }
});

app.delete("/api/listings/:id", auth, databaseRequired, async (req, res) => {
  try {
    const deleted = await Listing.findOneAndDelete({
      _id: req.params.id,
      owner: req.userId
    });
    if (!deleted) return res.status(404).json({ message: "Listing not found or not yours." });
    res.json({ message: "Listing deleted." });
  } catch {
    res.status(400).json({ message: "Invalid listing ID." });
  }
});

app.get("/api/requests", auth, databaseRequired, async (req, res) => {
  const requests = await Request.find({ user: req.userId }).sort({ createdAt: -1 }).limit(100);
  res.json(requests);
});

app.post("/api/requests", auth, databaseRequired, async (req, res) => {
  try {
    const { type, title, details, location } = req.body || {};
    if (!type || !title) {
      return res.status(400).json({ message: "Request type and title are required." });
    }
    const request = await Request.create({
      type,
      title: String(title).trim(),
      details,
      location,
      user: req.userId
    });
    res.status(201).json(request);
  } catch {
    res.status(500).json({ message: "Could not create request." });
  }
});

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

async function start() {
  const uri = process.env.MONGODB_URI;
  if (uri && /^mongodb(\+srv)?:\/\//.test(uri)) {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
      dbReady = true;
      console.log("✓ MongoDB connected");
    } catch (error) {
      console.error("MongoDB connection failed:", error.message);
      console.log("Starting in browser demo mode. Check the .env connection string when ready.");
    }
  } else {
    console.log("MongoDB URI not configured. Starting in browser demo mode.");
  }

  app.listen(PORT, () => {
    console.log(`✓ Agri Connect running at http://localhost:${PORT}`);
    console.log(`✓ Data mode: ${dbReady ? "MongoDB connected" : "Demo mode (browser storage)"}`);
  });
}

start();
