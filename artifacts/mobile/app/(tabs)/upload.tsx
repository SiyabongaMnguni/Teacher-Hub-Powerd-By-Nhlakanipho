import { useAuth } from "@/context/AuthContext";
import { useData } from "@/context/DataContext";
import { useColors } from "@/hooks/useColors";
import { Feather } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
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

type ResourceType = "document" | "test" | "video";

const TYPES: {
  key: ResourceType;
  label: string;
  icon: "file-text" | "clipboard" | "play-circle";
  color: string;
}[] = [
  { key: "document", label: "Document", icon: "file-text", color: "#2563EB" },
  { key: "test", label: "Test / Quiz", icon: "clipboard", color: "#F97316" },
  { key: "video", label: "Video Link", icon: "play-circle", color: "#10B981" },
];

interface PickedFile {
  name: string;
  uri: string;
  mimeType?: string;
  size?: number;
}

function formatBytes(bytes?: number) {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function UploadScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { addResource } = useData();

  const [type, setType] = useState<ResourceType>("document");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [url, setUrl] = useState("");
  const [grade, setGrade] = useState("");
  const [subject, setSubject] = useState("");
  const [pickedFile, setPickedFile] = useState<PickedFile | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  if (!user) {
    return (
      <View style={[styles.notLoggedIn, { backgroundColor: colors.background }]}>
        <Feather name="lock" size={40} color={colors.mutedForeground} />
        <Text style={[styles.nlTitle, { color: colors.text }]}>Sign in to share</Text>
        <Text style={[styles.nlText, { color: colors.mutedForeground }]}>
          Create an account to upload resources for fellow teachers
        </Text>
        <Pressable
          style={[styles.signInBtn, { backgroundColor: colors.primary }]}
          onPress={() => router.push("/login")}
        >
          <Text style={styles.signInBtnText}>Sign In</Text>
        </Pressable>
      </View>
    );
  }

  async function pickDocument() {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["application/pdf", "application/msword",
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          "application/vnd.ms-powerpoint",
          "application/vnd.openxmlformats-officedocument.presentationml.presentation",
          "text/plain"],
        copyToCacheDirectory: true,
      });
      if (!result.canceled && result.assets.length > 0) {
        const asset = result.assets[0];
        setPickedFile({ name: asset.name, uri: asset.uri, mimeType: asset.mimeType ?? undefined, size: asset.size ?? undefined });
        if (!title.trim()) setTitle(asset.name.replace(/\.[^/.]+$/, ""));
        setUrl(asset.uri);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    } catch {
      setError("Could not open file picker. Please try again.");
    }
  }

  async function pickImage() {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        setError("Permission to access photos is required.");
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.85,
      });
      if (!result.canceled && result.assets.length > 0) {
        const asset = result.assets[0];
        const name = asset.fileName ?? `image_${Date.now()}.jpg`;
        setPickedFile({ name, uri: asset.uri, mimeType: "image/jpeg", size: asset.fileSize ?? undefined });
        if (!title.trim()) setTitle(name.replace(/\.[^/.]+$/, ""));
        setUrl(asset.uri);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    } catch {
      setError("Could not open photo library. Please try again.");
    }
  }

  async function handleSubmit() {
    if (!title.trim() || !description.trim() || !grade.trim() || !subject.trim()) {
      setError("Please fill in all required fields.");
      return;
    }
    if (type === "video" && !url.trim()) {
      setError("Please enter a video URL.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      addResource({
        userId: user.id,
        userName: user.name,
        userSchool: user.school,
        userProvince: user.province,
        title: title.trim(),
        description: description.trim(),
        type,
        url: url.trim(),
        grade: grade.trim(),
        subject: subject.trim(),
        province: user.province,
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setSuccess(true);
      setTitle("");
      setDescription("");
      setUrl("");
      setPickedFile(null);
      setGrade(user.grade || "");
      setSubject(user.subject || "");
      setTimeout(() => {
        setSuccess(false);
        router.push("/(tabs)/feed");
      }, 1800);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const inputStyle = [
    styles.input,
    { borderColor: colors.border, color: colors.text, backgroundColor: colors.card },
  ];
  const typeColor = TYPES.find((t) => t.key === type)?.color ?? colors.primary;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        style={{ flex: 1, backgroundColor: colors.background }}
        contentContainerStyle={{ paddingBottom: Platform.OS === "web" ? 120 : 120 }}
        keyboardShouldPersistTaps="handled"
      >
        <View
          style={[
            styles.header,
            {
              paddingTop: topPad + 12,
              backgroundColor: colors.background,
              borderBottomColor: colors.border,
            },
          ]}
        >
          <Text style={[styles.title, { color: colors.text }]}>Share a Resource</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            Help fellow teachers across South Africa
          </Text>
        </View>

        <View style={styles.body}>
          {success && (
            <View
              style={[
                styles.successBox,
                { backgroundColor: "#F0FDF4", borderColor: "#86EFAC" },
              ]}
            >
              <Feather name="check-circle" size={16} color="#16A34A" />
              <Text style={[styles.successText, { color: "#16A34A" }]}>
                Resource shared successfully!
              </Text>
            </View>
          )}

          {error ? (
            <View
              style={[
                styles.errorBox,
                { backgroundColor: "#FEF2F2", borderColor: "#FECACA" },
              ]}
            >
              <Feather name="alert-circle" size={14} color="#EF4444" />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          {/* Resource type selector */}
          <Text style={[styles.sectionLabel, { color: colors.text }]}>Resource Type</Text>
          <View style={styles.typeRow}>
            {TYPES.map((t) => (
              <Pressable
                key={t.key}
                style={[
                  styles.typeBtn,
                  {
                    backgroundColor: type === t.key ? t.color + "18" : colors.card,
                    borderColor: type === t.key ? t.color : colors.border,
                  },
                ]}
                onPress={() => {
                  setType(t.key);
                  setError("");
                  setPickedFile(null);
                  setUrl("");
                }}
              >
                <Feather
                  name={t.icon}
                  size={18}
                  color={type === t.key ? t.color : colors.mutedForeground}
                />
                <Text
                  style={[
                    styles.typeBtnText,
                    { color: type === t.key ? t.color : colors.mutedForeground },
                  ]}
                >
                  {t.label}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* File / link section for documents and tests */}
          {(type === "document" || type === "test") && (
            <View style={[styles.uploadBox, { borderColor: typeColor + "55", backgroundColor: typeColor + "08" }]}>
              <Text style={[styles.uploadBoxTitle, { color: colors.text }]}>
                Attach File <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular" }}>(optional)</Text>
              </Text>

              {pickedFile ? (
                <View style={[styles.fileChip, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <Feather name="paperclip" size={14} color={typeColor} />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.fileName, { color: colors.text }]} numberOfLines={1}>
                      {pickedFile.name}
                    </Text>
                    {pickedFile.size ? (
                      <Text style={[styles.fileSize, { color: colors.mutedForeground }]}>
                        {formatBytes(pickedFile.size)}
                      </Text>
                    ) : null}
                  </View>
                  <Pressable
                    onPress={() => { setPickedFile(null); setUrl(""); }}
                    hitSlop={10}
                  >
                    <Feather name="x-circle" size={18} color={colors.mutedForeground} />
                  </Pressable>
                </View>
              ) : (
                <View style={styles.pickBtnsRow}>
                  <Pressable
                    style={[styles.pickBtn, { borderColor: typeColor, backgroundColor: typeColor + "12" }]}
                    onPress={pickDocument}
                  >
                    <Feather name="file-text" size={18} color={typeColor} />
                    <Text style={[styles.pickBtnText, { color: typeColor }]}>PDF / Word</Text>
                  </Pressable>
                  <Pressable
                    style={[styles.pickBtn, { borderColor: typeColor, backgroundColor: typeColor + "12" }]}
                    onPress={pickImage}
                  >
                    <Feather name="image" size={18} color={typeColor} />
                    <Text style={[styles.pickBtnText, { color: typeColor }]}>Photo / Image</Text>
                  </Pressable>
                </View>
              )}

              <View style={styles.orRow}>
                <View style={[styles.orLine, { backgroundColor: colors.border }]} />
                <Text style={[styles.orText, { color: colors.mutedForeground }]}>or paste a link</Text>
                <View style={[styles.orLine, { backgroundColor: colors.border }]} />
              </View>

              <TextInput
                style={inputStyle}
                placeholder="Google Drive / Dropbox / OneDrive link"
                placeholderTextColor={colors.mutedForeground}
                value={pickedFile ? "" : url}
                onChangeText={(v) => { setUrl(v); if (v) setPickedFile(null); }}
                keyboardType="url"
                autoCapitalize="none"
                editable={!pickedFile}
              />
            </View>
          )}

          {/* Video URL */}
          {type === "video" && (
            <>
              <Text style={[styles.label, { color: colors.text }]}>Video URL *</Text>
              <TextInput
                style={inputStyle}
                placeholder="https://www.youtube.com/watch?v=..."
                placeholderTextColor={colors.mutedForeground}
                value={url}
                onChangeText={setUrl}
                keyboardType="url"
                autoCapitalize="none"
              />
            </>
          )}

          {/* Title */}
          <Text style={[styles.label, { color: colors.text }]}>Title *</Text>
          <TextInput
            style={inputStyle}
            placeholder={
              type === "test"
                ? "e.g. Grade 10 Algebra Test – Term 2"
                : type === "video"
                ? "e.g. Khan Academy – Linear Equations"
                : "e.g. Photosynthesis Notes & Diagrams"
            }
            placeholderTextColor={colors.mutedForeground}
            value={title}
            onChangeText={setTitle}
          />

          {/* Description */}
          <Text style={[styles.label, { color: colors.text }]}>Description *</Text>
          <TextInput
            style={[inputStyle, styles.textArea]}
            placeholder="Describe what this resource contains and who it's for..."
            placeholderTextColor={colors.mutedForeground}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />

          {/* Grade + Subject */}
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.label, { color: colors.text }]}>Grade *</Text>
              <TextInput
                style={inputStyle}
                placeholder="e.g. Grade 10"
                placeholderTextColor={colors.mutedForeground}
                value={grade}
                onChangeText={setGrade}
                autoCapitalize="words"
              />
            </View>
            <View style={{ width: 12 }} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.label, { color: colors.text }]}>Subject *</Text>
              <TextInput
                style={inputStyle}
                placeholder="e.g. Maths"
                placeholderTextColor={colors.mutedForeground}
                value={subject}
                onChangeText={setSubject}
                autoCapitalize="words"
              />
            </View>
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.submitBtn,
              {
                backgroundColor: colors.primary,
                opacity: pressed || loading ? 0.85 : 1,
              },
            ]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Feather name="upload-cloud" size={18} color="#fff" />
                <Text style={styles.submitBtnText}>Share Resource</Text>
              </>
            )}
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  header: { padding: 20, paddingBottom: 16, borderBottomWidth: 1 },
  title: { fontSize: 22, fontFamily: "Inter_700Bold", marginBottom: 4 },
  subtitle: { fontSize: 14, fontFamily: "Inter_400Regular" },
  body: { padding: 20 },
  successBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 16,
  },
  successText: { fontSize: 14, fontFamily: "Inter_500Medium" },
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
  sectionLabel: { fontSize: 14, fontFamily: "Inter_500Medium", marginBottom: 10 },
  typeRow: { flexDirection: "row", gap: 10, marginBottom: 20 },
  typeBtn: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    gap: 6,
  },
  typeBtnText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  uploadBox: {
    borderWidth: 1.5,
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    borderStyle: "dashed",
  },
  uploadBoxTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 14 },
  pickBtnsRow: { flexDirection: "row", gap: 10, marginBottom: 14 },
  pickBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 13,
    borderRadius: 10,
    borderWidth: 1.5,
  },
  pickBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  fileChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 14,
  },
  fileName: { fontSize: 13, fontFamily: "Inter_500Medium" },
  fileSize: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 1 },
  orRow: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 14 },
  orLine: { flex: 1, height: 1 },
  orText: { fontSize: 12, fontFamily: "Inter_400Regular" },
  label: { fontSize: 14, fontFamily: "Inter_500Medium", marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    marginBottom: 16,
  },
  textArea: { height: 100, paddingTop: 12 },
  row: { flexDirection: "row" },
  submitBtn: {
    borderRadius: 12,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 4,
  },
  submitBtnText: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: "#fff" },
  notLoggedIn: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
    gap: 12,
  },
  nlTitle: { fontSize: 20, fontFamily: "Inter_700Bold" },
  nlText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 20,
  },
  signInBtn: { marginTop: 8, paddingHorizontal: 32, paddingVertical: 12, borderRadius: 12 },
  signInBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: "#fff" },
});
