const mongoose = require('mongoose');
const Product = require('../models/Product');
const sampleProducts = require('../utils/sampleProducts');

// @desc    Get all products with filtering, search & sorting
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res) => {
  try {
    const { category, brand, search, sort, minPrice, maxPrice, minRating } = req.query;

    let query = {};

    if (category) {
      query.category = category;
    }

    if (brand) {
      query.brand = new RegExp(brand, 'i');
    }

    if (search) {
      query.$or = [
        { name: new RegExp(search, 'i') },
        { brand: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') },
      ];
    }

    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    if (minRating) {
      query.ratings = { $gte: Number(minRating) };
    }

    let sortOptions = {};
    if (sort === 'price-low-high') {
      sortOptions.price = 1;
    } else if (sort === 'price-high-low') {
      sortOptions.price = -1;
    } else if (sort === 'ratings') {
      sortOptions.ratings = -1;
    } else if (sort === 'newest') {
      sortOptions.createdAt = -1;
    } else if (sort === 'discount') {
      sortOptions.discount = -1;
    } else {
      sortOptions.createdAt = -1;
    }

    let products = [];
    if (mongoose.connection.readyState === 1) {
      try {
        products = await Product.find(query).sort(sortOptions);
      } catch (dbErr) {
        console.warn('Database query failed, returning filtered sample products');
      }
    }

    // Fallback to in-memory sample products if DB is empty or offline
    if (!products || products.length === 0) {
      let filtered = [...sampleProducts];
      if (category) filtered = filtered.filter((p) => p.category.toLowerCase() === category.toLowerCase());
      if (brand) filtered = filtered.filter((p) => p.brand.toLowerCase().includes(brand.toLowerCase()));
      if (search) {
        const s = search.toLowerCase();
        filtered = filtered.filter(
          (p) => p.name.toLowerCase().includes(s) || p.brand.toLowerCase().includes(s) || p.description.toLowerCase().includes(s)
        );
      }
      if (sort === 'price-low-high') filtered.sort((a, b) => a.price - b.price);
      if (sort === 'price-high-low') filtered.sort((a, b) => b.price - a.price);
      if (sort === 'ratings') filtered.sort((a, b) => b.ratings - a.ratings);
      if (sort === 'discount') filtered.sort((a, b) => b.discount - a.discount);
      return res.json({
        success: true,
        products: filtered,
        data: {
          products: filtered,
          total: filtered.length,
          page: 1,
          totalPages: 1,
        },
      });
    }

    res.json({
      success: true,
      products,
      data: {
        products,
        total: products.length,
        page: 1,
        totalPages: 1,
      },
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ message: 'Error retrieving products' });
  }
};

// @desc    Get single product details
// @route   GET /api/products/:id
// @access  Public
const getProductById = async (req, res) => {
  try {
    const productId = req.params.id;
    let product;

    if (mongoose.connection.readyState === 1 && productId.match(/^[0-9a-fA-F]{24}$/)) {
      product = await Product.findById(productId);
    }

    if (!product) {
      product = sampleProducts.find((p) => String(p._id) === String(productId) || p.id === productId);
    }

    if (product) {
      res.json(product);
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving product details' });
  }
};

// @desc    Create a product (Admin)
// @route   POST /api/products
// @access  Private/Admin
const createProduct = async (req, res) => {
  try {
    const { name, brand, category, price, discount, description, image, stock, availableSizes, specifications } = req.body;

    const newProduct = new Product({
      name,
      brand,
      category,
      price: Number(price),
      discount: Number(discount || 0),
      description,
      image,
      stock: Number(stock || 15),
      availableSizes: availableSizes || [6, 7, 8, 9, 10, 11, 12],
      specifications: specifications || {},
    });

    const createdProduct = await newProduct.save();
    res.status(201).json(createdProduct);
  } catch (error) {
    res.status(400).json({ message: error.message || 'Failed to create product' });
  }
};

// @desc    Update a product (Admin)
// @route   PUT /api/products/:id
// @access  Private/Admin
const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (product) {
      product.name = req.body.name || product.name;
      product.brand = req.body.brand || product.brand;
      product.category = req.body.category || product.category;
      product.price = req.body.price !== undefined ? req.body.price : product.price;
      product.discount = req.body.discount !== undefined ? req.body.discount : product.discount;
      product.description = req.body.description || product.description;
      product.image = req.body.image || product.image;
      product.stock = req.body.stock !== undefined ? req.body.stock : product.stock;
      if (req.body.availableSizes) product.availableSizes = req.body.availableSizes;

      const updatedProduct = await product.save();
      res.json(updatedProduct);
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message || 'Failed to update product' });
  }
};

// @desc    Delete a product (Admin)
// @route   DELETE /api/products/:id
// @access  Private/Admin
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (product) {
      await product.deleteOne();
      res.json({ message: 'Product successfully deleted' });
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete product' });
  }
};

// @desc    Update product stock (Inventory management)
// @route   PUT /api/products/:id/stock
// @access  Private/Admin
const updateStock = async (req, res) => {
  try {
    const { stock } = req.body;
    const product = await Product.findById(req.params.id);

    if (product) {
      product.stock = Number(stock);
      const updatedProduct = await product.save();
      res.json(updatedProduct);
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(400).json({ message: 'Failed to update stock' });
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  updateStock,
};
