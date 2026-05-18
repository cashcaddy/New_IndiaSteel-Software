import React from 'react';
import {
  StyleSheet, Text, View, ScrollView, TouchableOpacity,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useOrders, fmtINR } from '../context/OrderContext';

const ProfileScreen = ({ navigation }) => {
  const { orders, stats } = useOrders();

  const rows = [
    { label: 'Total Orders',    value: stats.totalOrders },
    { label: 'Paid Orders',     value: stats.paidOrders },
    { label: 'Pending Orders',  value: orders.filter(o => o.status === 'Pending').length },
    { label: 'Partial Orders',  value: orders.filter(o => o.status === 'Partial').length },
    { label: 'Total Revenue',   value: fmtINR(stats.totalRevenue) },
  ];

  return (
    <View style={styles.container}>
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#111" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Profile</Text>
        <View style={{ width: 40 }} />
      </View>
<TouchableOpacity
              style={styles.fab}
              onPress={() => navigation.navigate('CreateItem')}
            >
              <MaterialCommunityIcons name="plus" size={28} color="#fff" />
            </TouchableOpacity>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.avatarSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>RK</Text>
          </View>
          <Text style={styles.name}>Rajesh Kumar</Text>
          <Text style={styles.role}>Steel & Cement Trader · Hyderabad</Text>
        </View>

        <View style={styles.card}>
          {rows.map(({ label, value }, i) => (
            <View key={label} style={[styles.row, i < rows.length - 1 && styles.rowBorder]}>
              <Text style={styles.rowLabel}>{label}</Text>
              <Text style={styles.rowValue}>{value}</Text>
            </View>
          ))}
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
  headerTitle: { fontSize: 17, fontWeight: '700', color: '#111' },

  avatarSection: { alignItems: 'center', paddingVertical: 28 },
  avatar: {
    width: 80, height: 80, borderRadius: 40, backgroundColor: '#2563EB',
    justifyContent: 'center', alignItems: 'center', marginBottom: 12,
  },
  avatarText: { color: '#fff', fontSize: 26, fontWeight: '700' },
  name: { fontSize: 19, fontWeight: '700', color: '#111', marginBottom: 4 },
  role: { fontSize: 13, color: '#999' },

  card: {
    backgroundColor: '#fff', marginHorizontal: 16, borderRadius: 12,
    paddingHorizontal: 16, elevation: 2,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07, shadowRadius: 3,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 14 },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: '#f5f5f5' },
  rowLabel: { fontSize: 14, color: '#666' },
  rowValue: { fontSize: 14, fontWeight: '700', color: '#111' },
  fab:{
    alignSelf:'flex-end',
    backgroundColor:'#2563EB',
    width:36,
    height:36,
    borderRadius:8,
    justifyContent:'center',
    alignItems:'center',
    margin:10,
  }
});

export default ProfileScreen;