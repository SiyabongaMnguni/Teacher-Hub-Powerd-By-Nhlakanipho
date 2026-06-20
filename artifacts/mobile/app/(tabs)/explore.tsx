import { ResourceCard } from "@/components/ResourceCard";
import { TeacherCard } from "@/components/TeacherCard";
import { useAuth } from "@/context/AuthContext";
import { useData } from "@/context/DataContext";
import { useColors } from "@/hooks/useColors";
import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type Tab = "resources" | "teachers";

export default function ExploreScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { resources, teachers, likeResource } = useData();
  const [tab, setTab] = useState<Tab>("resources");
  const [query, setQuery] = useState("");

  const q = query.toLowerCase().trim();

  const filteredResources = resources.filter((r) => {
    if (!q) return true;
    return (
      r.title.toLowerCase().includes(q) ||
      r.description.toLowerCase().includes(q) ||
      r.grade.toLowerCase().includes(q) ||
      r.subject.toLowerCase().includes(q) ||
      r.province.toLowerCase().includes(q) ||
      r.userName.toLowerCase().includes(q)
    );
  });

  const filteredTeachers = teachers.filter((t) => {
    if (!q) return true;
    return (
      t.name.toLowerCase().includes(q) ||
      t.school.toLowerCase().includes(q) ||
      t.province.toLowerCase().includes(q) ||
      t.subject.toLowerCase().includes(q) ||
      t.grade.toLowerCase().includes(q)
    );
  });

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 12, backgroundColor: colors.background, borderBottomColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.text }]}>Explore</Text>
        <View style={[styles.searchBar, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Feather name="search" size={16} color={colors.mutedForeground} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Search by subject, grade, province..."
            placeholderTextColor={colors.mutedForeground}
            value={query}
            onChangeText={setQuery}
            autoCapitalize="none"
            returnKeyType="search"
          />
          {query.length > 0 && (
            <Pressable onPress={() => setQuery("")}>
              <Feather name="x-circle" size={16} color={colors.mutedForeground} />
            </Pressable>
          )}
        </View>

        <View style={[styles.tabRow, { backgroundColor: colors.muted }]}>
          <Pressable
            style={[styles.tabBtn, tab === "resources" && { backgroundColor: colors.card, shadowColor: "#000", shadowOpacity: 0.08, shadowRadius: 4, elevation: 2 }]}
            onPress={() => setTab("resources")}
          >
            <Text style={[styles.tabText, { color: tab === "resources" ? colors.text : colors.mutedForeground }]}>
              Resources
            </Text>
          </Pressable>
          <Pressable
            style={[styles.tabBtn, tab === "teachers" && { backgroundColor: colors.card, shadowColor: "#000", shadowOpacity: 0.08, shadowRadius: 4, elevation: 2 }]}
            onPress={() => setTab("teachers")}
          >
            <Text style={[styles.tabText, { color: tab === "teachers" ? colors.text : colors.mutedForeground }]}>
              Teachers
            </Text>
          </Pressable>
        </View>
      </View>

      {tab === "resources" ? (
        <FlatList
          data={filteredResources}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[styles.list, { paddingBottom: Platform.OS === "web" ? 100 : 100 }]}
          showsVerticalScrollIndicator={false}
          scrollEnabled={filteredResources.length > 0}
          ListHeaderComponent={
            <Text style={[styles.resultCount, { color: colors.mutedForeground }]}>
              {filteredResources.length} resource{filteredResources.length !== 1 ? "s" : ""}
              {q ? ` for "${query}"` : ""}
            </Text>
          }
          ListEmptyComponent={
            <View style={styles.empty}>
              <Feather name="search" size={36} color={colors.mutedForeground} />
              <Text style={[styles.emptyTitle, { color: colors.text }]}>No results</Text>
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                Try a different search term
              </Text>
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
      ) : (
        <FlatList
          data={filteredTeachers}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[styles.list, { paddingBottom: Platform.OS === "web" ? 100 : 100 }]}
          showsVerticalScrollIndicator={false}
          scrollEnabled={filteredTeachers.length > 0}
          ListHeaderComponent={
            <Text style={[styles.resultCount, { color: colors.mutedForeground }]}>
              {filteredTeachers.length} teacher{filteredTeachers.length !== 1 ? "s" : ""}
              {q ? ` for "${query}"` : ""}
            </Text>
          }
          ListEmptyComponent={
            <View style={styles.empty}>
              <Feather name="users" size={36} color={colors.mutedForeground} />
              <Text style={[styles.emptyTitle, { color: colors.text }]}>No teachers found</Text>
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                Try a different search term
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <TeacherCard
              teacher={item}
              resourceCount={resources.filter((r) => r.userId === item.id).length}
            />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { borderBottomWidth: 1, paddingHorizontal: 20, paddingBottom: 12 },
  title: { fontSize: 22, fontFamily: "Inter_700Bold", marginBottom: 14 },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    marginBottom: 12,
  },
  searchInput: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular" },
  tabRow: {
    flexDirection: "row",
    borderRadius: 10,
    padding: 3,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: "center",
    borderRadius: 8,
  },
  tabText: { fontSize: 14, fontFamily: "Inter_500Medium" },
  list: { paddingTop: 12 },
  resultCount: { fontSize: 12, fontFamily: "Inter_400Regular", marginHorizontal: 20, marginBottom: 8 },
  empty: { alignItems: "center", paddingTop: 80, gap: 8 },
  emptyTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular" },
});
