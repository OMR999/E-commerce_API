require("dotenv").config();

const app = require("./app");
const connectDB = require("./config/db");

const startServer = async () => {
  try {
    const result = await connectDB();
    console.log("DB connected", result.connection.host);

    app.listen(process.env.PORT || 3000, () => {
      console.log("Server connected!!");
    });
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};
startServer();
