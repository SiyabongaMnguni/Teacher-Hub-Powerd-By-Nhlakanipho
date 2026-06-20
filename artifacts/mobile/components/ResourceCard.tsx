import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { Resource } from "@/context/DataContext";
import { useColors } from "@/hooks/useColors";

const TYPE_ICONS: Record<string, "file-text" | "clipboard" | "play-circle"> = {
  document: "file-text",
  test: "clipboard",
  video: "play-circle",
};

const TYPE_LABELS: Record<string, string> = {
  document: "Document",
  test: "Test",
  video: "Video",
};

const TYPE_COLORS: Record<string, string> = {
  document: "#2563EB",
  test: "#F97316",
  video: "#10B981",
};

interface Props {
  resource: Resource;
  onLike?: () => void;
  isLiked?: boolean;
  showLike?: boolean;
  teacherPhoto?: string;
}

export function ResourceCard({ resource, onLike, isLiked, showLike, teacherPhoto }: Props) {
  const colors = useColors();
  const typeColor = TYPE_COLORS[resource.type] ?? colors.primary;

  const initials = resource.userName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: colors.card, opacity: pressed ? 0.96 : 1 },
      ]}
      onPress={() => router.push(`/resource/${resource.id}` as any)}
    >
      <View style={styles.header}>
        <View style={[styles.typeBadge, { backgroundColor: typeColor + "20" }]}>
          <Feather name={TYPE_ICONS[resource.type]} size={11} color={typeColor} />
          <Text style={[styles.typeLabel, { color: typeColor }]}>
            {TYPE_LABELS[resource.type]}
          </Text>
        </View>
        <Text style={[styles.gradeText, { color: colors.mutedForeground }]}>
          {resource.grade}
        </Text>
      </View>

      <Text style={[styles.title, { color: colors.text }]} numberOfLines={2}>
        {resource.title}
      </Text>
      <Text
        style={[styles.description, { color: colors.mutedForeground }]}
        numberOfLines={2}
      >
        {resource.description}
      </Text>

      <View style={styles.footer}>
        <Pressable
          style={styles.teacherRow}
          onPress={() => router.push(`/teacher/${resource.userId}` as any)}
        >
          <View style={[styles.avatar, { backgroundColor: colors.primary + "18" }]}>
            {teacherPhoto ? (
              <Image source={{ uri: teacherPhoto }} style={styles.avatarImg} />
            ) : (
              <Text style={[styles.avatarText, { color: colors.primary }]}>
                {initials}
              </Text>
            )}
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.teacherName, { color: colors.text }]} numberOfLines={1}>
              {resource.userName}
            </Text>
            <Text style={[styles.subjectText, { color: colors.mutedForeground }]} numberOfLines={1}>
              {resource.subject} · {resource.province}
            </Text>
          </View>
        </Pressable>

        {showLike && (
          <Pressable
            style={styles.likeBtn}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              onLike?.();
            }}
          >
            <Feather
              name="heart"
              size={16}
              color={isLiked ? "#EF4444" : colors.mutedForeground}
            />
            <Text style={[styles.likeCount, { color: colors.mutedForeground }]}>
              {resource.likes.length}
            </Text>
          </Pressable>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07,
    shadowRadius: 4,
    elevation: 2,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  typeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 100,
  },
  typeLabel: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  gradeText: { fontSize: 12, fontFamily: "Inter_400Regular" },
  title: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 5,
    lineHeight: 21,
  },
  description: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 18,
    marginBottom: 12,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  teacherRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
  avatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  avatarImg: { width: 30, height: 30, borderRadius: 15 },
  avatarText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  teacherName: { fontSize: 13, fontFamily: "Inter_500Medium" },
  subjectText: { fontSize: 11, fontFamily: "Inter_400Regular" },
  likeBtn: { flexDirection: "row", alignItems: "center", gap: 4, paddingLeft: 8 },
  likeCount: { fontSize: 13, fontFamily: "Inter_400Regular" },
});
