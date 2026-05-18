import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { OrderProvider } from './context/OrderContext';

import DashboardScreen     from './screens/DashboardScreen';
import CreateOrderScreen   from './screens/CreateOrderScreen';
import CreateCustomerScreen from './screens/CreateCustomerScreen';
import FinalizeOrderScreen from './screens/FinalizeOrderScreen';
import ProfileScreen       from './screens/ProfileScreen';
import CreateItem from './screens/CreateItem';
import OrderDetails from './screens/OrderDetails';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <OrderProvider>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Dashboard"      component={DashboardScreen} />
          <Stack.Screen name="CreateOrder"    component={CreateOrderScreen} />
          <Stack.Screen name="CreateCustomer" component={CreateCustomerScreen} />
          <Stack.Screen name="FinalizeOrder"  component={FinalizeOrderScreen} />
          <Stack.Screen name="ProfileScreen"  component={ProfileScreen} />
          <Stack.Screen name="CreateItem"  component={CreateItem} />
          <Stack.Screen name="OrderDetails"  component={OrderDetails} />
        </Stack.Navigator>
      </NavigationContainer>
    </OrderProvider>
  );
}