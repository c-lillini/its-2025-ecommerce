const express = require('express');
const { MongoClient } = require('mongodb');

const uri = process.env.MONGO_URI || 'mongodb://localhost:27017';
const client = new MongoClient(uri);

const app = express();
const port = 80;

const db = client.db("ecommerce");
const orders = db.collection("orders");

app.use(express.json());

app.post('/orders', async (req, res) => {
  const order = req.body;

  const result = await orders.insertOne(order);

  res.json({
    id : result.insertedId
  });
});

app.get('/orders', async (req, res) => {
  try {
    const allOrders = await orders.find().toArray();
    res.json(allOrders);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})