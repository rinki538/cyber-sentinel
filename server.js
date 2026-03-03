const express = require('express');
const mongoose = require('mongoose');
const Score = require('./models/score');

const app = express();

// MongoDB connection
mongoose.connect('mongodb://127.0.0.1:27017/cyberDB')
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// View engine
app.set('view engine', 'ejs');

// Routes
app.get('/', (req, res) => res.render('index'));

app.post('/save-score', async (req, res) => {
  try {
    const { username, score } = req.body;
    if (!username || score == null) return res.status(400).send('Missing data');
    await new Score({ username, score }).save();
    res.send('Score saved!');
  } catch (err) {
    console.error(err);
    res.status(500).send('Error saving score');
  }
});

app.get('/scores', async (req, res) => {
  const scores = await Score.find().sort({ score: -1 });
  res.render('scores', { scores });
});

// Start server
app.listen(3000, () => console.log('Server running on http://localhost:3000'));