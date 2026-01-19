const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();
const DATA_PATH = path.join(__dirname, '../../data/items.json');


//Adding a cashed parameter to reduce CPU load
let cachedData = null;

async function getData() {
  if (!cachedData) {
    const raw = await fs.promises.readFile(DATA_PATH, 'utf8');
    cachedData = JSON.parse(raw);
  }
  return cachedData;
}

// GET /api/stats
router.get('/', async (req, res, next) => {
  try {
    const items = await getData();
    const stats = {
      total: items.length,
      averagePrice: items.reduce((acc, cur) => acc + cur.price, 0) / items.length
    };

    res.json(stats);
  } catch (err) {
    next(err);
  }
});

module.exports = router;