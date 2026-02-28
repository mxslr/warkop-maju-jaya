// warkop-order/index.js
const express = require('express');
const cors = require('cors');
const fs = require('fs-extra');
const path = require('path');
const app = express();
const PORT = 5003;

app.use(cors());
app.use(express.json());

const DATA_FILE = path.join(__dirname, 'data', 'orders.json');
const getOrders = async () => {
    try { await fs.ensureFile(DATA_FILE); return JSON.parse(await fs.readFile(DATA_FILE, 'utf8') || '[]'); } 
    catch { return []; }
};

// Create Order (Simpan Customer ID)
app.post('/', async (req, res) => {
    const orders = await getOrders();
    const newOrder = { 
        id: Date.now(), 
        status: "Dibuat", 
        createdAt: new Date(),
        customerId: req.body.customerId, // PENTING: Relasi ke User
        customerName: req.body.customerName,
        table: req.body.table,
        items: req.body.items,
        total: req.body.total,
        paymentMethod: req.body.paymentMethod
    };
    orders.push(newOrder);
    await fs.writeJson(DATA_FILE, orders);
    res.json(newOrder);
});

// Get Orders (Bisa filter by customerId)
app.get('/', async (req, res) => {
    const orders = await getOrders();
    const { customerId } = req.query;
    if (customerId) {
        return res.json(orders.filter(o => o.customerId == customerId));
    }
    res.json(orders);
});

// Update Status (Admin)
app.patch('/:id/status', async (req, res) => {
    const orders = await getOrders();
    const order = orders.find(o => o.id == req.params.id);
    if (order) {
        order.status = req.body.status;
        await fs.writeJson(DATA_FILE, orders);
        res.json(order);
    } else res.status(404).send("Not Found");
});

app.listen(PORT, () => console.log(`Order Service running on ${PORT}`));