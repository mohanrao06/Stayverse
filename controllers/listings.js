const Listing = require("../models/listing.js");
const {listingSchema} = require("../schema.js");
const ExpressError = require("../utils/ExpressError.js");
const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const mapToken = process.env.MAP_TOKEN;

if (!mapToken || !mapToken.trim()) {
    throw new ExpressError(500, "Mapbox token is not configured. Set MAP_TOKEN in .env.");
}

const geocodingClient = mbxGeocoding({ accessToken: mapToken });

module.exports.index = async (req,res)=>{
    let {search, category} = req.query;
    let allListings;

    if(search){
        allListings = await Listing.find({
            $or: [
                {title: {$regex: search, $options: "i"}},
                {description: {$regex: search, $options: "i"}},
                {location: {$regex: search, $options: "i"}},
                {country: {$regex: search, $options: "i"}}
            ]
        });
    } else {
        allListings = await Listing.find({});
    }

    res.render("listings/index.ejs",{allListings, search});
};

module.exports.renderNewForm = (req,res)=>{
    res.render("listings/new.ejs");
}

module.exports.showListing=async (req,res)=>{
    let {id} = req.params;
   
    const listing = await Listing.findById(id)
    .populate({path:"reviews",
        populate:{
            path:"author",
        },
    })
    .populate("owner");
     if(!listing){
        req.flash("error","Listing you requested for does not exits!");
        return res.redirect("/listings")
    }
    res.render("listings/show.ejs",{listing});
};
module.exports.createListing=async (req,res,next)=>{
    let result = listingSchema.validate(req.body);
    if(result.error){
        throw new ExpressError(400,result.error);
    }

    let response;
    try {
        response = await geocodingClient.forwardGeocode({
            query: req.body.listing.location,
            limit: 2
        })
        .send();
    } catch (err) {
        console.error("Mapbox geocoding error:", err.message || err);
        throw new ExpressError(500, `Failed to geocode location: ${err.message || "unknown error"}. Check your Mapbox token and location input.`);
    }

    if(!response.body.features || !response.body.features.length){
        throw new ExpressError(400, "Could not find the specified location. Please enter a valid location.");
    }

    let url = req.file.path;
    let filename = req.file.filename;
    const newlisting = new Listing(req.body.listing);
    newlisting.owner = req.user._id;
    newlisting.image = {url, filename};
    newlisting.geometry = response.body.features[0].geometry;
    await newlisting.save();
    req.flash("success","New Listing Created");
    res.redirect("/listings");
};

module.exports.renderEditForm=async (req,res)=>{
    let {id} = req.params;
    const listing = await Listing.findById(id);
    if(!listing){
        req.flash("error","Listing you requested for does not exits!");
        return res.redirect("/listings")
    }
    res.render("listings/edit.ejs",{listing});
};

module.exports.updateListing=async (req,res)=>{

    let {id} = req.params;
    let listing = await Listing.findById(id);

    if (typeof req.body.listing.image === "string") {
        req.body.listing.image = { url: req.body.listing.image };
        }
    let updatedListing = await Listing.findByIdAndUpdate(id,{...req.body.listing});


    if(typeof req.file !== "undefined"){
        let url = req.file.path;
        let filename = req.file.filename
        updatedListing.image={url,filename}
        await updatedListing.save();
    }
    

    req.flash("success","Listing Updated");
    res.redirect(`/listings/${id}`);
};

module.exports.destroyListing=async (req,res)=>{
    let {id} = req.params;
    await Listing.findByIdAndDelete(id);
    req.flash("success","Listing Deleted");
    res.redirect(`/listings`);
};

