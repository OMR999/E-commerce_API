import mongoose, { Document } from "mongoose";
import bcrypt from "bcrypt";

const Schema = mongoose.Schema;

export interface Token {
  token: string;
  expiresAt: Date;
}

export interface CartItem {
  item: mongoose.Types.ObjectId;
  quantity: number;
}
export interface IUser {
  email: string;
  password: string;
  userName: string;
  role: "user" | "admin";
  refreshToken: Token | null;
  resetPassToken?: Token | null;
  cart: CartItem[];
}

export interface UserDocument extends Omit<IUser, "password"> {
  id: string;
}

const userSchema = new Schema<IUser>(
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
      type: {
        token: {
          type: String,
          required: true,
        },
        expiresAt: {
          type: Date,
          required: true,
        },
      },
      _id: false,
      default: null,
    },
    resetPassToken: {
      type: {
        token: {
          type: String,
          required: true,
        },
        expiresAt: {
          type: Date,
          required: true,
        },
      },
      _id: false,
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

const transform = (_doc: Document, ret: Record<string, any>) => {
  ret.id = ret._id;
  delete ret._id;
  delete ret.password;
  delete ret.__v;
  return ret;
};
userSchema.set("toObject", { transform });
userSchema.set("toJSON", { transform });

export default mongoose.model("User", userSchema);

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
