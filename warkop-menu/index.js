// warkop-menu/index.js
const express = require('express');
const cors = require('cors');
const fs = require('fs-extra');
const path = require('path');
const multer = require('multer');

const app = express();
const PORT = 5002;

app.use(cors());
app.use(express.json());

// Setup Multer (Simpan ke folder uploads)
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

const DATA_FILE = path.join(__dirname, 'data', 'menu.json');

// Pastikan folder uploads ada
fs.ensureDirSync('uploads');

const getMenu = async () => {
    try { await fs.ensureFile(DATA_FILE); return JSON.parse(await fs.readFile(DATA_FILE, 'utf8') || '[]'); } 
    catch { return []; }
};

app.get('/', async (req, res) => res.json(await getMenu()));

// Tambah Menu dengan Gambar
app.post('/', upload.single('image'), async (req, res) => {
    const menus = await getMenu();
    const { name, price, category } = req.body;
    
    const newItem = {
        id: Date.now(),
        name,
        price: parseInt(price),
        category,
        isSoldOut: false, // Default Available
        image: req.file ? req.file.filename : null // Simpan nama file saja
    };

    menus.push(newItem);
    await fs.writeJson(DATA_FILE, menus);
    res.json(newItem);
});

// Update Status Stock (Toggle)
app.patch('/:id/stock', async (req, res) => {
    const menus = await getMenu();
    const item = menus.find(m => m.id == req.params.id);
    if(item) {
        item.isSoldOut = req.body.isSoldOut;
        await fs.writeJson(DATA_FILE, menus);
        res.json(item);
    } else {
        res.status(404).json({error: "Menu not found"});
    }
});

// Hapus Menu
app.delete('/:id', async (req, res) => {
    let menus = await getMenu();
    menus = menus.filter(m => m.id != req.params.id);
    await fs.writeJson(DATA_FILE, menus);
    res.json({success: true});
});

app.listen(PORT, () => console.log(`Menu Service running on ${PORT}`));