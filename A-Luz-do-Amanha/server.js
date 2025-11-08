const express = require('express');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const app = express();
const PORT = process.env.PORT || 5000;

// Banco de dados
const db = new sqlite3.Database(':memory:');

db.serialize(() => {
    db.run("CREATE TABLE messages (id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT, text TEXT, date TEXT)");
});

// Permitir enviar JSON
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// Rota para pegar mensagens
app.get('/api/messages', (req, res) => {
    db.all("SELECT * FROM messages ORDER BY date DESC", [], (err, rows) => {
        if (err) throw err;
        res.json(rows);
    });
});

// Rota para postar mensagem
app.post('/api/messages', (req, res) => {
    const { username, text } = req.body;
    const date = new Date().toISOString();
    db.run("INSERT INTO messages (username, text, date) VALUES (?, ?, ?)", [username, text, date], function(err) {
        if (err) throw err;
        res.json({ id: this.lastID, username, text, date });
    });
});

// Servir o index.html para todas as rotas não-API
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});