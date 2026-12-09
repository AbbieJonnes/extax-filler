import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function TabLayout() {
  return (
    <Tabs screenOptions={{ 
      tabBarActiveTintColor: '#C8102E',
      tabBarInactiveTintColor: '#888',
      headerShown: false 
    }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Returns',
          tabBarIcon: ({ color }) => <Ionicons name="list" size={24} color={color as string} />,
        }}
      />
      <Tabs.Screen
        name="create"
        options={{
          title: 'New Return',
          tabBarIcon: ({ color }) => <Ionicons name="add-circle" size={24} color={color as string} />,
        }}
      />
    </Tabs>
  );
}