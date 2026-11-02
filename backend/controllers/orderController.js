const Order = require('../models/Order');

// Helper to generate custom Order ID (e.g. AG-ORD-74928)
const generateOrderId = () => {
  const randomNum = Math.floor(10000 + Math.random() * 90000);
  return `AG-ORD-${randomNum}`;
};

// Global in-memory fallback for orders if DB is not connected
let memoryOrders = [];

// @desc    Create new order (Payment Simulation)
// @route   POST /api/orders
// @access  Public / Private
const createOrder = async (req, res) => {
  try {
    const { orderItems, shippingAddress, totalAmount, userName, userEmail } = req.body;

    if (!orderItems || orderItems.length === 0) {
      return res.status(400).json({ message: 'No order items provided' });
    }

    const customId = generateOrderId();

    const orderData = {
      orderId: customId,
      user: req.user ? req.user._id : undefined,
      userName: userName || (req.user ? req.user.name : 'Valued Customer'),
      userEmail: userEmail || (req.user ? req.user.email : 'customer@antigravity.com'),
      orderItems,
      shippingAddress: shippingAddress || {
        fullName: userName || 'Valued Customer',
        address: '742 Evergreen Terrace',
        city: 'New York',
        postalCode: '10001',
        country: 'USA',
      },
      paymentMethod: 'Instant Luxury Buy Now Simulation',
      totalAmount: Number(totalAmount),
      isPaid: true,
      paidAt: new Date(),
      orderStatus: 'Pending',
    };

    try {
      const order = new Order(orderData);
      const createdOrder = await order.save();
      return res.status(201).json(createdOrder);
    } catch (dbErr) {
      // In-memory fallback
      console.warn('Saving order to in-memory store due to DB notice:', dbErr.message);
      const fakeOrder = {
        _id: `mem_${Date.now()}`,
        ...orderData,
        createdAt: new Date(),
      };
      memoryOrders.unshift(fakeOrder);
      return res.status(201).json(fakeOrder);
    }
  } catch (error) {
    console.error('Order creation error:', error);
    res.status(500).json({ message: 'Failed to process order' });
  }
};

// @desc    Get all orders (Admin Dashboard)
// @route   GET /api/orders
// @access  Private/Admin
const getAllOrders = async (req, res) => {
  try {
    let orders = [];
    try {
      orders = await Order.find({}).sort({ createdAt: -1 });
    } catch (err) {
      orders = memoryOrders;
    }

    if (!orders || orders.length === 0) {
      orders = memoryOrders;
    }

    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving orders' });
  }
};

// @desc    Update order status (Admin)
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const orderId = req.params.id;

    try {
      const order = await Order.findById(orderId);
      if (order) {
        order.orderStatus = status;
        const updatedOrder = await order.save();
        return res.json(updatedOrder);
      }
    } catch (err) {
      // Search in memory
    }

    const memIndex = memoryOrders.findIndex((o) => o._id === orderId || o.orderId === orderId);
    if (memIndex !== -1) {
      memoryOrders[memIndex].orderStatus = status;
      return res.json(memoryOrders[memIndex]);
    }

    res.status(404).json({ message: 'Order not found' });
  } catch (error) {
    res.status(400).json({ message: 'Failed to update order status' });
  }
};

module.exports = {
  createOrder,
  getAllOrders,
  updateOrderStatus,
};
