import React, { useState } from 'react';
import {
  StyleSheet, Text, View, ScrollView,
  TouchableOpacity, TextInput, Alert,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import { useOrders, DRIVERS } from '../context/OrderContext';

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

const PAYMENT_METHODS = [
  { id: 'cash',  title: 'Cash',          sub: 'Pay on delivery',  icon: 'cash' },
  { id: 'upi',   title: 'UPI',           sub: 'Instant transfer', icon: 'cellphone' },
  { id: 'bank',  title: 'Bank Transfer', sub: 'Direct payment',   icon: 'bank-transfer' },
];

const CreateCustomerScreen = ({ navigation }) => {
  const { wizard, updateWizard } = useOrders();
  const [showDriverPicker, setShowDriverPicker] = useState(false);

  const handleContinue = () => {
    if (!wizard.customer.trim()) {
      Alert.alert('Required', 'Please enter the customer name.'); return;
    }
    if (!wizard.phone.trim()) {
      Alert.alert('Required', 'Please enter the phone number.'); return;
    }
    if (!wizard.delivery.trim()) {
      Alert.alert('Required', 'Please enter the delivery place.'); return;
    }
    navigation.navigate('FinalizeOrder');
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#111" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Customer Details</Text>
          <View style={styles.headerMeta}>
            <Text style={styles.headerStep}>Step 2 of 3</Text>
            <View style={styles.savedBadge}>
              <MaterialCommunityIcons name="check" size={13} color="#4CAF50" />
              <Text style={styles.savedText}> Auto-saved</Text>
            </View>
          </View>
        </View>
        <View style={{ width: 40 }} />
      </View>

      <StepIndicator current={2} />

      <View style={styles.progWrap}>
        <View style={[styles.progBar, { width: '66%' }]} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>

        {/* Customer Name */}
        <View style={styles.section}>
          <Text style={styles.label}>Customer Name *</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter customer name"
            placeholderTextColor="#bbb"
            value={wizard.customer}
            onChangeText={v => updateWizard('customer', v)}
          />
        </View>

        {/* Phone */}
        <View style={styles.section}>
          <Text style={styles.label}>Phone Number *</Text>
          <TextInput
            style={styles.input}
            placeholder="+91 00000 00000"
            placeholderTextColor="#bbb"
            keyboardType="phone-pad"
            value={wizard.phone}
            onChangeText={v => updateWizard('phone', v)}
          />
        </View>

        {/* Delivery Place */}
        <View style={styles.section}>
          <Text style={styles.label}>Delivery Place *</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter delivery address"
            placeholderTextColor="#bbb"
            value={wizard.delivery}
            onChangeText={v => updateWizard('delivery', v)}
          />
        </View>

        {/* Transport Cost */}
        <View style={styles.section}>
          <Text style={styles.label}>Transport Cost (₹)</Text>
          <TextInput
            style={styles.input}
            placeholder="0"
            placeholderTextColor="#bbb"
            keyboardType="numeric"
            value={wizard.transport ? String(wizard.transport) : ''}
            onChangeText={v => updateWizard('transport', parseFloat(v) || 0)}
          />
        </View>

        {/* Driver */}
        <View style={styles.section}>
          <Text style={styles.label}>Driver Name</Text>
          <TouchableOpacity
            style={styles.dropdown}
            onPress={() => setShowDriverPicker(v => !v)}
          >
            <Text style={wizard.driver ? styles.dropdownText : styles.dropdownPlaceholder}>
              {wizard.driver || 'Select driver'}
            </Text>
            <MaterialCommunityIcons name="chevron-down" size={20} color="#999" />
          </TouchableOpacity>
          {showDriverPicker && (
            <View style={styles.pickerWrap}>
              <Picker
                selectedValue={wizard.driver}
                onValueChange={val => { updateWizard('driver', val); setShowDriverPicker(false); }}
              >
                <Picker.Item label="Select driver" value="" />
                {DRIVERS.map(d => <Picker.Item key={d} label={d} value={d} />)}
              </Picker>
            </View>
          )}
        </View>

        {/* Payment Method */}
        <View style={[styles.section, { marginBottom: 28 }]}>
          <Text style={styles.label}>Payment Method *</Text>
          {PAYMENT_METHODS.map(m => {
            const selected = wizard.paymentMethod === m.id;
            return (
              <TouchableOpacity
                key={m.id}
                style={[styles.payOption, selected && styles.payOptionSel]}
                onPress={() => updateWizard('paymentMethod', m.id)}
              >
                <View style={[styles.radio, selected && styles.radioSel]}>
                  {selected && <View style={styles.radioDot} />}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.payTitle}>{m.title}</Text>
                  <Text style={styles.paySub}>{m.sub}</Text>
                </View>
                <MaterialCommunityIcons
                  name={m.icon}
                  size={24}
                  color={selected ? '#2563EB' : '#ddd'}
                />
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.btnWrap}>
          <TouchableOpacity style={styles.continueBtn} onPress={handleContinue}>
            <Text style={styles.continueBtnText}>Continue to Step 3</Text>
            <MaterialCommunityIcons name="arrow-right" size={20} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.requiredNote}>All fields marked with * are required</Text>
        </View>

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
  headerMeta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  headerStep: { fontSize: 12, color: '#999' },
  savedBadge: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#f0faf5', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 12,
  },
  savedText: { fontSize: 12, color: '#4CAF50', fontWeight: '600' },

  stepContainer: {
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center',
    paddingVertical: 16, backgroundColor: '#fff',
  },
  stepDot: {
    width: 30, height: 30, borderRadius: 15, backgroundColor: '#eee',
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

  content: { paddingHorizontal: 16, paddingTop: 20 },

  section: { marginBottom: 18 },
  label: { fontSize: 12, color: '#555', fontWeight: '600', marginBottom: 8 },
  input: {
    borderWidth: 1, borderColor: '#ddd', borderRadius: 9,
    paddingHorizontal: 14, paddingVertical: 12,
    fontSize: 14, color: '#111', backgroundColor: '#fff',
  },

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

  payOption: {
    backgroundColor: '#fff', borderWidth: 1, borderColor: '#ddd',
    borderRadius: 9, padding: 14, marginBottom: 10,
    flexDirection: 'row', alignItems: 'center', gap: 12,
  },
  payOptionSel: { borderColor: '#2563EB', backgroundColor: '#f0f4ff' },
  radio: {
    width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: '#ddd',
    justifyContent: 'center', alignItems: 'center',
  },
  radioSel: { borderColor: '#2563EB' },
  radioDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#2563EB' },
  payTitle: { fontSize: 14, fontWeight: '600', color: '#111' },
  paySub: { fontSize: 12, color: '#999', marginTop: 2 },

  btnWrap: { gap: 10 },
  continueBtn: {
    backgroundColor: '#2563EB', borderRadius: 9, paddingVertical: 14,
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8,
  },
  continueBtnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  requiredNote: { fontSize: 12, color: '#aaa', textAlign: 'center' },
});

export default CreateCustomerScreen;