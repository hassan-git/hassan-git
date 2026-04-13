import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SPACING } from '../constants/theme';
import DashboardScreen from '../screens/DashboardScreen';
import HobbiesScreen from '../screens/HobbiesScreen';
import UrgeScreen from '../screens/UrgeScreen';
import LeaderboardScreen from '../screens/LeaderboardScreen';

const Tab = createBottomTabNavigator();

function TabIcon({ label, icon, focused, isUrge }) {
  if (isUrge) {
    return (
      <View style={styles.urgeTabContainer}>
        <View style={[styles.urgeTabCircle, focused && styles.urgeTabCircleFocused]}>
          <Text style={styles.urgeTabIcon}>{icon}</Text>
        </View>
        <Text style={[styles.tabLabel, { color: COLORS.danger }]}>{label}</Text>
      </View>
    );
  }

  return (
    <View style={styles.tabContainer}>
      <Text style={[styles.tabIcon, focused && { color: COLORS.accent }]}>{icon}</Text>
      <Text style={[styles.tabLabel, focused && { color: COLORS.accent }]}>{label}</Text>
    </View>
  );
}

export default function AppNavigator() {
  const insets = useSafeAreaInsets();

  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: COLORS.bgCard,
            borderTopColor: COLORS.border,
            borderTopWidth: 1,
            height: 64 + insets.bottom,
            paddingBottom: insets.bottom,
            paddingTop: SPACING.sm,
          },
          tabBarShowLabel: false,
        }}
      >
        <Tab.Screen
          name="Dashboard"
          component={DashboardScreen}
          options={{
            tabBarIcon: ({ focused }) => (
              <TabIcon label="Home" icon={'\u2618'} focused={focused} />
            ),
          }}
        />
        <Tab.Screen
          name="Hobbies"
          component={HobbiesScreen}
          options={{
            tabBarIcon: ({ focused }) => (
              <TabIcon label="Hobbies" icon={'\u2605'} focused={focused} />
            ),
          }}
        />
        <Tab.Screen
          name="Urge"
          component={UrgeScreen}
          options={{
            tabBarIcon: ({ focused }) => (
              <TabIcon label="Urge" icon={'\u2665'} focused={focused} isUrge />
            ),
          }}
        />
        <Tab.Screen
          name="Leaderboard"
          component={LeaderboardScreen}
          options={{
            tabBarIcon: ({ focused }) => (
              <TabIcon label="Board" icon={'\u265A'} focused={focused} />
            ),
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  tabContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  tabIcon: {
    fontSize: 22,
    color: COLORS.textDim,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.textDim,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  urgeTabContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    marginTop: -12,
  },
  urgeTabCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: COLORS.danger,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.danger,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  urgeTabCircleFocused: {
    backgroundColor: COLORS.dangerLight,
  },
  urgeTabIcon: {
    fontSize: 24,
    color: '#fff',
  },
});
