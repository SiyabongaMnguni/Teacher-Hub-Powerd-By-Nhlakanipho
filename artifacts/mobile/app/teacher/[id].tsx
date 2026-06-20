import { ResourceCard } from "@/components/ResourceCard";
import { useAuth } from "@/context/AuthContext";
import { useData } from "@/context/DataContext";
import { useColors } from "@/hooks/useColors";
import { Feather } from "@expo/vector-icons";
import * as Linking from "expo-linking";
import { useLocalSearchParams } from "expo-router";
import React from "react";
import {
  FlatList,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function TeacherProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const { getTeacherById, resources, likeResource } = useData();

  const teacher = getTeacherById(id ?? "");
  const teacherResources = resources.filter((r) => r.userId === id);

  if (!teacher) {
    return (
      <View style={[styles.notFound, { backgroundColor: colors.background }]}>
        <Feather name="user-x" size={40} color={colors.mutedForeground} />
        <Text style={[styles.notFoundTitle, { color: colors.text }]}>Teacher not found</Text>
      </View>
    );
  }

  const initials = teacher.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const totalLikes = teacherResources.reduce((acc, r) => acc + r.likes.length, 0);

  return (
    <FlatList
      data={teacherResources}
      keyExtractor={(item) => item.id}
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ paddingBottom: Platform.OS === "web" ? 80 : insets.bottom + 32 }}
      showsVerticalScrollIndicator={false}
      scrollEnabled
      ListHeaderComponent={
        <View>
          <View style={[styles.hero, { backgroundColor: "#1D4ED8" }]}>
            <View style={styles.bigAvatar}>
              {teacher.profilePhoto ? (
                <Image source={{ uri: teacher.profilePhoto }} style={styles.bigAvatarImg} />
              ) : (
                <Text style={styles.bigAvatarText}>{initials}</Text>
              )}
            </View>
            <Text style={styles.heroName}>{teacher.name}</Text>
            <Text style={styles.heroSchool}>{teacher.school}</Text>
            <View style={styles.heroBadges}>
              {teacher.subject ? (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{teacher.subject}</Text>
                </View>
              ) : null}
              {teacher.grade ? (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{teacher.grade}</Text>
                </View>
              ) : null}
              {teacher.province ? (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{teacher.province}</Text>
                </View>
              ) : null}
            </View>
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statNum}>{teacherResources.length}</Text>
                <Text style={styles.statLabel}>Resources</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statNum}>{totalLikes}</Text>
                <Text style={styles.statLabel}>Likes</Text>
              </View>
            </View>
          </View>

          <View style={{ padding: 16, gap: 12 }}>
            {teacher.bio ? (
              <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[styles.cardTitle, { color: colors.text }]}>About</Text>
                <Text style={[styles.bioText, { color: colors.mutedForeground }]}>{teacher.bio}</Text>
              </View>
            ) : null}

            {(teacher.phone || teacher.tiktok || (teacher.otherLinks && teacher.otherLinks.length > 0)) ? (
              <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[styles.cardTitle, { color: colors.text }]}>Contact & Links</Text>

                {teacher.phone ? (
                  <Pressable
                    style={styles.linkRow}
                    onPress={() => Linking.openURL(`tel:${teacher.phone}`)}
                  >
                    <View style={[styles.linkIcon, { backgroundColor: "#EBF2FF" }]}>
                      <Feather name="phone" size={16} color={colors.primary} />
                    </View>
                    <View>
                      <Text style={[styles.linkLabel, { color: colors.mutedForeground }]}>WhatsApp / Phone</Text>
                      <Text style={[styles.linkValue, { color: colors.primary }]}>{teacher.phone}</Text>
                    </View>
                  </Pressable>
                ) : null}

                {teacher.tiktok ? (
                  <Pressable
                    style={styles.linkRow}
                    onPress={() => Linking.openURL(`https://www.tiktok.com/${teacher.tiktok}`)}
                  >
                    <View style={[styles.linkIcon, { backgroundColor: "#F0FDF4" }]}>
                      <Feather name="video" size={16} color="#10B981" />
                    </View>
                    <View>
                      <Text style={[styles.linkLabel, { color: colors.mutedForeground }]}>TikTok</Text>
                      <Text style={[styles.linkValue, { color: "#10B981" }]}>{teacher.tiktok}</Text>
                    </View>
                  </Pressable>
                ) : null}

                {teacher.otherLinks?.map((link, i) => (
                  <Pressable
                    key={i}
                    style={styles.linkRow}
                    onPress={() => Linking.openURL(link)}
                  >
                    <View style={[styles.linkIcon, { backgroundColor: "#FFF4E6" }]}>
                      <Feather name="link" size={16} color={colors.orange} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.linkLabel, { color: colors.mutedForeground }]}>Link</Text>
                      <Text style={[styles.linkValue, { color: colors.orange }]} numberOfLines={1}>{link}</Text>
                    </View>
                  </Pressable>
                ))}
              </View>
            ) : null}
          </View>

          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Shared Resources</Text>
            <Text style={[styles.sectionCount, { color: colors.mutedForeground }]}>
              {teacherResources.length}
            </Text>
          </View>
        </View>
      }
      ListEmptyComponent={
        <View style={styles.empty}>
          <Feather name="inbox" size={36} color={colors.mutedForeground} />
          <Text style={[styles.emptyTitle, { color: colors.text }]}>No resources yet</Text>
        </View>
      }
      renderItem={({ item }) => (
        <ResourceCard
          resource={item}
          showLike={!!user}
          isLiked={!!user && item.likes.includes(user.id)}
          onLike={() => user && likeResource(item.id, user.id)}
        />
      )}
    />
  );
}

const styles = StyleSheet.create({
  hero: { padding: 24, alignItems: "center", paddingTop: 32, paddingBottom: 28 },
  bigAvatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
    overflow: "hidden",
  },
  bigAvatarImg: { width: 84, height: 84, borderRadius: 42 },
  bigAvatarText: { fontSize: 30, fontFamily: "Inter_700Bold", color: "#fff" },
  heroName: { fontSize: 22, fontFamily: "Inter_700Bold", color: "#fff", marginBottom: 4 },
  heroSchool: { fontSize: 13, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.8)", marginBottom: 12 },
  heroBadges: { flexDirection: "row", flexWrap: "wrap", gap: 6, justifyContent: "center", marginBottom: 20 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 100, backgroundColor: "rgba(255,255,255,0.2)" },
  badgeText: { fontSize: 11, fontFamily: "Inter_500Medium", color: "#fff" },
  statsRow: {
    flexDirection: "row",
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 14,
    padding: 16,
    width: "100%",
  },
  statItem: { flex: 1, alignItems: "center" },
  statDivider: { width: 1, backgroundColor: "rgba(255,255,255,0.3)" },
  statNum: { fontSize: 22, fontFamily: "Inter_700Bold", color: "#fff" },
  statLabel: { fontSize: 12, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.8)" },
  card: { borderRadius: 14, padding: 16, borderWidth: 1 },
  cardTitle: { fontSize: 13, fontFamily: "Inter_600SemiBold", marginBottom: 12 },
  bioText: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 21 },
  linkRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 8 },
  linkIcon: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  linkLabel: { fontSize: 11, fontFamily: "Inter_400Regular", marginBottom: 1 },
  linkValue: { fontSize: 14, fontFamily: "Inter_500Medium" },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 20,
    marginBottom: 4,
  },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  sectionCount: { fontSize: 14, fontFamily: "Inter_400Regular" },
  empty: { alignItems: "center", paddingTop: 40, gap: 10 },
  emptyTitle: { fontSize: 15, fontFamily: "Inter_500Medium" },
  notFound: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  notFoundTitle: { fontSize: 18, fontFamily: "Inter_600SemiBold" },
});
