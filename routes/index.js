const router = require("express").Router();

const auth = require("../controllers/authController");
const store = require("../controllers/storeController");
const rating = require("../controllers/ratingController");
const admin = require("../controllers/adminController");
const owner = require("../controllers/ownerController");
const { verifyToken, isAdmin, isOwner } = require("../middleware/auth");
const { validateRegistration, validateUserCreation, validatePasswordChange, validateStore } = require("../middleware/validate");

// Auth routes
router.post("/register", validateRegistration, auth.register);
router.post("/login", auth.login);
router.put("/change-password", verifyToken, validatePasswordChange, auth.changePassword);
router.get("/profile", verifyToken, auth.getProfile);

// Store routes (for normal users)
router.get("/stores", verifyToken, store.getStores);
router.post("/stores", verifyToken, store.createStore);

// Rating routes
router.post("/rating", verifyToken, rating.addRating);

// Admin routes
router.get("/admin/dashboard", verifyToken, isAdmin, admin.getDashboard);
router.get("/admin/users", verifyToken, isAdmin, admin.getUsers);
router.get("/admin/users/:id", verifyToken, isAdmin, admin.getUserDetail);
router.post("/admin/users", verifyToken, isAdmin, validateUserCreation, admin.createUser);
router.get("/admin/stores", verifyToken, isAdmin, admin.getStoresAdmin);
router.post("/admin/stores", verifyToken, isAdmin, validateStore, admin.createStore);

// Store Owner routes
router.get("/owner/dashboard", verifyToken, isOwner, owner.getOwnerDashboard);

module.exports = router;