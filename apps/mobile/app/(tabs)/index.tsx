// The Fishdex — the core screen. A grid of every Michigan species:
// uncaught  -> dark silhouette card, name hidden ("???"), Pokemon-style
// caught    -> full color, name revealed
import React from "react";
import { View, Text, FlatList, StyleSheet, ActivityIndicator } from "react-native";
import { gql } from "@apollo/client";
import { useQuery } from "@apollo/client/react"; // v4: React hooks live in /react

const FISHDEX = gql`
  query Fishdex {
    species(region: "michigan") {
      id
      commonName
      caughtByMe
    }
    dexProgress(region: "michigan") {
      caughtCount
      totalCount
    }
  }
`;

interface SpeciesEntry {
  id: string;
  commonName: string;
  caughtByMe: boolean;
}

function DexCard({ entry, number }: { entry: SpeciesEntry; number: number }) {
  const caught = entry.caughtByMe;
  return (
    <View style={[styles.card, caught ? styles.cardCaught : styles.cardUnknown]}>
      <Text style={styles.dexNumber}>#{String(number).padStart(3, "0")}</Text>
      {/* Stand-in for real silhouette/full art: dimmed vs full-color emoji */}
      <Text style={[styles.fish, !caught && styles.fishSilhouette]}>🐟</Text>
      <Text style={[styles.name, !caught && styles.nameUnknown]} numberOfLines={2}>
        {caught ? entry.commonName : "???"}
      </Text>
    </View>
  );
}

export default function FishdexScreen() {
  const { data, loading, error, refetch } = useQuery(FISHDEX, {
    fetchPolicy: "cache-and-network", // show cached dex instantly, refresh in background
  });

  if (loading && !data) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2f81b7" />
      </View>
    );
  }
  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Couldn't load the Fishdex.</Text>
        <Text style={styles.errorDetail}>{error.message}</Text>
      </View>
    );
  }

  const progress = data.dexProgress;

  return (
    <View style={styles.container}>
      <View style={styles.progressBar}>
        <Text style={styles.progressText}>
          {progress.caughtCount} / {progress.totalCount} caught
        </Text>
      </View>
      <FlatList
        data={data.species as SpeciesEntry[]}
        keyExtractor={(s) => s.id}
        numColumns={3}
        onRefresh={refetch}
        refreshing={loading}
        contentContainerStyle={styles.grid}
        renderItem={({ item, index }) => <DexCard entry={item} number={index + 1} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0b1620" },
  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#0b1620" },
  progressBar: { padding: 12, alignItems: "center" },
  progressText: { color: "#7fb3d3", fontWeight: "700", fontSize: 16 },
  grid: { paddingHorizontal: 8, paddingBottom: 24 },
  card: {
    flex: 1 / 3,
    margin: 6,
    borderRadius: 12,
    alignItems: "center",
    padding: 10,
    minHeight: 110,
  },
  cardUnknown: { backgroundColor: "#101d29" },
  cardCaught: { backgroundColor: "#16324a", borderWidth: 1, borderColor: "#2f81b7" },
  dexNumber: { color: "#5a7a90", fontSize: 10, alignSelf: "flex-start" },
  fish: { fontSize: 34, marginVertical: 4 },
  fishSilhouette: { opacity: 0.25 }, // the "blacked-out sprite" effect
  name: { color: "#e8f4fd", fontSize: 11, textAlign: "center", fontWeight: "600" },
  nameUnknown: { color: "#3d5568", letterSpacing: 2 },
  errorText: { color: "#ff8a8a", fontWeight: "700" },
  errorDetail: { color: "#7fb3d3", marginTop: 8, textAlign: "center", paddingHorizontal: 24 },
});
