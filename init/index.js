if(process.env.NODE_ENV != "production"){
    require('dotenv').config({ path: '../.env' });
}

const Listing = require("../models/listing.js");
const initdata = require("./data.js");
const mongoose = require("mongoose");

const dbUrl = process.env.ATLASDB_URL;

async function main(){
    await mongoose.connect(dbUrl);
}

const initDB = async () => {
    await Listing.deleteMany({});

    initdata.data = initdata.data.map((obj)=>({
        ...obj,
        owner:'6a0db1af77adc710c82e59ec'
    }));

    await Listing.insertMany(initdata.data);

    console.log("data was initialized...");
};

main()
.then(async ()=>{
    console.log("MongoDB connection is successful....");

    await initDB();

    mongoose.connection.close();
})
.catch((err)=>{
    console.log(err);
});