import { useAuth } from "@/context/AuthContext";
import { useColors } from "@/hooks/useColors";
import { Feather } from "@expo/vector-icons";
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

export default function RegisterScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { register } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [school, setSchool] = useState("");
  const [province, setProvince] = useState("");
  const [grade, setGrade] = useState("");
  const [subject, setSubject] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleRegister() {
    if (!name.trim() || !email.trim() || !password || !school.trim() || !province.trim() || !grade.trim() || !subject.trim()) {
      setError("Please fill in all fields.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setLoading(true);
    setError("");
    const err = await register({ name: name.trim(), email: email.trim(), password, school: school.trim(), province: province.trim(), grade: grade.trim(), subject: subject.trim() });
    setLoading(false);
    if (err) {
      setError(err);
    } else {
      router.replace("/(tabs)/feed");
    }
  }

  const inputStyle = [styles.input, { borderColor: colors.border, color: colors.text, backgroundColor: colors.card }];

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView
        style={{ flex: 1, backgroundColor: colors.background }}
        contentContainerStyle={[styles.container, { paddingBottom: insets.bottom + 40 }]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={[styles.topBar, { paddingTop: Platform.OS === "web" ? 67 : 0 }]}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Feather name="arrow-left" size={22} color={colors.text} />
          </Pressable>
        </View>

        <Text style={[styles.heading, { color: colors.text }]}>Join TeacherHub</Text>
        <Text style={[styles.subheading, { color: colors.mutedForeground }]}>
          Create your account and start sharing
        </Text>

        {error ? (
          <View style={[styles.errorBox, { backgroundColor: "#FEF2F2", borderColor: "#FECACA" }]}>
            <Feather name="alert-circle" size={14} color="#EF4444" />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <Text style={[styles.sectionTitle, { color: colors.text }]}>Personal Info</Text>

        <Text style={[styles.label, { color: colors.text }]}>Full Name</Text>
        <TextInput style={inputStyle} placeholder="e.g. Thandi Mokoena" placeholderTextColor={colors.mutedForeground} value={name} onChangeText={setName} autoCapitalize="words" />

        <Text style={[styles.label, { color: colors.text }]}>Email Address</Text>
        <TextInput style={inputStyle} placeholder="your@email.com" placeholderTextColor={colors.mutedForeground} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />

        <Text style={[styles.label, { color: colors.text }]}>Password</Text>
        <View style={[styles.passWrapper, { borderColor: colors.border, backgroundColor: colors.card }]}>
          <TextInput
            style={[styles.passInput, { color: colors.text }]}
            placeholder="At least 6 characters"
            placeholderTextColor={colors.mutedForeground}
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPass}
            autoCapitalize="none"
          />
          <Pressable onPress={() => setShowPass(!showPass)} style={styles.eyeBtn}>
            <Feather name={showPass ? "eye-off" : "eye"} size={18} color={colors.mutedForeground} />
          </Pressable>
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>School Info</Text>

        <Text style={[styles.label, { color: colors.text }]}>School Name</Text>
        <TextInput style={inputStyle} placeholder="e.g. Westville High School" placeholderTextColor={colors.mutedForeground} value={school} onChangeText={setSchool} autoCapitalize="words" />

        <Text style={[styles.label, { color: colors.text }]}>Province / Region</Text>
        <TextInput style={inputStyle} placeholder="e.g. KwaZulu-Natal" placeholderTextColor={colors.mutedForeground} value={province} onChangeText={setProvince} autoCapitalize="words" />

        <Text style={[styles.label, { color: colors.text }]}>Grade(s) You Teach</Text>
        <TextInput style={inputStyle} placeholder="e.g. Grade 10" placeholderTextColor={colors.mutedForeground} value={grade} onChangeText={setGrade} autoCapitalize="words" />

        <Text style={[styles.label, { color: colors.text }]}>Subject</Text>
        <TextInput style={inputStyle} placeholder="e.g. Mathematics" placeholderTextColor={colors.mutedForeground} value={subject} onChangeText={setSubject} autoCapitalize="words" />

        <Pressable
          style={({ pressed }) => [styles.btn, { backgroundColor: "#2563EB", opacity: pressed || loading ? 0.85 : 1 }]}
          onPress={handleRegister}
          disabled={loading}
        >
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Create Account</Text>}
        </Pressable>

        <Pressable onPress={() => router.back()} style={styles.loginLink}>
          <Text style={[styles.loginLinkText, { color: colors.mutedForeground }]}>
            Already have an account?{" "}
            <Text style={{ color: "#2563EB", fontFamily: "Inter_600SemiBold" }}>Sign In</Text>
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, flexGrow: 1 },
  topBar: { marginBottom: 8 },
  backBtn: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  heading: { fontSize: 26, fontFamily: "Inter_700Bold", marginBottom: 6 },
  subheading: { fontSize: 14, fontFamily: "Inter_400Regular", marginBottom: 24 },
  errorBox: { flexDirection: "row", alignItems: "center", gap: 8, padding: 12, borderRadius: 10, borderWidth: 1, marginBottom: 16 },
  errorText: { fontSize: 13, fontFamily: "Inter_400Regular", color: "#EF4444", flex: 1 },
  sectionTitle: { fontSize: 13, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.5, marginTop: 8, marginBottom: 12 },
  label: { fontSize: 14, fontFamily: "Inter_500Medium", marginBottom: 6 },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, fontFamily: "Inter_400Regular", marginBottom: 14 },
  passWrapper: { flexDirection: "row", alignItems: "center", borderWidth: 1, borderRadius: 12, marginBottom: 14 },
  passInput: { flex: 1, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, fontFamily: "Inter_400Regular" },
  eyeBtn: { paddingHorizontal: 14 },
  btn: { borderRadius: 12, paddingVertical: 14, alignItems: "center", marginTop: 8, marginBottom: 16 },
  btnText: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: "#fff" },
  loginLink: { alignItems: "center" },
  loginLinkText: { fontSize: 14, fontFamily: "Inter_400Regular" },
});
