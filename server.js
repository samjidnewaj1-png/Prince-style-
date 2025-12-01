
const express = require('express');
const multer  = require('multer');
const path = require('path');
const fs = require('fs');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');

const app = express();
const PORT = process.env.PORT || 3000;

// create uploads dir
const UPLOAD_DIR = path.join(__dirname, 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR);

// multer setup
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, UPLOAD_DIR);
  },
  filename: function (req, file, cb) {
    const unique = Date.now() + '-' + Math.round(Math.random()*1E9);
    cb(null, unique + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });

app.use(express.static(path.join(__dirname,'public')));
app.use('/uploads', express.static(UPLOAD_DIR));
app.use(bodyParser.json());

// sqlite db
const DB_PATH = path.join(__dirname, 'data.sqlite');
const db = new sqlite3.Database(DB_PATH);

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    description TEXT,
    price REAL,
    category TEXT,
    image TEXT,
    stock INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);
});

// APIs
app.get('/api/products', (req, res) => {
  db.all("SELECT * FROM products ORDER BY created_at DESC", [], (err, rows) => {
    if (err) return res.status(500).json({error: err.message});
    res.json(rows);
  });
});

app.get('/api/product/:id', (req, res) => {
  db.get("SELECT * FROM products WHERE id = ?", [req.params.id], (err, row) => {
    if (err) return res.status(500).json({error: err.message});
    res.json(row);
  });
});

// create product (with image)
app.post('/api/product', upload.single('image'), (req, res) => {
  const { title, description, price, category, stock } = req.body;
  const image = req.file ? ('/uploads/' + req.file.filename) : '';
  db.run(`INSERT INTO products (title, description, price, category, image, stock) VALUES (?,?,?,?,?,?)`,
    [title, description, price || 0, category || '', image, stock || 0],
    function(err) {
      if (err) return res.status(500).json({error: err.message});
      db.get("SELECT * FROM products WHERE id = ?", [this.lastID], (e, row) => {
        if (e) return res.status(500).json({error: e.message});
        res.json(row);
      });
    });
});

// update product (optionally new image)
app.put('/api/product/:id', upload.single('image'), (req, res) => {
  const id = req.params.id;
  const { title, description, price, category, stock } = req.body;
  db.get("SELECT image FROM products WHERE id = ?", [id], (err, row) => {
    if (err) return res.status(500).json({error: err.message});
    let image = row ? row.image : '';
    if (req.file) {
      // delete old image file if exists
      if (image) {
        const oldPath = path.join(__dirname, image);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
      image = '/uploads/' + req.file.filename;
    }
    db.run(`UPDATE products SET title=?, description=?, price=?, category=?, stock=?, image=? WHERE id=?`,
      [title, description, price || 0, category || '', stock || 0, image, id],
      function(e) {
        if (e) return res.status(500).json({error: e.message});
        db.get("SELECT * FROM products WHERE id = ?", [id], (ee, updated) => {
          if (ee) return res.status(500).json({error: ee.message});
          res.json(updated);
        });
      });
  });
});

app.delete('/api/product/:id', (req, res) => {
  const id = req.params.id;
  db.get("SELECT image FROM products WHERE id = ?", [id], (err, row) => {
    if (err) return res.status(500).json({error: err.message});
    const image = row ? row.image : '';
    db.run("DELETE FROM products WHERE id = ?", [id], function(e) {
      if (e) return res.status(500).json({error: e.message});
      if (image) {
        const p = path.join(__dirname, image);
        if (fs.existsSync(p)) fs.unlinkSync(p);
      }
      res.json({ success: true });
    });
  });
});

app.listen(PORT, () => {
  console.log('Server running on port', PORT);
});
