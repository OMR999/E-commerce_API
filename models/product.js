const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const productSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
    },
    imageUrl: {
      type: String,
    },
    description: {
      type: String,
      required: true,
    },
    creator: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    category: {
      type: String,
      index: true,
    },
  },
  { timestamps: true },
);

const transform = (doc, ret) => {
  ret.id = ret._id;
  delete ret._id;
  delete ret.__v;
  return ret;
};

productSchema.index({ title: "text", description: "text" });
productSchema.index({ createdAt: -1, price: 1 });
productSchema.index({ price: 1 });
productSchema.index({ creator: 1, createdAt: -1 });
productSchema.set("toObject", { transform });
productSchema.set("toJSON", { transform });
module.exports = mongoose.model("Product", productSchema);
