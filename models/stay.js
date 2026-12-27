const mongoose = require("mongoose");
const Joi = require("joi");
const name = Joi.string().trim().max(80).required();
const amount = Joi.number().integer().min(0).max(1000000).required();
const rooms = ["Single", "Double", "Triple"];
const genders = ["Co-ed", "Women", "Men"];
const amenities = ["Wi-Fi", "Meals", "AC", "Laundry", "Parking", "Gym"];
const rules = Joi.object({
  title: name,
  city: name,
  area: name,
  gender: Joi.string()
    .valid(...genders)
    .required(),
  room: Joi.string()
    .valid(...rooms)
    .required(),
  rent: amount.min(1),
  deposit: amount,
  bond: amount.max(24),
  photo: Joi.number().integer().min(1).max(12).required(),
  features: Joi.array()
    .items(Joi.string().valid(...amenities))
    .unique()
    .required(),
});
const Stay = mongoose.model("Stay", {
  title: String,
  city: String,
  area: String,
  gender: String,
  room: String,
  rent: Number,
  deposit: Number,
  bond: Number,
  photo: Number,
  features: [String],
  rating: Number,
  archived: Boolean,
});
const Booking = mongoose.model("Booking", {
  user: String,
  stay: mongoose.Schema.Types.ObjectId,
  title: String,
  area: String,
  city: String,
  rent: Number,
  deposit: Number,
  bond: Number,
  date: String,
  cancelled: Boolean,
});
Booking.schema.index(
  { user: 1, stay: 1 },
  { unique: true, partialFilterExpression: { cancelled: false } },
);
const samples = [
  ["Olive Grove PG", "Koramangala", "Bengaluru", 12500],
  ["The Urban Nest", "Gachibowli", "Hyderabad", 9500],
  ["Casa Bloom", "Hinjewadi", "Pune", 11000],
  ["Skyline Residency", "HSR Layout", "Bengaluru", 8500],
  ["Maple House", "Andheri East", "Mumbai", 16500],
  ["The Courtyard", "Velachery", "Chennai", 9000],
  ["Ivy Living", "Whitefield", "Bengaluru", 13500],
  ["Sunrise PG", "Madhapur", "Hyderabad", 7500],
  ["Mint House", "Baner", "Pune", 10500],
  ["Vista Living", "Powai", "Mumbai", 18000],
  ["Cedar Heights", "Thoraipakkam", "Chennai", 8000],
  ["Lotus Residency", "Indiranagar", "Bengaluru", 15000],
].map(([title, area, city, rent], i) => ({
  title,
  area,
  city,
  rent,
  photo: i + 1,
  gender: genders[i % 3],
  room: rooms[[0, 1, 0, 2, 1, 2][i % 6]],
  deposit: rent * ((i % 2) + 1),
  bond: [3, 0, 6][i % 3],
  features: amenities.filter((a, j) => !j || ((i + j) % 4 && j < 4 + (i % 3))),
  rating: [4.8, 4.7, 4.9, 4.6, 4.5][i % 5],
}));
module.exports = { Stay, Booking, samples, rules, rooms, genders, amenities };
