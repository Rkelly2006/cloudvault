/**
 * Thin proxy routes that forward to the Python ML microservice.
 * Keeps the frontend on a single origin and lets us inject auth.
 */
const router = require('express').Router();
const axios = require('axios');
const { requireAuth } = require('../middleware/auth');

const ML_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';
const ML_KEY = process.env.ML_SERVICE_API_KEY || '';
const headers = ML_KEY ? { 'x-api-key': ML_KEY } : {};

router.use(requireAuth);

router.get('/health', async (req, res, next) => {
  try {
    const { data } = await axios.get(`${ML_URL}/health`, { headers, timeout: 5000 });
    res.json({ success: true, ml: data });
  } catch (err) {
    res.status(503).json({ success: false, message: 'ML service unavailable' });
  }
});

router.post('/ocr', async (req, res, next) => {
  try {
    const { data } = await axios.post(`${ML_URL}/ocr`, req.body, { headers, timeout: 30000 });
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
