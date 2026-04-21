const Store = require("../models/Store");
const Rating = require("../models/Rating");

// Store Owner Dashboard
exports.getOwnerDashboard = async (req, res) => {
  try {
    const store = await Store.findOne({ owner: req.user.id }).lean();
    if (!store) {
      return res.status(404).json({ message: "No store found for this owner" });
    }

    // Get all ratings for this store with user details
    const ratings = await Rating.find({ store: store._id })
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .lean();

    // Calculate average
    const avgAgg = await Rating.aggregate([
      { $match: { store: store._id } },
      { $group: { _id: null, avgRating: { $avg: "$rating" }, count: { $sum: 1 } } }
    ]);

    const avgRating = avgAgg.length > 0 ? Math.round(avgAgg[0].avgRating * 10) / 10 : 0;
    const totalRatings = avgAgg.length > 0 ? avgAgg[0].count : 0;

    res.json({
      store: {
        ...store,
        avgRating,
        totalRatings
      },
      ratings: ratings.map(r => ({
        _id: r._id,
        userName: r.user?.name || "Unknown",
        userEmail: r.user?.email || "Unknown",
        rating: r.rating,
        createdAt: r.createdAt
      }))
    });
  } catch (error) {
    console.error("Owner dashboard error:", error);
    res.status(500).json({ message: error.message || "Failed to load dashboard" });
  }
};