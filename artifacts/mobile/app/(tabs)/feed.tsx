import { ResourceCard } from "@/components/ResourceCard";
import { useAuth } from "@/context/AuthContext";
import { Resource, useData } from "@/context/DataContext";

import { useColors } from "@/hooks/useColors";
import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const FILTERS = ["All", "Documents", "Tests", "Videos"] as const;
type Filter = (typeof FILTERS)[number];

const TYPE_MAP: Record<Filter, Resource["type"] | null> = {
  All: null,
  Documents: "document",
  Tests: "test",
  Videos: "video",
};

export default function FeedScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { resources, likeResource, refreshTeachers, teachers } = useData();
  const [filter, setFilter] = useState<Filter>("All");
  const [refreshing, setRefreshing] = useState(false);

  const filtered = resources.filter((r) => {
    const typeFilter = TYPE_MAP[filter];
    if (typeFilter === null) return true;
    return r.type === typeFilter;
  });

  async function handleRefresh() {
    setRefreshing(true);
    await refreshTeachers();
    setRefreshing(false);
  }

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 12, backgroundColor: colors.background, borderBottomColor: colors.border }]}>
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.greeting, { color: colors.mutedForeground }]}>
              Good day{user ? `, ${user.name.split(" ")[0]}` : ""}
            </Text>
            <Text style={[styles.title, { color: colors.text }]}>TeacherHub</Text>
          </View>
          <View style={[styles.logoCircle, { backgroundColor: colors.primary }]}>
            <Feather name="book-open" size={20} color="#fff" />
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {FILTERS.map((f) => (
            <Pressable
              key={f}
              style={[
                styles.chip,
                {
                  backgroundColor: filter === f ? colors.primary : colors.card,
                  borderColor: filter === f ? colors.primary : colors.border,
                },
              ]}
              onPress={() => setFilter(f)}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: filter === f ? "#fff" : colors.mutedForeground },
                ]}
              >
                {f}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: Platform.OS === "web" ? 100 : 100 },
        ]}
        scrollEnabled={filtered.length > 0}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.primary} />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name="inbox" size={40} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>No resources yet</Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              Be the first to share a resource
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <ResourceCard
            resource={item}
            showLike={!!user}
            isLiked={!!user && item.likes.includes(user.id)}
            onLike={() => user && likeResource(item.id, user.id)}
            teacherPhoto={teachers.find((t) => t.id === item.userId)?.profilePhoto}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { borderBottomWidth: 1, paddingBottom: 0 },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    marginBottom: 14,
  },
  greeting: { fontSize: 13, fontFamily: "Inter_400Regular" },
  title: { fontSize: 22, fontFamily: "Inter_700Bold" },
  logoCircle: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  filterRow: { paddingHorizontal: 16, paddingBottom: 12, gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 100,
    borderWidth: 1,
  },
  chipText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  list: { paddingTop: 12 },
  empty: { alignItems: "center", paddingTop: 80, gap: 8 },
  emptyTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular" },
});
