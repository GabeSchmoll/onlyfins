import { View, Text, StyleSheet, FlatList } from "react-native";
import { MOCK_SPECIES } from "@/mock/species";
import { DexCell } from "@/components/DexCell";
import { router } from "expo-router";

export default function FishdexScreen() {
  const species = MOCK_SPECIES;

  const caughtCount = species.filter((fish) => fish.caught).length;
  const totalCount = species.length;

  return (
    <View style={styles.container}>
      <Text style={styles.progress}> 
        {caughtCount} / {totalCount} caught
      </Text>
      <FlatList
        data={species}
        keyExtractor={(fish) => fish.id}
        numColumns={3}
        renderItem={({ item }) => <DexCell species={item} onPress={() => router.push(`/species/${item.id}`)} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0b1620", paddingTop: 60 },
  progress: { color: "#7fb3d3", fontWeight: "700", fontSize: 16, textAlign: "center", marginBottom: 8 },
});