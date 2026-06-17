const mongoose = require("mongoose");
const dataSchema = new mongoose.Schema(
  {
    date: {
      type: Date,
      required: true,
    },

    time: {
      type: String,
      required: true,
    },

    TI_1101: Number,
    PI_1101: Number,

    TI_1201: Number,
    TI_1202: Number,
    FI_1201: Number,

    PI_2002A: Number,
    PI_2001A: Number,
    S_401A: Number,
    TI_401A: Number,
    TI_402A: Number,

    PI_2002B: Number,
    PI_2001B: Number,
    S_401B: Number,
    TI_401B: Number,
    TI_402B: Number,

    FI_101: Number,
    FI_102: Number,
    FI_103: Number,

    TI_01: Number,
    PI_01: Number,
    PI_02: Number,

    LT_01: Number,
    LT_02: Number,

    POA_01: Number,
  },
  {
    timestamps: true,
    collection: "data",
  }
);
module.exports = mongoose.model("Data", dataSchema);