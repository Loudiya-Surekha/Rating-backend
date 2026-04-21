const Rating = require("../models/Rating");

exports.addRating = async (req, res) => {
  try {
    const { storeId, rating } = req.body;

    if (!storeId || !rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: "Valid storeId and rating (1-5) are required" });
    }

    let existing = await Rating.findOne({
      user: req.user.id,
      store: storeId
    });

    if (existing) {
      existing.rating = rating;
      await existing.save();
      return res.json(existing);
    }

    const newRating = await Rating.create({
      user: req.user.id,
      store: storeId,
      rating
    });

    res.status(201).json(newRating);
  } catch (error) {
    console.error("Add rating error:", error);
    res.status(500).json({ message: error.message || "Failed to add rating" });
  }
};