require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');

const app = express();
app.use(express.json());

const MONGO_URI = process.env.MONGO_URI
if (!MONGO_URI) {
    throw new Error("MONGO_URI is not defined in enviroment variables");
}

mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
    .then(() => console.log('Connected to MongoDB'))
    .catch(error => console.error('Could not connect to MongoDB', error));

const orderSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
    items: { type: [String], default: [] },
    total: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now }
});

const Order = mongoose.model('Order', orderSchema);

app.post('/pedidos', async (req, res) => {
    try {
        const { userId, items = [], total = 0 } = req.body;

        if (!userId) {
            return res.status(400).json({ error: 'userId is required' });
        }

        const order = new Order({ userId, items, total });
        const saved = await order.save();

        console.log(`Pedido criado: ${saved._id} para user ${userId}`);
        res.status(201).json(order);

    } catch (error) {
        console.error('Erro ao criar pedido', error);
        res.status(500).json({ error: 'Erro ao criar pedido' });
    }
});

app.get('/pedidos', async (req, res) => {
    try {
        const orders = await Order.find().sort({ createdAt: -1 });
        return res.json(orders);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Erro ao buscar pedidos' });
    }
});

app.listen(4000, () => {
    console.log('Order service running on port 4000');
});

mongoose.connection.db.orders.deleteMany({ email: null }, function(error, result) {
    if (error) {
        console.log("Error removing orders with null email:", error);
    } else {
        console.log("Removed orders with null email:", result.deletedCount);
    }
});