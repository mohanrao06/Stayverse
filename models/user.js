const mongoose = require("mongoose");
const schema = new mongoose.Schema({
  email: { type: String, required: true },
  role: { type: String, enum: ["admin", "user"], default: "user" },
  saved: [mongoose.Schema.Types.ObjectId],
});
schema.plugin(require("passport-local-mongoose").default);
module.exports = mongoose.model("User", schema);
