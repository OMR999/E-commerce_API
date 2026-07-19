import mongoose, { Document } from "mongoose";

const Schema = mongoose.Schema;
export interface OrderItem {
  id: mongoose.Types.ObjectId;
  title: string;
  price: number;
  quantity: number;
}
export interface IOrder {
  user: mongoose.Types.ObjectId;
  items: OrderItem[];
  totalPrice: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface OrderDocument extends IOrder {
  id: string;
}

const orderSchema = new Schema<IOrder>(
  {
    user: {
      type: mongoose.Types.ObjectId,
      ref: "User",
    },
    items: [
      {
        id: {
          type: mongoose.Types.ObjectId,
          required: true,
        },
        title: {
          type: String,
          required: true,
        },
        price: {
          type: Number,
          required: true,
        },
        quantity: {
          type: Number,
          required: true,
        },
        _id: false,
      },
    ],
    totalPrice: {
      type: Number,
      required: true,
    },
  },
  { timestamps: true },
);

const transform = (_doc: Document, ret: Record<string, any>) => {
  ret.id = ret._id;
  delete ret._id;
  delete ret.__v;
  return ret;
};

orderSchema.set("toObject", { transform });
orderSchema.set("toJSON", { transform });

export default mongoose.model("Order", orderSchema);
