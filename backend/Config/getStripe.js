module.exports = (res) => {
  if (!process.env.STRIPE_SECRET_KEY) {
    res.status(503);
    throw new Error("Online payments are not configured");
  }

  return require("stripe")(process.env.STRIPE_SECRET_KEY);
};
