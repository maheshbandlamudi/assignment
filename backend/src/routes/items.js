const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();
const DATA_PATH = path.join(__dirname, '../../../data/items.json');

// Changing to async function so that the app does not freeze while reading the file.
async function readData() {
  const raw = await fs.readFileSync(DATA_PATH);
  return JSON.parse(raw);
}

// GET /api/items
router.get('/', async (req, res, next) => {
  try {
    const data = await readData();
    const { q } = req.query;
    let limit = parseInt(req.query.limit);
    if (isNaN(limit) || limit < 1) limit = 10;
    let offset = parseInt(req.query.offset);
    if (isNaN(offset) || offset < 0) offset = 0;

    const qLower = q ? q.toLowerCase() : null;

    let count = 0;
    let results = [];

    for (let i = 0; i < data.length; i++) {
      const item = data[i];

      if (qLower && !item.name.toLowerCase().includes(qLower)) {
        continue;
      }

      if (count >= offset && results.length < limit) {
        results.push(item);
      }

      count++;
      if (results.length === limit) {
        break; // here we are stopping our search earlier
      }
    }

    return res.json({
      results,
      offset,
      limit,
      totalMatches: count
    });
  } catch (err) {
    next(err);
  }
});


// GET /api/items/:id
router.get('/:id', async (req, res, next) => {
  try {
    const data = await readData();
    const item = data.find(i => i.id === parseInt(req.params.id));
    if (!item) {
      const err = new Error('Item not found');
      err.status = 404;
      throw err;
    }
    res.json(item);
  } catch (err) {
    next(err);
  }
});

// POST /api/items
router.post('/', async (req, res, next) => {
  try {
    const item = req.body;

    // Validate payload
    if (!item.name || typeof item.name !== 'string' || item.name.trim() === '') {
      const err = new Error('Invalid or missing name');
      err.status = 400;
      throw err;
    }
    if (!item.category || typeof item.category !== 'string' || item.category.trim() === '') {
      const err = new Error('Invalid or missing category');
      err.status = 400;
      throw err;
    }
    if (!item.price || typeof item.price !== 'number' || item.price <= 0) {
      const err = new Error('Invalid or missing price');
      err.status = 400;
      throw err;
    }

    const data = await readData();
    item.id = Date.now();
    data.push(item);
    fs.writeFileSync(DATA_PATH, JSON.stringify(data, null, 2));
    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
});

module.exports = router;