require('dotenv').config();
const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/auth');
const patientsRoutes = require('./routes/patients');
const { init } = require('./users');

const app = express();
app.use(cors());
app.use(express.json());

// initialize demo user
init().catch(err => console.error('User init error', err));

app.use('/api/auth', authRoutes);
app.use('/api/patients', patientsRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`API listening on ${PORT}`));
const remindersRoutes = require('./routes/reminders');
app.use('/api/reminders', remindersRoutes);
