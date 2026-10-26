// Backpack tab: gear items + loadouts. Read-only list for now;
// creating/editing gear is an early milestone (the API mutations already exist:
// createGearItem, createLoadout).
import React from "react";
import { View, Text, SectionList, StyleSheet } from "react-native";
import { gql } from "@apollo/client";
import { useQuery } from "@apollo/client/react"; // v4: React hooks live in /react

const BACKPACK = gql`
  query Backpack {
    myLoadouts {
      id
      name
      gearItems { id type name }
    }
    myGearItems {
      id
      type
      name
    }
  }
`;

const GEAR_EMOJI: Record<string, string> = {
  ROD: "🎣",
  REEL: "🪝",
  LINE: "🧵",
  LURE: "🐛",
};

export default function BackpackScreen() {
  const { data, loading, refetch } = useQuery(BACKPACK, {
    fetchPolicy: "cache-and-network",
  });

  const sections = [
    { title: "Loadouts", data: data?.myLoadouts ?? [] },
    { title: "All Gear", data: data?.myGearItems ?? [] },
  ];

  return (
    <View style={styles.container}>
      <SectionList
        sections={sections}
        keyExtractor={(item: { id: string }) => item.id}
        onRefresh={refetch}
        refreshing={loading}
        renderSectionHeader={({ section }) => (
          <Text style={styles.header}>{section.title}</Text>
        )}
        ListEmptyComponent={
          <Text style={styles.emptySub}>Your backpack is empty.</Text>
        }
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Text style={styles.name}>
              {"type" in item ? `${GEAR_EMOJI[item.type as string] ?? ""} ` : "🎒 "}
              {item.name}
            </Text>
            {"gearItems" in item && (
              <Text style={styles.meta}>
                {(item.gearItems as { name: string }[]).map((g) => g.name).join(" · ") ||
                  "empty loadout"}
              </Text>
            )}
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0b1620" },
  header: {
    color: "#7fb3d3",
    fontWeight: "800",
    fontSize: 13,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginTop: 18,
    marginHorizontal: 14,
  },
  row: {
    backgroundColor: "#101d29",
    marginHorizontal: 12,
    marginTop: 8,
    borderRadius: 12,
    padding: 14,
  },
  name: { color: "#e8f4fd", fontWeight: "600" },
  meta: { color: "#7fb3d3", marginTop: 4, fontSize: 12 },
  emptySub: { color: "#7fb3d3", textAlign: "center", marginTop: 40 },
});
