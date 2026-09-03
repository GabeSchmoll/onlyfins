// Resolvers: one function per schema field that isn't a plain property.
// Signature: (parent, args, context) => value.
//   parent  = the object the field sits on (e.g. a Species row for Species.caughtByMe)
//   args    = the field's arguments from the query
//   context = per-request state, i.e. the logged-in user (context.ts)
// Kept thin — anything resembling business logic should become a plain,
// testable function as it grows.
import { GraphQLError } from "graphql";
import { prisma } from "./db.js";
import { hashPassword, verifyPassword, signToken } from "./auth.js";
import { requireUser, type Context } from "./context.js";
import type { Species, GearType } from "./generated/prisma/client.js";

interface LogCatchInput {
  speciesId: string;
  photoUrl: string;
  nickname?: string | null;
  lengthIn?: number | null;
  weightLb?: number | null;
  bodyOfWater?: string | null;
  notes?: string | null;
  loadoutId?: string | null;
  gearItemIds?: string[] | null;
}

export const resolvers = {
  Query: {
    me: (_p: unknown, _a: unknown, ctx: Context) => ctx.user,

    species: (_p: unknown, args: { region: string }) =>
      prisma.species.findMany({
        where: { region: args.region },
        orderBy: { commonName: "asc" },
      }),

    dexProgress: async (_p: unknown, args: { region: string }, ctx: Context) => {
      const user = requireUser(ctx);
      const totalCount = await prisma.species.count({ where: { region: args.region } });
      // "How many distinct species has this user caught?" — dex state is
      // always DERIVED from catches, never stored.
      const caught = await prisma.catch.findMany({
        where: { userId: user.id, species: { region: args.region } },
        distinct: ["speciesId"],
        select: { speciesId: true },
      });
      return { caughtCount: caught.length, totalCount };
    },

    myCatches: (_p: unknown, _a: unknown, ctx: Context) => {
      const user = requireUser(ctx);
      return prisma.catch.findMany({
        where: { userId: user.id },
        orderBy: { caughtAt: "desc" },
      });
    },

    myGearItems: (_p: unknown, _a: unknown, ctx: Context) => {
      const user = requireUser(ctx);
      return prisma.gearItem.findMany({ where: { userId: user.id } });
    },

    myLoadouts: (_p: unknown, _a: unknown, ctx: Context) => {
      const user = requireUser(ctx);
      return prisma.loadout.findMany({ where: { userId: user.id } });
    },
  },

  Mutation: {
    register: async (
      _p: unknown,
      args: { email: string; password: string; displayName: string }
    ) => {
      const email = args.email.trim().toLowerCase();
      if (args.password.length < 8) {
        throw new GraphQLError("Password must be at least 8 characters");
      }
      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing) throw new GraphQLError("An account with that email already exists");

      const user = await prisma.user.create({
        data: {
          email,
          passwordHash: await hashPassword(args.password),
          displayName: args.displayName.trim(),
        },
      });
      return { token: signToken(user.id), user };
    },

    login: async (_p: unknown, args: { email: string; password: string }) => {
      const user = await prisma.user.findUnique({
        where: { email: args.email.trim().toLowerCase() },
      });
      // Same error for "no such user" and "wrong password" — don't leak
      // which emails have accounts.
      if (!user || !(await verifyPassword(args.password, user.passwordHash))) {
        throw new GraphQLError("Invalid email or password");
      }
      return { token: signToken(user.id), user };
    },

    logCatch: async (_p: unknown, args: { input: LogCatchInput }, ctx: Context) => {
      const user = requireUser(ctx);
      const { speciesId, gearItemIds, loadoutId, ...rest } = args.input;

      const species = await prisma.species.findUnique({ where: { id: speciesId } });
      if (!species) throw new GraphQLError("Unknown species");

      return prisma.catch.create({
        data: {
          ...rest,
          userId: user.id,
          speciesId,
          loadoutId: loadoutId ?? null,
          gearItems: gearItemIds?.length
            ? { connect: gearItemIds.map((id) => ({ id })) }
            : undefined,
        },
      });
    },

    createGearItem: (
      _p: unknown,
      args: { type: GearType; name: string; notes?: string | null },
      ctx: Context
    ) => {
      const user = requireUser(ctx);
      return prisma.gearItem.create({
        data: { userId: user.id, type: args.type, name: args.name, notes: args.notes },
      });
    },

    createLoadout: (
      _p: unknown,
      args: { name: string; gearItemIds: string[] },
      ctx: Context
    ) => {
      const user = requireUser(ctx);
      return prisma.loadout.create({
        data: {
          userId: user.id,
          name: args.name,
          gearItems: { connect: args.gearItemIds.map((id) => ({ id })) },
        },
      });
    },
  },

  // Field resolvers: run for fields Prisma rows don't already carry.
  Species: {
    caughtByMe: async (parent: Species, _a: unknown, ctx: Context) => {
      if (!ctx.user) return false;
      const count = await prisma.catch.count({
        where: { userId: ctx.user.id, speciesId: parent.id },
      });
      return count > 0;
    },
  },

  Catch: {
    species: (parent: { speciesId: string }) =>
      prisma.species.findUnique({ where: { id: parent.speciesId } }),
    loadout: (parent: { loadoutId: string | null }) =>
      parent.loadoutId
        ? prisma.loadout.findUnique({ where: { id: parent.loadoutId } })
        : null,
    gearItems: (parent: { id: string }) =>
      prisma.catch.findUnique({ where: { id: parent.id } }).gearItems(),
    caughtAt: (parent: { caughtAt: Date }) => parent.caughtAt.toISOString(),
  },

  Loadout: {
    gearItems: (parent: { id: string }) =>
      prisma.loadout.findUnique({ where: { id: parent.id } }).gearItems(),
  },
};
