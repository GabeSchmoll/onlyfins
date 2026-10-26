// Collection tab: the user's catches, newest first. Trophy case.
// Next milestone makes these entries rich (photo, stats, detail screen).
import React from "react";
import { View, Text, FlatList, StyleSheet } from "react-native";
import { gql } from "@apollo/client";
import { useQuery } from "@apollo/client/react"; // v4: React hooks live in /react

const MY_CATCHES = gql`
  query MyCatches {
    myCatches {
      id
      caughtAt
      bodyOfWater
      lengthIn
      weightLb
      species { id commonName }
    }
  }
`;

export default function CollectionScreen() {
  const { data, loading, refetch } = useQuery(MY_CATCHES, {
    fetchPolicy: "cache-and-network",
  });

  const catches = data?.myCatches ?? [];

  return (
    <View style={styles.container}>
      <FlatList
        data={catches}
        keyExtractor={(c: { id: string }) => c.id}
        onRefresh={refetch}
        refreshing={loading}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>🪣</Text>
            <Text style={styles.emptyText}>No catches yet.</Text>
            <Text style={styles.emptySub}>
              Log your first catch and it'll show up here — and light up your Fishdex.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Text style={styles.species}>{item.species.commonName}</Text>
            <Text style={styles.meta}>
              {new Date(item.caughtAt).toLocaleDateString()}
              {item.bodyOfWater ? ` · ${item.bodyOfWater}` : ""}
              {item.lengthIn ? ` · ${item.lengthIn}"` : ""}
              {item.weightLb ? ` · ${item.weightLb} lb` : ""}
            </Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0b1620" },
  row: {
    backgroundColor: "#101d29",
    marginHorizontal: 12,
    marginTop: 10,
    borderRadius: 12,
    padding: 14,
  },
  species: { color: "#e8f4fd", fontWeight: "700", fontSize: 15 },
  meta: { color: "#7fb3d3", marginTop: 4, fontSize: 12 },
  empty: { alignItems: "center", marginTop: 80, paddingHorizontal: 40 },
  emptyEmoji: { fontSize: 48 },
  emptyText: { color: "#e8f4fd", fontWeight: "700", fontSize: 18, marginTop: 12 },
  emptySub: { color: "#7fb3d3", textAlign: "center", marginTop: 8 },
});
