import dotenv from "dotenv";
dotenv.config();

import app from "./app";
import connectDB from "./config/db";

const startServer = async () => {
  try {
    const result = await connectDB();
    console.log("DB connected", result.connection.host);

    app.listen(Number(process.env.PORT) || 3000, () => {
      console.log("Server connected!!");
    });
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};
startServer();
