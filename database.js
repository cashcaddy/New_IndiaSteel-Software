/**
 * database.js
 * SQLite persistence layer for Steel & Cement Trading App
 *
 * Install deps:
 *   expo install expo-sqlite
 *
 * Usage: import db from './database';
 */

import * as SQLite from 'expo-sqlite';

// ─── Open / create the database ───────────────────────────────────────────────
let _db = null;

export const getDB = async () => {
  if (!_db) {
    _db = await SQLite.openDatabaseAsync('trading.db');
    await initSchema(_db);
  }
  return _db;
};

// ─── Schema ───────────────────────────────────────────────────────────────────
const initSchema = async (db) => {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS companies (
      id    INTEGER PRIMARY KEY AUTOINCREMENT,
      name  TEXT    NOT NULL UNIQUE
    );

    CREATE TABLE IF NOT EXISTS catalog (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      name       TEXT    NOT NULL,
      unit       TEXT    NOT NULL,
      unit_price REAL    NOT NULL DEFAULT 0,
      icon       TEXT    NOT NULL DEFAULT 'package-variant',
      company    TEXT    NOT NULL DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS orders (
      id             TEXT    PRIMARY KEY,
      company        TEXT    NOT NULL,
      supplier       TEXT    NOT NULL DEFAULT '',
      amount         REAL    NOT NULL DEFAULT 0,
      status         TEXT    NOT NULL DEFAULT 'Pending',
      icon           TEXT    NOT NULL DEFAULT 'package-variant',
      date           TEXT    NOT NULL,
      customer       TEXT    NOT NULL DEFAULT '',
      phone          TEXT    NOT NULL DEFAULT '',
      delivery       TEXT    NOT NULL DEFAULT '',
      driver         TEXT    NOT NULL DEFAULT '',
      transport      REAL    NOT NULL DEFAULT 0,
      payment_method TEXT    NOT NULL DEFAULT 'cash'
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id    TEXT    NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      catalog_id  INTEGER NOT NULL,
      name        TEXT    NOT NULL,
      unit        TEXT    NOT NULL,
      unit_price  REAL    NOT NULL,
      quantity    INTEGER NOT NULL DEFAULT 1,
      total       REAL    NOT NULL DEFAULT 0,
      icon        TEXT    NOT NULL DEFAULT 'package-variant'
    );
  `);
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
const dateStr = () => {
  const d = new Date();
  const months = ['Jan','Feb','Mar','Apr','May','Jun',
                  'Jul','Aug','Sep','Oct','Nov','Dec'];
  return `${d.getDate()} ${months[d.getMonth()]}`;
};

// ═══════════════════════════════════════════════════════════════════════════════
// COMPANIES
// ═══════════════════════════════════════════════════════════════════════════════

/** Returns array of company name strings (matches INITIAL_COMPANIES shape) */
export const fetchCompanies = async () => {
  const db   = await getDB();
  const rows = await db.getAllAsync('SELECT name FROM companies ORDER BY name');
  return rows.map(r => r.name);
};

export const insertCompany = async (name) => {
  const db = await getDB();
  await db.runAsync('INSERT OR IGNORE INTO companies (name) VALUES (?)', [name.trim()]);
};

export const updateCompany = async (oldName, newName) => {
  const db = await getDB();
  await db.runAsync('UPDATE companies SET name = ? WHERE name = ?', [newName.trim(), oldName]);
  // keep catalog rows in sync
  await db.runAsync('UPDATE catalog SET company = ? WHERE company = ?', [newName.trim(), oldName]);
};

export const removeCompany = async (name) => {
  const db = await getDB();
  await db.runAsync('DELETE FROM companies WHERE name = ?', [name]);
};

// ═══════════════════════════════════════════════════════════════════════════════
// CATALOG
// ═══════════════════════════════════════════════════════════════════════════════

/** Returns array of catalog objects matching the shape used in context */
export const fetchCatalog = async () => {
  const db   = await getDB();
  const rows = await db.getAllAsync(
    'SELECT id, name, unit, unit_price AS unitPrice, icon, company FROM catalog ORDER BY name'
  );
  return rows;
};

export const insertCatalogItem = async ({ name, unit, unitPrice, icon, company }) => {
  const db = await getDB();
  const result = await db.runAsync(
    'INSERT INTO catalog (name, unit, unit_price, icon, company) VALUES (?, ?, ?, ?, ?)',
    [name.trim(), unit.trim(), Number(unitPrice) || 0, icon, company || '']
  );
  return result.lastInsertRowId;
};

export const updateCatalogItem = async (id, { name, unit, unitPrice, icon }) => {
  const db = await getDB();
  await db.runAsync(
    'UPDATE catalog SET name = ?, unit = ?, unit_price = ?, icon = ? WHERE id = ?',
    [name.trim(), unit.trim(), Number(unitPrice) || 0, icon, id]
  );
};

export const removeCatalogItem = async (id) => {
  const db = await getDB();
  await db.runAsync('DELETE FROM catalog WHERE id = ?', [id]);
};

// ═══════════════════════════════════════════════════════════════════════════════
// ORDERS
// ═══════════════════════════════════════════════════════════════════════════════

/** Returns full order list with their items attached as order.products[] */
export const fetchOrders = async () => {
  const db     = await getDB();
  const orders = await db.getAllAsync(`
    SELECT id, company, supplier, amount, status, icon, date,
           customer, phone, delivery, driver, transport,
           payment_method AS paymentMethod
    FROM   orders
    ORDER  BY rowid DESC
  `);

  for (const order of orders) {
    order.products = await db.getAllAsync(
      `SELECT catalog_id AS id, name, unit, unit_price AS unitPrice,
              quantity, total, icon
       FROM   order_items WHERE order_id = ?`,
      [order.id]
    );
  }

  return orders;
};

/**
 * Insert a brand-new order.
 * Pass the full wizard object + the generated id / date strings.
 *
 * wizard shape:
 *   { company, products[], customer, phone, delivery,
 *     transport, driver, paymentMethod, paymentStatus }
 */
export const insertOrder = async (wizard) => {
  const db = await getDB();

  const { company, products, customer, phone, delivery,
          transport, driver, paymentMethod, paymentStatus } = wizard;

  const subtotal = products.reduce((s, p) => s + p.total, 0);
  const amount   = subtotal + (Number(transport) || 0);
  const primary  = products[0];
  const id       = 'ORD-' + Date.now().toString().slice(-4);
  const date     = dateStr();

  await db.runAsync(
    `INSERT INTO orders
       (id, company, supplier, amount, status, icon, date,
        customer, phone, delivery, driver, transport, payment_method)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      primary ? primary.name : company,  // company = product name (matches saveOrder logic)
      company,                           // supplier = company name
      amount,
      paymentStatus || 'Pending',
      primary ? primary.icon : 'package-variant',
      date,
      customer || '',
      phone    || '',
      delivery || '',
      driver   || '',
      Number(transport) || 0,
      paymentMethod || 'cash',
    ]
  );

  for (const p of products) {
    await db.runAsync(
      `INSERT INTO order_items
         (order_id, catalog_id, name, unit, unit_price, quantity, total, icon)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, p.id, p.name, p.unit, p.unitPrice, p.quantity, p.total, p.icon]
    );
  }

  return id;
};

/**
 * Update an existing order (matches EditOrder logic in context).
 * updatedData shape mirrors what EditOrder receives.
 */
export const updateOrder = async (id, updatedData) => {
  const db = await getDB();

  const { products, company, customer, phone, delivery,
          transport, driver, paymentMethod, paymentStatus } = updatedData;

  const subtotal = products?.reduce((s, p) => s + p.total, 0) || 0;
  const amount   = subtotal + (Number(transport) || 0);
  const primary  = products?.[0];

  await db.runAsync(
    `UPDATE orders SET
       company        = ?,
       supplier       = ?,
       amount         = ?,
       status         = ?,
       icon           = ?,
       customer       = ?,
       phone          = ?,
       delivery       = ?,
       driver         = ?,
       transport      = ?,
       payment_method = ?
     WHERE id = ?`,
    [
      primary ? primary.name : (company || ''),
      company || '',
      amount,
      paymentStatus || 'Pending',
      primary ? primary.icon : 'package-variant',
      customer || '',
      phone    || '',
      delivery || '',
      driver   || '',
      Number(transport) || 0,
      paymentMethod || 'cash',
      id,
    ]
  );

  if (products) {
    await db.runAsync('DELETE FROM order_items WHERE order_id = ?', [id]);
    for (const p of products) {
      await db.runAsync(
        `INSERT INTO order_items
           (order_id, catalog_id, name, unit, unit_price, quantity, total, icon)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [id, p.id, p.name, p.unit, p.unitPrice, p.quantity, p.total, p.icon]
      );
    }
  }
};

export const removeOrder = async (id) => {
  const db = await getDB();
  await db.runAsync('DELETE FROM orders WHERE id = ?', [id]);
  // order_items deleted via ON DELETE CASCADE
};

// ═══════════════════════════════════════════════════════════════════════════════
// STATS  (mirrors the stats object in OrderContext)
// ═══════════════════════════════════════════════════════════════════════════════

export const fetchStats = async () => {
  const db    = await getDB();
  const today = dateStr();

  const [todayRev] = await db.getAllAsync(
    `SELECT COALESCE(SUM(amount),0) AS v FROM orders WHERE date=? AND status='Paid'`, [today]);
  const [pendingTotal] = await db.getAllAsync(
    `SELECT COALESCE(SUM(amount),0) AS v FROM orders WHERE status='Pending'`);
  const [todayCount] = await db.getAllAsync(
    `SELECT COUNT(*) AS v FROM orders WHERE date=?`, [today]);
  const [totalOrders] = await db.getAllAsync(
    `SELECT COUNT(*) AS v FROM orders`);
  const [paidOrders] = await db.getAllAsync(
    `SELECT COUNT(*) AS v FROM orders WHERE status='Paid'`);
  const [totalRevenue] = await db.getAllAsync(
    `SELECT COALESCE(SUM(amount),0) AS v FROM orders WHERE status='Paid'`);

  return {
    todayRevenue:  todayRev.v,
    pendingTotal:  pendingTotal.v,
    todayCount:    todayCount.v,
    totalOrders:   totalOrders.v,
    paidOrders:    paidOrders.v,
    totalRevenue:  totalRevenue.v,
  };
};