const User = require("../models/User");
const Store = require("../models/Store");
const Rating = require("../models/Rating");
const bcrypt = require("bcryptjs");

// Dashboard stats
exports.getDashboard = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalStores = await Store.countDocuments();
    const totalRatings = await Rating.countDocuments();

    res.json({ totalUsers, totalStores, totalRatings });
  } catch (error) {
    console.error("Dashboard error:", error);
    res.status(500).json({ message: error.message || "Failed to load dashboard" });
  }
};

// List users with filters
exports.getUsers = async (req, res) => {
  try {
    const { name, email, address, role, sortBy, sortOrder } = req.query;

    const filter = {};
    if (name) filter.name = { $regex: name, $options: "i" };
    if (email) filter.email = { $regex: email, $options: "i" };
    if (address) filter.address = { $regex: address, $options: "i" };
    if (role) filter.role = role;

    const sort = {};
    if (sortBy) {
      sort[sortBy] = sortOrder === "desc" ? -1 : 1;
    } else {
      sort.createdAt = -1;
    }

    const users = await User.find(filter)
      .select("-password")
      .sort(sort)
      .lean();

    // For OWNER users, get their store rating
    const ownerIds = users.filter(u => u.role === "OWNER").map(u => u._id);
    const ownerStores = await Store.find({ owner: { $in: ownerIds } }).lean();

    const storeIds = ownerStores.map(s => s._id);
    const ratings = await Rating.aggregate([
      { $match: { store: { $in: storeIds } } },
      { $group: { _id: "$store", avgRating: { $avg: "$rating" } } }
    ]);

    const ratingMap = {};
    ratings.forEach(r => {
      ratingMap[r._id.toString()] = Math.round(r.avgRating * 10) / 10;
    });

    const ownerStoreMap = {};
    ownerStores.forEach(s => {
      ownerStoreMap[s.owner.toString()] = {
        storeName: s.name,
        storeRating: ratingMap[s._id.toString()] || 0
      };
    });

    const result = users.map(u => ({
      ...u,
      storeInfo: u.role === "OWNER" ? ownerStoreMap[u._id.toString()] || null : null
    }));

    res.json(result);
  } catch (error) {
    console.error("Get users error:", error);
    res.status(500).json({ message: error.message || "Failed to fetch users" });
  }
};

// Get single user detail
exports.getUserDetail = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password").lean();
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    let storeInfo = null;
    if (user.role === "OWNER") {
      const store = await Store.findOne({ owner: user._id }).lean();
      if (store) {
        const ratingAgg = await Rating.aggregate([
          { $match: { store: store._id } },
          { $group: { _id: null, avgRating: { $avg: "$rating" }, count: { $sum: 1 } } }
        ]);
        storeInfo = {
          storeName: store.name,
          storeEmail: store.email,
          storeAddress: store.address,
          avgRating: ratingAgg.length > 0 ? Math.round(ratingAgg[0].avgRating * 10) / 10 : 0,
          totalRatings: ratingAgg.length > 0 ? ratingAgg[0].count : 0
        };
      }
    }

    res.json({ ...user, storeInfo });
  } catch (error) {
    console.error("Get user detail error:", error);
    res.status(500).json({ message: error.message || "Failed to fetch user" });
  }
};

// Admin create user (any role)
exports.createUser = async (req, res) => {
  try {
    const { name, email, password, address, role } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email already registered" });
    }

    const validRoles = ["ADMIN", "USER", "OWNER"];
    const userRole = validRoles.includes(role) ? role : "USER";

    const hashed = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashed,
      address,
      role: userRole
    });

    res.status(201).json({
      id: user._id,
      name: user.name,
      email: user.email,
      address: user.address,
      role: user.role
    });
  } catch (error) {
    console.error("Create user error:", error);
    res.status(500).json({ message: error.message || "Failed to create user" });
  }
};

// Admin list stores with ratings
exports.getStoresAdmin = async (req, res) => {
  try {
    const { name, email, address, sortBy, sortOrder } = req.query;

    const filter = {};
    if (name) filter.name = { $regex: name, $options: "i" };
    if (email) filter.email = { $regex: email, $options: "i" };
    if (address) filter.address = { $regex: address, $options: "i" };

    const sort = {};
    if (sortBy) {
      sort[sortBy] = sortOrder === "desc" ? -1 : 1;
    } else {
      sort.createdAt = -1;
    }

    const stores = await Store.find(filter).sort(sort).lean();

    const storeIds = stores.map(s => s._id);
    const ratings = await Rating.aggregate([
      { $match: { store: { $in: storeIds } } },
      { $group: { _id: "$store", avgRating: { $avg: "$rating" }, totalRatings: { $sum: 1 } } }
    ]);

    const ratingMap = {};
    ratings.forEach(r => {
      ratingMap[r._id.toString()] = {
        avgRating: Math.round(r.avgRating * 10) / 10,
        totalRatings: r.totalRatings
      };
    });

    const result = stores.map(s => ({
      ...s,
      avgRating: ratingMap[s._id.toString()]?.avgRating || 0,
      totalRatings: ratingMap[s._id.toString()]?.totalRatings || 0
    }));

    res.json(result);
  } catch (error) {
    console.error("Get stores admin error:", error);
    res.status(500).json({ message: error.message || "Failed to fetch stores" });
  }
};

// Admin create store
exports.createStore = async (req, res) => {
  try {
    const { name, email, address, ownerId } = req.body;

    const store = await Store.create({
      name,
      email,
      address,
      owner: ownerId || null
    });

    // If ownerId provided, ensure user role is OWNER
    if (ownerId) {
      await User.findByIdAndUpdate(ownerId, { role: "OWNER" });
    }

    res.status(201).json(store);
  } catch (error) {
    console.error("Create store error:", error);
    res.status(500).json({ message: error.message || "Failed to create store" });
  }
};