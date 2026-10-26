// Apollo Client: talks GraphQL to the API and keeps a normalized cache, so
// when you log a catch, every screen showing that species updates for free.
import { ApolloClient, InMemoryCache, HttpLink } from "@apollo/client";
import { SetContextLink } from "@apollo/client/link/context";
import { getStoredToken } from "./auth";

// See apps/mobile/.env.example for what this should be per test setup.
const API_URL =
  process.env.EXPO_PUBLIC_API_URL ?? "http://10.0.2.2:4000/graphql";

const httpLink = new HttpLink({ uri: API_URL });

// A "link" is middleware for outgoing requests. This one attaches the JWT
// (if we have one) as an Authorization header on every request.
// Apollo Client 4: SetContextLink replaces the deprecated setContext(), and its
// callback takes (prevContext, operation) — the reverse of the old order.
const authLink = new SetContextLink(async ({ headers }) => {
  const token = await getStoredToken();
  return {
    headers: {
      ...headers,
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
  };
});

export const apolloClient = new ApolloClient({
  link: authLink.concat(httpLink),
  cache: new InMemoryCache(),
});
