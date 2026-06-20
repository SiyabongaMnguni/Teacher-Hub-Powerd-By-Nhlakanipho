import AsyncStorage from "@react-native-async-storage/async-storage";
import { useColors } from "@/hooks/useColors";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type Step = "email" | "reset" | "done";

export default function ForgotPasswordScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();

  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleFindAccount() {
    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const usersJson = await AsyncStorage.getItem("teacherhub_users");
      const users = usersJson ? JSON.parse(usersJson) : [];
      const found = users.find(
        (u: { email: string }) =>
          u.email.toLowerCase() === email.trim().toLowerCase()
      );
      if (!found) {
        setError("No account found with that email address.");
      } else {
        setStep("reset");
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleResetPassword() {
    if (!newPassword || newPassword.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const usersJson = await AsyncStorage.getItem("teacherhub_users");
      const users = usersJson ? JSON.parse(usersJson) : [];
      const updated = users.map((u: { email: string; password: string }) =>
        u.email.toLowerCase() === email.trim().toLowerCase()
          ? { ...u, password: newPassword }
          : u
      );
      await AsyncStorage.setItem("teacherhub_users", JSON.stringify(updated));
      setStep("done");
    } catch {
      setError("Failed to reset password. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const inputStyle = [
    styles.input,
    { borderColor: colors.border, color: colors.text, backgroundColor: colors.card },
  ];

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        style={{ flex: 1, backgroundColor: colors.background }}
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
      >
        <LinearGradient
          colors={["#1D4ED8", "#3B82F6"]}
          style={[styles.heroSection, { paddingTop: insets.top + 32 }]}
        >
          <View style={styles.iconCircle}>
            <Feather name="lock" size={28} color="#fff" />
          </View>
          <Text style={styles.heroTitle}>Reset Password</Text>
          <Text style={styles.heroSub}>We'll help you get back in</Text>
        </LinearGradient>

        <View style={[styles.card, { backgroundColor: colors.background }]}>
          {step === "email" && (
            <>
              <Text style={[styles.heading, { color: colors.text }]}>
                Find your account
              </Text>
              <Text style={[styles.subheading, { color: colors.mutedForeground }]}>
                Enter the email you used to register
              </Text>

              {error ? (
                <View style={[styles.errorBox, { backgroundColor: "#FEF2F2", borderColor: "#FECACA" }]}>
                  <Feather name="alert-circle" size={14} color="#EF4444" />
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              ) : null}

              <Text style={[styles.label, { color: colors.text }]}>Email Address</Text>
              <TextInput
                style={inputStyle}
                placeholder="your@email.com"
                placeholderTextColor={colors.mutedForeground}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoFocus
              />

              <Pressable
                style={({ pressed }) => [
                  styles.primaryBtn,
                  { backgroundColor: "#2563EB", opacity: pressed || loading ? 0.85 : 1 },
                ]}
                onPress={handleFindAccount}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.primaryBtnText}>Find Account</Text>
                )}
              </Pressable>

              <Pressable style={styles.backLink} onPress={() => router.back()}>
                <Feather name="arrow-left" size={14} color={colors.mutedForeground} />
                <Text style={[styles.backLinkText, { color: colors.mutedForeground }]}>
                  Back to Sign In
                </Text>
              </Pressable>
            </>
          )}

          {step === "reset" && (
            <>
              <View style={[styles.foundBadge, { backgroundColor: "#F0FDF4", borderColor: "#86EFAC" }]}>
                <Feather name="check-circle" size={16} color="#16A34A" />
                <Text style={[styles.foundText, { color: "#15803D" }]}>
                  Account found for {email}
                </Text>
              </View>

              <Text style={[styles.heading, { color: colors.text }]}>
                Set new password
              </Text>
              <Text style={[styles.subheading, { color: colors.mutedForeground }]}>
                Choose a strong password you'll remember
              </Text>

              {error ? (
                <View style={[styles.errorBox, { backgroundColor: "#FEF2F2", borderColor: "#FECACA" }]}>
                  <Feather name="alert-circle" size={14} color="#EF4444" />
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              ) : null}

              <Text style={[styles.label, { color: colors.text }]}>New Password</Text>
              <View style={[styles.passWrapper, { borderColor: colors.border, backgroundColor: colors.card }]}>
                <TextInput
                  style={[styles.passInput, { color: colors.text }]}
                  placeholder="At least 6 characters"
                  placeholderTextColor={colors.mutedForeground}
                  value={newPassword}
                  onChangeText={setNewPassword}
                  secureTextEntry={!showNew}
                  autoCapitalize="none"
                />
                <Pressable onPress={() => setShowNew(!showNew)} style={styles.eyeBtn}>
                  <Feather name={showNew ? "eye-off" : "eye"} size={18} color={colors.mutedForeground} />
                </Pressable>
              </View>

              <Text style={[styles.label, { color: colors.text }]}>Confirm Password</Text>
              <View style={[styles.passWrapper, { borderColor: colors.border, backgroundColor: colors.card }]}>
                <TextInput
                  style={[styles.passInput, { color: colors.text }]}
                  placeholder="Repeat your password"
                  placeholderTextColor={colors.mutedForeground}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry={!showConfirm}
                  autoCapitalize="none"
                />
                <Pressable onPress={() => setShowConfirm(!showConfirm)} style={styles.eyeBtn}>
                  <Feather
                    name={showConfirm ? "eye-off" : "eye"}
                    size={18}
                    color={colors.mutedForeground}
                  />
                </Pressable>
              </View>

              <Pressable
                style={({ pressed }) => [
                  styles.primaryBtn,
                  { backgroundColor: "#2563EB", opacity: pressed || loading ? 0.85 : 1 },
                ]}
                onPress={handleResetPassword}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.primaryBtnText}>Reset Password</Text>
                )}
              </Pressable>
            </>
          )}

          {step === "done" && (
            <View style={styles.doneContainer}>
              <View style={styles.doneIcon}>
                <Feather name="check-circle" size={48} color="#16A34A" />
              </View>
              <Text style={[styles.doneTitle, { color: colors.text }]}>
                Password Reset!
              </Text>
              <Text style={[styles.doneSub, { color: colors.mutedForeground }]}>
                Your password has been updated. You can now sign in with your new password.
              </Text>
              <Pressable
                style={[styles.primaryBtn, { backgroundColor: "#2563EB" }]}
                onPress={() => router.replace("/login")}
              >
                <Text style={styles.primaryBtnText}>Sign In Now</Text>
              </Pressable>
            </View>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  heroSection: {
    alignItems: "center",
    paddingBottom: 36,
    paddingHorizontal: 24,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  heroTitle: { fontSize: 24, fontFamily: "Inter_700Bold", color: "#fff", marginBottom: 6 },
  heroSub: { fontSize: 14, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.85)" },
  card: {
    flex: 1,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -20,
    padding: 24,
    paddingTop: 32,
  },
  foundBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 20,
  },
  foundText: { fontSize: 13, fontFamily: "Inter_500Medium", flex: 1 },
  heading: { fontSize: 22, fontFamily: "Inter_700Bold", marginBottom: 4 },
  subheading: { fontSize: 14, fontFamily: "Inter_400Regular", marginBottom: 24 },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 16,
  },
  errorText: { fontSize: 13, fontFamily: "Inter_400Regular", color: "#EF4444", flex: 1 },
  label: { fontSize: 14, fontFamily: "Inter_500Medium", marginBottom: 6, marginTop: 4 },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    marginBottom: 20,
  },
  passWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 12,
    marginBottom: 16,
  },
  passInput: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
  },
  eyeBtn: { paddingHorizontal: 14 },
  primaryBtn: {
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 8,
    marginBottom: 16,
  },
  primaryBtnText: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: "#fff" },
  backLink: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 8,
  },
  backLinkText: { fontSize: 14, fontFamily: "Inter_400Regular" },
  doneContainer: { alignItems: "center", paddingTop: 24, gap: 12 },
  doneIcon: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: "#F0FDF4",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  doneTitle: { fontSize: 24, fontFamily: "Inter_700Bold" },
  doneSub: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 8,
  },
});
