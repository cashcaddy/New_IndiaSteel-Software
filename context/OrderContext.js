/**
 * OrderContext.js  –  SQLite-backed version
 *
 * Drop-in replacement for the original context.
 * All state is loaded from SQLite on mount and written back on every mutation.
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  fetchCompanies, insertCompany, updateCompany, removeCompany,
  fetchCatalog,   insertCatalogItem, updateCatalogItem, removeCatalogItem,
  fetchOrders,    insertOrder, updateOrder, removeOrder,
  fetchStats,
} from '../database';          // ← adjust path if needed

const OrderContext = createContext();

export const DRIVERS = ['Ramesh Kumar', 'Suresh Singh', 'Anil Verma', 'Mohan Das'];

const typeToIcon = (type) =>
  type === 'steel' ? 'iron' : type === 'cement' ? 'package-variant' : 'layers';

const EMPTY_WIZARD = {
  company: '',
  products: [],
  customer: '',
  phone: '',
  delivery: '',
  transport: 0,
  driver: '',
  paymentMethod: 'cash',
  paymentStatus: 'Pending',
};

export function OrderProvider({ children }) {
  const [orders,    setOrders]    = useState([]);
  const [catalog,   setCatalog]   = useState([]);
  const [companies, setCompanies] = useState([]);
  const [stats,     setStats]     = useState({
    todayRevenue: 0, pendingTotal: 0, todayCount: 0,
    totalOrders: 0,  paidOrders: 0,  totalRevenue: 0,
  });
  const [wizard, setWizard] = useState(EMPTY_WIZARD);
  const [loading, setLoading] = useState(true);

  // ── Bootstrap: load everything from SQLite on mount ──────────────────────
  useEffect(() => {
    (async () => {
      try {
        const [c, cat, ord, st] = await Promise.all([
          fetchCompanies(),
          fetchCatalog(),
          fetchOrders(),
          fetchStats(),
        ]);
        setCompanies(c);
        setCatalog(cat);
        setOrders(ord);
        setStats(st);
      } catch (e) {
        console.error('DB load error:', e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // ── Refresh stats helper (call after any order mutation) ─────────────────
  const refreshStats = useCallback(async () => {
    const st = await fetchStats();
    setStats(st);
  }, []);

  // ═══════════════════════════════════════════════════════════════════════════
  // COMPANY CRUD
  // ═══════════════════════════════════════════════════════════════════════════

  const addCompany = async (name) => {
    await insertCompany(name);
    setCompanies(await fetchCompanies());
  };

  const editCompany = async (oldName, newName) => {
    await updateCompany(oldName, newName);
    setCompanies(await fetchCompanies());
    // keep catalog in sync (DB already updates company column)
    setCatalog(await fetchCatalog());
  };

  const deleteCompany = async (name) => {
    await removeCompany(name);
    setCompanies(await fetchCompanies());
  };

  // ═══════════════════════════════════════════════════════════════════════════
  // CATALOG CRUD
  // ═══════════════════════════════════════════════════════════════════════════

  const addCatalogItem = async ({ name, unit, unitPrice, type, company }) => {
    const icon = typeToIcon(type);
    await insertCatalogItem({ name, unit, unitPrice, icon, company });
    setCatalog(await fetchCatalog());
  };

  const editCatalogItem = async (id, { name, unit, unitPrice, type }) => {
    const icon = typeToIcon(type);
    await updateCatalogItem(id, { name, unit, unitPrice, icon });
    setCatalog(await fetchCatalog());
  };

  const deleteCatalogItem = async (id) => {
    await removeCatalogItem(id);
    setCatalog(await fetchCatalog());
  };

  // ═══════════════════════════════════════════════════════════════════════════
  // WIZARD HELPERS  (in-memory only – no DB writes until saveOrder)
  // ═══════════════════════════════════════════════════════════════════════════

  const resetWizard  = ()           => setWizard(EMPTY_WIZARD);
  const updateWizard = (key, value) => setWizard(prev => ({ ...prev, [key]: value }));

  const addProduct = (catalogId) => {
    const cat = catalog.find(c => c.id === catalogId);
    if (!cat) return;
    setWizard(prev => ({
      ...prev,
      products: [...prev.products, { ...cat, quantity: 1, total: cat.unitPrice }],
    }));
  };

  const removeProduct = (index) =>
    setWizard(prev => ({
      ...prev,
      products: prev.products.filter((_, i) => i !== index),
    }));

  const updateQuantity = (index, delta) =>
    setWizard(prev => {
      const products = prev.products.map((p, i) => {
        if (i !== index) return p;
        const quantity = Math.max(1, p.quantity + delta);
        return { ...p, quantity, total: quantity * p.unitPrice };
      });
      return { ...prev, products };
    });

  // ═══════════════════════════════════════════════════════════════════════════
  // SAVE ORDER  (wizard → DB → refresh)
  // ═══════════════════════════════════════════════════════════════════════════

  const saveOrder = async () => {
    try {
      await insertOrder(wizard);
      const [ord, st] = await Promise.all([fetchOrders(), fetchStats()]);
      setOrders(ord);
      setStats(st);
      resetWizard();
    } catch (e) {
      console.error('saveOrder error:', e);
      throw e;   // let the screen handle the alert
    }
  };

  // ═══════════════════════════════════════════════════════════════════════════
  // EDIT ORDER
  // ═══════════════════════════════════════════════════════════════════════════

  const EditOrder = async (id, updatedData) => {
    try {
      await updateOrder(id, updatedData);
      const [ord, st] = await Promise.all([fetchOrders(), fetchStats()]);
      setOrders(ord);
      setStats(st);
    } catch (e) {
      console.error('EditOrder error:', e);
      throw e;
    }
  };

  // ─── Delete order (bonus – useful for swipe-to-delete, etc.) ─────────────
  const deleteOrder = async (id) => {
    await removeOrder(id);
    const [ord, st] = await Promise.all([fetchOrders(), fetchStats()]);
    setOrders(ord);
    setStats(st);
  };

  return (
    <OrderContext.Provider
      value={{
        loading,
        orders, wizard, stats,
        catalog, companies,
        addCompany, editCompany, deleteCompany,
        addCatalogItem, editCatalogItem, deleteCatalogItem,
        resetWizard, updateWizard,
        addProduct, removeProduct, updateQuantity,
        saveOrder, EditOrder, deleteOrder,
      }}
    >
      {children}
    </OrderContext.Provider>
  );
}

export const useOrders = () => useContext(OrderContext);

/* ── Formatting helpers (unchanged) ── */
export const fmtINR   = (n) => '₹' + Number(n).toLocaleString('en-IN');
export const fmtShort = (n) =>
  n >= 100000 ? '₹' + (n / 100000).toFixed(1) + 'L' : fmtINR(n);