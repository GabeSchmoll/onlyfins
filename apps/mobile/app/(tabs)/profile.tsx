// Profile tab: who's logged in + sign out. Grows into settings later.
import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { gql } from "@apollo/client";
import { useQuery } from "@apollo/client/react"; // v4: React hooks live in /react
import { useAuth } from "@/auth";

const ME = gql`
  query Me {
    me { id email displayName }
  }
`;

export default function ProfileScreen() {
  const { signOut } = useAuth();
  const { data } = useQuery(ME);

  return (
    <View style={styles.container}>
      <Text style={styles.avatar}>🧑‍🎣</Text>
      <Text style={styles.name}>{data?.me?.displayName ?? "..."}</Text>
      <Text style={styles.email}>{data?.me?.email ?? ""}</Text>

      <Pressable style={styles.button} onPress={signOut}>
        <Text style={styles.buttonText}>Sign out</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0b1620", alignItems: "center", paddingTop: 60 },
  avatar: { fontSize: 64 },
  name: { color: "#e8f4fd", fontSize: 22, fontWeight: "800", marginTop: 12 },
  email: { color: "#7fb3d3", marginTop: 4 },
  button: {
    marginTop: 40,
    backgroundColor: "#16283a",
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 10,
  },
  buttonText: { color: "#ff8a8a", fontWeight: "700" },
});
