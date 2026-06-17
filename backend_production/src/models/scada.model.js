const mongoose = require("mongoose");

const scadaPageSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
    },
    image: {
      type: String, // File path to uploaded image on server
      required: true,
    },
    mappings: [
      {
        key: { type: String, required: true },
        top: { type: String, required: true },
        left: { type: String, required: true },
        color: { type: String, default: "yellow" },
        size: { type: Number, default: 1 },
      },
    ],
  },
  {
    timestamps: true,
    collection: "scadapages",
  }
);

module.exports = mongoose.model("ScadaPage", scadaPageSchema);
