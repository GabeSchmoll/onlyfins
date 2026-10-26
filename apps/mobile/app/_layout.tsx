// Root layout. With Expo Router, files in app/ ARE the navigation tree
// (like Next.js): app/login.tsx -> /login, app/(tabs)/index.tsx -> the first
// tab. This root component wraps everything in providers and acts as the
// auth gate: no token -> /login, token -> the tabs.
import React, { useEffect } from "react";
import { Stack, useRouter, useSegments } from "expo-router";
import { ApolloProvider } from "@apollo/client/react"; // v4: React bindings live in /react
import { apolloClient } from "@/apollo";
import { AuthProvider, useAuth } from "@/auth";

function AuthGate() {
  const { token, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (loading) return; // still reading SecureStore, don't redirect yet
    const onLoginScreen = segments[0] === "login";
    if (!token && !onLoginScreen) router.replace("/login");
    if (token && onLoginScreen) router.replace("/");
  }, [token, loading, segments]);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="login" />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <ApolloProvider client={apolloClient}>
      <AuthProvider>
        <AuthGate />
      </AuthProvider>
    </ApolloProvider>
  );
}
