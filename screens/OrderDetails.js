import React, { useState } from 'react';
import {
  StyleSheet, Text, View, ScrollView,
  TouchableOpacity, Alert, TextInput,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import { useOrders, fmtINR, DRIVERS } from '../context/OrderContext';

const PAYMENT_STATUSES = [
  { value: 'Paid',    icon: 'check-circle-outline', label: 'Paid',    color: '#4CAF50' },
  { value: 'Pending', icon: 'clock-outline',         label: 'Pending', color: '#FF9800' },
  { value: 'Partial', icon: 'progress-clock',        label: 'Partial', color: '#9C27B0' },
];

const OrderDetails = ({ navigation, route }) => {
  const { order } = route.params;          // the order passed from DashboardScreen
  const { catalog, EditOrder } = useOrders();

  // ── Local editable state seeded from the order ────────────────────────────
  const [paymentStatus, setPaymentStatus] = useState(order.status     || 'Pending');
  const [driver,        setDriver]        = useState(order.driver      || '');
  const [transport,     setTransport]     = useState(String(order.transport || 0));
  const [customer,      setCustomer]      = useState(order.customer    || '');
  const [phone,         setPhone]         = useState(order.phone       || '');
  const [delivery,      setDelivery]      = useState(order.delivery    || '');
  const [paymentMethod, setPaymentMethod] = useState(order.paymentMethod || 'cash');

  // Products can be adjusted if order.products exists, otherwise start empty
  const [products, setProducts] = useState(order.products || []);
  const [showDriverPicker, setShowDriverPicker] = useState(false);

  // ── Available catalog items not already in the order ──────────────────────
  const availableCatalog = catalog.filter(
    c => c.company === order.supplier &&
    !products.find(p => p.id === c.id)
  );

  const subtotal = products.reduce((s, p) => s + p.total, 0);
  const grand    = subtotal + (Number(transport) || 0);

  // ── Product helpers ───────────────────────────────────────────────────────
  const addProduct = (catalogId) => {
    const cat = catalog.find(c => c.id === catalogId);
    if (!cat) return;
    setProducts(prev => [...prev, { ...cat, quantity: 1, total: cat.unitPrice }]);
  };

  const removeProduct = (index) =>
    setProducts(prev => prev.filter((_, i) => i !== index));

  const updateQuantity = (index, delta) =>
    setProducts(prev => prev.map((p, i) => {
      if (i !== index) return p;
      const quantity = Math.max(1, p.quantity + delta);
      return { ...p, quantity, total: quantity * p.unitPrice };
    }));

  // ── Save ──────────────────────────────────────────────────────────────────
  const handleSave = async () => {
    try {
      await EditOrder(order.id, {
        company:       order.supplier,   // supplier name (company)
        products,
        customer,
        phone,
        delivery,
        transport:     Number(transport) || 0,
        driver,
        paymentMethod,
        paymentStatus,
      });
      Alert.alert('Order Updated ✅', 'Changes have been saved.', [
        { text: 'Go to Dashboard', onPress: () => navigation.popToTop() },
      ]);
    } catch (e) {
      Alert.alert('Error', 'Could not save changes. Please try again.');
    }
  };

  const handleInvoice = () => {
    const invoiceNo = 'INV-' + order.id.slice(-6);
    Alert.alert('Invoice Generated', `Invoice ${invoiceNo} has been generated.`);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#111" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Order Details</Text>
          <Text style={styles.headerSub}>{order.id}</Text>
        </View>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>

        {/* ── Info Card ── */}
        <View style={styles.companyCard}>
          <View style={styles.companyTop}>
            <View>
              <Text style={styles.companyName}>{order.supplier}</Text>
              <Text style={styles.invoiceNo}>{order.id}</Text>
            </View>
            <View style={styles.companyBadge}>
              <MaterialCommunityIcons name="package-variant" size={22} color="#fff" />
            </View>
          </View>

          <View style={styles.companyDetails}>
            {/* Editable: Customer */}
            <View style={styles.detailRow}>
              <Text style={styles.detailLbl}>Customer</Text>
              <TextInput
                style={styles.inlineInput}
                value={customer}
                onChangeText={setCustomer}
                placeholder="Customer name"
                placeholderTextColor="rgba(255,255,255,0.3)"
              />
            </View>
            {/* Editable: Phone */}
            <View style={styles.detailRow}>
              <Text style={styles.detailLbl}>Phone</Text>
              <TextInput
                style={styles.inlineInput}
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                placeholder="Phone number"
                placeholderTextColor="rgba(255,255,255,0.3)"
              />
            </View>
            {/* Editable: Delivery */}
            <View style={styles.detailRow}>
              <Text style={styles.detailLbl}>Delivery</Text>
              <TextInput
                style={styles.inlineInput}
                value={delivery}
                onChangeText={setDelivery}
                placeholder="Delivery address"
                placeholderTextColor="rgba(255,255,255,0.3)"
              />
            </View>
            {/* Editable: Transport */}
            <View style={styles.detailRow}>
              <Text style={styles.detailLbl}>Transport (₹)</Text>
              <TextInput
                style={styles.inlineInput}
                value={transport}
                onChangeText={setTransport}
                keyboardType="numeric"
                placeholder="0"
                placeholderTextColor="rgba(255,255,255,0.3)"
              />
            </View>
            {/* Static: Date */}
            <View style={styles.detailRow}>
              <Text style={styles.detailLbl}>Date</Text>
              <Text style={styles.detailVal}>{order.date}</Text>
            </View>
          </View>
        </View>

        {/* ── Driver Picker ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Driver</Text>
          <TouchableOpacity
            style={styles.dropdown}
            onPress={() => setShowDriverPicker(v => !v)}
          >
            <Text style={driver ? styles.dropdownText : styles.dropdownPlaceholder}>
              {driver || 'Select driver'}
            </Text>
            <MaterialCommunityIcons name="chevron-down" size={20} color="#999" />
          </TouchableOpacity>
          {showDriverPicker && (
            <View style={styles.pickerWrap}>
              <Picker
                selectedValue={driver}
                onValueChange={val => { setDriver(val); setShowDriverPicker(false); }}
              >
                <Picker.Item label="No driver" value="" />
                {DRIVERS.map(d => <Picker.Item key={d} label={d} value={d} />)}
              </Picker>
            </View>
          )}
        </View>

        {/* ── Payment Method ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment Method</Text>
          <View style={styles.methodRow}>
            {['cash', 'upi', 'bank'].map(m => (
              <TouchableOpacity
                key={m}
                style={[styles.methodBtn, paymentMethod === m && styles.methodBtnSel]}
                onPress={() => setPaymentMethod(m)}
              >
                <Text style={[styles.methodText, paymentMethod === m && styles.methodTextSel]}>
                  {m.toUpperCase()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* ── Products ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Ordered Items</Text>
          <Text style={styles.sectionSub}>{products.length} items</Text>

          {products.map((p, i) => (
            <View key={`${p.id}-${i}`} style={styles.itemCard}>
              <View style={styles.itemIcon}>
                <MaterialCommunityIcons name={p.icon} size={26} color="#2563EB" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.itemName}>{p.name}</Text>
                <Text style={styles.itemSpecs}>{p.unit} · {fmtINR(p.unitPrice)}</Text>
              </View>
              <View style={styles.qtyControls}>
                <TouchableOpacity style={styles.qtyBtn} onPress={() => updateQuantity(i, -1)}>
                  <Text style={styles.qtyBtnText}>−</Text>
                </TouchableOpacity>
                <Text style={styles.qtyVal}>{p.quantity}</Text>
                <TouchableOpacity style={styles.qtyBtn} onPress={() => updateQuantity(i, 1)}>
                  <Text style={styles.qtyBtnText}>+</Text>
                </TouchableOpacity>
              </View>
              <View style={{ alignItems: 'flex-end', marginLeft: 8 }}>
                <Text style={styles.itemPrice}>{fmtINR(p.total)}</Text>
                <TouchableOpacity onPress={() => removeProduct(i)}>
                  <MaterialCommunityIcons name="close-circle-outline" size={18} color="#ccc" />
                </TouchableOpacity>
              </View>
            </View>
          ))}

          {/* Add more products from catalog */}
          {availableCatalog.length > 0 && (
            <>
              <Text style={styles.addLabel}>Tap to add</Text>
              {availableCatalog.map(c => (
                <TouchableOpacity
                  key={c.id}
                  style={styles.addItem}
                  onPress={() => addProduct(c.id)}
                >
                  <MaterialCommunityIcons name={c.icon} size={20} color="#2563EB" />
                  <View style={{ flex: 1, marginLeft: 10 }}>
                    <Text style={styles.addItemName}>{c.name}</Text>
                    <Text style={styles.addItemPrice}>{fmtINR(c.unitPrice)} / {c.unit}</Text>
                  </View>
                  <MaterialCommunityIcons name="plus-circle-outline" size={22} color="#2563EB" />
                </TouchableOpacity>
              ))}
            </>
          )}
        </View>

        {/* ── Payment Status ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment Status</Text>
          <View style={styles.statusOpts}>
            {PAYMENT_STATUSES.map(s => {
              const selected = paymentStatus === s.value;
              return (
                <TouchableOpacity
                  key={s.value}
                  style={[styles.statusOpt, selected && styles.statusOptSel]}
                  onPress={() => setPaymentStatus(s.value)}
                >
                  <View style={[styles.radio, selected && styles.radioSel]}>
                    {selected && <View style={styles.radioDot} />}
                  </View>
                  <MaterialCommunityIcons name={s.icon} size={20} color={selected ? s.color : '#ccc'} />
                  <Text style={[styles.statusLabel, selected && { color: s.color, fontWeight: '600' }]}>
                    {s.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* ── Summary ── */}
        <View style={styles.summaryCard}>
          <View style={styles.sumRow}>
            <Text style={styles.sumLbl}>Subtotal</Text>
            <Text style={styles.sumVal}>{fmtINR(subtotal)}</Text>
          </View>
          <View style={styles.sumRow}>
            <Text style={styles.sumLbl}>Transport Cost</Text>
            <Text style={styles.sumVal}>{fmtINR(Number(transport) || 0)}</Text>
          </View>
          <View style={styles.sumDivider} />
          <View style={styles.sumRow}>
            <Text style={styles.sumTotalLbl}>Grand Total</Text>
            <Text style={styles.sumTotalVal}>{fmtINR(grand)}</Text>
          </View>
        </View>

        {/* ── Buttons ── */}
        <TouchableOpacity style={styles.invoiceBtn} onPress={handleInvoice}>
          <MaterialCommunityIcons name="file-document-outline" size={20} color="#2563EB" />
          <Text style={styles.invoiceBtnText}>Generate Invoice</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
          <MaterialCommunityIcons name="check-circle-outline" size={20} color="#fff" />
          <Text style={styles.saveBtnText}>Save Changes</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f2f5' },

  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 14, paddingTop: 52,
    backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee',
  },
  backBtn: { width: 40, height: 40, justifyContent: 'center' },
  headerCenter: { alignItems: 'center', flex: 1 },
  headerTitle: { fontSize: 17, fontWeight: '700', color: '#111' },
  headerSub: { fontSize: 12, color: '#999', marginTop: 2 },

  content: { paddingHorizontal: 16, paddingTop: 20 },

  /* ── Info card ── */
  companyCard: {
    backgroundColor: '#1a1a2e', borderRadius: 12, padding: 18, marginBottom: 20,
    elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.18, shadowRadius: 5,
  },
  companyTop: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start',
    paddingBottom: 14, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.1)',
    marginBottom: 14,
  },
  companyName:  { color: '#fff', fontSize: 17, fontWeight: '700' },
  invoiceNo:    { color: 'rgba(255,255,255,0.5)', fontSize: 12, marginTop: 3 },
  companyBadge: {
    width: 38, height: 38, borderRadius: 8, backgroundColor: '#FF9800',
    justifyContent: 'center', alignItems: 'center',
  },
  companyDetails: { gap: 10 },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  detailLbl: { color: 'rgba(255,255,255,0.5)', fontSize: 13 },
  detailVal: { color: '#fff', fontSize: 13, fontWeight: '600' },
  inlineInput: {
    color: '#fff', fontSize: 13, fontWeight: '600',
    textAlign: 'right', maxWidth: '60%',
    borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.2)',
    paddingVertical: 2, minWidth: 100,
  },

  /* ── Sections ── */
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: '#111', marginBottom: 3 },
  sectionSub:   { fontSize: 12, color: '#aaa', marginBottom: 12 },

  /* ── Driver picker ── */
  dropdown: {
    borderWidth: 1, borderColor: '#ddd', borderRadius: 9,
    paddingHorizontal: 14, paddingVertical: 13, marginTop: 8,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: '#fff',
  },
  dropdownText:        { fontSize: 14, color: '#111' },
  dropdownPlaceholder: { fontSize: 14, color: '#aaa' },
  pickerWrap: {
    backgroundColor: '#fff', borderWidth: 1, borderColor: '#ddd',
    borderRadius: 9, marginTop: 4, overflow: 'hidden',
  },

  /* ── Payment method ── */
  methodRow: { flexDirection: 'row', gap: 10, marginTop: 8 },
  methodBtn: {
    flex: 1, paddingVertical: 10, borderRadius: 8,
    borderWidth: 1, borderColor: '#ddd', alignItems: 'center',
    backgroundColor: '#fff',
  },
  methodBtnSel:  { borderColor: '#2563EB', backgroundColor: '#f0f4ff' },
  methodText:    { fontSize: 12, fontWeight: '700', color: '#aaa' },
  methodTextSel: { color: '#2563EB' },

  /* ── Item cards ── */
  itemCard: {
    backgroundColor: '#fff', borderRadius: 10, padding: 12, marginBottom: 10,
    flexDirection: 'row', alignItems: 'center',
    elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07, shadowRadius: 3,
  },
  itemIcon: {
    width: 40, height: 40, borderRadius: 8, backgroundColor: '#f0f4ff',
    justifyContent: 'center', alignItems: 'center', marginRight: 10,
  },
  itemName:  { fontSize: 13, fontWeight: '600', color: '#111' },
  itemSpecs: { fontSize: 12, color: '#999', marginTop: 2 },
  itemPrice: { fontSize: 13, fontWeight: '700', color: '#111' },
  qtyControls: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  qtyBtn: {
    width: 28, height: 28, borderRadius: 6, borderWidth: 1, borderColor: '#ddd',
    justifyContent: 'center', alignItems: 'center', backgroundColor: '#f9f9f9',
  },
  qtyBtnText: { fontSize: 16, color: '#555', lineHeight: 20 },
  qtyVal: { fontSize: 14, fontWeight: '600', color: '#111', minWidth: 24, textAlign: 'center' },

  addLabel:    { fontSize: 12, color: '#aaa', marginBottom: 8, fontWeight: '500' },
  addItem: {
    backgroundColor: '#fff', borderWidth: 1, borderColor: '#e0e8ff',
    borderRadius: 9, padding: 12, marginBottom: 8,
    flexDirection: 'row', alignItems: 'center',
  },
  addItemName:  { fontSize: 13, fontWeight: '600', color: '#111' },
  addItemPrice: { fontSize: 12, color: '#666', marginTop: 2 },

  /* ── Payment status ── */
  statusOpts: { gap: 8, marginTop: 8 },
  statusOpt: {
    backgroundColor: '#fff', borderWidth: 1, borderColor: '#ddd', borderRadius: 9,
    padding: 13, flexDirection: 'row', alignItems: 'center', gap: 10,
  },
  statusOptSel: { borderColor: '#2563EB', backgroundColor: '#f0f4ff' },
  radio: {
    width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: '#ddd',
    justifyContent: 'center', alignItems: 'center',
  },
  radioSel: { borderColor: '#2563EB' },
  radioDot:  { width: 8, height: 8, borderRadius: 4, backgroundColor: '#2563EB' },
  statusLabel: { flex: 1, fontSize: 13, color: '#666', fontWeight: '500' },

  /* ── Summary ── */
  summaryCard: {
    backgroundColor: '#fff', borderRadius: 10, padding: 18, marginBottom: 14,
    elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07, shadowRadius: 3,
  },
  sumRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  sumLbl: { fontSize: 13, color: '#666' },
  sumVal: { fontSize: 13, fontWeight: '600', color: '#111' },
  sumDivider: { borderTopWidth: 1, borderTopColor: '#f0f0f0', marginVertical: 10 },
  sumTotalLbl: { fontSize: 15, fontWeight: '700', color: '#111' },
  sumTotalVal: { fontSize: 20, fontWeight: '700', color: '#FF9800' },

  /* ── Buttons ── */
  invoiceBtn: {
    borderWidth: 2, borderColor: '#2563EB', borderRadius: 9, paddingVertical: 13,
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8,
    marginBottom: 10, backgroundColor: '#fff',
  },
  invoiceBtnText: { color: '#2563EB', fontSize: 15, fontWeight: '600' },
  saveBtn: {
    backgroundColor: '#1a1a2e', borderRadius: 9, paddingVertical: 14,
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8,
  },
  saveBtnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
});

export default OrderDetails;