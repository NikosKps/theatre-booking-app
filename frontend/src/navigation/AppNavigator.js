import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text, ActivityIndicator, View } from 'react-native';
import { useAuth } from '../context/AuthContext';

// Screens
import LoginScreen       from '../screens/LoginScreen';
import RegisterScreen    from '../screens/RegisterScreen';
import TheatresScreen    from '../screens/TheatresScreen';
import ShowsScreen       from '../screens/ShowsScreen';
import ShowDetailScreen  from '../screens/ShowDetailScreen';
import SeatsScreen       from '../screens/SeatsScreen';
import ReservationsScreen from '../screens/ReservationsScreen';
import ProfileScreen     from '../screens/ProfileScreen';

const Stack = createNativeStackNavigator();
const Tab   = createBottomTabNavigator();

// ─── Tab Navigator (μετά σύνδεση) ────────────────
function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: '#8B5CF6',
        tabBarStyle: { backgroundColor: '#fff', borderTopColor: '#e5e7eb' },
        headerStyle: { backgroundColor: '#8B5CF6' },
        headerTintColor: '#fff',
      }}
    >
      <Tab.Screen
        name="Theatres"
        component={TheatresScreen}
        options={{ title: 'Θέατρα', tabBarLabel: 'Θέατρα', tabBarIcon: () => <Text>🎭</Text> }}
      />
      <Tab.Screen
        name="Reservations"
        component={ReservationsScreen}
        options={{ title: 'Κρατήσεις μου', tabBarLabel: 'Κρατήσεις', tabBarIcon: () => <Text>🎟️</Text> }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ title: 'Προφίλ', tabBarLabel: 'Προφίλ', tabBarIcon: () => <Text>👤</Text> }}
      />
    </Tab.Navigator>
  );
}

// ─── Root Navigator ───────────────────────────────
export default function AppNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#8B5CF6" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          // Authenticated screens
          <>
            <Stack.Screen name="Main"       component={MainTabs} />
            <Stack.Screen name="Shows"      component={ShowsScreen}
              options={{ headerShown: true, title: 'Παραστάσεις', headerTintColor: '#8B5CF6' }}
            />
            <Stack.Screen name="ShowDetail" component={ShowDetailScreen}
              options={{ headerShown: true, title: 'Λεπτομέρειες', headerTintColor: '#8B5CF6' }}
            />
            <Stack.Screen name="Seats"      component={SeatsScreen}
              options={{ headerShown: true, title: 'Επιλογή Θέσεων', headerTintColor: '#8B5CF6' }}
            />
          </>
        ) : (
          // Auth screens
          <>
            <Stack.Screen name="Login"    component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
