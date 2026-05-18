import React from 'react';
import {
  StyleSheet, Text, View, ScrollView,
  TouchableOpacity, Alert,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useOrders, fmtINR } from '../context/OrderContext';

const StepIndicator = ({ current }) => (
  <View style={styles.stepContainer}>
    {[1, 2, 3].map((n, i) => (
      <React.Fragment key={n}>
        <View style={[
          styles.stepDot,
          current === n && styles.stepActive,
          current > n && styles.stepDone,
        ]}>
          {current > n
            ? <MaterialCommunityIcons name="check" size={14} color="#fff" />
            : <Text style={current === n ? styles.stepNumActive : styles.stepNumInactive}>{n}</Text>
          }
        </View>
        {i < 2 && <View style={[styles.stepLine, current > n && styles.stepLineDone]} />}
      </React.Fragment>
    ))}
  </View>
);

const PAYMENT_STATUSES = [
  { value: 'Paid',    icon: 'check-circle-outline',  label: 'Paid',    color: '#4CAF50' },
  { value: 'Pending', icon: 'clock-outline',          label: 'Pending', color: '#FF9800' },
  { value: 'Partial', icon: 'progress-clock',         label: 'Partial', color: '#9C27B0' },
];

const FinalizeOrderScreen = ({ navigation }) => {
  const { wizard, updateWizard, saveOrder } = useOrders();

  const subtotal = wizard.products.reduce((s, p) => s + p.total, 0);
  const grand    = subtotal + (wizard.transport || 0);

  const today = () => {
    const d = new Date();
    return d.getDate() + ' ' +
      ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][d.getMonth()] +
      ' 2026';
  };

  const invoiceNo = 'INV-' + Date.now().toString().slice(-6);
  const orderNo   = '#ORD-' + Date.now().toString().slice(-4);

  const handleSave = () => {
    saveOrder();
    Alert.alert('Order Saved ✅', 'The order has been saved and added to your dashboard.', [
      { text: 'Go to Dashboard', onPress: () => navigation.popToTop() },
    ]);
  };

  const handleInvoice = () => {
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
          <Text style={styles.headerTitle}>Finalize Order</Text>
          <Text style={styles.headerStep}>Step 3 of 3</Text>
        </View>
        <TouchableOpacity style={styles.backBtn}>
          <MaterialCommunityIcons name="dots-vertical" size={24} color="#111" />
        </TouchableOpacity>
      </View>

      <StepIndicator current={3} />

      <View style={styles.progWrap}>
        <View style={[styles.progBar, { width: '100%' }]} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>

        {/* Company Card */}
        <View style={styles.companyCard}>
          <View style={styles.companyTop}>
            <View>
              <Text style={styles.companyName}>{wizard.company}</Text>
              <Text style={styles.invoiceNo}>{invoiceNo}</Text>
            </View>
            <View style={styles.companyBadge}>
              <MaterialCommunityIcons name="package-variant" size={22} color="#fff" />
            </View>
          </View>
          <View style={styles.companyDetails}>
            {[
              ['Date',     today()],
              ['Order ID', orderNo],
              ['Customer', wizard.customer],
              ['Phone',    wizard.phone],
              ['Delivery', wizard.delivery],
              wizard.driver && ['Driver', wizard.driver],
              ['Payment',  wizard.paymentMethod.charAt(0).toUpperCase() + wizard.paymentMethod.slice(1)],
            ].filter(Boolean).map(([lbl, val]) => (
              <View key={lbl} style={styles.detailRow}>
                <Text style={styles.detailLbl}>{lbl}</Text>
                <Text style={styles.detailVal} numberOfLines={2}>{val}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Items */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Ordered Items</Text>
          <Text style={styles.sectionSub}>{wizard.products.length} items</Text>
          {wizard.products.map(p => (
            <View key={p.id} style={styles.itemCard}>
              <View style={styles.itemIcon}>
                <MaterialCommunityIcons name={p.icon} size={26} color="#2563EB" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.itemName}>{p.name}</Text>
                <Text style={styles.itemSpecs}>{p.quantity} {p.unit} × {fmtINR(p.unitPrice)}</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={styles.itemQty}>Qty: {p.quantity}</Text>
                <Text style={styles.itemPrice}>{fmtINR(p.total)}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Payment Status */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment Status</Text>
          <View style={styles.statusOpts}>
            {PAYMENT_STATUSES.map(s => {
              const selected = wizard.paymentStatus === s.value;
              return (
                <TouchableOpacity
                  key={s.value}
                  style={[styles.statusOpt, selected && styles.statusOptSel]}
                  onPress={() => updateWizard('paymentStatus', s.value)}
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

        {/* Summary */}
        <View style={styles.summaryCard}>
          <View style={styles.sumRow}>
            <Text style={styles.sumLbl}>Subtotal</Text>
            <Text style={styles.sumVal}>{fmtINR(subtotal)}</Text>
          </View>
          <View style={styles.sumRow}>
            <Text style={styles.sumLbl}>Transport Cost</Text>
            <Text style={styles.sumVal}>{fmtINR(wizard.transport || 0)}</Text>
          </View>
          <View style={styles.sumDivider} />
          <View style={styles.sumRow}>
            <Text style={styles.sumTotalLbl}>Grand Total</Text>
            <Text style={styles.sumTotalVal}>{fmtINR(grand)}</Text>
          </View>
        </View>

        {/* Buttons */}
        <TouchableOpacity style={styles.invoiceBtn} onPress={handleInvoice}>
          <MaterialCommunityIcons name="file-document-outline" size={20} color="#2563EB" />
          <Text style={styles.invoiceBtnText}>Generate Invoice</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
          <MaterialCommunityIcons name="check-circle-outline" size={20} color="#fff" />
          <Text style={styles.saveBtnText}>Save Order</Text>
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
  headerCenter: { alignItems: 'center' },
  headerTitle: { fontSize: 17, fontWeight: '700', color: '#111' },
  headerStep: { fontSize: 12, color: '#999', marginTop: 2 },

  stepContainer: {
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center',
    paddingVertical: 16, backgroundColor: '#fff',
  },
  stepDot: {
    width: 30, height: 30, borderRadius: 15, backgroundColor: '#eee',
    justifyContent: 'center', alignItems: 'center',
  },
  stepActive: { backgroundColor: '#FF9800' },
  stepDone:   { backgroundColor: '#2563EB' },
  stepLine:     { width: 36, height: 2, backgroundColor: '#e0e0e0', marginHorizontal: 6 },
  stepLineDone: { backgroundColor: '#2563EB' },
  stepNumActive:   { color: '#fff', fontWeight: '700', fontSize: 13 },
  stepNumInactive: { color: '#aaa', fontWeight: '700', fontSize: 13 },

  progWrap: { height: 3, backgroundColor: '#eee' },
  progBar:  { height: 3, backgroundColor: '#FF9800' },

  content: { paddingHorizontal: 16, paddingTop: 20 },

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
  detailRow: { flexDirection: 'row', justifyContent: 'space-between' },
  detailLbl: { color: 'rgba(255,255,255,0.5)', fontSize: 13 },
  detailVal: { color: '#fff', fontSize: 13, fontWeight: '600', maxWidth: '60%', textAlign: 'right' },

  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: '#111', marginBottom: 3 },
  sectionSub:   { fontSize: 12, color: '#aaa', marginBottom: 12 },

  itemCard: {
    backgroundColor: '#fff', borderRadius: 10, padding: 14, marginBottom: 10,
    flexDirection: 'row', alignItems: 'center', gap: 12,
    elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07, shadowRadius: 3,
  },
  itemIcon: {
    width: 44, height: 44, borderRadius: 8, backgroundColor: '#f0f4ff',
    justifyContent: 'center', alignItems: 'center',
  },
  itemName:  { fontSize: 13, fontWeight: '600', color: '#111' },
  itemSpecs: { fontSize: 12, color: '#999', marginTop: 2 },
  itemQty:   { fontSize: 12, color: '#666', marginBottom: 3 },
  itemPrice: { fontSize: 13, fontWeight: '700', color: '#111' },

  statusOpts: { gap: 8, marginTop: 10 },
  statusOpt: {
    backgroundColor: '#fff', borderWidth: 1, borderColor: '#ddd', borderRadius: 9,
    padding: 13, flexDirection: 'row', alignItems: 'center', gap: 10,
    elevation: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 2,
  },
  statusOptSel: { borderColor: '#2563EB', backgroundColor: '#f0f4ff' },
  radio: {
    width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: '#ddd',
    justifyContent: 'center', alignItems: 'center',
  },
  radioSel: { borderColor: '#2563EB' },
  radioDot:  { width: 8, height: 8, borderRadius: 4, backgroundColor: '#2563EB' },
  statusLabel: { flex: 1, fontSize: 13, color: '#666', fontWeight: '500' },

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

export default FinalizeOrderScreen;