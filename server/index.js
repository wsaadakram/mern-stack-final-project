const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const dataDir = path.join(__dirname, 'data');
const noteFilePath = path.join(dataDir, 'note.json');

function ensureDataFile() {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  if (!fs.existsSync(noteFilePath)) {
    fs.writeFileSync(noteFilePath, JSON.stringify({ note: '' }, null, 2));
  }
}

ensureDataFile();

app.get('/api/note', (req, res) => {
  try {
    const raw = fs.readFileSync(noteFilePath, 'utf-8');
    const data = JSON.parse(raw || '{}');
    res.json({ note: data.note || '' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to read note' });
  }
});

app.post('/api/note', (req, res) => {
  try {
    const { note } = req.body || {};
    const payload = { note: typeof note === 'string' ? note : '' };
    fs.writeFileSync(noteFilePath, JSON.stringify(payload, null, 2));
    res.json(payload);
  } catch (error) {
    res.status(500).json({ error: 'Failed to save note' });
  }
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});


