const Store = require("../models/Store");
const Rating = require("../models/Rating");

exports.getStores = async (req, res) => {
  try {
    const { name, address, sortBy, sortOrder } = req.query;

    const filter = {};
    if (name) filter.name = { $regex: name, $options: "i" };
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
      {
        $group: {
          _id: "$store",
          avgRating: { $avg: "$rating" },
          totalRatings: { $sum: 1 }
        }
      }
    ]);

    const ratingMap = {};
    ratings.forEach(r => {
      ratingMap[r._id.toString()] = {
        avgRating: Math.round(r.avgRating * 10) / 10,
        totalRatings: r.totalRatings
      };
    });

    // Get user's own ratings if authenticated
    let userRatings = {};
    if (req.user && req.user.id) {
      const myRatings = await Rating.find({ user: req.user.id });
      myRatings.forEach(r => {
        userRatings[r.store.toString()] = r.rating;
      });
    }

    const result = stores.map(store => ({
      ...store,
      avgRating: ratingMap[store._id.toString()]?.avgRating || 0,
      totalRatings: ratingMap[store._id.toString()]?.totalRatings || 0,
      userRating: userRatings[store._id.toString()] || 0
    }));

    res.json(result);
  } catch (error) {
    console.error("Get stores error:", error);
    res.status(500).json({ message: error.message || "Failed to fetch stores" });
  }
};

exports.createStore = async (req, res) => {
  try {
    const { name, email, address } = req.body;
    const store = await Store.create({
      name,
      email,
      address,
      owner: req.user.id
    });
    res.status(201).json(store);
  } catch (error) {
    console.error("Create store error:", error);
    res.status(500).json({ message: error.message || "Failed to create store" });
  }
};