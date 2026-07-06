const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const Schema = mongoose.Schema;

const userSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please enter a valid email address"],
    },
    password: {
      type: String,
      required: true,
      minlength: 8,
    },
    userName: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    role: {
      type: String,
      default: "user",
      enum: ["user", "admin"],
    },
    refreshToken: {
      type: Object({
        token: {
          type: String,
          required: true,
        },
        expiresAt: {
          type: Number,
          required: true,
        },
        _id: false,
      }),
      default: null,
    },
    resetPassToken: {
      type: Object({
        token: {
          type: String,
          required: true,
        },
        expiresAt: {
          type: Number,
          required: true,
        },
        _id: false,
      }),
      default: null,
    },
    cart: [
      {
        item: { type: Schema.Types.ObjectId, ref: "Product", required: true },
        quantity: { type: Number, required: true },
        _id: false,
      },
    ],
  },
  { timestamps: true },
);

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  const hashedPassword = await bcrypt.hash(this.password, 10);
  this.password = hashedPassword;
});

const transform = (doc, ret) => {
  ret.id = ret._id;
  delete ret._id;
  delete ret.password;
  delete ret.__v;
  return ret;
};
userSchema.set("toObject", { transform });
userSchema.set("toJSON", { transform });

module.exports = mongoose.model("User", userSchema);

// products: [
//     {
//       type: Schema.Types.ObjectId,
//       ref: "Product",
//     },
//   ],
//   orders: [
//     {
//       products: [
//         {
//           type: Schema.Types.ObjectId,
//           ref: "Product",
//           numberOf: {
//             type: Number,
//             required: true,
//           },
//         },
//       ],
//       status: {
//         type: String,
//         required: true,
//       },
//     },
//   ],
