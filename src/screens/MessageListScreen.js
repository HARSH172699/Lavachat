import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity, SafeAreaView, Dimensions, ActivityIndicator, Alert, Modal, RefreshControl, DeviceEventEmitter } from 'react-native';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import LinearGradient from 'react-native-linear-gradient';
import { 
  MessageCircle, 
  ShieldCheck, 
  Flame,
  Gift,
  Users,
  Camera,
  Gamepad2,
  Mic,
  Heart,
  ClipboardCheck,
  Star,
  ChevronRight,
  UserMinus,
  Check,
  X
} from 'lucide-react-native';
import apiService from '../services/apiService';
import { BASE_URL } from '../config';
import { globalStyles, colors } from '../styles/globalStyles';

const { width } = Dimensions.get('window');

const resolveAvatar = (path) => {
  if (!path || typeof path !== 'string' || path === 'string') return null;
  if (path.startsWith('http://') || path.startsWith('https://')) return { uri: path };
  const cleanBase = (BASE_URL || 'https://landing.hostingsky.in/').replace(/\/$/, '');
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return { uri: `${cleanBase}${cleanPath}` };
};

const MESSAGES_DATA = [
  {
    id: '1',
    name: '༺𝓥𝓮𝓷𝓸𝓶 ༻',
    avatar: require('../assets/av1.jpg'),
    gender: 'male',
    country: '🇮🇳',
    userId: '100723529',
    badge: null,
  },
  {
    id: '2',
    name: 'HÄRŞH',
    avatar: require('../assets/av1.jpg'),
    gender: 'male',
    country: '🇮🇳',
    userId: '103405998',
    badge: null,
  },
  {
    id: '3',
    name: '⚡DANGER⚡',
    avatar: require('../assets/av1.jpg'),
    gender: 'male',
    country: '🇮🇳',
    userId: '6666',
    badge: { type: 'vip', text: 'SVIP 5', level: 'ID 6666' },
  },
  {
    id: '4',
    name: 'M R PATEL',
    avatar: require('../assets/av1.jpg'),
    gender: 'male',
    country: '🇮🇳',
    userId: '102853266',
    badge: null,
  },
  {
    id: '5',
    name: '"Dario;;',
    avatar: require('../assets/av1.jpg'),
    gender: 'male',
    country: '🇮🇳',
    userId: '100383556',
    badge: null,
  },
  {
    id: '6',
    name: 'Øffi¢iAł JAss',
    avatar: require('../assets/av1.jpg'),
    gender: 'male',
    country: '🇮🇳',
    userId: '110011',
    badge: { type: 'official', text: 'Official', level: 'ID 110011' },
    isOfficial: true,
  },
  {
    id: '7',
    name: '†○R† HİL🔥',
    avatar: require('../assets/av1.jpg'),
    gender: 'male',
    country: '🇮🇳',
    userId: '1300',
    badge: { type: 'vip', text: 'SVIP 3', level: 'ID 1300' },
  },
  {
    id: '8',
    name: '🤫STUPID⚡',
    avatar: require('../assets/av1.jpg'),
    gender: 'male',
    country: '🇮🇳',
    userId: '10011',
    badge: { type: 'vip', text: 'SVIP 2', level: 'ID 10011' },
  },
];

const OFFICIAL_ACHO_DATA = [
  { id: 'oa1', name: 'Official', isOfficialAcho: true, iconColors: ['#FF9500', '#FF5E3A'], iconName: ShieldCheck },
  { id: 'oa2', name: 'Reward Notification', isOfficialAcho: true, iconColors: ['#F2C94C', '#F2994A'], iconName: Gift },
  { id: 'oa3', name: 'Friends Request', isOfficialAcho: true, iconColors: ['#2F80ED', '#56CCF2'], iconName: Users },
  { id: 'oa4', name: 'moments Notificatio', isOfficialAcho: true, iconColors: ['#B06AB3', '#4568DC'], iconName: Camera },
  { id: 'oa5', name: 'Game', isOfficialAcho: true, iconColors: ['#f12711', '#f5af19'], iconName: Gamepad2 },
  { id: 'oa6', name: 'Room', isOfficialAcho: true, iconColors: ['#00C9FF', '#92FE9D'], iconName: Mic },
  { id: 'oa7', name: 'Relationship', isOfficialAcho: true, iconColors: ['#FF416C', '#FF4B2B'], iconName: Heart },
  { id: 'oa8', name: 'Review', isOfficialAcho: true, iconColors: ['#22c55e', '#16a34a'], iconName: ClipboardCheck },
  { id: 'oa9', name: 'commendation', isOfficialAcho: true, iconColors: ['#eab308', '#f59e0b'], iconName: Star },
];

export default function MessageListScreen() {
  const route = useRoute();
  const initialTab = route?.params?.initialTab || 'Message';
  const [activeTab, setActiveTab] = useState(initialTab);
  const navigation = useNavigation();
  const { userId, profile } = useSelector((state) => state.auth || {});
  const currentUserId = userId || profile?.id;

  const [friends, setFriends] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [friendRequests, setFriendRequests] = useState([]);
  const [loadingFriends, setLoadingFriends] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [showRequestsModal, setShowRequestsModal] = useState(false);

  const loadFriendsAndRequests = useCallback(async () => {
    if (!currentUserId) return;
    setLoadingFriends(true);
    try {
      const [friendsRes, reqsRes, convsRes, unreadRes] = await Promise.all([
        apiService.get(`api/User/${currentUserId}/friends?page=1&pageSize=20`).catch(() => null),
        apiService.get(`api/User/${currentUserId}/friend-requests?page=1&pageSize=20`).catch(() => null),
        apiService.get(`api/PrivateMessage/${currentUserId}/conversations`, { page: 1, pageSize: 20 }).catch(() => null),
        apiService.get(`api/PrivateMessage/${currentUserId}/unread-count`).catch(() => null),
      ]);

      const rawConvs = convsRes?.data?.data || (Array.isArray(convsRes?.data) ? convsRes.data : []);
      if (Array.isArray(rawConvs)) {
        setConversations(
          rawConvs.map((c) => {
            const u = c.user || {};
            const lm = c.lastMessage || {};
            const mType = Number(lm.messageType);
            const preview =
              mType === 6
                ? 'Room Invitation'
                : mType === 2 && !lm.text
                ? '[Image]'
                : mType === 3 && !lm.text
                ? '[Voice Message]'
                : lm.text || '';
            return {
              id: String(c.userId || u.userId),
              userId: String(c.userId || u.userId),
              profileId: String(c.userId || u.userId),
              name: u.userName || 'User',
              avatar: resolveAvatar(u.userAvatar) || require('../assets/av1.jpg'),
              gender: (c.gender || 'male').toLowerCase(),
              country: c.countryFlag || '🇮🇳',
              isOnline: Boolean(c.isOnline),
              unreadCount: Number(c.unreadCount || 0),
              lastMessageText: preview,
              badge: u.svip?.levelCode
                ? { type: 'vip', text: u.svip.levelCode, level: `ID ${c.userId || u.userId}` }
                : null,
              isOfficial: String(c.userTypeName || '').toLowerCase() === 'official',
            };
          })
        );
      } else {
        setConversations([]);
      }

      const uCount = Number(unreadRes?.data?.unreadCount ?? unreadRes?.unreadCount ?? 0);
      if (!Number.isNaN(uCount)) setUnreadCount(uCount);

      const rawFriends = friendsRes?.data?.data || (Array.isArray(friendsRes?.data) ? friendsRes.data : []);
      if (Array.isArray(rawFriends)) {
        setFriends(
          rawFriends.map((f) => ({
            id: String(f.id),
            userId: String(f.id),
            profileId: f.profileId || String(f.id),
            name: f.displayName || 'User',
            avatar: resolveAvatar(f.avatarUrl) || require('../assets/av1.jpg'),
            gender: (f.gender || 'male').toLowerCase(),
            country: '🇮🇳',
            badge: null,
            isRealFriend: true,
          }))
        );
      } else {
        setFriends([]);
      }

      const rawReqs = reqsRes?.data?.data || (Array.isArray(reqsRes?.data) ? reqsRes.data : []);
      setFriendRequests(Array.isArray(rawReqs) ? rawReqs : []);
    } catch (err) {
      console.log('MessageListScreen friends load error:', err);
    } finally {
      setLoadingFriends(false);
      setRefreshing(false);
    }
  }, [currentUserId]);

  useFocusEffect(
    useCallback(() => {
      if (route?.params?.initialTab) {
        setActiveTab(route.params.initialTab);
      }
      loadFriendsAndRequests();
    }, [loadFriendsAndRequests, route?.params?.initialTab])
  );

  useEffect(() => {
    const sub = DeviceEventEmitter.addListener('onSignalRPrivateMessage', () => {
      loadFriendsAndRequests();
    });
    return () => sub.remove();
  }, [loadFriendsAndRequests]);

  const handleApproveRequest = async (requestId, requesterName) => {
    if (!currentUserId || !requestId) return;
    try {
      const res = await apiService.post(`api/User/${currentUserId}/friend-request/${requestId}/approve`, {});
      if (res?.success) {
        Alert.alert('Friend Added', `You and ${requesterName || 'user'} are now friends!`);
        loadFriendsAndRequests();
      } else {
        Alert.alert('Error', res?.message || 'Failed to approve friend request.');
      }
    } catch (err) {
      Alert.alert('Error', err?.response?.data?.message || 'Could not approve friend request.');
    }
  };

  const handleRemoveFriend = (friendId, friendName) => {
    if (!currentUserId || !friendId) return;
    Alert.alert(
      'Remove Friend',
      `Remove ${friendName || 'this user'} from your friends?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              const res = await apiService.delete(`api/User/${currentUserId}/friend/${friendId}`);
              if (res?.success) {
                setFriends((prev) => prev.filter((f) => String(f.id) !== String(friendId)));
                Alert.alert('Removed', `${friendName || 'Friend'} removed.`);
              } else {
                Alert.alert('Error', res?.message || 'Could not remove friend.');
              }
            } catch (err) {
              Alert.alert('Error', err?.response?.data?.message || 'Failed to remove friend.');
            }
          },
        },
      ]
    );
  };

  const handleOfficialItemPress = (item) => {
    if (item.id === 'oa3') {
      loadFriendsAndRequests();
      setShowRequestsModal(true);
    } else {
      Alert.alert(item.name, 'No new updates right now.');
    }
  };

  const renderItem = ({ item }) => {
    if (item.isOfficialAcho) {
      const IconComp = item.iconName;
      const showReqBadge = item.id === 'oa3' && friendRequests.length > 0;
      return (
        <TouchableOpacity
          style={[styles.card, { padding: 10, marginBottom: 8, borderRadius: 12 }]}
          onPress={() => handleOfficialItemPress(item)}
        >
          <LinearGradient
            colors={item.iconColors}
            style={{ width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' }}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          >
            <IconComp color="#fff" size={18} />
          </LinearGradient>
          <View style={styles.infoContainer}>
            <Text style={[styles.name, { fontSize: 14, maxWidth: '100%' }]}>{item.name}</Text>
          </View>
          {showReqBadge && (
            <View style={{ backgroundColor: '#FF3B30', borderRadius: 10, paddingHorizontal: 7, paddingVertical: 2, marginRight: 6 }}>
              <Text style={{ color: '#fff', fontSize: 11, fontWeight: '700' }}>{friendRequests.length}</Text>
            </View>
          )}
          <ChevronRight color={colors.textDim} size={16} />
        </TouchableOpacity>
      );
    }

    return (
      <TouchableOpacity 
        style={styles.card}
        activeOpacity={0.85}
        onPress={() => navigation.navigate('DirectChatScreen', { friend: item })}
      >
        <LinearGradient
          colors={[colors.primary, colors.secondary]}
          style={styles.avatarRing}
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
        >
          <Image source={item.avatar} style={styles.avatar} />
        </LinearGradient>
        
        <View style={styles.infoContainer}>
          <View style={styles.nameRow}>
            <View style={styles.dot} />
            <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
            {/* Gender Icon */}
            <LinearGradient
              colors={item.gender === 'female' ? ['#FF416C', '#FF4B2B'] : ['#00C9FF', '#92FE9D']}
              style={styles.genderIcon}
              start={{x:0, y:0}}
              end={{x:1, y:0}}
            >
              <Text style={{ fontSize: 9, color: item.gender === 'female' ? '#fff' : '#000', fontWeight: 'bold' }}>
                {item.gender === 'female' ? '♀' : '♂'}
              </Text>
            </LinearGradient>
            <Text style={styles.flag}>{item.country}</Text>
            {item.isOfficial && (
              <LinearGradient colors={['#FF9500', '#FF5E3A']} style={styles.officialBadge} start={{x:0, y:0}} end={{x:1, y:0}}>
                <ShieldCheck color="#fff" size={10} />
                <Text style={styles.officialText}>Official</Text>
              </LinearGradient>
            )}
          </View>

          {item.lastMessageText ? (
            <Text style={[styles.userIdText, { color: '#BA36D2', marginTop: 2 }]} numberOfLines={1}>
              {item.lastMessageText}
            </Text>
          ) : item.badge ? (
            <LinearGradient 
              colors={item.badge.type === 'official' ? ['#FFA100', '#FF5500'] : ['#FFD700', '#FF8C00']} 
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              style={styles.idBadge}
            >
              <Text style={styles.idBadgeText}>{item.badge.level}</Text>
            </LinearGradient>
          ) : (
            <Text style={styles.userIdText}>ID {item.profileId || item.userId}</Text>
          )}
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          {item.unreadCount > 0 && (
            <View style={{ backgroundColor: '#FF3B30', borderRadius: 10, paddingHorizontal: 6, paddingVertical: 2 }}>
              <Text style={{ color: '#fff', fontSize: 10, fontWeight: '700' }}>{item.unreadCount}</Text>
            </View>
          )}
          {item.isRealFriend && (
            <TouchableOpacity
              style={{ padding: 6 }}
              onPress={() => handleRemoveFriend(item.id, item.name)}
            >
              <UserMinus size={18} color="#FF6B81" />
            </TouchableOpacity>
          )}

          <TouchableOpacity 
            style={styles.chatButton}
            onPress={() => navigation.navigate('DirectChatScreen', { friend: item })}
          >
            <LinearGradient
              colors={['rgba(0, 255, 204, 0.2)', 'rgba(0, 255, 204, 0.05)']}
              style={styles.chatIconWrapper}
            >
              <MessageCircle size={20} color={colors.primary} />
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  const listData = activeTab === 'Official Acho'
    ? OFFICIAL_ACHO_DATA
    : activeTab === 'Friends'
    ? friends
    : conversations;

  return (
    <SafeAreaView style={styles.container}>
      {/* Top Segmented Control */}
      <View style={styles.header}>
        <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 30 }}>
          <TouchableOpacity style={{ alignItems: 'center', position: 'relative' }} onPress={() => setActiveTab('Friends')}>
            <View style={{ flexDirection: 'row', position: 'relative' }}>
              <Text style={[styles.segmentText, activeTab === 'Friends' && styles.activeSegmentText, { fontSize: activeTab === 'Friends' ? 22 : 16 }]}>Friends</Text>
              {friendRequests.length > 0 && <View style={styles.redDot} />}
            </View>
            {activeTab === 'Friends' && <View style={{ position: 'absolute', bottom: -8, height: 3, width: 20, backgroundColor: colors.primary, borderRadius: 1.5 }} />}
          </TouchableOpacity>
          
          <TouchableOpacity style={{ alignItems: 'center', position: 'relative' }} onPress={() => setActiveTab('Message')}>
            <View style={{ flexDirection: 'row', position: 'relative' }}>
              <Text style={[styles.segmentText, activeTab === 'Message' && styles.activeSegmentText, { fontSize: activeTab === 'Message' ? 22 : 16 }]}>Message</Text>
              {unreadCount > 0 && <View style={styles.redDot} />}
            </View>
            {activeTab === 'Message' && <View style={{ position: 'absolute', bottom: -8, height: 3, width: 20, backgroundColor: colors.primary, borderRadius: 1.5 }} />}
          </TouchableOpacity>
          
          <TouchableOpacity style={{ alignItems: 'center', position: 'relative' }} onPress={() => setActiveTab('Official Acho')}>
            <View style={{ flexDirection: 'row', position: 'relative' }}>
              <Text style={[styles.segmentText, activeTab === 'Official Acho' && styles.activeSegmentText, { fontSize: activeTab === 'Official Acho' ? 22 : 16 }]}>Official Acho</Text>
              {friendRequests.length > 0 && <View style={styles.redDot} />}
            </View>
            {activeTab === 'Official Acho' && <View style={{ position: 'absolute', bottom: -8, height: 3, width: 20, backgroundColor: colors.primary, borderRadius: 1.5 }} />}
          </TouchableOpacity>
        </View>
      </View>

      {/* Pending Friend Requests Banner inside Friends tab */}
      {activeTab === 'Friends' && friendRequests.length > 0 && (
        <TouchableOpacity
          onPress={() => setShowRequestsModal(true)}
          style={{
            marginHorizontal: 15,
            marginBottom: 12,
            padding: 12,
            borderRadius: 14,
            backgroundColor: 'rgba(197, 13, 130, 0.18)',
            borderWidth: 1,
            borderColor: 'rgba(197, 13, 130, 0.5)',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Users color="#FF7EBC" size={20} />
            <Text style={{ color: '#fff', fontSize: 14, fontWeight: '600' }}>
              {friendRequests.length} Pending Friend Request{friendRequests.length > 1 ? 's' : ''}
            </Text>
          </View>
          <Text style={{ color: colors.primary, fontSize: 13, fontWeight: '700' }}>View & Approve</Text>
        </TouchableOpacity>
      )}

      <FlatList
        data={listData}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadFriendsAndRequests();
            }}
            tintColor={colors.primary}
          />
        }
        ListEmptyComponent={
          activeTab === 'Friends' ? (
            <View style={{ alignItems: 'center', paddingVertical: 50 }}>
              {loadingFriends ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : (
                <Text style={{ color: colors.textDim, fontSize: 15 }}>No friends yet</Text>
              )}
            </View>
          ) : null
        }
      />

      {/* Friend Requests Modal (GET api/User/{id}/friend-requests & POST approve) */}
      <Modal
        transparent
        visible={showRequestsModal}
        animationType="slide"
        onRequestClose={() => setShowRequestsModal(false)}
      >
        <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.65)' }}>
          <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={() => setShowRequestsModal(false)} />
          <View style={{
            backgroundColor: '#160C11',
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            borderWidth: 1,
            borderColor: 'rgba(133, 75, 129, 0.49)',
            maxHeight: '70%',
            padding: 18,
          }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <Text style={{ color: '#fff', fontSize: 18, fontWeight: '700' }}>
                Friend Requests ({friendRequests.length})
              </Text>
              <TouchableOpacity onPress={() => setShowRequestsModal(false)} style={{ padding: 4 }}>
                <X color="#fff" size={22} />
              </TouchableOpacity>
            </View>

            <FlatList
              data={friendRequests}
              keyExtractor={(item) => String(item.requestId)}
              ListEmptyComponent={
                <View style={{ alignItems: 'center', paddingVertical: 30 }}>
                  <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 14 }}>No pending friend requests</Text>
                </View>
              }
              renderItem={({ item }) => (
                <View style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  backgroundColor: 'rgba(255,255,255,0.05)',
                  borderRadius: 12,
                  padding: 12,
                  marginBottom: 10,
                }}>
                  <Image
                    source={resolveAvatar(item.avatarUrl) || require('../assets/av1.jpg')}
                    style={{ width: 46, height: 46, borderRadius: 23, marginRight: 12 }}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: '#fff', fontSize: 15, fontWeight: '600' }} numberOfLines={1}>
                      {item.displayName || 'User'}
                    </Text>
                    <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12 }}>
                      ID: {item.profileId || item.userId}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => handleApproveRequest(item.requestId, item.displayName)}
                    style={{
                      backgroundColor: '#C50D82',
                      paddingHorizontal: 14,
                      paddingVertical: 8,
                      borderRadius: 18,
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 5,
                    }}
                  >
                    <Check color="#fff" size={14} />
                    <Text style={{ color: '#fff', fontSize: 13, fontWeight: '600' }}>Approve</Text>
                  </TouchableOpacity>
                </View>
              )}
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background, // Lavachat Dark background
  },
  header: {
    paddingHorizontal: 15,
    paddingTop: 45, // Add some top padding to clear status bar if needed
    paddingBottom: 20,
  },
  segmentControl: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: 12,
    overflow: 'hidden',
    height: 44,
    borderWidth: 1,
    borderColor: colors.border,
  },
  segmentBtn: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
  },
  activeSegmentBtn: {
    backgroundColor: 'rgba(0, 255, 204, 0.15)', // Neon active state
  },
  segmentText: {
    color: colors.textDim,
    fontWeight: 'bold',
  },
  activeSegmentText: {
    color: colors.primary, // Neon green text
  },
  redDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FF3B30',
    position: 'absolute',
    top: 0,
    right: -8,
  },
  listContent: {
    paddingHorizontal: 15,
    paddingBottom: 100,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  avatarRing: {
    padding: 2,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 2,
    borderColor: colors.card,
  },
  infoContainer: {
    flex: 1,
    marginLeft: 15,
    justifyContent: 'center',
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary, // Lavachat Neon Green
    marginRight: 6,
  },
  name: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
    maxWidth: width * 0.35,
  },
  genderIcon: {
    width: 16,
    height: 16,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  flag: {
    fontSize: 13,
    marginLeft: 6,
  },
  officialBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    marginLeft: 8,
  },
  officialText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
    marginLeft: 3,
  },
  idBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
  },
  idBadgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '900',
    fontStyle: 'italic',
  },
  userIdText: {
    color: colors.textDim,
    fontSize: 13,
    fontWeight: '600',
  },
  chatButton: {
    padding: 5,
  },
  chatIconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  }
});
