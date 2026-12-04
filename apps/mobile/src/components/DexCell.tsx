import { View, Text, StyleSheet, Pressable } from 'react-native';
import type { MockSpecies } from "@/mock/species";

interface DexCellProps {
    species: MockSpecies;
    onPress: () => void;
}

export function DexCell({ species, onPress }: DexCellProps) {
    const caught = species.caught;

    return (
        <Pressable style={[style.cell, caught ? style.cellCaught : style.cellUnknown]} onPress={onPress}>
            <View style={[style.art, !caught && style.artUnknown]} />
            <Text style={[style.name, !caught && style.nameUnknown]}>  
                {caught ? species.commonName : "???"}
            </Text>
        </Pressable>
    );
}

const style = StyleSheet.create({
    cell: { width: "31.33%", marginHorizontal: "1%", marginVertical: 6, padding: 10, minHeight: 110, borderRadius: 10, alignItems: "center" },
    cellCaught: { backgroundColor: "#16324a", borderWidth: 1, borderColor: "#2f81b7" },
    cellUnknown: { backgroundColor: "#101d29" },
    art: { width: 56, height: 56, borderRadius: 8, backgroundColor: "#8a9ba8", marginBottom: 6 },
    artUnknown: { backgroundColor: "#050b10" },
    name: { color: "#e8f4fd", fontSize: 12, textAlign: "center", fontWeight: "600" },
    nameUnknown: { color: "#3d5568", letterSpacing: 2 },
})