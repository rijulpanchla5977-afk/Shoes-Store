const express = require('express');
const router = express.Router();
const pool = require('../config/mysql');
const { protect, admin } = require('../middleware/authMiddleware');

let memoryCategories = [
  { id: 1, name: 'Men', slug: 'men', description: 'Premium footwear for men', image_url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80', product_count: 12, sort_order: 1, is_active: 1 },
  { id: 2, name: 'Women', slug: 'women', description: 'Elegant footwear for women', image_url: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=800&q=80', product_count: 10, sort_order: 2, is_active: 1 },
  { id: 3, name: 'Kids', slug: 'kids', description: 'Fun & durable shoes for children', image_url: 'https://images.unsplash.com/photo-1514989940723-e8e51635b782?auto=format&fit=crop&w=800&q=80', product_count: 8, sort_order: 3, is_active: 1 },
  { id: 4, name: 'Premium', slug: 'premium', description: 'Exclusive luxury collection', image_url: 'https://images.unsplash.com/photo-1491553895911-0055eca6402d?auto=format&fit=crop&w=800&q=80', product_count: 6, sort_order: 4, is_active: 1 },
  { id: 5, name: 'Sports', slug: 'sports', description: 'High-performance athletic shoes', image_url: 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&w=800&q=80', product_count: 7, sort_order: 5, is_active: 1 },
  { id: 6, name: 'Running', slug: 'running', description: 'Engineered for speed & endurance', image_url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80', product_count: 9, sort_order: 6, is_active: 1 },
  { id: 7, name: 'Sneakers', slug: 'sneakers', description: 'Iconic street-style sneakers', image_url: 'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=800&q=80', product_count: 11, sort_order: 7, is_active: 1 },
  { id: 8, name: 'Casual', slug: 'casual', description: 'Everyday comfort and style', image_url: 'https://images.unsplash.com/photo-1560072810-1cffb09faf0f?auto=format&fit=crop&w=800&q=80', product_count: 5, sort_order: 8, is_active: 1 },
  { id: 9, name: 'Formal', slug: 'formal', description: 'Classic elegance for every occasion', image_url: 'https://images.unsplash.com/photo-1533867617858-e7b97e060509?auto=format&fit=crop&w=800&q=80', product_count: 4, sort_order: 9, is_active: 1 },
];

// GET /api/categories (Public)
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT c.id, c.name, c.slug, c.description, c.image_url, c.sort_order, c.is_active,
              COUNT(p.id) AS product_count
       FROM categories c
       LEFT JOIN products p ON p.category_id = c.id AND p.is_active = 1
       WHERE c.is_active = 1
       GROUP BY c.id
       ORDER BY c.sort_order ASC, c.name ASC`
    );
    if (rows && rows.length > 0) {
      return res.json({ success: true, data: rows, categories: rows });
    }
  } catch (err) {
    // Fall back to in-memory categories when DB is not connected
  }
  return res.json({ success: true, data: memoryCategories, categories: memoryCategories });
});

// POST /api/categories (Admin)
router.post('/', protect, admin, async (req, res) => {
  try {
    const { name, slug, description, image_url, sort_order } = req.body;
    const catSlug = slug || (name ? name.toLowerCase().replace(/\s+/g, '-') : `cat-${Date.now()}`);
    try {
      const [result] = await pool.query(
        `INSERT INTO categories (name, slug, description, image_url, sort_order, is_active)
         VALUES (?, ?, ?, ?, ?, 1)`,
        [name, catSlug, description || null, image_url || null, Number(sort_order) || 0]
      );
      const newCat = { id: result.insertId, name, slug: catSlug, description, image_url, sort_order: Number(sort_order) || 0, is_active: 1, product_count: 0 };
      return res.status(201).json({ success: true, data: newCat, category: newCat });
    } catch (dbErr) {
      const newCat = { id: Date.now(), name, slug: catSlug, description, image_url, sort_order: Number(sort_order) || 0, is_active: 1, product_count: 0 };
      memoryCategories.push(newCat);
      return res.status(201).json({ success: true, data: newCat, category: newCat });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create category' });
  }
});

// PUT /api/categories/:id (Admin)
router.put('/:id', protect, admin, async (req, res) => {
  try {
    const { name, slug, description, image_url, sort_order } = req.body;
    const id = req.params.id;
    try {
      await pool.query(
        `UPDATE categories
         SET name = COALESCE(?, name),
             slug = COALESCE(?, slug),
             description = COALESCE(?, description),
             image_url = COALESCE(?, image_url),
             sort_order = COALESCE(?, sort_order)
         WHERE id = ?`,
        [name, slug, description, image_url, sort_order, id]
      );
    } catch (dbErr) {
      const idx = memoryCategories.findIndex((c) => String(c.id) === String(id));
      if (idx > -1) {
        memoryCategories[idx] = { ...memoryCategories[idx], ...req.body };
      }
    }
    res.json({ success: true, message: 'Category updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update category' });
  }
});

// DELETE /api/categories/:id (Admin)
router.delete('/:id', protect, admin, async (req, res) => {
  try {
    const id = req.params.id;
    try {
      await pool.query('DELETE FROM categories WHERE id = ?', [id]);
    } catch (dbErr) {
      memoryCategories = memoryCategories.filter((c) => String(c.id) !== String(id));
    }
    res.json({ success: true, message: 'Category deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete category' });
  }
});

module.exports = router;

