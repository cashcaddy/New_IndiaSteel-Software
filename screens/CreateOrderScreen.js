import React, { useState } from 'react';
import {
  StyleSheet, Text, View, ScrollView,
  TouchableOpacity, Alert,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import { useOrders,  fmtINR } from '../context/OrderContext';

const StepIndicator = ({ current }) => (
  <View style={styles.stepContainer}>
    {[1, 2, 3].map((n, i) => (
      <React.Fragment key={n}>
        <View style={[styles.stepDot, current === n && styles.stepActive, current > n && styles.stepDone]}>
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

const CreateOrderScreen = ({ navigation }) => {
const { wizard, updateWizard, addProduct, removeProduct,
        updateQuantity, catalog, companies } = useOrders(); 
  const [showPicker, setShowPicker] = useState(false);

  const subtotal = wizard.products.reduce((s, p) => s + p.total, 0);
 const availableCatalog = catalog.filter(
  c => c.company == wizard.company &&
  !wizard.products.find(p => p.id === c.id)
);


  const handleContinue = () => {
    if (!wizard.company) {
      Alert.alert('Select Company', 'Please select a company before continuing.');
      return;
    }
    if (wizard.products.length === 0) {
      Alert.alert('Add Products', 'Please add at least one product.');
      return;
    }
    navigation.navigate('CreateCustomer');
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#111" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Create Order</Text>
          <Text style={styles.headerStep}>Step 1 of 3</Text>
        </View>
        <View style={{ width: 40 }} />
      </View>

      <StepIndicator current={1} />

    

    

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>

        {/* Company */}
        <View style={styles.section}>
          <Text style={styles.label}>Select Company *</Text>
          <TouchableOpacity
            style={styles.dropdown}
            onPress={() => setShowPicker(v => !v)}
          >
            <Text style={wizard.company ? styles.dropdownText : styles.dropdownPlaceholder}>
              {wizard.company || 'Choose a company...'}
            </Text>
            <MaterialCommunityIcons name="chevron-down" size={20} color="#999" />
          </TouchableOpacity>
          {showPicker && (
            <View style={styles.pickerWrap}>
              <Picker
                selectedValue={wizard.company}
                onValueChange={val => { updateWizard('company', val); setShowPicker(false); }}
              >
                <Picker.Item label="Choose a company..." value="" />
                {companies.map(c => <Picker.Item key={c} label={c} value={c} />)}
              </Picker>
            </View>
          )}
        </View>

        {/* Products added */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Products</Text>
            <Text style={styles.sectionBadge}>{wizard.products.length} items</Text>
          </View>

          {wizard.products.map((p, i) => (
            <View key={p.id} style={styles.productCard}>
              <View style={styles.productHeader}>
                <View style={styles.productHeaderLeft}>
                  <MaterialCommunityIcons name={p.icon} size={20} color="#2563EB" />
                  <Text style={styles.productName} numberOfLines={1}>{p.name}</Text>
                  <Text style={styles.productName} numberOfLines={1}>{p.company}</Text>

                </View>
                <TouchableOpacity onPress={() => removeProduct(i)}>
                  <MaterialCommunityIcons name="close-circle-outline" size={22} color="#ccc" />
                </TouchableOpacity>
              </View>

              <View style={styles.qtyPriceRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fieldLabel}>Qty ({p.unit})</Text>
                  <View style={styles.qtyRow}>
                    <TouchableOpacity style={styles.qtyBtn} onPress={() => updateQuantity(i, -1)}>
                      <Text style={styles.qtyBtnText}>−</Text>
                    </TouchableOpacity>
                    <Text style={styles.qtyVal}>{p.quantity}</Text>
                    <TouchableOpacity style={styles.qtyBtn} onPress={() => updateQuantity(i, 1)}>
                      <Text style={styles.qtyBtnText}>+</Text>
                    </TouchableOpacity>
                  </View>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fieldLabel}>Unit Price</Text>
                  <Text style={styles.unitPrice}>{fmtINR(p.unitPrice)}</Text>
                </View>
              </View>

              <View style={styles.lineTotalRow}>
                <Text style={styles.fieldLabel}>Line Total</Text>
                <Text style={styles.lineTotal}>{fmtINR(p.total)}</Text>
              </View>
            </View>
          ))}

          {/* Add products */}
          {availableCatalog.length > 0 && (
            <>
              <Text style={styles.addProductsLabel}>Tap to add</Text>
              {availableCatalog.map(c => (
                <TouchableOpacity
                  key={c.id}
                  style={styles.addProductItem}
                  onPress={() => addProduct(c.id)}
                >
                  <MaterialCommunityIcons name={c.icon} size={22} color="#2563EB" />
                  <View style={{ flex: 1, marginLeft: 10 }}>
                    <Text style={styles.addProductName}>{c.name}</Text>
                    <Text style={styles.addProductPrice}>{fmtINR(c.unitPrice)} / {c.unit}</Text>
                  </View>
                  <MaterialCommunityIcons name="plus-circle-outline" size={22} color="#2563EB" />
                </TouchableOpacity>
              ))}
            </>
          )}
        </View>

        {/* Subtotal */}
        {wizard.products.length > 0 && (
          <View style={styles.subtotalBar}>
            <Text style={styles.subtotalLabel}>Subtotal ({wizard.products.length} items)</Text>
            <Text style={styles.subtotalValue}>{fmtINR(subtotal)}</Text>
          </View>
        )}

        <TouchableOpacity style={styles.continueBtn} onPress={handleContinue}>
          <Text style={styles.continueBtnText}>Continue to Review</Text>
          <MaterialCommunityIcons name="arrow-right" size={20} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.requiredNote}>Select a company and at least one product</Text>
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f2f5' },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    paddingTop: 52,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  backBtn: { width: 40, height: 40, justifyContent: 'center' },
  headerCenter: { alignItems: 'center' },
  headerTitle: { fontSize: 17, fontWeight: '700', color: '#111' },
  headerStep: { fontSize: 12, color: '#999', marginTop: 2 },

  stepContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
    backgroundColor: '#fff',
  },
  stepDot: {
    width: 30, height: 30, borderRadius: 15,
    backgroundColor: '#eee',
    justifyContent: 'center', alignItems: 'center',
  },
  stepActive: { backgroundColor: '#2563EB' },
  stepDone: { backgroundColor: '#2563EB' },
  stepLine: { width: 36, height: 2, backgroundColor: '#e0e0e0', marginHorizontal: 6 },
  stepLineDone: { backgroundColor: '#2563EB' },
  stepNumActive: { color: '#fff', fontWeight: '700', fontSize: 13 },
  stepNumInactive: { color: '#aaa', fontWeight: '700', fontSize: 13 },

  progWrap: { height: 3, backgroundColor: '#eee' },
  progBar: { height: 3, backgroundColor: '#2563EB' },

  tabs: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingHorizontal: 16,
  },
  tab: { paddingVertical: 12, paddingHorizontal: 8, marginRight: 12 },
  tabActive: { borderBottomWidth: 3, borderBottomColor: '#2563EB' },
  tabText: { fontSize: 13, fontWeight: '600', color: '#2563EB' },

  content: { paddingHorizontal: 16, paddingTop: 20 },

  section: { marginBottom: 22 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: '#111' },
  sectionBadge: { fontSize: 12, color: '#aaa' },

  label: { fontSize: 12, color: '#555', fontWeight: '600', marginBottom: 8 },

  dropdown: {
    borderWidth: 1, borderColor: '#ddd', borderRadius: 9,
    paddingHorizontal: 14, paddingVertical: 13,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: '#fff',
  },
  dropdownText: { fontSize: 14, color: '#111' },
  dropdownPlaceholder: { fontSize: 14, color: '#aaa' },
  pickerWrap: {
    backgroundColor: '#fff', borderWidth: 1, borderColor: '#ddd',
    borderRadius: 9, marginTop: 4, overflow: 'hidden',
  },

  productCard: {
    backgroundColor: '#fff', borderRadius: 10, padding: 14,
    marginBottom: 12,
    elevation: 2, shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.07, shadowRadius: 3,
  },
  productHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: '#f0f0f0', marginBottom: 12,
  },
  productHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  productName: { fontSize: 13, fontWeight: '600', color: '#111', flex: 1 },

  qtyPriceRow: { flexDirection: 'row', gap: 14, marginBottom: 10 },
  fieldLabel: { fontSize: 11, color: '#999', marginBottom: 6 },
  qtyRow: {
    flexDirection: 'row', borderWidth: 1, borderColor: '#ddd',
    borderRadius: 7, overflow: 'hidden', alignItems: 'center',
    backgroundColor: '#fff',
  },
  qtyBtn: { width: 36, height: 36, justifyContent: 'center', alignItems: 'center' },
  qtyBtnText: { fontSize: 20, color: '#555' },
  qtyVal: { flex: 1, textAlign: 'center', fontSize: 14, fontWeight: '600', color: '#111' },
  unitPrice: { fontSize: 14, fontWeight: '600', color: '#111', marginTop: 4 },

  lineTotalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  lineTotal: { fontSize: 16, fontWeight: '700', color: '#2563EB' },

  addProductsLabel: { fontSize: 12, color: '#aaa', marginBottom: 8, fontWeight: '500' },
  addProductItem: {
    backgroundColor: '#fff', borderWidth: 1, borderColor: '#e0e8ff',
    borderRadius: 9, padding: 12, marginBottom: 8,
    flexDirection: 'row', alignItems: 'center',
  },
  addProductName: { fontSize: 13, fontWeight: '600', color: '#111' },
  addProductPrice: { fontSize: 12, color: '#666', marginTop: 2 },

  subtotalBar: {
    backgroundColor: '#fff', borderRadius: 9, padding: 16,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: 14,
    elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07, shadowRadius: 3,
  },
  subtotalLabel: { fontSize: 13, color: '#666' },
  subtotalValue: { fontSize: 20, fontWeight: '700', color: '#2563EB' },

  continueBtn: {
    backgroundColor: '#2563EB', borderRadius: 9, paddingVertical: 14,
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8,
  },
  continueBtnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  requiredNote: { fontSize: 12, color: '#aaa', textAlign: 'center', marginTop: 10 },
});

export default CreateOrderScreen;