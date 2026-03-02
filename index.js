const express = require('express');
const cors = require('cors');
const patients = require('./routes/patients');
const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/patients', patients);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`API listening on ${PORT}`));
