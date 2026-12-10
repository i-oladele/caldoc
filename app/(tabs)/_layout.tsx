import { Tabs } from 'expo-router';

import BookmarkFilled from '@/assets/svg/Bookmark_filled.svg';
import Home from '@/assets/svg/Home.svg';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#3D50B5',
        tabBarInactiveTintColor: '#7A7A7A',
        tabBarStyle: { borderTopColor: 'rgba(0, 0, 0, 0.1)' },
        tabBarLabelStyle: { fontFamily: 'DMSans_500Medium' },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }: { color: string }) => <Home width={24} height={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="favorites"
        options={{
          title: 'Favorites',
          tabBarIcon: ({ color }: { color: string }) => <BookmarkFilled width={24} height={24} color={color} />,
        }}
      />
    </Tabs>
  );
}
