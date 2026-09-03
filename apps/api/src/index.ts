// API entry point. `npm run dev` runs this with tsx in watch mode.
// startStandaloneServer = Apollo's batteries-included HTTP server: perfect
// until you need custom routes/middleware, at which point you'd switch to
// the Express integration (a well-documented, mechanical change).
import "dotenv/config";
import { ApolloServer } from "@apollo/server";
import { startStandaloneServer } from "@apollo/server/standalone";
import { typeDefs } from "./schema.js";
import { resolvers } from "./resolvers.js";
import { buildContext, type Context } from "./context.js";

const server = new ApolloServer<Context>({ typeDefs, resolvers });

const port = Number(process.env.PORT ?? 4000);

const { url } = await startStandaloneServer(server, {
  listen: { port, host: "0.0.0.0" }, // 0.0.0.0 so your phone can reach it over LAN, not just localhost
  context: async ({ req }) => buildContext(req),
});

console.log(`🎣 OnlyFins API ready at ${url}`);
console.log(`   Open it in a browser for Apollo Sandbox (interactive query explorer).`);
