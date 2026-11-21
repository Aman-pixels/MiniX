const app = require("../backend/server.js");
const connectDB = require("../backend/Config/connectDB");

module.exports = async (req, res) => {
  try {
    await connectDB();
    return app(req, res);
  } catch (error) {
    console.error("API initialization failed:", error);
    return res.status(503).json({ message: "Service temporarily unavailable" });
  }
};
