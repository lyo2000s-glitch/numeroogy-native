import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import type { ColorValue } from 'react-native';
import { C } from '../../constants/colors';

const icon = (label: string) => ({ color }: { color: ColorValue }) => (
  <Text style={{ fontSize: 20, color: color as string }}>{label}</Text>
);

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: C.card,
          borderTopColor: C.border,
          height: 80,
          paddingBottom: 20,
        },
        tabBarActiveTintColor: C.purple,
        tabBarInactiveTintColor: C.gray500,
        tabBarLabelStyle: { fontSize: 10, fontWeight: '500' },
      }}
    >
      <Tabs.Screen name="home" options={{ title: 'Home', tabBarIcon: icon('⌂') }} />
      <Tabs.Screen name="friends" options={{ title: 'Friends', tabBarIcon: icon('♡') }} />
      <Tabs.Screen name="orbit" options={{ title: 'Orbit', tabBarIcon: icon('◌') }} />
      <Tabs.Screen name="chart" options={{ title: 'Chart', tabBarIcon: icon('◎') }} />
      <Tabs.Screen name="daily" options={{ title: 'Daily', tabBarIcon: icon('✦') }} />
    </Tabs>
  );
}
