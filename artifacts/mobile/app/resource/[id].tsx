import { useAuth } from "@/context/AuthContext";
import { useData } from "@/context/DataContext";
import { useColors } from "@/hooks/useColors";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as Linking from "expo-linking";
import { router, useLocalSearchParams } from "expo-router";
import React from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const TYPE_COLORS: Record<string, string> = {
  document: "#2563EB",
  test: "#F97316",
  video: "#10B981",
};

const TYPE_LABELS: Record<string, string> = {
  document: "Document",
  test: "Test",
  video: "Video Link",
};

const TYPE_ICONS: Record<string, "file-text" | "clipboard" | "play-circle"> = {
  document: "file-text",
  test: "clipboard",
  video: "play-circle",
};

export default function ResourceDetailScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const { getResourceById, likeResource } = useData();

  const resource = getResourceById(id ?? "");

  if (!resource) {
    return (
      <View style={[styles.notFound, { backgroundColor: colors.background }]}>
        <Feather name="alert-circle" size={40} color={colors.mutedForeground} />
        <Text style={[styles.notFoundTitle, { color: colors.text }]}>Resource not found</Text>
        <Pressable onPress={() => router.back()} style={[styles.backBtn2, { backgroundColor: colors.primary }]}>
          <Text style={styles.backBtn2Text}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  const typeColor = TYPE_COLORS[resource.type] ?? colors.primary;
  const isLiked = !!user && resource.likes.includes(user.id);

  function handleLike() {
    if (!user) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    likeResource(resource.id, user.id);
  }

  async function handleOpenLink() {
    if (!resource.url) return;
    try {
      await Linking.openURL(resource.url);
    } catch {
      // ignore
    }
  }

  const formattedDate = new Date(resource.createdAt).toLocaleDateString("en-ZA", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ paddingBottom: Platform.OS === "web" ? 80 : insets.bottom + 40 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.hero, { backgroundColor: typeColor + "12" }]}>
        <View style={[styles.typeIcon, { backgroundColor: typeColor + "22" }]}>
          <Feather name={TYPE_ICONS[resource.type]} size={32} color={typeColor} />
        </View>
        <View style={[styles.typePill, { backgroundColor: typeColor + "20" }]}>
          <Text style={[styles.typePillText, { color: typeColor }]}>
            {TYPE_LABELS[resource.type]}
          </Text>
        </View>
        <Text style={[styles.heroTitle, { color: colors.text }]}>{resource.title}</Text>
        <Text style={[styles.heroDate, { color: colors.mutedForeground }]}>{formattedDate}</Text>
      </View>

      <View style={styles.body}>
        <View style={[styles.metaRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.metaItem}>
            <Feather name="book" size={14} color={colors.mutedForeground} />
            <Text style={[styles.metaText, { color: colors.mutedForeground }]}>{resource.grade}</Text>
          </View>
          <View style={[styles.metaDivider, { backgroundColor: colors.border }]} />
          <View style={styles.metaItem}>
            <Feather name="tag" size={14} color={colors.mutedForeground} />
            <Text style={[styles.metaText, { color: colors.mutedForeground }]}>{resource.subject}</Text>
          </View>
          <View style={[styles.metaDivider, { backgroundColor: colors.border }]} />
          <View style={styles.metaItem}>
            <Feather name="map-pin" size={14} color={colors.mutedForeground} />
            <Text style={[styles.metaText, { color: colors.mutedForeground }]}>{resource.province}</Text>
          </View>
        </View>

        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionLabel, { color: colors.text }]}>About this resource</Text>
          <Text style={[styles.description, { color: colors.mutedForeground }]}>
            {resource.description}
          </Text>
        </View>

        {resource.url ? (
          <Pressable
            style={({ pressed }) => [styles.openBtn, { backgroundColor: typeColor, opacity: pressed ? 0.85 : 1 }]}
            onPress={handleOpenLink}
          >
            <Feather name={resource.type === "video" ? "play" : "external-link"} size={18} color="#fff" />
            <Text style={styles.openBtnText}>
              {resource.type === "video" ? "Watch Video" : "Open Resource"}
            </Text>
          </Pressable>
        ) : null}

        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionLabel, { color: colors.text }]}>Shared by</Text>
          <Pressable
            style={styles.teacherRow}
            onPress={() => router.push(`/teacher/${resource.userId}` as any)}
          >
            <View style={[styles.avatar, { backgroundColor: colors.primary + "18" }]}>
              <Text style={[styles.avatarText, { color: colors.primary }]}>
                {resource.userName.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.teacherName, { color: colors.text }]}>{resource.userName}</Text>
              <Text style={[styles.teacherSchool, { color: colors.mutedForeground }]}>
                {resource.userSchool} · {resource.userProvince}
              </Text>
            </View>
            <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
          </Pressable>
        </View>

        <View style={styles.actionsRow}>
          <Pressable
            style={[
              styles.likeBtn,
              {
                backgroundColor: isLiked ? "#FEF2F2" : colors.card,
                borderColor: isLiked ? "#FECACA" : colors.border,
              },
            ]}
            onPress={handleLike}
            disabled={!user}
          >
            <Feather name="heart" size={18} color={isLiked ? "#EF4444" : colors.mutedForeground} />
            <Text style={[styles.likeBtnText, { color: isLiked ? "#EF4444" : colors.mutedForeground }]}>
              {resource.likes.length} {resource.likes.length === 1 ? "Like" : "Likes"}
            </Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  hero: { padding: 24, alignItems: "center", paddingTop: 32 },
  typeIcon: { width: 72, height: 72, borderRadius: 36, alignItems: "center", justifyContent: "center", marginBottom: 16 },
  typePill: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 100, marginBottom: 14 },
  typePillText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  heroTitle: { fontSize: 22, fontFamily: "Inter_700Bold", textAlign: "center", lineHeight: 30, marginBottom: 8 },
  heroDate: { fontSize: 12, fontFamily: "Inter_400Regular" },
  body: { padding: 16, gap: 12 },
  metaRow: { flexDirection: "row", borderRadius: 14, borderWidth: 1, padding: 14 },
  metaItem: { flex: 1, flexDirection: "row", alignItems: "center", gap: 6, justifyContent: "center" },
  metaText: { fontSize: 12, fontFamily: "Inter_400Regular" },
  metaDivider: { width: 1 },
  section: { borderRadius: 14, borderWidth: 1, padding: 16 },
  sectionLabel: { fontSize: 13, fontFamily: "Inter_600SemiBold", marginBottom: 10 },
  description: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 22 },
  openBtn: {
    borderRadius: 12,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  openBtnText: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: "#fff" },
  teacherRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  avatar: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  avatarText: { fontSize: 14, fontFamily: "Inter_700Bold" },
  teacherName: { fontSize: 15, fontFamily: "Inter_600SemiBold", marginBottom: 2 },
  teacherSchool: { fontSize: 12, fontFamily: "Inter_400Regular" },
  actionsRow: { flexDirection: "row", gap: 12 },
  likeBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 12,
  },
  likeBtnText: { fontSize: 14, fontFamily: "Inter_500Medium" },
  notFound: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  notFoundTitle: { fontSize: 18, fontFamily: "Inter_600SemiBold" },
  backBtn2: { paddingHorizontal: 24, paddingVertical: 10, borderRadius: 10 },
  backBtn2Text: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: "#fff" },
});
