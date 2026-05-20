const express = require("express");
const router = express.Router({mergeParams:true});
const wrapAsync = require("../utils/wrapAsync.js")
const Review = require("../models/reviews.js")
const Listing = require("../models/listing.js")
const {isLoggedIn,isOwner,validateReview,isReviewAuthor} = require("../middlewares.js");

const reviewController = require("../controllers/reviews.js")


// Post REVIEWS post route
router.post("/",isLoggedIn,validateReview,wrapAsync(reviewController.createReview));

//Delete Review route
router.delete("/:reviewId",isLoggedIn,isReviewAuthor,wrapAsync(reviewController.destroyReview))
module.exports=router;