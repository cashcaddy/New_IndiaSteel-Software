import React from 'react';
import {
  StyleSheet, Text, View, ScrollView,
  TouchableOpacity, useWindowDimensions,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useOrders, fmtINR, fmtShort } from '../context/OrderContext';

const DashboardScreen = ({ navigation }) => {
  const { orders, stats } = useOrders();
  const { width } = useWindowDimensions();

  const StatCard = ({ title, value, color }) => (
    <View style={[styles.statCard, { backgroundColor: color }]}>
      <Text style={styles.statTitle}>{title}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );

  const statusColor = (status) => {
    if (status === 'Paid')    return '#4CAF50';
    if (status === 'Partial') return '#9C27B0';
    return '#FF9800';
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>Dashboard</Text>
            <Text style={styles.headerSubtitle}>Steel & Cement Trading</Text>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate('ProfileScreen')}>
            <MaterialCommunityIcons name="face-man-profile" size={26} color="#333" />
          </TouchableOpacity>
        </View>

        {/* Stat Cards */}
        <View style={styles.statsRow}>
          <StatCard
            title="Today Revenue"
            value={fmtShort(stats.todayRevenue)}
            color="#2563EB"
          />
          <StatCard
            title="Pending Payments"
            value={fmtShort(stats.pendingTotal)}
            color="#FF8C42"
          />
        </View>

        {/* Orders Today */}
        <View style={[styles.ordersCard, { backgroundColor: '#4CAF50' }]}>
          <Text style={styles.ordersTitle}>Orders Today</Text>
          <Text style={styles.ordersCount}>{stats.todayCount}</Text>
        </View>

        {/* Recent Orders */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Orders</Text>
            <Text style={styles.totalBadge}>{stats.totalOrders} total</Text>
          </View>

          {orders.length === 0 ? (
            <View style={styles.emptyState}>
              <MaterialCommunityIcons name="package-variant" size={48} color="#ccc" />
              <Text style={styles.emptyText}>No orders yet. Tap + to create one.</Text>
            </View>
          ) : (
            orders.slice(0, 5).map(order => (
              <TouchableOpacity
                key={order.id}
                style={styles.orderItem}
                onPress={() => navigation.navigate('OrderDetails', { order })}
              >
                <View style={styles.orderIcon}>
                  <MaterialCommunityIcons name={order.icon} size={24} color="#2563EB" />
                </View>
                <View style={styles.orderInfo}>
                  <Text style={styles.orderCompany} numberOfLines={1}>{order.company}</Text>
                  <Text style={styles.orderDetails}>{order.supplier} · {order.date}</Text>
                </View>
                <View style={styles.orderMeta}>
                  <Text style={styles.orderAmount}>{fmtINR(order.amount)}</Text>
                  <Text style={[styles.orderStatus, { color: statusColor(order.status) }]}>
                    {order.status}
                  </Text>
                </View>
              </TouchableOpacity>
            ))
          )}
        </View>

        <View style={{ height: 90 }} />
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('CreateOrder')}
      >
        <MaterialCommunityIcons name="plus" size={28} color="#fff" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f2f5',
    paddingTop: 50,
  },
  header: {
    paddingHorizontal: 20,
    marginBottom: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111',
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#999',
    marginTop: 2,
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 12,
  },
  statCard: {
    flex: 1,
    borderRadius: 12,
    padding: 18,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
  },
  statTitle: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    fontWeight: '500',
    marginBottom: 10,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '700',
    color: '#fff',
  },
  ordersCard: {
    marginHorizontal: 20,
    borderRadius: 12,
    padding: 18,
    marginBottom: 24,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
  },
  ordersTitle: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 6,
  },
  ordersCount: {
    color: '#fff',
    fontSize: 32,
    fontWeight: '700',
  },
  section: {
    paddingHorizontal: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111',
  },
  totalBadge: {
    fontSize: 12,
    color: '#aaa',
  },
  orderItem: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 14,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07,
    shadowRadius: 3,
  },
  orderIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#f0f4ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  orderInfo: {
    flex: 1,
    marginRight: 8,
  },
  orderCompany: {
    fontSize: 13,
    fontWeight: '600',
    color: '#111',
    marginBottom: 3,
  },
  orderDetails: {
    fontSize: 11,
    color: '#999',
  },
  orderMeta: {
    alignItems: 'flex-end',
  },
  orderAmount: {
    fontSize: 13,
    fontWeight: '700',
    color: '#111',
    marginBottom: 3,
  },
  orderStatus: {
    fontSize: 11,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 14,
    color: '#bbb',
    marginTop: 10,
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    bottom: 28,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#2563EB',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
  },
});

export default DashboardScreen;