const mongoose = require('mongoose');
const Contact = require('../models/Contact');

let memoryContacts = [
  {
    _id: 'm1',
    fullName: 'Alexander Wright',
    email: 'alexander.wright@luxury.com',
    message: 'Inquiring about VIP pre-orders for the upcoming Antigravity Stealth Edition.',
    status: 'Unread',
    createdAt: new Date(Date.now() - 3600000 * 24),
  },
  {
    _id: 'm2',
    fullName: 'Elena Rostova',
    email: 'elena@fashionweek.io',
    message: 'Love the glassmorphic aesthetic of your brand. Would like to request press samples.',
    status: 'Read',
    createdAt: new Date(Date.now() - 3600000 * 48),
  },
];

// @desc    Submit contact form message
// @route   POST /api/contact
// @access  Public
const submitContact = async (req, res) => {
  try {
    const { fullName, email, message } = req.body;

    if (!fullName || !email || !message) {
      return res.status(400).json({ message: 'Please provide name, email, and message' });
    }

    if (mongoose.connection.readyState === 1) {
      try {
        const contact = await Contact.create({
          fullName,
          email,
          message,
        });
        return res.status(201).json({ success: true, message: 'Your message has been sent successfully!', contact });
      } catch (dbErr) {
        // Fall through to memory
      }
    }

    const newContact = {
      _id: `c_${Date.now()}`,
      fullName,
      email,
      message,
      status: 'Unread',
      createdAt: new Date(),
    };
    memoryContacts.unshift(newContact);
    return res.status(201).json({ success: true, message: 'Your message has been sent successfully!', contact: newContact });
  } catch (error) {
    res.status(500).json({ message: 'Failed to submit contact message' });
  }
};

// @desc    Get all messages (Admin)
// @route   GET /api/contact
// @access  Private/Admin
const getAllMessages = async (req, res) => {
  try {
    let messages = [];
    if (mongoose.connection.readyState === 1) {
      try {
        messages = await Contact.find({}).sort({ createdAt: -1 });
      } catch (err) {
        messages = memoryContacts;
      }
    } else {
      messages = memoryContacts;
    }

    if (!messages || messages.length === 0) {
      messages = memoryContacts;
    }

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving messages' });
  }
};

// @desc    Delete message (Admin)
// @route   DELETE /api/contact/:id
// @access  Private/Admin
const deleteMessage = async (req, res) => {
  try {
    const messageId = req.params.id;
    try {
      const message = await Contact.findById(messageId);
      if (message) {
        await message.deleteOne();
        return res.json({ message: 'Contact message deleted successfully' });
      }
    } catch (err) {
      // Look in memory
    }

    memoryContacts = memoryContacts.filter((m) => m._id !== messageId);
    res.json({ message: 'Contact message deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete message' });
  }
};

module.exports = {
  submitContact,
  getAllMessages,
  deleteMessage,
};
