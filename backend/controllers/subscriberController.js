const Subscriber = require("../models/Subscriber");

const subscribe = async (req, res) => {
  try {
    const rawEmail = req.body?.email;

    if (!rawEmail || typeof rawEmail !== "string") {
      return res.status(400).json({
        message: "Email is required",
      });
    }

    const email = rawEmail.trim().toLowerCase();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      return res.status(400).json({
        message: "Invalid email address",
      });
    }

    const existing = await Subscriber.findOne({ email });

    if (existing) {
      return res.status(409).json({
        message: "Email already subscribed",
      });
    }

    await Subscriber.create({ email });

    res.status(201).json({
      message: "Subscribed successfully",
    });
  } catch (error) {
    console.error("Subscriber Error:", error);

    res.status(500).json({
      message: "Subscription failed",
    });
  }
};

module.exports = {
  subscribe,
};
