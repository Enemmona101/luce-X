const path = require('path');
const express = require('express');

const locationsRouter = require('./routes/locations');
const adjustmentFactorsRouter = require('./routes/adjustmentFactors');
const valuationRouter = require('./routes/valuation');
const backtestRouter = require('./routes/backtest');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

app.use('/api/locations', locationsRouter);
app.use('/api/adjustment-factors', adjustmentFactorsRouter);
app.use('/api/valuation', valuationRouter);
app.use('/api/backtest', backtestRouter);

app.listen(PORT, () => {
  console.log(`Location value calculator running at http://localhost:${PORT}`);
});
