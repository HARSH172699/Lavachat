import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  useWindowDimensions,
  Alert,
  DeviceEventEmitter,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SvgXml } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import apiService from '../services/apiService';
import { rw, rh, rs, rf, figmaText } from '../utils/responsive';
import {
  MSG_ICON_SPEECH_SVG,
  MSG_ICON_FLAG_SVG,
  MSG_ICON_FAMILY_SVG,
  MSG_ICON_BELL_SVG,
  TIPS_BACK_ARROW_SVG,
} from '../assets/chat_room/svgIcons';

const hostAvatarSample = require('../assets/chat_room/host_avatar_sample.png');
const avatarOfficial51 = require('../assets/chat_room/msg_avatar_official_51.png');
const avatarOfficial31 = require('../assets/chat_room/msg_avatar_official_31.png');
const badgeStar22 = require('../assets/chat_room/msg_badge_star_22.png');
const badgeDiamond10 = require('../assets/chat_room/msg_badge_diamond_10.png');
const emptySadEmoji = require('../assets/chat_room/msg_empty_sad_emoji.png');
const avatarRing38 = require('../assets/chat_room/msg_avatar_ring_38.png');
const genderMale23 = require('../assets/chat_room/msg_gender_male_23.png');
const flagIndia23 = require('../assets/chat_room/msg_flag_india_23.png');
const heartOutline25 = require('../assets/chat_room/msg_heart_outline_25.png');
const momentPostThumb = require('../assets/chat_room/msg_moment_post_thumb.png');
const rejectX32 = require('../assets/chat_room/msg_reject_x_32.png');
const acceptCheck36 = require('../assets/chat_room/msg_accept_check_36.png');
const avatarMark42 = require('../assets/chat_room/msg_avatar_mark_42.png');
const genderMale17 = require('../assets/chat_room/msg_gender_male_17.png');
const flagIndia16 = require('../assets/chat_room/msg_flag_india_16.png');

const SHEET_BORDER_WIDTH = 1;

const NOTIFICATION_TYPE_MAP = {
  official: 1,
  system: 2,
  announcement: 3,
  moment: 5,
};

const formatNotificationTime = (isoString) => {
  if (!isoString) return '';
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return String(isoString);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${mm}-${dd} ${hh}:${min}`;
};

const isValidRemoteUrl = (val) => {
  if (typeof val !== 'string') return false;
  const lower = val.trim().toLowerCase();
  return (
    lower.length > 0 &&
    lower !== 'string' &&
    lower !== 'null' &&
    lower !== 'undefined' &&
    lower !== 'none'
  );
};

const formatConversationTime = (isoString) => {
  if (!isoString) return '';
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return '';
  const now = new Date();
  const isToday =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();
  if (isToday) {
    let hrs = d.getHours();
    const mins = String(d.getMinutes()).padStart(2, '0');
    const ampm = hrs >= 12 ? 'PM' : 'AM';
    hrs = hrs % 12 || 12;
    return `Today,${hrs}:${mins} ${ampm}`;
  }
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yy = String(d.getFullYear()).slice(-2);
  return `${dd}-${mm}-${yy}`;
};

const getMessagePreviewLabel = (lastMsg) => {
  if (!lastMsg) return 'Tap to start chatting';
  const mType = Number(lastMsg.messageType);
  if (mType === 6) return 'Room Invitation';
  if (mType === 2 && !lastMsg.text) return '[Image]';
  if (mType === 3 && !lastMsg.text) return '[Voice Message]';
  if (mType === 4 && !lastMsg.text) return 'Sent you a friend request';
  if (mType === 5 && !lastMsg.text) return "We have been friends. Let's chat";
  return lastMsg.text || '';
};

const INITIAL_FAMILY_APPLICATIONS = [
  { id: 'fam-1', name: 'Riya', uid: 'ID :125325', status: 'pending' },
  { id: 'fam-2', name: 'Riya', uid: 'ID :125325', status: 'pending' },
  { id: 'fam-3', name: 'Riya', uid: 'ID :125325', status: 'Pass' },
  { id: 'fam-4', name: 'Riya', uid: 'ID :125325', status: 'pending' },
  { id: 'fam-5', name: 'Riya', uid: 'ID :125325', status: 'Expired' },
  { id: 'fam-6', name: 'Riya', uid: 'ID :125325', status: 'pending' },
  { id: 'fam-7', name: 'Riya', uid: 'ID :125325', status: 'Rejected' },
];

const FIGMA_MESSAGE_THREADS = [
  { id: 'msg-1', userId: '1001', name: 'Mark Haney', subtitle: 'Hello Dear', time: 'Today,10:32 PM' },
  { id: 'msg-2', userId: '1002', name: 'Mark Haney', subtitle: 'Hello Dear', time: '11-11-26' },
  { id: 'msg-3', userId: '1003', name: 'Mark Haney', subtitle: 'Room Invitation', time: '11-11-26' },
];

export default function MessagesCenterModal({
  visible,
  onClose,
  currentUserId,
  friendsList = [],
  friendRequestsList = [],
  loadingFriends = false,
  onApproveFriendRequest,
  onDeclineFriendRequest,
  onRefreshRequests,
  onRemoveFriend,
  onUnreadCountChange,
  resolveImageUrl,
  navigation,
}) {
  const insets = useSafeAreaInsets();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const reduxUserId = useSelector((state) => state.auth?.userId);
  const effUserId = currentUserId || reduxUserId;

  // 'acho_official' | 'message' matching Figma Node 81:456
  const [activeTab, setActiveTab] = useState('acho_official');
  // null (Main 81:456) | 'official' (81:634) | 'system' (81:698) | 'announcement' (81:715)
  // | 'friend_request' (81:732) | 'moment' (94:478) | 'family' (94:523) | 'squad'
  const [activeSubView, setActiveSubView] = useState(null);
  const [familyApps, setFamilyApps] = useState(INITIAL_FAMILY_APPLICATIONS);
  const [notificationsByType, setNotificationsByType] = useState({});
  const [loadingNotifType, setLoadingNotifType] = useState({});
  const [paginationByType, setPaginationByType] = useState({});
  const [conversationsList, setConversationsList] = useState([]);
  const [loadingConversations, setLoadingConversations] = useState(false);
  const [totalUnreadCount, setTotalUnreadCount] = useState(0);

  const resolveSafeImage = (rawUrl) => {
    if (!isValidRemoteUrl(rawUrl)) return null;
    if (resolveImageUrl) return resolveImageUrl(rawUrl);
    const trimmed = rawUrl.trim();
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) return trimmed;
    return `https://landing.hostingsky.in${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
  };

  const fetchNotificationsByType = async (typeId, page = 1, append = false) => {
    if (!effUserId || !typeId) return;
    setLoadingNotifType((prev) => ({ ...prev, [typeId]: true }));
    try {
      const res = await apiService.get(`api/Notifications/${effUserId}`, {
        params: { typeId, page, pageSize: 20 },
      });
      const payload = res?.data;
      const list = Array.isArray(payload?.data)
        ? payload.data
        : Array.isArray(payload)
        ? payload
        : [];
      const pagination = payload?.pagination || null;

      setNotificationsByType((prev) => ({
        ...prev,
        [typeId]: append ? [...(prev[typeId] || []), ...list] : list,
      }));
      if (pagination) {
        setPaginationByType((prev) => ({ ...prev, [typeId]: pagination }));
      }
    } catch (err) {
      console.log(`Fetch notifications typeId=${typeId} error:`, err?.message || err);
    } finally {
      setLoadingNotifType((prev) => ({ ...prev, [typeId]: false }));
    }
  };

  const fetchConversationsAndUnread = async () => {
    if (!effUserId) return;
    setLoadingConversations(true);
    try {
      const [convRes, unreadRes] = await Promise.all([
        apiService.get(`api/PrivateMessage/${effUserId}/conversations`, {
          page: 1,
          pageSize: 20,
        }).catch(() => null),
        apiService.get(`api/PrivateMessage/${effUserId}/unread-count`).catch(() => null),
      ]);
      const rows = convRes?.data?.data || (Array.isArray(convRes?.data) ? convRes.data : []);
      if (Array.isArray(rows)) {
        setConversationsList(rows);
        rows.forEach((c) => {
          const uid = String(c.userId || c.user?.userId || '');
          if (!uid || isValidRemoteUrl(c.user?.userAvatar)) return;
          apiService
            .get(`api/User/${uid}/profile`)
            .then((pRes) => {
              const pic = pRes?.data?.profilePictureUrl || pRes?.data?.avatarUrl;
              if (isValidRemoteUrl(pic)) {
                setConversationsList((prev) =>
                  prev.map((row) =>
                    String(row.userId || row.user?.userId) === uid
                      ? { ...row, user: { ...(row.user || {}), userAvatar: pic } }
                      : row
                  )
                );
              }
            })
            .catch(() => {});
        });
      }
      const badgeCount = Number(unreadRes?.data?.unreadCount ?? unreadRes?.unreadCount ?? 0);
      if (!Number.isNaN(badgeCount)) {
        setTotalUnreadCount(badgeCount);
        onUnreadCountChange?.(badgeCount);
      }
    } catch (err) {
      console.log('Fetch conversations error:', err?.message || err);
    } finally {
      setLoadingConversations(false);
    }
  };

  useEffect(() => {
    if (!visible) {
      setActiveSubView(null);
      return;
    }
    if (effUserId) {
      fetchConversationsAndUnread();
      Promise.allSettled([1, 2, 3, 5].map((tid) => fetchNotificationsByType(tid, 1, false)));
    }
  }, [visible, effUserId]);

  useEffect(() => {
    if (!visible || !effUserId) return undefined;
    const sub = DeviceEventEmitter.addListener('onSignalRPrivateMessage', () => {
      fetchConversationsAndUnread();
    });
    return () => sub.remove();
  }, [visible, effUserId]);

  const handleOpenNotificationChannel = (subViewKey) => {
    setActiveSubView(subViewKey);
    const tid = NOTIFICATION_TYPE_MAP[subViewKey];
    if (tid) {
      fetchNotificationsByType(tid, 1, false);
    }
  };

  const hPad = Math.floor(rw(16));
  const btnGap = Math.floor(rw(2));
  const acceptDeclineWidth = Math.floor(
    (screenWidth - SHEET_BORDER_WIDTH * 2 - hPad * 2 - btnGap - 2) / 2
  );

  // Figma 81:456 main sheet is 627px; 81:559 Message tab is 410px; sub-views are 658px
  const mainSheetHeight = Math.min(rh(627), Math.floor(screenHeight * 0.85));
  const messageSheetHeight = Math.min(rh(410), Math.floor(screenHeight * 0.65));
  const subSheetHeight = Math.min(rh(658), Math.floor(screenHeight * 0.88));
  const sheetHeight = activeSubView
    ? subSheetHeight
    : activeTab === 'message'
    ? messageSheetHeight
    : mainSheetHeight;
  const bottomPad = Math.max(insets.bottom, rh(16));

  const renderSubHeader = (title) => (
    <View style={styles.subHeaderWrap}>
      <View style={styles.subHeaderRow}>
        <TouchableOpacity
          style={styles.backBtn}
          activeOpacity={0.75}
          onPress={() => setActiveSubView(null)}
        >
          <SvgXml xml={TIPS_BACK_ARROW_SVG} width={rs(40)} height={rs(40)} />
        </TouchableOpacity>
        <Text style={styles.subHeaderTitle} numberOfLines={1}>
          {title}
        </Text>
      </View>
      <View style={styles.subHeaderDivider} />
    </View>
  );

  const renderEmptyNotifications = (headerTitle) => (
    <View style={{ flex: 1 }}>
      {renderSubHeader(headerTitle)}
      <View style={styles.emptyCenter}>
        <Image source={emptySadEmoji} style={styles.emptyEmoji} resizeMode="cover" />
        <View style={styles.emptyTextWrap}>
          <Text style={styles.emptyTitle}>Opps! No Notificaitons</Text>
          <Text style={styles.emptyDesc}>
            {'Lorem Ipsum\u00a0is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been\u00a0'}
          </Text>
        </View>
      </View>
    </View>
  );

  const renderLoadMoreFooter = (typeId) => {
    const pg = paginationByType[typeId];
    if (!pg || pg.currentPage >= pg.totalPages) return null;
    const isLoading = Boolean(loadingNotifType[typeId]);
    return (
      <TouchableOpacity
        activeOpacity={0.8}
        disabled={isLoading}
        onPress={() => fetchNotificationsByType(typeId, (pg.currentPage || 1) + 1, true)}
        style={styles.loadMoreBtn}
      >
        {isLoading ? (
          <ActivityIndicator size="small" color="#FFFFFF" />
        ) : (
          <Text style={styles.loadMoreText}>Load More</Text>
        )}
      </TouchableOpacity>
    );
  };

  // 1) Official (Figma Node 81:634 + GET api/Notifications/{userId}?typeId=1)
  const renderOfficialView = () => {
    const typeId = 1;
    const items = notificationsByType[typeId] || [];
    const isLoading = Boolean(loadingNotifType[typeId]);

    if (isLoading && items.length === 0) {
      return (
        <View style={{ flex: 1 }}>
          {renderSubHeader('Acho Official')}
          <View style={styles.emptyCenter}>
            <ActivityIndicator size="small" color="#d65d80" />
          </View>
        </View>
      );
    }

    if (items.length === 0) {
      return renderEmptyNotifications('Acho Official');
    }

    return (
      <View style={{ flex: 1 }}>
        {renderSubHeader('Acho Official')}
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.officialList, { paddingBottom: bottomPad }]}
        >
          {items.map((item, idx) => {
            const person =
              item.sender ||
              (item.user && String(item.user.userId) !== String(effUserId) ? item.user : null);
            const targetUserId = person?.userId || item.senderId || item.referenceId || null;
            const personAvatarUri = resolveSafeImage(person?.userAvatar);
            const bannerUri = resolveSafeImage(item.imageUrl);
            const timeLabel = formatNotificationTime(item.createdAt);

            return (
              <View key={String(item.notificationId || `off-${idx}`)} style={styles.officialRow}>
                <Image source={avatarOfficial51} style={styles.officialAvatar} resizeMode="cover" />
                <View style={[styles.officialBubble, !person && styles.notifFeedCard]}>
                  <View style={styles.notifHeaderLine}>
                    {item.title ? (
                      <Text style={styles.notifTitleText} numberOfLines={1}>
                        {item.title}
                      </Text>
                    ) : null}
                    {!item.isRead ? <View style={styles.unreadDot} /> : null}
                  </View>

                  <Text style={styles.officialMsgText}>{item.message || ''}</Text>

                  {bannerUri ? (
                    <Image
                      source={{ uri: bannerUri }}
                      style={styles.notifBannerImg}
                      resizeMode="cover"
                    />
                  ) : null}

                  {person ? (
                    <TouchableOpacity
                      style={styles.officialInnerCard}
                      activeOpacity={0.8}
                      disabled={!targetUserId}
                      onPress={() => {
                        if (!targetUserId) return;
                        setActiveSubView(null);
                        onClose?.();
                        navigation?.navigate('UserProfileDetailScreen', { userId: targetUserId });
                      }}
                    >
                      <View style={styles.officialInnerLeft}>
                        <Image
                          source={personAvatarUri ? { uri: personAvatarUri } : avatarOfficial31}
                          style={styles.officialInnerAvatar}
                          resizeMode="cover"
                        />
                        <View style={styles.officialInnerInfo}>
                          <Text style={styles.officialInnerName}>
                            {person.userName || 'User'}
                          </Text>
                          <Text style={styles.officialInnerId}>
                            ID :{person.userId || ''}
                          </Text>
                          <View style={styles.officialBadgesRow}>
                            <Image source={badgeStar22} style={styles.badgeStar22} resizeMode="cover" />
                            <Image source={badgeDiamond10} style={styles.badgeDiamond10} resizeMode="cover" />
                          </View>
                        </View>
                      </View>
                      <View style={{ transform: [{ scaleX: -1 }] }}>
                        <SvgXml xml={TIPS_BACK_ARROW_SVG} width={rs(40)} height={rs(40)} />
                      </View>
                    </TouchableOpacity>
                  ) : null}

                  {timeLabel ? <Text style={styles.notifTimeText}>{timeLabel}</Text> : null}
                </View>
              </View>
            );
          })}
          {renderLoadMoreFooter(typeId)}
        </ScrollView>
      </View>
    );
  };

  // 2) System Notification (Figma Node 81:698 + GET api/Notifications/{userId}?typeId=2)
  // 3) Official Announcement (Figma Node 81:715 + GET api/Notifications/{userId}?typeId=3)
  const renderFeedNotificationView = (typeId, headerTitle, iconXml, iconW, iconH) => {
    const items = notificationsByType[typeId] || [];
    const isLoading = Boolean(loadingNotifType[typeId]);

    if (isLoading && items.length === 0) {
      return (
        <View style={{ flex: 1 }}>
          {renderSubHeader(headerTitle)}
          <View style={styles.emptyCenter}>
            <ActivityIndicator size="small" color="#d65d80" />
          </View>
        </View>
      );
    }

    if (items.length === 0) {
      return renderEmptyNotifications(headerTitle);
    }

    return (
      <View style={{ flex: 1 }}>
        {renderSubHeader(headerTitle)}
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.officialList, { paddingBottom: bottomPad }]}
        >
          {items.map((item, idx) => {
            const bannerUri = resolveSafeImage(item.imageUrl);
            const timeLabel = formatNotificationTime(item.createdAt);

            return (
              <View key={String(item.notificationId || `t-${typeId}-${idx}`)} style={styles.officialRow}>
                <View style={styles.iconBox}>
                  <SvgXml xml={iconXml} width={rs(iconW)} height={rs(iconH)} />
                </View>
                <View style={[styles.officialBubble, styles.notifFeedCard]}>
                  <View style={styles.notifHeaderLine}>
                    <Text style={styles.notifTitleText} numberOfLines={1}>
                      {item.title || headerTitle}
                    </Text>
                    {!item.isRead ? <View style={styles.unreadDot} /> : null}
                  </View>

                  {item.message ? (
                    <Text style={styles.officialMsgText}>{item.message}</Text>
                  ) : null}

                  {bannerUri ? (
                    <Image
                      source={{ uri: bannerUri }}
                      style={styles.notifBannerImg}
                      resizeMode="cover"
                    />
                  ) : null}

                  {timeLabel ? <Text style={styles.notifTimeText}>{timeLabel}</Text> : null}
                </View>
              </View>
            );
          })}
          {renderLoadMoreFooter(typeId)}
        </ScrollView>
      </View>
    );
  };

  // 4) Friend Request (Figma Node 81:732 - 100% Dynamic via GET /api/User/{id}/friend-requests)
  const renderFriendRequestView = () => {
    const rows = Array.isArray(friendRequestsList) ? friendRequestsList : [];

    return (
      <View style={{ flex: 1 }}>
        {renderSubHeader('Friend Request')}
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.friendReqList, { paddingBottom: bottomPad, flexGrow: 1 }]}
        >
          {loadingFriends && rows.length === 0 ? (
            <View style={styles.emptyCenter}>
              <ActivityIndicator size="small" color="#d65d80" />
            </View>
          ) : rows.length === 0 ? (
            <View style={styles.emptyCenter}>
              <Image source={emptySadEmoji} style={styles.emptyEmoji} resizeMode="cover" />
              <View style={styles.emptyTextWrap}>
                <Text style={styles.emptyTitle}>No Friend Requests</Text>
              </View>
            </View>
          ) : (
            rows.map((req, idx) => {
              const reqId = req.requestId ?? req.id ?? idx;
              const key = `live-${reqId}`;
              const avatarUri = req.avatarUrl && resolveImageUrl ? resolveImageUrl(req.avatarUrl) : null;

              return (
                <View key={key} style={styles.friendReqCard}>
                  <View style={styles.friendReqUserRow}>
                    <Image
                      source={avatarUri ? { uri: avatarUri } : avatarRing38}
                      style={styles.userAvatar38}
                      resizeMode="cover"
                    />
                    <View style={styles.friendReqInfo}>
                      <View style={styles.userNameIconRow}>
                        <Text style={styles.userNamePop14} numberOfLines={1}>
                          {req.displayName || req.userName || 'User'}
                        </Text>
                        <Image source={genderMale23} style={styles.genderIcon23} resizeMode="cover" />
                        <Image source={flagIndia23} style={styles.flagIcon23} resizeMode="cover" />
                      </View>
                      <Text style={styles.userIdPop14}>
                        ID :{req.profileId || req.userId || ''}
                      </Text>
                    </View>
                  </View>

                  <View style={[styles.reqBtnsRow, { gap: btnGap }]}>
                    <TouchableOpacity
                      activeOpacity={0.85}
                      onPress={() => onApproveFriendRequest?.(reqId, req.displayName || req.userName)}
                    >
                      <LinearGradient
                        colors={['#d65d80', '#ad57ac']}
                        start={{ x: 0, y: 0.5 }}
                        end={{ x: 1, y: 0.5 }}
                        style={[styles.acceptBtn, { width: acceptDeclineWidth }]}
                      >
                        <Text style={styles.acceptBtnText}>Accept</Text>
                      </LinearGradient>
                    </TouchableOpacity>

                    <TouchableOpacity
                      activeOpacity={0.8}
                      style={[styles.declineBtn, { width: acceptDeclineWidth }]}
                      onPress={() => {
                        onDeclineFriendRequest?.(reqId);
                        Alert.alert('Declined', 'Friend request declined.');
                      }}
                    >
                      <Text style={styles.declineBtnText}>Decline</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })
          )}
        </ScrollView>
      </View>
    );
  };

  // 5) Moment Notification (Figma Node 94:478 + GET api/Notifications/{userId}?typeId=5)
  const renderMomentNotificationView = () => {
    const typeId = 5;
    const items = notificationsByType[typeId] || [];
    const isLoading = Boolean(loadingNotifType[typeId]);

    if (isLoading && items.length === 0) {
      return (
        <View style={{ flex: 1 }}>
          {renderSubHeader('Moment Notification')}
          <View style={styles.emptyCenter}>
            <ActivityIndicator size="small" color="#d65d80" />
          </View>
        </View>
      );
    }

    if (items.length === 0) {
      return renderEmptyNotifications('Moment Notification');
    }

    return (
      <View style={{ flex: 1 }}>
        {renderSubHeader('Moment Notification')}
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.momentList, { paddingBottom: bottomPad }]}
        >
          {items.map((item, idx) => {
            const sender = item.sender || item.user || {};
            const senderId = sender.userId || item.senderId || null;
            const senderAvatarUri = resolveSafeImage(sender.userAvatar);
            const postThumbUri = resolveSafeImage(item.imageUrl);
            const actionLabel = item.message || item.title || 'Interacted with your moment';
            const lowerTitle = `${item.title || ''} ${item.message || ''}`.toLowerCase();
            const showHeart = lowerTitle.includes('like');
            const timeLabel = formatNotificationTime(item.createdAt);

            return (
              <View key={String(item.notificationId || `m-${idx}`)}>
                <TouchableOpacity
                  activeOpacity={senderId ? 0.75 : 1}
                  onPress={() => {
                    if (!senderId) return;
                    setActiveSubView(null);
                    onClose?.();
                    navigation?.navigate('UserProfileDetailScreen', { userId: senderId });
                  }}
                  style={styles.momentItemPad}
                >
                  <View style={styles.momentRow}>
                    <View style={styles.momentLeft}>
                      <Image
                        source={senderAvatarUri ? { uri: senderAvatarUri } : avatarRing38}
                        style={styles.userAvatar38}
                        resizeMode="cover"
                      />
                      <View style={styles.momentInfo}>
                        <View style={styles.userNameIconRow}>
                          <Text style={styles.userNamePop14} numberOfLines={1}>
                            {sender.userName || item.title || 'User'}
                          </Text>
                          <Image source={genderMale23} style={styles.genderIcon23} resizeMode="cover" />
                          <Image source={flagIndia23} style={styles.flagIcon23} resizeMode="cover" />
                        </View>
                        <Text style={styles.userIdPop14}>{actionLabel}</Text>
                        {showHeart ? (
                          <Image source={heartOutline25} style={styles.momentHeart} resizeMode="contain" />
                        ) : null}
                        {timeLabel ? <Text style={styles.userIdPop14}>{timeLabel}</Text> : null}
                      </View>
                    </View>
                    <Image
                      source={postThumbUri ? { uri: postThumbUri } : momentPostThumb}
                      style={styles.momentThumb}
                      resizeMode="cover"
                    />
                  </View>
                </TouchableOpacity>
                <View style={styles.sectionDivider} />
              </View>
            );
          })}
          {renderLoadMoreFooter(typeId)}
        </ScrollView>
      </View>
    );
  };

  // 6) Family News -> Family Application (Figma Node 94:523)
  const renderFamilyApplicationView = () => (
    <View style={{ flex: 1 }}>
      {renderSubHeader('Family Application')}
      <View style={styles.familyNoticeWrap}>
        <Text style={styles.familyNoticeText}>
          Family join requests that are not processed within 7 days atomatically rejected.
        </Text>
      </View>
      <View style={styles.sectionDivider} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.familyList, { paddingBottom: bottomPad }]}
      >
        {familyApps.map((app) => (
          <View key={app.id} style={styles.familyRow}>
            <View style={styles.familyLeft}>
              <Image source={avatarRing38} style={styles.userAvatar38} resizeMode="cover" />
              <View style={styles.familyInfo}>
                <Text style={styles.userNamePop14}>{app.name}</Text>
                <Text style={styles.userIdPop14}>{app.uid}</Text>
              </View>
            </View>

            {app.status === 'pending' ? (
              <View style={styles.familyActions}>
                <TouchableOpacity
                  activeOpacity={0.75}
                  onPress={() =>
                    setFamilyApps((prev) =>
                      prev.map((row) => (row.id === app.id ? { ...row, status: 'Rejected' } : row))
                    )
                  }
                >
                  <Image source={rejectX32} style={styles.familyRejectIcon} resizeMode="cover" />
                </TouchableOpacity>
                <TouchableOpacity
                  activeOpacity={0.75}
                  onPress={() =>
                    setFamilyApps((prev) =>
                      prev.map((row) => (row.id === app.id ? { ...row, status: 'Pass' } : row))
                    )
                  }
                >
                  <Image source={acceptCheck36} style={styles.familyAcceptIcon} resizeMode="cover" />
                </TouchableOpacity>
              </View>
            ) : (
              <Text
                style={[
                  styles.familyStatusText,
                  app.status === 'Pass' && { color: '#00ba00', paddingRight: rw(28) },
                  app.status === 'Expired' && { color: '#dbc521', paddingRight: rw(12) },
                  app.status === 'Rejected' && { color: '#f44336', paddingRight: rw(4) },
                ]}
              >
                {app.status}
              </Text>
            )}
          </View>
        ))}
      </ScrollView>
    </View>
  );

  // Main Screen (Figma Node 81:456)
  const renderMainMessagesView = () => (
    <View style={{ flex: 1 }}>
      {/* Tabs Row matching Figma 81:456: Acho Official | Message */}
      <View style={styles.tabsRow}>
        <TouchableOpacity
          style={styles.tabBtn}
          activeOpacity={0.75}
          onPress={() => setActiveTab('acho_official')}
        >
          <Text style={[styles.tabText, activeTab === 'acho_official' && styles.tabTextActive]}>
            Acho Official
          </Text>
          {activeTab === 'acho_official' && <View style={styles.tabIndicator} />}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.tabBtn}
          activeOpacity={0.75}
          onPress={() => {
            setActiveTab('message');
            fetchConversationsAndUnread();
          }}
        >
          <View style={styles.tabLabelBadgeRow}>
            <Text style={[styles.tabText, activeTab === 'message' && styles.tabTextActive]}>
              Message
            </Text>
            {totalUnreadCount > 0 ? (
              <View style={styles.tabUnreadBadge}>
                <Text style={styles.tabUnreadBadgeText}>
                  {totalUnreadCount > 99 ? '99+' : totalUnreadCount}
                </Text>
              </View>
            ) : null}
          </View>
          {activeTab === 'message' && <View style={styles.tabIndicator} />}
        </TouchableOpacity>
      </View>

      {activeTab === 'acho_official' ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.mainList, { paddingBottom: bottomPad }]}
        >
          {/* 1. Official */}
          <TouchableOpacity
            style={styles.channelRow}
            activeOpacity={0.75}
            onPress={() => handleOpenNotificationChannel('official')}
          >
            <View style={styles.iconBox}>
              <SvgXml xml={MSG_ICON_SPEECH_SVG} width={rs(23)} height={rs(17)} />
            </View>
            <Text style={styles.channelTitle}>
              Official{(notificationsByType[1]?.length || 0) > 0 ? ` (${notificationsByType[1].length})` : ''}
            </Text>
          </TouchableOpacity>
          <View style={styles.channelDivider} />

          {/* 2. System Notification */}
          <TouchableOpacity
            style={styles.channelRow}
            activeOpacity={0.75}
            onPress={() => handleOpenNotificationChannel('system')}
          >
            <View style={styles.iconBox}>
              <SvgXml xml={MSG_ICON_FLAG_SVG} width={rs(20)} height={rs(20)} />
            </View>
            <Text style={styles.channelTitle}>
              System Notification{(notificationsByType[2]?.length || 0) > 0 ? ` (${notificationsByType[2].length})` : ''}
            </Text>
          </TouchableOpacity>
          <View style={styles.channelDivider} />

          {/* 3. Official Announcement */}
          <TouchableOpacity
            style={styles.channelRow}
            activeOpacity={0.75}
            onPress={() => handleOpenNotificationChannel('announcement')}
          >
            <View style={styles.iconBox}>
              <SvgXml xml={MSG_ICON_FAMILY_SVG} width={rs(20)} height={rs(20)} />
            </View>
            <Text style={styles.channelTitle}>
              Official Announcement{(notificationsByType[3]?.length || 0) > 0 ? ` (${notificationsByType[3].length})` : ''}
            </Text>
          </TouchableOpacity>
          <View style={styles.channelDivider} />

          {/* 4. Friend Request */}
          <TouchableOpacity
            style={styles.channelRow}
            activeOpacity={0.75}
            onPress={() => {
              setActiveSubView('friend_request');
              onRefreshRequests?.();
            }}
          >
            <View style={styles.iconBox}>
              <SvgXml xml={MSG_ICON_FAMILY_SVG} width={rs(20)} height={rs(20)} />
            </View>
            <Text style={styles.channelTitle}>
              Friend Request{friendRequestsList?.length > 0 ? ` (${friendRequestsList.length})` : ''}
            </Text>
          </TouchableOpacity>
          <View style={styles.channelDivider} />

          {/* 5. Moment Notification (No divider below per Figma 81:456) */}
          <TouchableOpacity
            style={styles.channelRow}
            activeOpacity={0.75}
            onPress={() => handleOpenNotificationChannel('moment')}
          >
            <View style={styles.iconBox}>
              <SvgXml xml={MSG_ICON_BELL_SVG} width={rs(21)} height={rs(25)} />
            </View>
            <Text style={styles.channelTitle}>
              Moment Notification{(notificationsByType[5]?.length || 0) > 0 ? ` (${notificationsByType[5].length})` : ''}
            </Text>
          </TouchableOpacity>

          {/* 6. Family News */}
          <TouchableOpacity
            style={styles.channelRow}
            activeOpacity={0.75}
            onPress={() => setActiveSubView('family')}
          >
            <View style={styles.iconBox}>
              <SvgXml xml={MSG_ICON_BELL_SVG} width={rs(21)} height={rs(25)} />
            </View>
            <Text style={styles.channelTitle}>Family News</Text>
          </TouchableOpacity>

          {/* 7. Squad News */}
          <TouchableOpacity
            style={styles.channelRow}
            activeOpacity={0.75}
            onPress={() => setActiveSubView('squad')}
          >
            <View style={styles.iconBox}>
              <SvgXml xml={MSG_ICON_BELL_SVG} width={rs(21)} height={rs(25)} />
            </View>
            <Text style={styles.channelTitle}>Squad News</Text>
          </TouchableOpacity>
        </ScrollView>
      ) : (
        /* Message Tab matching Figma Node 81:559 + GET /api/PrivateMessage/{userId}/conversations */
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.msgTabList, { paddingBottom: bottomPad, flexGrow: 1 }]}
        >
          {(() => {
            const seenIds = new Set();
            const mergedThreads = [];

            conversationsList.forEach((c, idx) => {
              const uid = String(c.userId || c.user?.userId || `conv-${idx}`);
              seenIds.add(uid);
              const u = c.user || {};
              mergedThreads.push({
                id: uid,
                userId: uid,
                name: u.userName || 'User',
                subtitle: getMessagePreviewLabel(c.lastMessage),
                time: formatConversationTime(c.lastMessage?.sentAt),
                avatarUri: resolveSafeImage(u.userAvatar),
                gender: c.gender || 'Male',
                countryFlag: c.countryFlag || '',
                countryName: c.countryName || '',
                userTypeName: c.userTypeName || '',
                isOnline: Boolean(c.isOnline),
                unreadCount: Number(c.unreadCount || 0),
                svip: u.svip || null,
                level: u.level || null,
              });
            });

            friendsList.forEach((f, idx) => {
              const uid = String(f.id || f.userId || `friend-${idx}`);
              if (seenIds.has(uid)) return;
              seenIds.add(uid);
              mergedThreads.push({
                id: uid,
                userId: uid,
                name: f.userName || 'Friend',
                subtitle: f.lastMessage || 'Tap to chat',
                time: f.lastMessageTime || '',
                avatarUri: resolveSafeImage(f.userAvatar),
                gender: 'Male',
                countryFlag: '',
                isOnline: false,
                unreadCount: 0,
              });
            });

            if ((loadingConversations || loadingFriends) && mergedThreads.length === 0) {
              return <ActivityIndicator size="small" color="#c50d82" style={{ marginTop: rh(30) }} />;
            }

            if (mergedThreads.length === 0) {
              return (
                <View style={styles.emptyCenter}>
                  <Image source={emptySadEmoji} style={styles.emptyEmoji} resizeMode="cover" />
                  <View style={styles.emptyTextWrap}>
                    <Text style={styles.emptyTitle}>No Messages Yet</Text>
                  </View>
                </View>
              );
            }

            return mergedThreads.map((thread) => (
              <TouchableOpacity
                key={thread.id}
                style={styles.msgThreadCard}
                activeOpacity={0.8}
                onPress={() => {
                  if (thread.unreadCount > 0) {
                    const dec = thread.unreadCount;
                    setConversationsList((prev) =>
                      prev.map((row) =>
                        String(row.userId || row.user?.userId) === String(thread.userId)
                          ? { ...row, unreadCount: 0 }
                          : row
                      )
                    );
                    setTotalUnreadCount((prev) => {
                      const next = Math.max(0, prev - dec);
                      onUnreadCountChange?.(next);
                      return next;
                    });
                  }
                  onClose?.();
                  navigation?.navigate('DirectChatScreen', {
                    friend: {
                      id: thread.userId || thread.id,
                      name: thread.name,
                      userId: thread.userId || thread.id,
                      avatar: thread.avatarUri || null,
                      svip: thread.svip || null,
                      level: thread.level || null,
                      isOnline: thread.isOnline,
                    },
                  });
                }}
              >
                <View style={styles.msgThreadLeft}>
                  <View style={styles.msgThreadAvatarWrap}>
                    <Image
                      source={thread.avatarUri ? { uri: thread.avatarUri } : avatarMark42}
                      style={styles.msgThreadAvatar}
                      resizeMode="cover"
                    />
                    {thread.isOnline ? <View style={styles.msgOnlineDot} /> : null}
                  </View>
                  <View style={styles.msgThreadInfo}>
                    <View style={styles.msgThreadNameRow}>
                      <Text style={styles.msgThreadName} numberOfLines={1}>
                        {thread.name}
                      </Text>
                      <Image
                        source={genderMale17}
                        style={styles.msgThreadGenderIcon}
                        resizeMode="contain"
                      />
                      {thread.countryFlag ? (
                        <Text style={styles.msgThreadFlagEmoji}>{thread.countryFlag}</Text>
                      ) : (
                        <Image
                          source={flagIndia16}
                          style={styles.msgThreadFlagIcon}
                          resizeMode="cover"
                        />
                      )}
                    </View>
                    <Text style={styles.msgThreadSubtitle} numberOfLines={1}>
                      {thread.subtitle}
                    </Text>
                  </View>
                </View>

                {thread.unreadCount > 0 ? (
                  <View style={styles.msgCardUnreadBadge}>
                    <Text style={styles.msgCardUnreadText}>
                      {thread.unreadCount > 99 ? '99+' : thread.unreadCount}
                    </Text>
                  </View>
                ) : null}

                {thread.time ? (
                  <Text style={styles.msgThreadTime} numberOfLines={1}>
                    {thread.time}
                  </Text>
                ) : null}
              </TouchableOpacity>
            ));
          })()}
        </ScrollView>
      )}
    </View>
  );

  const renderActiveContent = () => {
    if (activeSubView === 'official') return renderOfficialView();
    if (activeSubView === 'system') {
      return renderFeedNotificationView(2, 'System Notification', MSG_ICON_FLAG_SVG, 20, 20);
    }
    if (activeSubView === 'announcement') {
      return renderFeedNotificationView(3, 'Official Announcement', MSG_ICON_FAMILY_SVG, 20, 20);
    }
    if (activeSubView === 'friend_request') return renderFriendRequestView();
    if (activeSubView === 'moment') return renderMomentNotificationView();
    if (activeSubView === 'family') return renderFamilyApplicationView();
    if (activeSubView === 'squad') return renderEmptyNotifications('Squad News');
    return renderMainMessagesView();
  };

  return (
    <Modal
      transparent={true}
      visible={visible}
      animationType="slide"
      statusBarTranslucent={true}
      onRequestClose={() => {
        if (activeSubView) {
          setActiveSubView(null);
        } else {
          onClose?.();
        }
      }}
    >
      <View style={styles.overlay}>
        <TouchableOpacity
          style={styles.backdrop}
          activeOpacity={1}
          onPress={() => {
            setActiveSubView(null);
            onClose?.();
          }}
        />
        <View style={[styles.sheet, { height: sheetHeight }]}>
          {renderActiveContent()}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
  },
  backdrop: {
    flex: 1,
  },
  sheet: {
    width: '100%',
    backgroundColor: '#160c11',
    borderWidth: SHEET_BORDER_WIDTH,
    borderBottomWidth: 0,
    borderColor: 'rgba(133, 75, 129, 0.49)',
    borderTopLeftRadius: rs(30),
    borderTopRightRadius: rs(30),
    overflow: 'hidden',
  },

  /* --- Main Sheet (Figma Node 81:456) --- */
  tabsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: rw(25),
    paddingTop: rh(22),
    paddingBottom: rh(18),
    gap: rw(24),
  },
  tabBtn: {
    position: 'relative',
    paddingBottom: rh(10),
  },
  tabText: {
    ...figmaText('Inter', '500', 16),
    color: 'rgba(255, 255, 255, 0.6)',
  },
  tabTextActive: {
    ...figmaText('Inter', '600', 18),
    color: '#FFFFFF',
  },
  tabIndicator: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: rw(24),
    height: rh(3),
    borderRadius: rs(2.5),
    backgroundColor: '#c50d82',
  },
  mainList: {
    paddingHorizontal: rw(16),
    paddingTop: rh(6),
    gap: rh(15),
  },
  channelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: rw(20),
  },
  iconBox: {
    width: rs(50),
    height: rs(50),
    borderRadius: rs(12),
    backgroundColor: '#1e1717',
    alignItems: 'center',
    justifyContent: 'center',
  },
  channelTitle: {
    ...figmaText('Inter', '500', 16, 24),
    color: '#FFFFFF',
  },
  channelDivider: {
    height: 1,
    width: '100%',
    backgroundColor: 'rgba(217, 217, 217, 0.1)',
  },

  /* --- Sub-Sheet Header (Shared: 81:634, 81:698, 81:715, 81:732, 94:478, 94:523) --- */
  subHeaderWrap: {
    paddingTop: rh(18),
  },
  subHeaderRow: {
    height: rs(40),
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: rw(64),
    position: 'relative',
  },
  backBtn: {
    position: 'absolute',
    left: rw(16),
    top: 0,
    width: rs(40),
    height: rs(40),
    alignItems: 'center',
    justifyContent: 'center',
  },
  subHeaderTitle: {
    ...figmaText('Inter', '600', 18),
    color: '#FFFFFF',
    textAlign: 'center',
  },
  subHeaderDivider: {
    height: 1,
    marginHorizontal: rw(16),
    marginTop: rh(20),
    backgroundColor: 'rgba(217, 217, 217, 0.1)',
  },
  sectionDivider: {
    height: 1,
    marginHorizontal: rw(16),
    backgroundColor: 'rgba(217, 217, 217, 0.1)',
  },

  /* --- Empty State (81:698 System Notification & 81:715 Official Announcement) --- */
  emptyCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: rw(50),
    gap: rh(10),
  },
  emptyEmoji: {
    width: rs(103),
    height: rs(103),
  },
  emptyTextWrap: {
    alignItems: 'center',
    gap: rh(10),
    width: '100%',
  },
  emptyTitle: {
    ...figmaText('Poppins', '500', 18),
    color: '#FFFFFF',
    textAlign: 'center',
  },
  emptyDesc: {
    ...figmaText('Inter', '400', 14, 22),
    color: '#FFFFFF',
    textAlign: 'center',
  },

  /* --- 1) Official (81:634) --- */
  officialList: {
    paddingHorizontal: rw(16),
    paddingTop: rh(22),
    gap: rh(20),
  },
  officialRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: rw(12),
  },
  officialAvatar: {
    width: rs(51),
    height: rs(51),
    borderRadius: rs(25.5),
  },
  officialBubble: {
    flex: 1,
    minHeight: rh(140),
    backgroundColor: '#1e1717',
    borderRadius: rs(12),
    paddingTop: rh(14),
    paddingBottom: rh(7),
    paddingHorizontal: rw(7),
    justifyContent: 'space-between',
    gap: rh(10),
  },
  officialMsgText: {
    ...figmaText('Inter', '400', 13, 15.6),
    color: '#FFFFFF',
    paddingHorizontal: rw(4),
  },
  officialInnerCard: {
    minHeight: rh(77),
    backgroundColor: 'rgba(58, 22, 45, 0.6)',
    borderRadius: rs(12),
    paddingHorizontal: rw(14),
    paddingVertical: rh(12),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  officialInnerLeft: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: rw(9),
    flex: 1,
  },
  officialInnerAvatar: {
    width: rs(31),
    height: rs(31),
    borderRadius: rs(15.5),
  },
  officialInnerInfo: {
    gap: rh(4),
  },
  officialInnerName: {
    ...figmaText('Poppins', '600', 12, 14.4),
    color: '#FFFFFF',
  },
  officialInnerId: {
    ...figmaText('Poppins', '400', 12, 14.4),
    color: '#FFFFFF',
  },
  officialBadgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: rw(3.5),
    marginTop: rh(2),
  },
  badgeStar22: {
    width: rw(24.29),
    height: rh(9.94),
  },
  badgeDiamond10: {
    width: rw(24.28),
    height: rh(9.94),
  },

  /* --- 4) Friend Request (81:732) --- */
  friendReqList: {
    paddingHorizontal: rw(16),
    paddingTop: rh(24),
    gap: rh(22),
  },
  friendReqCard: {
    gap: rh(10),
    width: '100%',
  },
  friendReqUserRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: rw(11),
  },
  userAvatar38: {
    width: rs(37.55),
    height: rs(37.55),
    borderRadius: rs(18.78),
  },
  friendReqInfo: {
    gap: rh(4.85),
    flex: 1,
  },
  userNameIconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: rw(5),
  },
  userNamePop14: {
    ...figmaText('Poppins', '600', 14.54, 17.4),
    color: '#FFFFFF',
    flexShrink: 1,
  },
  userIdPop14: {
    ...figmaText('Poppins', '400', 14.54, 17.4),
    color: '#FFFFFF',
  },
  genderIcon23: {
    width: rs(23),
    height: rs(23),
  },
  flagIcon23: {
    width: rs(23),
    height: rh(22),
  },
  reqBtnsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  acceptBtn: {
    height: rh(36),
    borderTopLeftRadius: rs(10),
    borderBottomLeftRadius: rs(10),
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: rw(14),
    paddingVertical: rh(5),
  },
  acceptBtnText: {
    ...figmaText('Inter', '500', 14),
    color: '#FFFFFF',
    textAlign: 'center',
  },
  declineBtn: {
    height: rh(36),
    backgroundColor: '#292929',
    borderTopRightRadius: rs(10),
    borderBottomRightRadius: rs(10),
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: rw(14),
    paddingVertical: rh(5),
  },
  declineBtnText: {
    ...figmaText('Inter', '400', 14),
    color: 'rgba(255, 255, 255, 0.6)',
    textAlign: 'center',
  },
  handledStatusPill: {
    height: rh(36),
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: rs(10),
    alignItems: 'center',
    justifyContent: 'center',
  },
  handledStatusText: {
    ...figmaText('Inter', '500', 14),
    color: 'rgba(255, 255, 255, 0.75)',
  },

  /* --- 5) Moment Notification (94:478) --- */
  momentList: {
    paddingTop: rh(6),
    gap: rh(7),
  },
  momentItemPad: {
    paddingHorizontal: rw(16),
    paddingVertical: rh(10),
  },
  momentRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: rw(12),
  },
  momentLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: rw(11),
  },
  momentInfo: {
    flex: 1,
    gap: rh(4.85),
  },
  momentHeart: {
    width: rs(25),
    height: rs(25),
  },
  momentCommentText: {
    ...figmaText('Poppins', '400', 14.54, 17.4),
    color: '#c50d82',
  },
  momentThumb: {
    width: rw(100),
    height: rh(94),
    borderRadius: rs(9.189),
  },

  /* --- 6) Family Application (94:523) --- */
  familyNoticeWrap: {
    paddingHorizontal: rw(18),
    paddingVertical: rh(18),
  },
  familyNoticeText: {
    ...figmaText('Inter', '400', 14, 22),
    color: '#FFFFFF',
  },
  familyList: {
    paddingHorizontal: rw(16),
    paddingTop: rh(24),
    gap: rh(21),
  },
  familyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: rw(12),
  },
  familyLeft: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: rw(11),
    flex: 1,
  },
  familyInfo: {
    gap: rh(4.85),
  },
  familyActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: rw(14),
  },
  familyRejectIcon: {
    width: rs(32),
    height: rs(32),
  },
  familyAcceptIcon: {
    width: rs(36),
    height: rs(36),
  },
  familyStatusText: {
    ...figmaText('Poppins', '600', 14.54, 17.4),
  },

  /* --- Message Tab (Figma Node 81:559) --- */
  msgTabList: {
    paddingLeft: rw(14),
    paddingRight: rw(16),
    paddingTop: rh(4),
    gap: rh(13.5),
  },
  msgThreadCard: {
    width: '100%',
    height: rh(70),
    backgroundColor: '#2a2323',
    borderWidth: 1,
    borderColor: 'rgba(135, 72, 247, 0.3)',
    borderRadius: rs(10),
    paddingHorizontal: rw(16),
    paddingVertical: rh(14),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    position: 'relative',
  },
  msgThreadLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: rw(7),
    flex: 1,
    paddingRight: rw(78),
  },
  msgThreadAvatar: {
    width: rs(42.14),
    height: rs(42.14),
    borderRadius: rs(21.07),
  },
  msgThreadInfo: {
    flex: 1,
    gap: rh(6),
    justifyContent: 'center',
  },
  msgThreadNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  msgThreadName: {
    ...figmaText('Inter', '600', 14),
    color: '#FFFFFF',
    maxWidth: rw(150),
  },
  msgThreadGenderIcon: {
    width: rs(17),
    height: rs(17),
    marginLeft: rw(7),
  },
  msgThreadFlagIcon: {
    width: rs(16),
    height: rs(16),
    borderRadius: rs(8),
    marginLeft: rw(7),
  },
  msgThreadSubtitle: {
    ...figmaText('Inter', '600', 14),
    color: '#ba36d2',
    textAlign: 'left',
  },
  msgThreadTime: {
    position: 'absolute',
    right: rw(14),
    bottom: rh(12),
    ...figmaText('Inter', '600', 9),
    color: '#FFFFFF',
    textAlign: 'right',
  },
  notifFeedCard: {
    minHeight: rh(72),
    paddingVertical: rh(12),
    paddingHorizontal: rw(12),
    justifyContent: 'flex-start',
    gap: rh(6),
  },
  notifHeaderLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: rw(8),
  },
  notifTitleText: {
    ...figmaText('Inter', '600', 14, 18),
    color: '#FFFFFF',
    flex: 1,
  },
  unreadDot: {
    width: rs(8),
    height: rs(8),
    borderRadius: rs(4),
    backgroundColor: '#c50d82',
  },
  notifBannerImg: {
    width: '100%',
    height: rh(110),
    borderRadius: rs(10),
    marginTop: rh(4),
  },
  notifTimeText: {
    ...figmaText('Inter', '400', 11, 14),
    color: 'rgba(255, 255, 255, 0.5)',
    textAlign: 'right',
    marginTop: rh(2),
  },
  loadMoreBtn: {
    alignSelf: 'center',
    marginTop: rh(6),
    paddingHorizontal: rw(18),
    paddingVertical: rh(8),
    borderRadius: rs(16),
    backgroundColor: 'rgba(197, 13, 130, 0.25)',
    borderWidth: 1,
    borderColor: 'rgba(197, 13, 130, 0.5)',
  },
  loadMoreText: {
    ...figmaText('Inter', '500', 13),
    color: '#FFFFFF',
  },
  tabLabelBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: rw(6),
  },
  tabUnreadBadge: {
    minWidth: rs(18),
    height: rs(18),
    borderRadius: rs(9),
    backgroundColor: '#FF3B30',
    paddingHorizontal: rw(5),
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabUnreadBadgeText: {
    ...figmaText('Inter', '700', 10),
    color: '#FFFFFF',
  },
  msgThreadAvatarWrap: {
    position: 'relative',
  },
  msgOnlineDot: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: rs(10),
    height: rs(10),
    borderRadius: rs(5),
    backgroundColor: '#22C55E',
    borderWidth: 1.5,
    borderColor: '#2a2323',
  },
  msgThreadFlagEmoji: {
    fontSize: rf(14),
    marginLeft: rw(7),
  },
  msgCardUnreadBadge: {
    position: 'absolute',
    right: rw(14),
    top: rh(10),
    minWidth: rs(18),
    height: rs(18),
    borderRadius: rs(9),
    backgroundColor: '#c50d82',
    paddingHorizontal: rw(5),
    alignItems: 'center',
    justifyContent: 'center',
  },
  msgCardUnreadText: {
    ...figmaText('Inter', '700', 10),
    color: '#FFFFFF',
  },
});
