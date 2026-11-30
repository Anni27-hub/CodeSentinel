const Razorpay = require("razorpay");
const crypto = require("crypto");
const Payment = require("../models/Payment");
const User = require("../models/User");

const getRazorpayInstance = () => {
  const key_id = process.env.RAZORPAY_KEY_ID;
  const key_secret = process.env.RAZORPAY_KEY_SECRET;

  if (!key_id || !key_secret) {
    throw new Error(
      "Razorpay credentials are missing. Please set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET."
    );
  }

  return new Razorpay({
    key_id,
    key_secret,
  });
};

// POST /payment/order
const createOrder = async (req, res) => {
  try {
    const razorpay = getRazorpayInstance();
    const { plan = "pro" } = req.body || {};

    // Rs 99 in paise = 9900
    const amountInPaise = 9900;
    const currency = "INR";
    const receipt = `rcpt_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

    const options = {
      amount: amountInPaise,
      currency,
      receipt,
      notes: {
        plan,
        userId: req.user?._id?.toString() || "guest",
        username: req.user?.username || "Guest",
      },
    };

    const order = await razorpay.orders.create(options);

    await Payment.create({
      userId: req.user?._id || null,
      razorpayOrderId: order.id,
      amount: amountInPaise,
      currency,
      plan,
      status: "created",
      notes: options.notes,
    });

    res.json({
      success: true,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
      plan,
    });
  } catch (error) {
    console.error("Razorpay Create Order Error:", error.message);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to initiate payment order",
    });
  }
};

// POST /payment/verify
const verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      plan = "pro",
    } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: "Missing payment verification parameters.",
      });
    }

    const key_secret = process.env.RAZORPAY_KEY_SECRET;
    if (!key_secret) {
      return res.status(500).json({
        success: false,
        message: "Razorpay secret key not configured on server.",
      });
    }

    const hmac = crypto.createHmac("sha256", key_secret);
    hmac.update(`${razorpay_order_id}|${razorpay_payment_id}`);
    const generatedSignature = hmac.digest("hex");

    if (generatedSignature !== razorpay_signature) {
      console.warn("Payment verification failed: Signature mismatch");
      await Payment.findOneAndUpdate(
        { razorpayOrderId: razorpay_order_id },
        { status: "failed", razorpayPaymentId: razorpay_payment_id }
      );
      return res.status(400).json({
        success: false,
        message: "Invalid payment signature. Verification failed.",
      });
    }

    // Mark payment as paid
    const updatedPayment = await Payment.findOneAndUpdate(
      { razorpayOrderId: razorpay_order_id },
      {
        razorpayPaymentId: razorpay_payment_id,
        razorpaySignature: razorpay_signature,
        status: "paid",
      },
      { new: true, upsert: true }
    );

    // If user is authenticated, upgrade user plan
    if (req.user && req.user._id) {
      await User.findByIdAndUpdate(req.user._id, { plan });
    }

    res.json({
      success: true,
      message: "Payment successfully verified! Your plan has been upgraded to Pro.",
      payment: updatedPayment,
    });
  } catch (error) {
    console.error("Razorpay Verify Payment Error:", error.message);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to verify payment",
    });
  }
};

// GET /payment/key
const getKey = (req, res) => {
  res.json({
    keyId: process.env.RAZORPAY_KEY_ID || "",
  });
};

module.exports = {
  createOrder,
  verifyPayment,
  getKey,
};
