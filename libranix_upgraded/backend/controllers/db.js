/* ═══════════════════════════════════════════════════════════════
   LIBRANIX — controllers/db.js
   All JSONBin operations happen SERVER-SIDE ONLY.
   The API key is NEVER sent to the client.
═══════════════════════════════════════════════════════════════ */
'use strict';

const fetch = require('node-fetch');

const BASE    = process.env.JSONBIN_BASE || 'https://api.jsonbin.io/v3/b';
const API_KEY = process.env.JSONBIN_API_KEY;

const BINS = {
  blogs:     process.env.JSONBIN_BIN_BLOGS,
  portfolio: process.env.JSONBIN_BIN_PORTFOLIO,
  reviews:   process.env.JSONBIN_BIN_REVIEWS,
  messages:  process.env.JSONBIN_BIN_MESSAGES
};

/** Low-level: GET a bin */
async function getBin(binId) {
  if (!binId) throw new Error('No bin ID provided');
  const res = await fetch(`${BASE}/${binId}/latest`, {
    headers: {
      'X-Master-Key': API_KEY,
      'X-Bin-Meta': 'false'
    }
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`JSONBin GET failed (${res.status}): ${body}`);
  }
  const data = await res.json();
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.record)) return data.record;
  return [];
}

/** Low-level: PUT (replace) a bin */
async function putBin(binId, data) {
  if (!binId) throw new Error('No bin ID provided');
  const res = await fetch(`${BASE}/${binId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'X-Master-Key': API_KEY
    },
    body: JSON.stringify(data)
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`JSONBin PUT failed (${res.status}): ${body}`);
  }
  return await res.json();
}

/* ── Public API ── */

async function getAll(collection) {
  const binId = BINS[collection];
  if (!binId) {
    console.warn(`[DB] No bin configured for "${collection}" — returning []`);
    return [];
  }
  return getBin(binId);
}

async function setAll(collection, data) {
  const binId = BINS[collection];
  if (!binId) throw new Error(`No bin configured for "${collection}"`);
  return putBin(binId, data);
}

async function appendItem(collection, item) {
  const arr = await getAll(collection);
  arr.push(item);
  return setAll(collection, arr);
}

async function updateItem(collection, id, updates) {
  const arr = await getAll(collection);
  const idx = arr.findIndex(i => i.id === id);
  if (idx === -1) throw new Error(`Item "${id}" not found in ${collection}`);
  arr[idx] = { ...arr[idx], ...updates };
  await setAll(collection, arr);
  return arr[idx];
}

async function deleteItem(collection, id) {
  const arr = await getAll(collection);
  const idx = arr.findIndex(i => i.id === id);
  if (idx === -1) throw new Error(`Item "${id}" not found in ${collection}`);
  const [removed] = arr.splice(idx, 1);
  await setAll(collection, arr);
  return removed;
}

module.exports = { getAll, setAll, appendItem, updateItem, deleteItem };
