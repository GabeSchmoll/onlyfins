// temp hardcoded species data for week 2

export interface MockSpecies {
    id: string; 
    commonName: string;
    habitat: string;
    caught: Boolean;
}

export const MOCK_SPECIES: MockSpecies[] = [
    {id: "1", commonName: "Largemouth Bass", habitat: "Warm, weedy lakes and ponds", caught: true},
    {id: "2", commonName: "Walleye", habitat: "Cool, clear lakes and large rivers", caught: false},
    { id: "3", commonName: "Northern Pike", habitat: "Weedy bays and shallow lakes", caught: true },
    { id: "4", commonName: "Muskellunge", habitat: "Large, clear lakes and slow rivers", caught: false },
    { id: "5", commonName: "Yellow Perch", habitat: "Schools in lakes, including the Great Lakes", caught: true },
    { id: "6", commonName: "Bluegill", habitat: "Shallow, weedy ponds and lake edges", caught: true },
    { id: "7", commonName: "Lake Trout", habitat: "Deep, cold water of the Great Lakes", caught: false },
    { id: "8", commonName: "Brook Trout", habitat: "Cold, clean streams and spring ponds", caught: false },
    { id: "9", commonName: "Chinook Salmon", habitat: "Open Great Lakes; spawning runs up rivers", caught: false },
    {id: "10", commonName: "Smallmouth Bass", habitat: "Running water, rocky bottoms", caught: true},

]

