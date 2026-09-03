// The GraphQL schema, written "schema-first" in SDL (Schema Definition
// Language). This is the API's contract: the mobile app can request any shape
// of this graph and nothing else. Resolvers (resolvers.ts) fill in each field.
export const typeDefs = /* GraphQL */ `
  type User {
    id: ID!
    email: String!
    displayName: String!
  }

  "Returned by register/login: the JWT the client must store and send back."
  type AuthPayload {
    token: String!
    user: User!
  }

  type Species {
    id: ID!
    commonName: String!
    scientificName: String!
    region: String!
    habitat: String!
    description: String
    imageUrl: String
    "Derived per-user: true iff the logged-in user has >= 1 catch of this species."
    caughtByMe: Boolean!
  }

  type DexProgress {
    caughtCount: Int!
    totalCount: Int!
  }

  type Catch {
    id: ID!
    species: Species!
    photoUrl: String!
    nickname: String
    lengthIn: Float
    weightLb: Float
    bodyOfWater: String
    notes: String
    caughtAt: String!
    loadout: Loadout
    gearItems: [GearItem!]!
  }

  enum GearType {
    ROD
    REEL
    LINE
    LURE
  }

  type GearItem {
    id: ID!
    type: GearType!
    name: String!
    notes: String
  }

  type Loadout {
    id: ID!
    name: String!
    gearItems: [GearItem!]!
  }

  type Query {
    "The logged-in user, or null if the token is missing/invalid."
    me: User

    "The Fishdex: all species in a region, with per-user caught status."
    species(region: String! = "michigan"): [Species!]!

    dexProgress(region: String! = "michigan"): DexProgress!

    "The Collections tab: the user's catches, newest first."
    myCatches: [Catch!]!

    "The Backpack tab."
    myGearItems: [GearItem!]!
    myLoadouts: [Loadout!]!
  }

  input LogCatchInput {
    speciesId: ID!
    "For now: a device-local file URI. Real photo upload/storage is a later milestone."
    photoUrl: String!
    nickname: String
    lengthIn: Float
    weightLb: Float
    bodyOfWater: String
    notes: String
    loadoutId: ID
    gearItemIds: [ID!]
  }

  type Mutation {
    register(email: String!, password: String!, displayName: String!): AuthPayload!
    login(email: String!, password: String!): AuthPayload!

    logCatch(input: LogCatchInput!): Catch!

    createGearItem(type: GearType!, name: String!, notes: String): GearItem!
    createLoadout(name: String!, gearItemIds: [ID!]!): Loadout!
  }
`;
