// warkop-auth/index.js
const express = require('express');
const cors = require('cors');
const fs = require('fs-extra');
const path = require('path');
const app = express();
const PORT = 5001;

app.use(cors());
app.use(express.json());

const USER_FILE = path.join(__dirname, 'data', 'users.json');

const getUsers = async () => {
    try { await fs.ensureFile(USER_FILE); return JSON.parse(await fs.readFile(USER_FILE, 'utf8') || '[]'); } 
    catch { return []; }
};

// Login (Admin Hardcoded + User JSON)
app.post('/login', async (req, res) => {
    const { username, password } = req.body;
    
    // 1. Cek Admin
    if (username === "admin" && password === "123") {
        return res.json({ success: true, token: "admin-token", role: "admin", username: "Juragan" });
    }

    // 2. Cek Customer
    const users = await getUsers();
    const user = users.find(u => u.username === username && u.password === password);
    
    if (user) {
        return res.json({ success: true, token: `user-${user.id}`, role: "customer", username: user.username, id: user.id });
    }

    res.status(401).json({ success: false, message: "Username/Password Salah!" });
});

// Register Customer
app.post('/register', async (req, res) => {
    const { username, password } = req.body;
    const users = await getUsers();
    
    if(users.find(u => u.username === username)) return res.status(400).json({message: "Username sudah dipakai"});

    const newUser = { id: Date.now(), username, password, role: 'customer' };
    users.push(newUser);
    await fs.writeJson(USER_FILE, users);
    
    res.json({ success: true });
});

app.listen(PORT, () => console.log(`Auth Service running on ${PORT}`));