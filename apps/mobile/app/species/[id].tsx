import { View, Text, StyleSheet } from "react-native";
import { Stack, useLocalSearchParams } from "expo-router";
import { MOCK_SPECIES } from "@/mock/species";

export default function SpeciesDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const species = MOCK_SPECIES.find((fish) => fish.id === id);

  if (!species) {
    return (
      <View style={styles.container}>
        <Text style={styles.name}>Species not found</Text>
      </View>
    );
  }

  const caught = species.caught;

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          headerShown: true,
          title: caught ? species.commonName : "???",
          headerBackTitle: "Fishdex",
          headerStyle: { backgroundColor: "#0b1620" },
          headerTintColor: "#e8f4fd",
        }}
      />
      <View style={[styles.art, !caught && styles.artUnknown]} />
      <Text style={styles.name}>{caught ? species.commonName : "???"}</Text>
      {caught && (
        <>
          <Text style={styles.label}>HABITAT</Text>
          <Text style={styles.body}>{species.habitat}</Text>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0b1620", alignItems: "center", padding: 24 },
  art: { width: 160, height: 160, borderRadius: 16, backgroundColor: "#8a9ba8", marginTop: 24, marginBottom: 20 },
  artUnknown: { backgroundColor: "#050b10" },
  name: { color: "#e8f4fd", fontSize: 26, fontWeight: "700", marginBottom: 24 },
  label: { color: "#5a7a90", fontSize: 12, fontWeight: "700", letterSpacing: 2, alignSelf: "flex-start" },
  body: { color: "#e8f4fd", fontSize: 16, marginTop: 4, alignSelf: "flex-start" },
});