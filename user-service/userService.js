require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const axios = require('axios');

const app = express();
app.use(express.json());

const MONGO_URI = process.env.MONGO_URI
if (!MONGO_URI) {
    throw new Error("MONGO_URI is not defined in enviroment variables");
}

mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
    .then(() => console.log('Connected to MongoDB'))
    .catch(err => console.error('Could not connect to MongoDB', err));

const userSchema = new mongoose.Schema({
    name: { type: String, default: '' },
    email: { type: String, required: true, unique: true },
    createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);

app.post('/usuarios', async (req, res) => {
    try {
        const { name = '', email } = req.body;

        if (!email) {
            return res.status(400).json({ error: 'User email is required' });
        }

        const user = new User({ name, email });
        const saved = await user.save();

        try {
            await axios.post('http://localhost:4000/pedidos', {
                userId: saved._id, items: [],
                total: 0
            });
        } catch (error) {
            console.error('Erro ao criar pedido para o usuário:', err);
        }
        return res.status(201).json(saved);

    } catch (error) {
        console.error(error);
        if (error.code === 11000) return res.status(400).json({ error: 'Email já foi cadastrado' })
    }
    return res.status(500).json({ error: 'Erro ao criar o usuário' })
});

app.get('/usuarios', async (req, res) => {
    try {
        const users = await User.find().sort({ createdAt: -1 });
        return res.json(users);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Erro ao buscar usuários' });
    }
});

app.get('usuarios/:id', async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json
            ({ error: 'Usuário não encontrado' });

        res.json(user);

    } catch (error) {
        res.status(400).json({ error: 'Id inválido' });
    }
});

app.listen(3000, () => {
    console.log('Order service running on port 3000');
});