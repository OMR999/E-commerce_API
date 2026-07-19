import mongoose from "mongoose";

const connectDB = async (): Promise<mongoose.Mongoose> => {
  return mongoose.connect(process.env.MONGO_KEY as string);
};

export default connectDB;
