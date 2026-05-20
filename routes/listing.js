const express = require("express");
const router = express.Router();
const {listingSchema} = require("../schema.js");
const wrapAsync = require("../utils/wrapAsync.js")
const Listing = require("../models/listing.js")
const {isLoggedIn,isOwner,validateListing} = require("../middlewares.js");
const listingcontroller = require("../controllers/listings.js");
const multer  = require('multer')
const {storage} = require("../cloudeConfig.js");

const upload = multer({storage})

router
.route("/")
.get(wrapAsync(listingcontroller.index))
.post(isLoggedIn,validateListing,upload.single('listing[image]'),wrapAsync (listingcontroller.createListing))


//New Route...
router.get("/new",isLoggedIn,listingcontroller.renderNewForm)

router
.route("/:id")
.get(wrapAsync(listingcontroller.showListing))
.put(isLoggedIn,isOwner,upload.single('listing[image]'),validateListing,wrapAsync(listingcontroller.updateListing))
.delete(isLoggedIn,isOwner, wrapAsync(listingcontroller.destroyListing))



// Edit route...
router.get("/:id/edit",isLoggedIn,isOwner,wrapAsync(listingcontroller.renderEditForm))


module.exports=router;