/**
 * Thin client for the FastAPI ML microservice.
 * If the service is unreachable, we gracefully fall back to heuristic
 * categorisation so uploads never block on ML.
 */
const axios = require('axios');
const FormData = require('form-data');
const logger = require('../utils/logger');

const ML_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';
const ML_KEY = process.env.ML_SERVICE_API_KEY || '';

const client = axios.create({
  baseURL: ML_URL,
  timeout: 15000,
  headers: ML_KEY ? { 'x-api-key': ML_KEY } : {},
});

/** Fast heuristic categorisation as a fallback / first pass. */
function heuristicCategory(mimeType = '', filename = '') {
  const m = mimeType.toLowerCase();
  const ext = (filename.split('.').pop() || '').toLowerCase();
  if (m.startsWith('image/')) return 'image';
  if (m.startsWith('video/')) return 'video';
  if (m.startsWith('audio/')) return 'audio';
  if (m === 'application/pdf' || ext === 'pdf') return 'pdf';
  if (['doc', 'docx', 'odt', 'txt', 'rtf', 'md', 'xls', 'xlsx', 'ppt', 'pptx'].includes(ext))
    return 'document';
  if (['zip', 'rar', '7z', 'tar', 'gz', 'bz2'].includes(ext)) return 'archive';
  if (['js', 'ts', 'py', 'java', 'cpp', 'c', 'rb', 'go', 'rs', 'php', 'cs'].includes(ext))
    return 'code';
  return 'other';
}

/** Calls /classify on the ML service. Returns { category, tags, extractedText, meta } */
async function classifyFile({ buffer, filename, mimeType }) {
  const fallback = {
    category: heuristicCategory(mimeType, filename),
    tags: [],
    extractedText: '',
    meta: { source: 'heuristic' },
  };
  try {
    const form = new FormData();
    form.append('file', buffer, { filename, contentType: mimeType });
    const { data } = await client.post('/classify', form, {
      headers: form.getHeaders(),
      maxBodyLength: Infinity,
    });
    return {
      category: data.category || fallback.category,
      tags: Array.isArray(data.tags) ? data.tags : [],
      extractedText: data.extracted_text || '',
      meta: { source: 'ml-service', ...data.meta },
    };
  } catch (err) {
    logger.warn('ML classify unavailable — using heuristic. ' + err.message);
    return fallback;
  }
}

/** Smart search — returns ranked file IDs from a text query. */
async function semanticSearch(query, candidateIds = []) {
  try {
    const { data } = await client.post('/search', { query, candidates: candidateIds });
    return data.ranked || candidateIds;
  } catch (err) {
    return candidateIds;
  }
}

/** Generate recommendations based on a user's recent activity. */
async function recommend(userId, recentFiles = []) {
  try {
    const { data } = await client.post('/recommend', { user_id: userId, recent: recentFiles });
    return data.recommendations || [];
  } catch (err) {
    return [];
  }
}

module.exports = { classifyFile, semanticSearch, recommend, heuristicCategory };
