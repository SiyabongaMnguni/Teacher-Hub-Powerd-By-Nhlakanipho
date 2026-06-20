import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { Teacher } from "@/context/AuthContext";
import { useColors } from "@/hooks/useColors";

interface Props {
  teacher: Teacher;
  resourceCount?: number;
}

export function TeacherCard({ teacher, resourceCount }: Props) {
  const colors = useColors();

  const initials = teacher.name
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
      onPress={() => router.push(`/teacher/${teacher.id}` as any)}
    >
      <View style={[styles.avatar, { backgroundColor: colors.primary + "18" }]}>
        {teacher.profilePhoto ? (
          <Image source={{ uri: teacher.profilePhoto }} style={styles.avatarImg} />
        ) : (
          <Text style={[styles.avatarText, { color: colors.primary }]}>{initials}</Text>
        )}
      </View>
      <View style={styles.info}>
        <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
          {teacher.name}
        </Text>
        <Text style={[styles.school, { color: colors.mutedForeground }]} numberOfLines={1}>
          {teacher.school}
        </Text>
        <View style={styles.tags}>
          {teacher.subject ? (
            <View style={[styles.tag, { backgroundColor: colors.secondary }]}>
              <Text style={[styles.tagText, { color: colors.primary }]}>{teacher.subject}</Text>
            </View>
          ) : null}
          {teacher.grade ? (
            <View style={[styles.tag, { backgroundColor: colors.secondary }]}>
              <Text style={[styles.tagText, { color: colors.primary }]}>{teacher.grade}</Text>
            </View>
          ) : null}
        </View>
      </View>
      {resourceCount !== undefined && (
        <View style={styles.countCol}>
          <Feather name="file-text" size={14} color={colors.mutedForeground} />
          <Text style={[styles.countText, { color: colors.mutedForeground }]}>
            {resourceCount}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 14,
    marginHorizontal: 16,
    marginVertical: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
    overflow: "hidden",
  },
  avatarImg: { width: 50, height: 50, borderRadius: 25 },
  avatarText: { fontSize: 16, fontFamily: "Inter_700Bold" },
  info: { flex: 1 },
  name: { fontSize: 15, fontFamily: "Inter_600SemiBold", marginBottom: 2 },
  school: { fontSize: 12, fontFamily: "Inter_400Regular", marginBottom: 6 },
  tags: { flexDirection: "row", gap: 6 },
  tag: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 100 },
  tagText: { fontSize: 11, fontFamily: "Inter_500Medium" },
  countCol: { alignItems: "center", gap: 2 },
  countText: { fontSize: 12, fontFamily: "Inter_400Regular" },
});
