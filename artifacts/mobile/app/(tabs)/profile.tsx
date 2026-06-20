import { ResourceCard } from "@/components/ResourceCard";
import { useAuth } from "@/context/AuthContext";
import { useData } from "@/context/DataContext";
import { useColors } from "@/hooks/useColors";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import * as Linking from "expo-linking";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, logout, updateProfile } = useAuth();
  const { resources, likeResource, refreshTeachers } = useData();

  const [editing, setEditing] = useState(false);
  const [bio, setBio] = useState(user?.bio ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [tiktok, setTiktok] = useState(user?.tiktok ?? "");
  const [otherLink, setOtherLink] = useState("");
  const [saving, setSaving] = useState(false);

  if (!user) {
    return (
      <View style={[styles.notLoggedIn, { backgroundColor: colors.background }]}>
        <Feather name="user" size={40} color={colors.mutedForeground} />
        <Text style={[styles.nlTitle, { color: colors.text }]}>Not signed in</Text>
        <Text style={[styles.nlText, { color: colors.mutedForeground }]}>
          Sign in to view and manage your profile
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

  const myResources = resources.filter((r) => r.userId === user.id);
  const totalLikes = myResources.reduce((acc, r) => acc + r.likes.length, 0);
  const initials = user.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  async function saveProfile() {
    setSaving(true);
    const links = user.otherLinks ?? [];
    const newLinks = otherLink.trim() ? [...links, otherLink.trim()] : links;
    await updateProfile({ bio: bio.trim(), phone: phone.trim(), tiktok: tiktok.trim(), otherLinks: newLinks });
    await refreshTeachers();
    setSaving(false);
    setEditing(false);
    setOtherLink("");
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }

  async function handlePickPhoto() {
    Alert.alert("Profile Photo", "Choose a photo source", [
      {
        text: "Camera",
        onPress: async () => {
          const { status } = await ImagePicker.requestCameraPermissionsAsync();
          if (status !== "granted") {
            Alert.alert("Permission needed", "Camera permission is required to take a photo.");
            return;
          }
          const result = await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.4,
            base64: true,
          });
          if (!result.canceled && result.assets[0].base64) {
            const uri = `data:image/jpeg;base64,${result.assets[0].base64}`;
            await updateProfile({ profilePhoto: uri });
            await refreshTeachers();
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          }
        },
      },
      {
        text: "Photo Library",
        onPress: async () => {
          const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
          if (status !== "granted") {
            Alert.alert("Permission needed", "Photo library permission is required.");
            return;
          }
          const result = await ImagePicker.launchImageLibraryAsync({
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.4,
            base64: true,
          });
          if (!result.canceled && result.assets[0].base64) {
            const uri = `data:image/jpeg;base64,${result.assets[0].base64}`;
            await updateProfile({ profilePhoto: uri });
            await refreshTeachers();
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          }
        },
      },
      { text: "Cancel", style: "cancel" },
    ]);
  }

  async function handleLogout() {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          await logout();
          router.replace("/login");
        },
      },
    ]);
  }

  const inputStyle = [styles.input, { borderColor: colors.border, color: colors.text, backgroundColor: colors.card }];

  return (
    <FlatList
      data={myResources}
      keyExtractor={(item) => item.id}
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ paddingBottom: Platform.OS === "web" ? 120 : 120 }}
      showsVerticalScrollIndicator={false}
      scrollEnabled
      ListHeaderComponent={
        <View>
          <View style={[styles.header, { paddingTop: topPad + 12, backgroundColor: "#1D4ED8" }]}>
            <View style={styles.headerTopRow}>
              <Text style={styles.headerTitle}>My Profile</Text>
              <View style={styles.headerActions}>
                <Pressable onPress={() => setEditing(!editing)} style={styles.editBtn}>
                  <Feather name={editing ? "x" : "edit-2"} size={14} color="#1D4ED8" />
                  <Text style={styles.editBtnText}>{editing ? "Cancel" : "Edit"}</Text>
                </Pressable>
                <Pressable onPress={handleLogout} style={styles.logoutBtn}>
                  <Feather name="log-out" size={14} color="#fff" />
                  <Text style={styles.logoutBtnText}>Sign Out</Text>
                </Pressable>
              </View>
            </View>

            <View style={styles.avatarSection}>
              <Pressable onPress={handlePickPhoto} style={styles.avatarWrapper}>
                <View style={styles.bigAvatar}>
                  {user.profilePhoto ? (
                    <Image source={{ uri: user.profilePhoto }} style={styles.bigAvatarImg} />
                  ) : (
                    <Text style={styles.bigAvatarText}>{initials}</Text>
                  )}
                </View>
                <View style={styles.cameraOverlay}>
                  <Feather name="camera" size={13} color="#fff" />
                </View>
              </Pressable>
              <Text style={styles.profileName}>{user.name}</Text>
              <Text style={styles.profileSchool}>{user.school}</Text>
              <View style={styles.badgeRow}>
                {user.subject ? <View style={styles.badge}><Text style={styles.badgeText}>{user.subject}</Text></View> : null}
                {user.grade ? <View style={styles.badge}><Text style={styles.badgeText}>{user.grade}</Text></View> : null}
                {user.province ? <View style={styles.badge}><Text style={styles.badgeText}>{user.province}</Text></View> : null}
              </View>
            </View>

            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statNum}>{myResources.length}</Text>
                <Text style={styles.statLabel}>Resources</Text>
              </View>
              <View style={[styles.statDivider]} />
              <View style={styles.statItem}>
                <Text style={styles.statNum}>{totalLikes}</Text>
                <Text style={styles.statLabel}>Likes Received</Text>
              </View>
            </View>
          </View>

          {editing ? (
            <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border, margin: 16 }]}>
              <Text style={[styles.cardTitle, { color: colors.text }]}>Edit Profile</Text>

              <Text style={[styles.label, { color: colors.text }]}>Bio</Text>
              <TextInput
                style={[inputStyle, styles.textArea]}
                placeholder="Tell other teachers about yourself..."
                placeholderTextColor={colors.mutedForeground}
                value={bio}
                onChangeText={setBio}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />

              <Text style={[styles.label, { color: colors.text }]}>WhatsApp / Phone</Text>
              <TextInput
                style={inputStyle}
                placeholder="e.g. +27 82 123 4567"
                placeholderTextColor={colors.mutedForeground}
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
              />

              <Text style={[styles.label, { color: colors.text }]}>TikTok Handle</Text>
              <TextInput
                style={inputStyle}
                placeholder="e.g. @myteachertok"
                placeholderTextColor={colors.mutedForeground}
                value={tiktok}
                onChangeText={setTiktok}
                autoCapitalize="none"
              />

              <Text style={[styles.label, { color: colors.text }]}>Add Link (YouTube, blog, etc.)</Text>
              <TextInput
                style={inputStyle}
                placeholder="https://..."
                placeholderTextColor={colors.mutedForeground}
                value={otherLink}
                onChangeText={setOtherLink}
                keyboardType="url"
                autoCapitalize="none"
              />

              <Pressable
                style={({ pressed }) => [styles.saveBtn, { backgroundColor: colors.primary, opacity: pressed || saving ? 0.85 : 1 }]}
                onPress={saveProfile}
                disabled={saving}
              >
                <Text style={styles.saveBtnText}>{saving ? "Saving..." : "Save Changes"}</Text>
              </Pressable>
            </View>
          ) : (
            <View style={{ margin: 16, gap: 12 }}>
              {user.bio ? (
                <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <Text style={[styles.cardTitle, { color: colors.text }]}>About</Text>
                  <Text style={[styles.bioText, { color: colors.mutedForeground }]}>{user.bio}</Text>
                </View>
              ) : null}

              {(user.phone || user.tiktok || (user.otherLinks && user.otherLinks.length > 0)) ? (
                <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <Text style={[styles.cardTitle, { color: colors.text }]}>Contact & Links</Text>
                  {user.phone ? (
                    <Pressable style={styles.linkRow} onPress={() => Linking.openURL(`tel:${user.phone}`)}>
                      <Feather name="phone" size={16} color={colors.primary} />
                      <Text style={[styles.linkText, { color: colors.primary }]}>{user.phone}</Text>
                    </Pressable>
                  ) : null}
                  {user.tiktok ? (
                    <Pressable style={styles.linkRow} onPress={() => Linking.openURL(`https://www.tiktok.com/${user.tiktok}`)}>
                      <Feather name="video" size={16} color={colors.primary} />
                      <Text style={[styles.linkText, { color: colors.primary }]}>{user.tiktok}</Text>
                    </Pressable>
                  ) : null}
                  {user.otherLinks?.map((link, i) => (
                    <Pressable key={i} style={styles.linkRow} onPress={() => Linking.openURL(link)}>
                      <Feather name="link" size={16} color={colors.primary} />
                      <Text style={[styles.linkText, { color: colors.primary }]} numberOfLines={1}>{link}</Text>
                    </Pressable>
                  ))}
                </View>
              ) : (
                <Pressable
                  style={[styles.addLinksPrompt, { backgroundColor: colors.card, borderColor: colors.border }]}
                  onPress={() => setEditing(true)}
                >
                  <Feather name="plus-circle" size={18} color={colors.primary} />
                  <Text style={[styles.addLinksText, { color: colors.primary }]}>
                    Add phone, TikTok & links
                  </Text>
                </Pressable>
              )}
            </View>
          )}

          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>My Resources</Text>
            <Text style={[styles.sectionCount, { color: colors.mutedForeground }]}>{myResources.length}</Text>
          </View>
        </View>
      }
      ListEmptyComponent={
        <View style={styles.empty}>
          <Feather name="upload" size={36} color={colors.mutedForeground} />
          <Text style={[styles.emptyTitle, { color: colors.text }]}>No resources yet</Text>
          <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
            Share your first resource with the community
          </Text>
          <Pressable
            style={[styles.uploadBtn, { backgroundColor: colors.primary }]}
            onPress={() => router.push("/(tabs)/upload")}
          >
            <Text style={styles.uploadBtnText}>Share Now</Text>
          </Pressable>
        </View>
      }
      renderItem={({ item }) => (
        <ResourceCard
          resource={item}
          showLike={true}
          isLiked={item.likes.includes(user.id)}
          onLike={() => likeResource(item.id, user.id)}
        />
      )}
    />
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 20, paddingBottom: 20 },
  headerTopRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 20 },
  headerTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: "#fff" },
  headerActions: { flexDirection: "row", gap: 8 },
  editBtn: { height: 36, paddingHorizontal: 14, borderRadius: 18, backgroundColor: "#fff", alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 5 },
  editBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: "#1D4ED8" },
  logoutBtn: { height: 36, paddingHorizontal: 14, borderRadius: 18, backgroundColor: "rgba(255,255,255,0.18)", borderWidth: 1.5, borderColor: "rgba(255,255,255,0.55)", alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 5 },
  logoutBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: "#fff" },
  avatarSection: { alignItems: "center", marginBottom: 20 },
  avatarWrapper: { position: "relative", marginBottom: 12 },
  bigAvatar: { width: 84, height: 84, borderRadius: 42, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center", overflow: "hidden", borderWidth: 2.5, borderColor: "rgba(255,255,255,0.5)" },
  bigAvatarImg: { width: 84, height: 84, borderRadius: 42 },
  bigAvatarText: { fontSize: 28, fontFamily: "Inter_700Bold", color: "#fff" },
  cameraOverlay: { position: "absolute", bottom: 0, right: 0, width: 26, height: 26, borderRadius: 13, backgroundColor: "#1D4ED8", borderWidth: 2, borderColor: "#fff", alignItems: "center", justifyContent: "center" },
  profileName: { fontSize: 20, fontFamily: "Inter_700Bold", color: "#fff", marginBottom: 4 },
  profileSchool: { fontSize: 13, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.8)", marginBottom: 10 },
  badgeRow: { flexDirection: "row", flexWrap: "wrap", gap: 6, justifyContent: "center" },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 100, backgroundColor: "rgba(255,255,255,0.2)" },
  badgeText: { fontSize: 11, fontFamily: "Inter_500Medium", color: "#fff" },
  statsRow: { flexDirection: "row", backgroundColor: "rgba(255,255,255,0.15)", borderRadius: 14, padding: 16 },
  statItem: { flex: 1, alignItems: "center" },
  statDivider: { width: 1, backgroundColor: "rgba(255,255,255,0.3)" },
  statNum: { fontSize: 22, fontFamily: "Inter_700Bold", color: "#fff" },
  statLabel: { fontSize: 12, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.8)" },
  card: { borderRadius: 14, padding: 16, borderWidth: 1 },
  cardTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 12 },
  label: { fontSize: 13, fontFamily: "Inter_500Medium", marginBottom: 6 },
  input: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, fontFamily: "Inter_400Regular", marginBottom: 12 },
  textArea: { height: 80, paddingTop: 10 },
  saveBtn: { borderRadius: 10, paddingVertical: 12, alignItems: "center", marginTop: 4 },
  saveBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: "#fff" },
  bioText: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 20 },
  linkRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 8 },
  linkText: { fontSize: 14, fontFamily: "Inter_400Regular", flex: 1 },
  addLinksPrompt: { flexDirection: "row", alignItems: "center", gap: 10, padding: 14, borderRadius: 12, borderWidth: 1 },
  addLinksText: { fontSize: 14, fontFamily: "Inter_500Medium" },
  sectionHeader: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 20, marginBottom: 4 },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  sectionCount: { fontSize: 14, fontFamily: "Inter_400Regular" },
  empty: { alignItems: "center", paddingTop: 32, paddingHorizontal: 40, gap: 8 },
  emptyTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center" },
  uploadBtn: { marginTop: 8, paddingHorizontal: 24, paddingVertical: 10, borderRadius: 10 },
  uploadBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: "#fff" },
  notLoggedIn: { flex: 1, alignItems: "center", justifyContent: "center", padding: 40, gap: 12 },
  nlTitle: { fontSize: 20, fontFamily: "Inter_700Bold" },
  nlText: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 20 },
  signInBtn: { marginTop: 8, paddingHorizontal: 32, paddingVertical: 12, borderRadius: 12 },
  signInBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: "#fff" },
});
