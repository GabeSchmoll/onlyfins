// The bottom tab bar. Each Screen name maps to a file in this folder.
// (Using emoji as icons for now — swap for lucide/expo-vector-icons later.)
import React from "react";
import { Text } from "react-native";
import { Tabs } from "expo-router";

function EmojiIcon({ emoji }: { emoji: string }) {
  return <Text style={{ fontSize: 20 }}>{emoji}</Text>;
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: "#0b1620" },
        headerTintColor: "#e8f4fd",
        tabBarStyle: { backgroundColor: "#0b1620", borderTopColor: "#16283a" },
        tabBarActiveTintColor: "#2f81b7",
        tabBarInactiveTintColor: "#5a7a90",
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: "Fishdex", tabBarIcon: () => <EmojiIcon emoji="📖" /> }}
      />
      <Tabs.Screen
        name="collection"
        options={{ title: "Collection", tabBarIcon: () => <EmojiIcon emoji="🏆" /> }}
      />
      <Tabs.Screen
        name="backpack"
        options={{ title: "Backpack", tabBarIcon: () => <EmojiIcon emoji="🎒" /> }}
      />
      <Tabs.Screen
        name="profile"
        options={{ title: "Profile", tabBarIcon: () => <EmojiIcon emoji="👤" /> }}
      />
    </Tabs>
  );
}
