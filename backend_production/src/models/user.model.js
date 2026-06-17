// const mongoose = require("mongoose");
// const userSchema = mongoose.Schema(
//   {
//     name: {
//       type: String,
//       required: [true, "Name is required"],
//     },
//     email: {
//       type: String,
//       required: [true, "Email is required"],
//       unique: true,
//     },
//     password: {
//       type: String,
//       required: [true, "Password is required"],
//     },
//   },
//   {
//     timeStamps: true,
//   },
// );
// module.exports = mongoose.model("User", userSchema);
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    username: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    employeeId: { type: String, required: true },
    role: { type: String, required: true },
    department: { type: String, required: true },
    password: { type: String, required: true },
  },
  { timestamps: true }
);

// Simple plain text comparison
userSchema.methods.matchPassword = async function (enteredPassword) {
  return enteredPassword === this.password;
};

module.exports = mongoose.model("User", userSchema);