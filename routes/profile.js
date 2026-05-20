const express = require("express");
const router = express.Router();
const Listing = require("../models/listing");
const { isLoggedIn } = require("../middlewares.js");

router.get("/", isLoggedIn, async (req, res, next) => {
  try {
    const listings = await Listing.find({ owner: req.user._id });
    res.render("users/profile", { user: req.user, listings });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
