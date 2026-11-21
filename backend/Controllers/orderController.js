const Order = require("../Models/Order");
const Product = require("../Models/Product");
const Address = require("../Models/Address");
const mongoose = require("mongoose");
const asyncHandler = require("../Middleware/asyncHandler");
const sendEmail = require("../utils/sendEmail");
const orderItemsHash = require("../utils/orderItemsHash");
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);

// Helper to resolve product ID
const resolveProductId = async (idOrSlug) => {
  if (mongoose.Types.ObjectId.isValid(idOrSlug)) {
    return idOrSlug;
  }
  const product = await Product.findOne({ slug: idOrSlug });
  return product ? product._id : null;
};

exports.createOrder = asyncHandler(async (req, res) => {
  const { items, shippingAddress, paymentMethod, paymentInfo } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    res.status(400);
    throw new Error("Order items are required");
  }

  if (!shippingAddress) {
    res.status(400);
    throw new Error("Shipping address is required");
  }

  const address = await Address.findOne({ _id: shippingAddress, userId: req.user.id });
  if (!address) {
    res.status(400);
    throw new Error("Select a valid shipping address");
  }

  const normalizedPaymentMethod = paymentMethod || "COD";
  if (!["COD", "Card"].includes(normalizedPaymentMethod)) {
    res.status(400);
    throw new Error("Unsupported payment method");
  }

  const groupedItems = new Map();
  for (const item of items) {
    const quantity = Number(item.quantity);
    if (!item.product || !Number.isInteger(quantity) || quantity < 1) {
      res.status(400);
      throw new Error("Each order item needs a product and a positive whole-number quantity");
    }

    const productId = await resolveProductId(item.product);
    if (!productId) {
      res.status(404);
      throw new Error(`Product not found: ${item.product}`);
    }
    const size = item.size || "";
    const color = typeof item.color === "string" ? item.color : item.color?.name || "";
    const key = [productId.toString(), size, color].join(":");
    const previous = groupedItems.get(key) || { productId, quantity: 0, size, color };
    groupedItems.set(key, { ...previous, quantity: previous.quantity + quantity });
  }

  const SHIPPING_COST = 5;
  let totalAmount = SHIPPING_COST;
  const finalItems = [];
  const stockByProduct = new Map();
  for (const selection of groupedItems.values()) {
    const { productId, quantity, size, color } = selection;
    const { quantity, size, color } = selection;
    const product = await Product.findById(productId);
    if (!product) {
      res.status(404);
      throw new Error(`Product not found: ${productId}`);
    }
    if (product.stock < quantity) {
      res.status(400);
      throw new Error(`Not enough stock for ${product.name}`);
    }
    if (size && !product.variants?.sizes?.includes(size)) {
      res.status(400);
      throw new Error(`Size ${size} is not available for ${product.name}`);
    }

    totalAmount += product.price * quantity;
    finalItems.push({ product: product._id, quantity, size, color, price: product.price });
    const productKey = product._id.toString();
    stockByProduct.set(productKey, {
      product: product._id,
      quantity: (stockByProduct.get(productKey)?.quantity || 0) + quantity,
    });
  }

  for (const item of stockByProduct.values()) {
    const product = await Product.findById(item.product);
    if (product.stock < item.quantity) {
      res.status(400);
      throw new Error(`Not enough stock for ${product.name}`);
    }
  }

  let paymentStatus = "pending";
  let paymentIntentId;
  if (normalizedPaymentMethod === "Card") {
    paymentIntentId = paymentInfo?.id;
    if (!paymentIntentId) {
      res.status(400);
      throw new Error("A completed card payment is required");
    }
    const existingOrder = await Order.findOne({ paymentIntentId });
    if (existingOrder) {
      if (existingOrder.user.toString() !== req.user.id) {
        res.status(409);
        throw new Error("This payment has already been used for an order");
      }
      return res.status(200).json({ success: true, message: "Order already created", order: existingOrder });
    }

    const intent = await stripe.paymentIntents.retrieve(paymentIntentId);
    if (
      intent.status !== "succeeded" ||
      intent.amount !== Math.round(totalAmount * 100) ||
      intent.currency !== "usd" ||
      intent.metadata?.userId !== req.user.id ||
      intent.metadata?.itemsHash !== orderItemsHash(finalItems)
    ) {
      res.status(400);
      throw new Error("Payment could not be verified for this order");
    }
    paymentStatus = "paid";
  }

  const decrementedProducts = [];
  let order;
  try {
    for (const item of stockByProduct.values()) {
      const updatedProduct = await Product.findOneAndUpdate(
        { _id: item.product, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } },
        { new: true }
      );
      if (!updatedProduct) {
        res.status(400);
        throw new Error(`Not enough stock for ${item.product}`);
      }
      decrementedProducts.push(item);
    }

    order = await Order.create({
      user: req.user.id,
      items: finalItems,
      shippingAddress,
      paymentMethod: normalizedPaymentMethod,
      paymentStatus,
      paymentIntentId,
      totalAmount,
    });
  } catch (error) {
    await Promise.all(decrementedProducts.map((item) =>
      Product.updateOne({ _id: item.product }, { $inc: { stock: item.quantity } })
    ));
    throw error;
  }

  res.status(201).json({
    success: true,
    message: "Order placed successfully",
    order,
  });

  // Send Order Confirmation Email to Customer
  try {
    await sendEmail({
      email: req.user.email,
      subject: `Order Confirmation - Order #${order._id}`,
      message: `Thank you for your order! Total: $${totalAmount}`,
      html: `
        <h2>Thank you for your order!</h2>
        <p>Your order ID is: <strong>${order._id}</strong></p>
        <p>Total Amount: <strong>$${totalAmount}</strong></p>
        <p>We will notify you when your items are shipped.</p>
        <a href="${process.env.FRONTEND_URL || "http://localhost:5173"}/orders/${order._id}">View Order Details</a>
      `,
    });
  } catch (err) {
    console.error("[Email] Failed to send customer order confirmation", err);
  }

  // Send Order Notification Email to Admin
  try {
    await sendEmail({
      email: process.env.EMAIL_USER, // Send to Admin
      subject: `New Order Received - #${order._id}`,
      message: `A new order has been placed!\nOrder ID: ${order._id}\nTotal Amount: $${totalAmount}\nCustomer: ${req.user.name} (${req.user.email})`,
      html: `
        <h2>New Order Placed!</h2>
        <p><strong>Order ID:</strong> ${order._id}</p>
        <p><strong>Customer:</strong> ${req.user.name} (${req.user.email})</p>
        <p><strong>Total Amount:</strong> $${totalAmount}</p>
        <p>Review the order details in your admin dashboard.</p>
      `,
    });
  } catch (err) {
    console.error("[Email] Failed to send admin order notification", err);
  }

});

exports.getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user.id })
    .populate("items.product", "name price images")
    .populate("shippingAddress")
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    count: orders.length,
    orders,
  });
});

exports.getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate("items.product", "name price images")
    .populate("shippingAddress")
    .populate("user", "name email");

  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }

  if (order.user._id.toString() !== req.user.id) {
    res.status(403);
    throw new Error("Not authorized");
  }

  res.json({
    success: true,
    order,
  });
});

exports.updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;

  if (!["placed", "processing", "shipped", "delivered", "cancelled"].includes(status)) {
    res.status(400);
    throw new Error("Invalid order status");
  }

  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }

  order.orderStatus = status;
  await order.save();

  res.json({ success: true, order });
});

exports.getAllOrdersAdmin = asyncHandler(async (req, res) => {
  const orders = await Order.find({})
    .populate("user", "id name email")
    .populate("items.product", "name price")
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    count: orders.length,
    orders,
  });
});

