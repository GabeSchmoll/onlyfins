// Login / register screen. One form, a toggle switches which mutation it fires.
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { gql } from "@apollo/client";
import { useMutation } from "@apollo/client/react"; // v4: React hooks live in /react
import { useAuth } from "@/auth";

const LOGIN = gql`
  mutation Login($email: String!, $password: String!) {
    login(email: $email, password: $password) {
      token
      user { id displayName }
    }
  }
`;

const REGISTER = gql`
  mutation Register($email: String!, $password: String!, $displayName: String!) {
    register(email: $email, password: $password, displayName: $displayName) {
      token
      user { id displayName }
    }
  }
`;

export default function LoginScreen() {
  const { signIn } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState<string | null>(null);

  const [login, { loading: loggingIn }] = useMutation(LOGIN);
  const [register, { loading: registering }] = useMutation(REGISTER);
  const busy = loggingIn || registering;

  async function submit() {
    setError(null);
    try {
      if (mode === "login") {
        const res = await login({ variables: { email, password } });
        await signIn(res.data.login.token);
      } else {
        const res = await register({ variables: { email, password, displayName } });
        await signIn(res.data.register.token);
      }
      // No manual navigation needed — the AuthGate in _layout.tsx sees the
      // token appear and redirects to the tabs.
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <Text style={styles.logo}>🎣 OnlyFins</Text>
      <Text style={styles.tagline}>Gotta catch 'em all.</Text>

      {mode === "register" && (
        <TextInput
          style={styles.input}
          placeholder="Display name"
          value={displayName}
          onChangeText={setDisplayName}
          autoCapitalize="words"
        />
      )}
      <TextInput
        style={styles.input}
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />
      <TextInput
        style={styles.input}
        placeholder="Password (8+ characters)"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      {error && <Text style={styles.error}>{error}</Text>}

      <Pressable style={styles.button} onPress={submit} disabled={busy}>
        <Text style={styles.buttonText}>
          {busy ? "..." : mode === "login" ? "Log in" : "Create account"}
        </Text>
      </Pressable>

      <Pressable onPress={() => setMode(mode === "login" ? "register" : "login")}>
        <Text style={styles.switchText}>
          {mode === "login"
            ? "New angler? Create an account"
            : "Already have an account? Log in"}
        </Text>
      </Pressable>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 24, backgroundColor: "#0b1620" },
  logo: { fontSize: 36, fontWeight: "800", textAlign: "center", color: "#e8f4fd" },
  tagline: { textAlign: "center", color: "#7fb3d3", marginBottom: 32 },
  input: {
    backgroundColor: "#16283a",
    color: "#e8f4fd",
    borderRadius: 10,
    padding: 14,
    marginBottom: 12,
  },
  button: {
    backgroundColor: "#2f81b7",
    borderRadius: 10,
    padding: 15,
    alignItems: "center",
    marginTop: 4,
  },
  buttonText: { color: "white", fontWeight: "700", fontSize: 16 },
  switchText: { color: "#7fb3d3", textAlign: "center", marginTop: 20 },
  error: { color: "#ff8a8a", marginBottom: 8, textAlign: "center" },
});
