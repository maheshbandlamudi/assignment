const request = require('supertest');
const express = require('express');
const fs = require('fs');
const path = require('path');

// Mock the fs module
jest.mock('fs');

const itemsRouter = require('../src/routes/items');

const app = express();
app.use(express.json());
app.use('/api/items', itemsRouter);

const mockData = [
  { "id": 1, "name": "Laptop Pro", "category": "Electronics", "price": 2499 },
  { "id": 2, "name": "Noise Cancelling Headphones", "category": "Electronics", "price": 399 },
  { "id": 3, "name": "Ultra‑Wide Monitor", "category": "Electronics", "price": 999 },
  { "id": 4, "name": "Ergonomic Chair", "category": "Furniture", "price": 799 },
  { "id": 5, "name": "Standing Desk", "category": "Furniture", "price": 1199 }
];

beforeEach(() => {
  // Mock fs.readFileSync to return the mock data
  fs.readFileSync.mockReturnValue(JSON.stringify(mockData));
  // Mock fs.writeFileSync
  fs.writeFileSync.mockImplementation(() => {});
});

afterEach(() => {
  jest.clearAllMocks();
});

describe('GET /api/items', () => {
  it('should return array of items with pagination', async () => {
    const response = await request(app).get('/api/items');
    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('results');
    expect(response.body.results).toEqual(mockData);
    expect(response.body.offset).toBe(0);
    expect(response.body.limit).toBe(10);
    expect(response.body.totalMatches).toBe(5);
  });

  it('should filter items by query q', async () => {
    const response = await request(app).get('/api/items?q=monitor');
    expect(response.status).toBe(200);
    expect(response.body.results).toEqual([mockData[2]]);
    expect(response.body.totalMatches).toBe(1);
  });

  it('should handle limit and offset', async () => {
    const response = await request(app).get('/api/items?limit=2&offset=1');
    expect(response.status).toBe(200);
    expect(response.body.results).toEqual([mockData[1], mockData[2]]);
    expect(response.body.offset).toBe(1);
    expect(response.body.limit).toBe(2);
    expect(response.body.totalMatches).toBe(3);
  });
});

describe('GET /api/items/:id', () => {
  it('should return the item with the given id', async () => {
    const response = await request(app).get('/api/items/1');
    expect(response.status).toBe(200);
    expect(response.body).toEqual(mockData[0]);
  });

  it('should return 404 for non-existent id', async () => {
    const response = await request(app).get('/api/items/999');
    expect(response.status).toBe(404);
  });
});

describe('POST /api/items', () => {
  it('should persist data and return the new item', async () => {
    const newItem = { name: 'New Item', category: 'Electronics', price: 40 };
    const response = await request(app).post('/api/items').send(newItem);
    expect(response.status).toBe(201);
    expect(response.body).toMatchObject(newItem);
    expect(response.body).toHaveProperty('id');
    expect(typeof response.body.id).toBe('number');
    expect(fs.writeFileSync).toHaveBeenCalled();
  });

  it('should return 400 for missing name', async () => {
    const newItem = { category: 'Electronics', price: 40 };
    const response = await request(app).post('/api/items').send(newItem);
    expect(response.status).toBe(400);
  });

  it('should return 400 for invalid name', async () => {
    const newItem = { name: '', category: 'Electronics', price: 40 };
    const response = await request(app).post('/api/items').send(newItem);
    expect(response.status).toBe(400);
  });

  it('should return 400 for missing category', async () => {
    const newItem = { name: 'New Item', price: 40 };
    const response = await request(app).post('/api/items').send(newItem);
    expect(response.status).toBe(400);
  });

  it('should return 400 for invalid price', async () => {
    const newItem = { name: 'New Item', category: 'Electronics', price: -10 };
    const response = await request(app).post('/api/items').send(newItem);
    expect(response.status).toBe(400);
  });

  it('should handle error when writing file', async () => {
    fs.writeFileSync.mockImplementation(() => {
      throw new Error('Write error');
    });
    const newItem = { name: 'New Item', category: 'Electronics', price: 40 };
    const response = await request(app).post('/api/items').send(newItem);
    expect(response.status).toBe(500);
  });
});