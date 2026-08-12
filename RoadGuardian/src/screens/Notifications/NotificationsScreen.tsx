import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, RefreshControl, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { notificationService, NotificationRecord } from '@/services/notificationService';
import { Colors, Spacing } from '@/constants/theme';

export default function NotificationsScreen() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const theme = Colors[isDark ? 'dark' : 'light'];

  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await notificationService.getNotifications();
      setNotifications(res.notifications);
    } catch (e) {
      console.warn('Failed to fetch notifications', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const handleMarkAsRead = async (id: string) => {
    setNotifications((prev) => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
    try {
      await notificationService.markAsRead(id);
    } catch (e) {
      // Revert if failed
      setNotifications((prev) => prev.map(n => n._id === id ? { ...n, isRead: false } : n));
    }
  };

  const handleMarkAllRead = async () => {
    setNotifications((prev) => prev.map(n => ({ ...n, isRead: true })));
    try {
      await notificationService.markAllAsRead();
    } catch (e) {
      console.warn(e);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchNotifications();
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'alert': return 'warning';
      case 'success': return 'checkmark-circle';
      default: return 'information-circle';
    }
  };

  const getColor = (type: string) => {
    switch (type) {
      case 'alert': return '#FF3B30';
      case 'success': return '#34C759';
      default: return '#0274DF';
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>Notifications</Text>
        {notifications.some(n => !n.isRead) && (
          <TouchableOpacity onPress={handleMarkAllRead}>
            <Text style={styles.markAll}>Mark all read</Text>
          </TouchableOpacity>
        )}
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#0274DF" style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={(item) => item._id}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          contentContainerStyle={styles.list}
          ListEmptyComponent={() => (
            <View style={styles.empty}>
              <Ionicons name="notifications-off-outline" size={48} color={theme.textSecondary} />
              <Text style={[styles.emptyText, { color: theme.textSecondary }]}>No notifications yet.</Text>
            </View>
          )}
          renderItem={({ item }) => (
            <TouchableOpacity 
              style={[styles.card, { backgroundColor: item.isRead ? theme.backgroundElement : theme.backgroundSelected }]}
              onPress={() => !item.isRead && handleMarkAsRead(item._id)}
              activeOpacity={0.8}
            >
              <View style={[styles.iconWrap, { backgroundColor: getColor(item.type) + '15' }]}>
                <Ionicons name={getIcon(item.type)} size={24} color={getColor(item.type)} />
              </View>
              <View style={styles.content}>
                <Text style={[styles.cardTitle, { color: theme.text }]}>{item.title}</Text>
                <Text style={[styles.cardBody, { color: theme.textSecondary }]}>{item.body}</Text>
                <Text style={[styles.cardTime, { color: theme.textSecondary }]}>
                  {new Date(item.createdAt).toLocaleDateString()}
                </Text>
              </View>
              {!item.isRead && <View style={styles.unreadDot} />}
            </TouchableOpacity>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: Spacing.four },
  title: { fontSize: 24, fontWeight: '700' },
  markAll: { color: '#0274DF', fontWeight: '600' },
  
  list: { paddingHorizontal: Spacing.four, paddingBottom: 40 },
  card: { flexDirection: 'row', padding: 16, borderRadius: 16, marginBottom: 12, alignItems: 'center', gap: 16 },
  iconWrap: { width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center' },
  content: { flex: 1 },
  cardTitle: { fontWeight: '700', fontSize: 16, marginBottom: 4 },
  cardBody: { fontSize: 14, lineHeight: 20 },
  cardTime: { fontSize: 11, marginTop: 6, opacity: 0.7 },
  unreadDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#0274DF' },

  empty: { alignItems: 'center', marginTop: 80, opacity: 0.5 },
  emptyText: { marginTop: 12, fontSize: 16 },
});
