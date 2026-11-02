const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
    },
    brand: {
      type: String,
      required: [true, 'Brand is required'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: ['Men Shoes', 'Women Shoes', 'Children Shoes'],
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: 0,
    },
    discount: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
    },
    specifications: {
      upper: { type: String, default: 'Synthetic Leather & Mesh' },
      sole: { type: String, default: 'Responsive Nitrogen Foam & Rubber Outsole' },
      weight: { type: String, default: '310g (Size 9)' },
      closure: { type: String, default: 'Lace-Up' },
    },
    availableSizes: {
      type: [Number],
      default: [6, 7, 8, 9, 10, 11, 12],
    },
    ratings: {
      type: Number,
      default: 4.8,
      min: 0,
      max: 5,
    },
    numReviews: {
      type: Number,
      default: 15,
    },
    stock: {
      type: Number,
      required: [true, 'Stock is required'],
      default: 20,
    },
    image: {
      type: String,
      required: [true, 'Product image URL is required'],
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isTrending: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Product', productSchema);
