import React, { useState, useEffect } from 'react';
import LuckyFeastGame from '../components/LuckyFeastGame';
import Lucky777Game from '../components/Lucky777Game';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Dimensions,
  SafeAreaView,
  TextInput,
  KeyboardAvoidingView,
  Keyboard,
  Platform,
  StatusBar,
  ActivityIndicator,
  Alert,
  DeviceEventEmitter,
  Modal,
  ScrollView,
  Switch,
  PermissionsAndroid,
  ImageBackground,
  Linking,
  Share,
  Animated,
  Easing
} from 'react-native';
import Clipboard from '@react-native-clipboard/clipboard';
import { launchImageLibrary } from 'react-native-image-picker';
import LinearGradient from 'react-native-linear-gradient';
import {
  Mic,
  MessageCircle,
  Gift,
  Gamepad2,
  Share2,
  Power,
  Settings,
  Armchair,
  Check,
  Smile,
  Mail,
  Send,
  Volume2,
  Minimize2,
  ChevronRight,
  ChevronLeft,
  Camera,
  Trash2,
  Image as ImageIcon,
  Music,
  Lock,
  Shield,
  X,
  Video as VideoIcon,
  Mic as MicIcon,
  MicOff,
  Search,
  Headphones,
  Ear,
  Heart,
  UserPlus,
  UserCheck,
  Copy,
  ExternalLink,
  LogOut,
  Award,
  Sparkles
} from 'lucide-react-native';
import { useDispatch, useSelector } from 'react-redux';
import { fetchRoomList, fetchRoomById, leaveRoom, addMessage, minimizeRoom, closeMinimizedRoom } from '../store/slices/roomSlice';
import { setProfile } from '../store/slices/authSlice';
import apiService from '../services/apiService';
import signalRService from '../services/signalRService';
import AgoraService from '../services/AgoraService';
import createAgoraRtcEngine, { 
  ChannelProfileType, 
  ClientRoleType,
  IRtcEngineEx
} from 'react-native-agora';
import Svg, {
  SvgXml,
  Defs,
  LinearGradient as SvgLinearGradient,
  RadialGradient as SvgRadialGradient,
  Stop,
  Path,
} from 'react-native-svg';
import {
  SEAT_FRAME_SVG,
  USER_ICON_SVG,
  GAME_ICON_SVG,
  MIC_ICON_SVG,
  VOLUME_ICON_SVG,
  MESSAGE_ICON_SVG,
  NAV_MINIMIZE_SVG,
  SHARE_ICON_SVG,
  MINIMIZE_ICON_SVG,
  POWER_ICON_SVG,
  MENU_GRID_SVG,
  ROCKET_DOTS_SVG,
  LUCIDE_SEARCH_SVG,
  MSG_ICON_SPEECH_SVG,
  MSG_ICON_FLAG_SVG,
  MSG_ICON_FAMILY_SVG,
  MSG_ICON_BELL_SVG,
  CHAT_SVIP_ICON_SVG,
  CHAT_BARS_LEVEL_SVG,
  CHAT_MONEY_BAG_IL_SVG
} from '../assets/chat_room/svgIcons';
import { colors } from '../styles/globalStyles';

const bgRoomImg = require('../assets/chat_room/bg_room.png');
const hostAvatarSample = require('../assets/chat_room/host_avatar_sample.png');
const roomCenterAvatar = require('../assets/chat_room/room_center_avatar.png');
const treasureChestImg = require('../assets/chat_room/treasure_chest.png');
const rocketBannerImg = require('../assets/chat_room/rocket_banner.png');
const giftBoxImg = require('../assets/chat_room/gift_box.png');
const topBadgeHeartImg = require('../assets/chat_room/top_badge_heart.png');
const iconEmojiYellowImg = require('../assets/chat_room/icon_emoji_yellow.png');
const iconMailSendImg = require('../assets/chat_room/icon_mail_send.png');
const iconTrophyImg = require('../assets/chat_room/icon_trophy.png');
const iconHandWaveImg = require('../assets/chat_room/icon_hand_wave.png');
const iconKeyboardGalleryImg = require('../assets/chat_room/icon_keyboard_gallery.png');
const iconBlueVerifiedImg = require('../assets/chat_room/icon_blue_verified.png');
const iconWarningCrisisImg = require('../assets/chat_room/icon_warning_crisis.png');
const badgeLevel22Img = require('../assets/chat_room/badge_level_22.png');
const badgeLevel10Img = require('../assets/chat_room/badge_level_10.png');
const badgeWolfLv20Img = require('../assets/chat_room/badge_level_20_wolf.png');
const iconGenderMaleImg = require('../assets/chat_room/icon_gender_male.png');
const iconFlagIndiaImg = require('../assets/chat_room/icon_flag_india.png');
const badgeSvip9Img = require('../assets/chat_room/badge_svip_9.png');
const bannerWeeklyTop1Img = require('../assets/chat_room/banner_weekly_top_1.png');
const userAvatarSampleMaleImg = require('../assets/chat_room/user_avatar_sample_male.png');
const shareSocial1Img = require('../assets/chat_room/share_social_1.png');
const shareSocial2Img = require('../assets/chat_room/share_social_2.png');
const shareSocial3Img = require('../assets/chat_room/share_social_3.png');
const shareSocial4Img = require('../assets/chat_room/share_social_4.png');
const badgeGoldVerifiedSealImg = require('../assets/chat_room/badge_gold_verified_seal.png');
const iconGiftCupChatImg = require('../assets/chat_room/icon_gift_cup_chat.png');

const { width, height } = Dimensions.get('window');

const resolveImageUrl = (path) => {
  if (!path || typeof path !== 'string' || path.trim() === '') return null;
  const cleanPath = path.trim();
  if (cleanPath.startsWith('http://') || cleanPath.startsWith('https://')) {
    return cleanPath;
  }
  return `https://landing.hostingsky.in${cleanPath.startsWith('/') ? '' : '/'}${cleanPath}`;
};

// Mock Data for Seats
const SEATS = Array(8).fill(null).map((_, i) => ({ id: i + 1, user: null }));

// Mock Data for Chat
const MESSAGES = [
  // { id: 1, user: 'System', text: 'Welcome to GameParty. Please respect each other and chat in a decent manner.', system: true },
  // { id: 2, user: 'System', text: 'Welcome LavaChat LavaChat to the room', system: true },
];

const MarqueeSlider = ({ children, duration = 9000, active = true, gap = 10, containerStyle }) => {
  const translateX = React.useRef(new Animated.Value(0)).current;
  const [contentWidth, setContentWidth] = useState(0);

  useEffect(() => {
    if (!active || contentWidth <= 0) {
      translateX.stopAnimation();
      translateX.setValue(0);
      return;
    }
    translateX.setValue(0);
    const loopAnim = Animated.loop(
      Animated.timing(translateX, {
        toValue: -contentWidth,
        duration,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    loopAnim.start();
    return () => {
      loopAnim.stop();
    };
  }, [active, contentWidth, duration, translateX]);

  return (
    <View style={[styles.marqueeOuter, containerStyle]}>
      <Animated.View
        style={[
          styles.marqueeTrack,
          { transform: [{ translateX }] },
        ]}
      >
        <View
          style={[styles.marqueeSet, { gap, paddingRight: gap }]}
          onLayout={(e) => {
            const w = e.nativeEvent.layout.width;
            if (w > 0 && Math.abs(w - contentWidth) > 1) {
              setContentWidth(w);
            }
          }}
        >
          {children}
        </View>
        <View style={[styles.marqueeSet, { gap, paddingRight: gap }]}>
          {children}
        </View>
      </Animated.View>
    </View>
  );
};

export default function ChatScreen({ navigation, route }) {
  const dispatch = useDispatch();
  const { currentRoom } = useSelector((state) => state.room);
  const { userId, profile } = useSelector((state) => state.auth);

  // Resolve Room ID
  const roomData = route?.params?.roomData;
  const activeRoomId = roomData?.id || currentRoom?.id;

  // Global Chat State (Restored)
  // const messages = useSelector((state) => state.room.messages[activeRoomId] || []);
  const [messages, setMessages] = useState([]);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showGameModal, setShowGameModal] = useState(false);
  const [showLuckyFeast, setShowLuckyFeast] = useState(false);
  const [showLucky777, setShowLucky777] = useState(false);
  const [activeSettingTab, setActiveSettingTab] = useState(null); // null | 'roomName' | 'roomNotice' | 'welcome' | 'publicScreen' | 'roomType'

  // New Features: Share, Mini Profile, Gift, Follow
  const [showShareModal, setShowShareModal] = useState(false);
  const [showGiftModal, setShowGiftModal] = useState(false);
  const [giftTargetUser, setGiftTargetUser] = useState(null);
  const [selectedGiftId, setSelectedGiftId] = useState(1);
  const [selectedGiftQty, setSelectedGiftQty] = useState(1);
  const [userCoinBalance, setUserCoinBalance] = useState(1500);
  const [selectedUserModal, setSelectedUserModal] = useState(null); // { user, seatNum, isHost }
  const [profileSheetSize, setProfileSheetSize] = useState({ width, height: 470 });
  const [isFollowingHost, setIsFollowingHost] = useState(false);
  const [followedUsers, setFollowedUsers] = useState(new Set());

  const [inputText, setInputText] = useState('');
  const [showInputBar, setShowInputBar] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const chatInputRef = React.useRef(null);
  const [previewImageUri, setPreviewImageUri] = useState(null);
  const [showRoomDetailsModal, setShowRoomDetailsModal] = useState(false);
  const [searchUserQuery, setSearchUserQuery] = useState('');
  const [inviteSearchQuery, setInviteSearchQuery] = useState('');
  const [invitedUserIds, setInvitedUserIds] = useState(new Set());
  const [showMessagesModal, setShowMessagesModal] = useState(false);
  const [activeMessageTab, setActiveMessageTab] = useState('message');
  const [roomDetails, setRoomDetails] = useState(null);
  const [loading, setLoading] = useState(!roomData?.id && !currentRoom?.id);
  const [sending, setSending] = useState(false);

  // Agora Voice States
  const agoraEngineRef = React.useRef(null); // Use Ref for engine to avoid stale closures
  const userIdRef = React.useRef(userId); // Ref to track current userId without re-binding listeners
  const isMutedRef = React.useRef(true);
  const [isJoined, setIsJoined] = useState(false);
  const [isJoining, setIsJoining] = useState(false); // Fix for -17 (Join in Progress)
  const [isMuted, setIsMuted] = useState(true);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);
  const [isSpeakerMuted, setIsSpeakerMuted] = useState(false);
  const [isPlayingSound, setIsPlayingSound] = useState(false);
  const [isEngineReady, setEngineReady] = useState(false); // Fix race condition
  const [remoteUsers, setRemoteUsers] = useState([]);
  const [speakingUsers, setSpeakingUsers] = useState(new Set());
  const hostSpeakingAnim = React.useRef(new Animated.Value(0)).current;
  
  // Derived State (Moved to top to fix ReferenceError)
  const displayRoom = roomDetails || roomData || currentRoom;
  const hostId = displayRoom?.createdBy || roomData?.createdBy;
  const isRoomOwner = Boolean(
    (userId && hostId && String(userId) === String(hostId)) ||
    (profile?.id && hostId && String(profile?.id) === String(hostId))
  );

  const [participants, setParticipants] = useState(
    displayRoom?.participants || roomData?.participants || []
  );

  // Seated state according to backend specification:
  // "userId == me and isSeated: true -> show mic and emoji; false -> hide them"
  const [isUserSeated, setIsUserSeated] = useState(() => {
    if (route.params?.joinData?.isSeated !== undefined) {
      return Boolean(route.params.joinData.isSeated);
    }
    const myId = userId || profile?.id;
    if (myId && hostId && String(myId) === String(hostId)) return true;
    const myP = (roomData?.participants || []).find(p => String(p.userId) === String(myId));
    return Boolean(myP?.isSeated || (myP?.seatNumber !== null && myP?.seatNumber !== undefined));
  });

  // Sync participants whenever displayRoom.participants updates from API
  useEffect(() => {
    if (displayRoom?.participants && Array.isArray(displayRoom.participants)) {
      setParticipants(displayRoom.participants);
    }
  }, [displayRoom?.participants]);

  // Sync isUserSeated when participants or room owner state changes
  useEffect(() => {
    const currentUserId = userId || profile?.id;
    if (!currentUserId) return;
    const myP = participants.find(p => String(p.userId) === String(currentUserId));
    if (myP) {
      const seated = Boolean(myP.isSeated !== false && (myP.seatNumber !== null && myP.seatNumber !== undefined));
      setIsUserSeated(seated);
      return;
    }
    if (isRoomOwner) {
      setIsUserSeated(true);
    }
  }, [participants, isRoomOwner, userId, profile?.id]);

  // Handle Agora audio broadcasting vs audience mode based on isUserSeated
  useEffect(() => {
    const engine = agoraEngineRef.current;
    if (!engine) return;
    if (isUserSeated) {
      engine.setClientRole(ClientRoleType.ClientRoleBroadcaster);
      engine.muteLocalAudioStream(false);
      setIsMuted(false);
    } else {
      engine.setClientRole(ClientRoleType.ClientRoleAudience);
      engine.muteLocalAudioStream(true);
      setIsMuted(true);
    }
  }, [isUserSeated]);

  const hostParticipant = participants.find(p => hostId && String(p.userId) === String(hostId));

  // Host speaking / blinking logic:
  // If host is muted, they must NEVER blink!
  // If current logged-in user is NOT the room owner, the host avatar must ONLY blink when the actual host speaks!
  const isHostSpeakingMuted = isRoomOwner ? isMuted : Boolean(hostParticipant?.isMuted);
  const isHostBlinking = !isHostSpeakingMuted && (
    isRoomOwner
      ? (!isMuted && (speakingUsers.has(String(userId)) || (profile?.id && speakingUsers.has(String(profile.id)))))
      : Boolean(hostId && speakingUsers.has(String(hostId)))
  );

  useEffect(() => {
    let animLoop = null;
    if (isHostBlinking) {
      animLoop = Animated.loop(
        Animated.sequence([
          Animated.timing(hostSpeakingAnim, {
            toValue: 1,
            duration: 380,
            useNativeDriver: true,
          }),
          Animated.timing(hostSpeakingAnim, {
            toValue: 0.35,
            duration: 380,
            useNativeDriver: true,
          }),
        ])
      );
      animLoop.start();
    } else {
      Animated.timing(hostSpeakingAnim, {
        toValue: 0,
        duration: 220,
        useNativeDriver: true,
      }).start();
    }

    return () => {
      if (animLoop) {
        animLoop.stop();
      }
    };
  }, [isHostBlinking, hostSpeakingAnim]);

  // Cache fresh profile avatars & metadata (Lv, IL, SVIP, name) by userId
  const [freshAvatarsMap, setFreshAvatarsMap] = useState({});
  const [userMetaMap, setUserMetaMap] = useState({});
  const fetchedAvatarIdsRef = React.useRef(new Set());

  useEffect(() => {
    const currentUId = userId || profile?.id;
    const targets = [];
    if (hostId && !fetchedAvatarIdsRef.current.has(String(hostId))) {
      targets.push(hostId);
    }
    participants.forEach((p) => {
      if (p?.userId && !fetchedAvatarIdsRef.current.has(String(p.userId))) {
        targets.push(p.userId);
      }
    });
    messages.forEach((m) => {
      if (m?.userId && !m.system && !fetchedAvatarIdsRef.current.has(String(m.userId))) {
        targets.push(m.userId);
      }
    });

    targets.forEach(async (uid) => {
      const uidStr = String(uid);
      if (fetchedAvatarIdsRef.current.has(uidStr)) return;
      fetchedAvatarIdsRef.current.add(uidStr);
      if (currentUId && uidStr === String(currentUId)) {
        const myFresh = resolveImageUrl(profile?.profilePictureUrl) || resolveImageUrl(profile?.avatarUrl);
        if (myFresh) {
          setFreshAvatarsMap((prev) => ({ ...prev, [uidStr]: myFresh }));
        }
        setUserMetaMap((prev) => ({
          ...prev,
          [uidStr]: {
            displayName: profile?.displayName || profile?.name,
            level: profile?.level?.levelNumber || profile?.levelNumber || 28,
            il: profile?.influenceLevel || profile?.il || 25,
            svip: profile?.svip?.levelName || profile?.svip?.levelCode || 'SVIP',
          }
        }));
        if (myFresh) return;
      }
      try {
        const res = await apiService.get(`api/User/${uidStr}/profile`);
        const d = res?.data;
        const freshUrl = resolveImageUrl(d?.profilePictureUrl || d?.avatarUrl);
        if (freshUrl) {
          setFreshAvatarsMap((prev) => ({ ...prev, [uidStr]: freshUrl }));
        }
        if (d) {
          setUserMetaMap((prev) => ({
            ...prev,
            [uidStr]: {
              displayName: d.displayName || d.name,
              level: d.level?.levelNumber || d.levelNumber || 22,
              il: d.influenceLevel || d.il || 25,
              svip: d.svip?.levelName || d.svip?.levelCode || 'SVIP',
            }
          }));
        }
      } catch (e) {
        // Ignore silent profile fetch error
      }
    });
  }, [participants, messages, hostId, userId, profile?.id, profile?.profilePictureUrl, profile?.avatarUrl, profile?.name, profile?.displayName]);

  // Persistent Room Cover Image Cache (holds the valid cover once loaded so it never drops to empty string/null)
  const roomCoverImageRef = React.useRef(null);
  const resolvedRoomImagePath = resolveImageUrl(displayRoom?.imagePath || roomDetails?.imagePath);
  if (resolvedRoomImagePath) {
    roomCoverImageRef.current = resolvedRoomImagePath;
  }

  const hostName = displayRoom?.creatorName || hostParticipant?.userName || 'Host';

  const myFreshProfileAvatar = resolveImageUrl(profile?.profilePictureUrl) || resolveImageUrl(profile?.avatarUrl);

  const hostAvatarUrl =
    (String(userId || profile?.id) === String(hostId) ? myFreshProfileAvatar : null) ||
    (hostId ? freshAvatarsMap[String(hostId)] : null) ||
    resolveImageUrl(hostParticipant?.userAvatar) ||
    resolveImageUrl(hostParticipant?.profilePictureUrl) ||
    resolveImageUrl(displayRoom?.creatorAvatar);

  // Room cover image (only from uploaded room image; if not uploaded, falls back to roomCenterAvatar so user profile avatar is not duplicated)
  const roomAvatarUrl = 
    roomCoverImageRef.current ||
    resolveImageUrl(displayRoom?.imagePath);

  const roomAvatarSource = React.useMemo(() => {
    return roomAvatarUrl ? { uri: roomAvatarUrl } : roomCenterAvatar;
  }, [roomAvatarUrl]);

  const hostAvatarSource = React.useMemo(() => {
    return hostAvatarUrl ? { uri: hostAvatarUrl } : hostAvatarSample;
  }, [hostAvatarUrl]);
  
  // Track Agora's assigned UID (int) to map it back to our DB User ID (string)
  const agoraUidRef = React.useRef(0); 

  const currentParticipant = participants.find(p => String(p.userId) === String(userId));

  // Online Room Users list for Room Details Popup (Figma Frame 1171276663 / Node 20:640)
  const onlineUsersList = React.useMemo(() => {
    const list = [];
    const hostName = displayRoom?.creatorName || hostParticipant?.userName || 'Mark Haney';
    const hostUid = displayRoom?.createdBy || hostId || 125325;
    
    // Add Host as the primary online room user
    list.push({
      id: 'host_' + hostUid,
      userId: hostUid,
      userName: hostName,
      userAvatar: hostAvatarUrl,
      isHost: true,
      starLevel: 22,
      shieldLevel: 10,
    });

    // Add other room participants
    if (Array.isArray(participants)) {
      participants.forEach((p, idx) => {
        if (String(p.userId) !== String(hostUid)) {
          list.push({
            id: p.id || p.userId || ('p_' + idx),
            userId: p.userId,
            userName: p.userName || 'User',
            userAvatar: p.userAvatar || p.imagePath,
            isHost: false,
            starLevel: 22,
            shieldLevel: 10,
          });
        }
      });
    }

    return list;
  }, [displayRoom, hostParticipant, hostAvatarUrl, hostId, participants]);

  const filteredOnlineUsers = React.useMemo(() => {
    if (!searchUserQuery || !searchUserQuery.trim()) return onlineUsersList;
    const q = searchUserQuery.toLowerCase().trim();
    return onlineUsersList.filter(u => (u.userName || '').toLowerCase().includes(q));
  }, [onlineUsersList, searchUserQuery]);

  const [friendsList, setFriendsList] = useState([]);
  const [friendRequestsList, setFriendRequestsList] = useState([]);
  const [sentFriendRequestIds, setSentFriendRequestIds] = useState(new Set());
  const [loadingFriends, setLoadingFriends] = useState(false);

  const fetchFriendsAndRequests = React.useCallback(async () => {
    const effUserId = userId || profile?.id;
    if (!effUserId) return;
    setLoadingFriends(true);
    try {
      const [friendsRes, reqsRes] = await Promise.all([
        apiService.get(`api/User/${effUserId}/friends?page=1&pageSize=20`).catch(() => null),
        apiService.get(`api/User/${effUserId}/friend-requests?page=1&pageSize=20`).catch(() => null),
      ]);
      const rawFriends = friendsRes?.data?.data || (Array.isArray(friendsRes?.data) ? friendsRes.data : []);
      if (Array.isArray(rawFriends)) {
        setFriendsList(
          rawFriends.map(f => ({
            id: f.id,
            userId: f.id,
            userName: f.displayName || f.userName || 'Friend',
            userAvatar: f.avatarUrl || null,
            profileId: f.profileId || f.id,
          }))
        );
      } else {
        setFriendsList([]);
      }

      const rawReqs = reqsRes?.data?.data || (Array.isArray(reqsRes?.data) ? reqsRes.data : []);
      if (Array.isArray(rawReqs)) {
        setFriendRequestsList(rawReqs);
      } else {
        setFriendRequestsList([]);
      }
    } catch (err) {
      console.log('Error fetching friends/requests:', err);
    } finally {
      setLoadingFriends(false);
    }
  }, [userId, profile?.id]);

  useEffect(() => {
    if (showShareModal || showMessagesModal || selectedUserModal) {
      fetchFriendsAndRequests();
    }
  }, [showShareModal, showMessagesModal, selectedUserModal, fetchFriendsAndRequests]);

  const handleSendFriendRequest = async (targetUserId, targetUserName) => {
    const effUserId = userId || profile?.id;
    if (!effUserId || !targetUserId) return;
    if (String(effUserId) === String(targetUserId)) {
      Alert.alert('Info', 'You cannot send a friend request to yourself.');
      return;
    }
    try {
      const res = await apiService.post(`api/User/${effUserId}/friend-request`, {
        receiverId: Number(targetUserId),
      });
      if (res?.success) {
        setSentFriendRequestIds(prev => new Set(prev).add(String(targetUserId)));
        Alert.alert('Friend Request', res?.message || `Friend request sent to ${targetUserName || 'user'}!`);
      } else {
        Alert.alert('Friend Request', res?.message || 'Could not send friend request.');
      }
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || 'Failed to send friend request.';
      Alert.alert('Friend Request', msg);
    }
  };

  const handleApproveFriendRequest = async (requestId, requesterName) => {
    const effUserId = userId || profile?.id;
    if (!effUserId || !requestId) return;
    try {
      const res = await apiService.post(`api/User/${effUserId}/friend-request/${requestId}/approve`, {});
      if (res?.success) {
        Alert.alert('Approved', `You and ${requesterName || 'user'} are now friends!`);
        fetchFriendsAndRequests();
      } else {
        Alert.alert('Error', res?.message || 'Failed to approve friend request.');
      }
    } catch (err) {
      Alert.alert('Error', err?.response?.data?.message || 'Failed to approve request.');
    }
  };

  const handleRemoveFriend = async (friendId, friendName) => {
    const effUserId = userId || profile?.id;
    if (!effUserId || !friendId) return;
    Alert.alert(
      'Remove Friend',
      `Are you sure you want to remove ${friendName || 'this user'} from your friends?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              const res = await apiService.delete(`api/User/${effUserId}/friend/${friendId}`);
              if (res?.success) {
                setFriendsList(prev => prev.filter(f => String(f.id) !== String(friendId)));
                Alert.alert('Removed', `${friendName || 'Friend'} removed.`);
              } else {
                Alert.alert('Error', res?.message || 'Failed to remove friend.');
              }
            } catch (err) {
              Alert.alert('Error', err?.response?.data?.message || 'Failed to remove friend.');
            }
          }
        }
      ]
    );
  };

  const filteredFriendsList = React.useMemo(() => {
    if (!inviteSearchQuery || !inviteSearchQuery.trim()) return friendsList;
    const q = inviteSearchQuery.toLowerCase().trim();
    return friendsList.filter(u => (u.userName || '').toLowerCase().includes(q));
  }, [friendsList, inviteSearchQuery]);

  const handleToggleInvite = (id) => {
    setInvitedUserIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
        Alert.alert('Invitation Sent', 'Invite sent to friend successfully!');
      }
      return next;
    });
  };

  const handleShareSocial = async (type) => {
    const roomTitle = displayRoom?.title || 'Voice Room';
    const roomId = displayRoom?.id || activeRoomId || '1060';
    const shareMessage = `Join my room "${roomTitle}" (ID: ${roomId}) on LavaChat! https://landing.hostingsky.in/room/${roomId}`;

    if (type === 'whatsapp') {
      try {
        const url = `whatsapp://send?text=${encodeURIComponent(shareMessage)}`;
        const canOpen = await Linking.canOpenURL(url);
        if (canOpen) {
          await Linking.openURL(url);
        } else {
          await Share.share({ message: shareMessage });
        }
      } catch (e) {
        await Share.share({ message: shareMessage });
      }
    } else if (type === 'copy') {
      Clipboard.setString(shareMessage);
      Alert.alert('Copied', 'Room invite link copied to clipboard!');
    } else {
      try {
        await Share.share({ message: shareMessage });
      } catch (e) {
        Clipboard.setString(shareMessage);
        Alert.alert('Copied', 'Room invite link copied to clipboard!');
      }
    }
  };
  const welcomeUserName = 
    profile?.displayName || 
    profile?.name || 
    profile?.userName || 
    currentParticipant?.userName || 
    displayRoom?.creatorName ||
    hostParticipant?.userName ||
    (userId ? `User ${userId}` : 'User');

  // Keep userIdRef in sync
  useEffect(() => {
    userIdRef.current = userId;
  }, [userId]);

  // Fetch profile if missing
  useEffect(() => {
    if (userId && !profile) {
      apiService.get(`api/User/${userId}/profile`).then(res => {
        if (res?.success && res?.data) {
          dispatch(setProfile(res.data));
        }
      }).catch(err => console.log('ChatScreen profile fetch error:', err));
    }
  }, [userId, profile, dispatch]);

  // Check if current user is already following room host
  useEffect(() => {
    if (userId && hostId) {
      apiService.get(`api/User/${userId}/following`)
        .then(res => {
          const list = res?.data || res || [];
          if (Array.isArray(list) && list.some(u => String(u?.id || u?.userId) === String(hostId))) {
            setIsFollowingHost(true);
          }
        })
        .catch(() => {});
    }
  }, [userId, hostId]);

  // Auto-focus keyboard directly when chat input dock is opened
  useEffect(() => {
    if (showInputBar) {
      const t1 = setTimeout(() => {
        chatInputRef.current?.focus();
      }, 60);
      const t2 = setTimeout(() => {
        chatInputRef.current?.focus();
      }, 150);
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
      };
    }
  }, [showInputBar]);

  // Track soft keyboard height so input dock sits cleanly on top of keyboard
  useEffect(() => {
    const showSub = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      (e) => {
        setKeyboardHeight(e.endCoordinates.height);
      }
    );
    const hideSub = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => {
        setKeyboardHeight(0);
        setShowInputBar(false);
      }
    );
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  // Fetch room details function
  const fetchRoomDetails = async () => {
    const targetRoomId = activeRoomId;
    if (!targetRoomId) return;

    try {
      console.log(`📡 Fetching single Room details: /api/Room/${targetRoomId}`);
      const result = await dispatch(fetchRoomById(targetRoomId));
      if (fetchRoomById.fulfilled.match(result) && result.payload) {
        const payloadData = result.payload?.data || result.payload;
        if (payloadData?.id) {
          console.log('✅ Room details loaded successfully for:', payloadData?.title);
          setRoomDetails(prev => {
            const preservedImagePath = payloadData?.imagePath || prev?.imagePath;
            return {
              ...prev,
              ...payloadData,
              imagePath: preservedImagePath,
            };
          });
          return;
        }
      }

      // Fallback: search in room list directly without touching Redux global loading state
      const listResponse = await apiService.get('/api/Room/list?page=1&pageSize=30');
      const list = listResponse?.data?.data || listResponse?.data || [];
      if (Array.isArray(list)) {
        const room = list.find(r => String(r.id) === String(targetRoomId));
        if (room) {
          setRoomDetails(prev => ({
            ...room,
            imagePath: prev?.imagePath || room?.imagePath,
          }));
        }
      }
    } catch (error) {
      console.error('Error fetching room details:', error);
    }
  };

  useEffect(() => {
    let isMounted = true;
    const targetRoomId = activeRoomId;

    const initialFetch = async () => {
      // Only show full loading screen if we don't already have room data
      if (!displayRoom?.id && !roomData?.id) {
        setLoading(true);
      }
      try {
        await fetchRoomDetails();
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    if (targetRoomId) {
      initialFetch();

      // Refresh silently every 10 seconds in the background
      const interval = setInterval(() => {
        fetchRoomDetails();
      }, 10000);

      // Cleanup interval on unmount
      return () => {
        isMounted = false;
        clearInterval(interval);
      };
    } else {
      setLoading(false);
    }
  }, [activeRoomId]);


  useEffect(() => {
    // 1. Force Connect
    const initConnection = async () => {
      const effUserId = userId || profile?.id || 1006;
      console.log("♻️ ChatScreen Mount: Refreshing Connection for user:", effUserId);
      const connected = await signalRService.startConnection(effUserId);
      if (connected && activeRoomId) {
        await signalRService.joinRoomHub(activeRoomId, effUserId);
      }
    };
    initConnection();

    console.log("🎧 Registering Persistent Event Listener");

    const subscription = DeviceEventEmitter.addListener(
      "onSignalRMessage",
      (data) => {
        const currentUserId = userId || profile?.id || 1006;
        console.log("📥 SignalR Incoming:", data);

        const incomingText = (data.text || data.message || "").trim();
        if (!incomingText) return;

        const incomingUserId = data.userId;
        const isMe = String(incomingUserId) === String(currentUserId);
        const incomingUser = data.userName || data.username || (isMe ? (profile?.name || "You") : "User");

        // Refresh room details if user joined
        if (incomingText.toLowerCase().includes("joined")) {
          fetchRoomDetails();
        }

        // Parse image if present in incoming message BEFORE pending/duplicate checks
        let incomingImageUri = data.imageUri || null;
        let cleanText = incomingText;
        if (incomingText.includes("[PHOTO]:")) {
          const parts = incomingText.split("[PHOTO]:");
          incomingImageUri = parts[1]?.trim();
          cleanText = "Shared a photo";
        }

        setMessages(currentMessages => {
          // If message is from ME, resolve pending local optimistic message (text or photo)
          if (isMe) {
            const pendingIdx = currentMessages.findIndex(m =>
              m.pending &&
              String(m.userId) === String(incomingUserId) &&
              (incomingImageUri
                ? (m.imageUri === incomingImageUri || m.text.trim() === cleanText)
                : m.text.trim() === cleanText)
            );
            if (pendingIdx !== -1) {
              const updated = [...currentMessages];
              updated[pendingIdx] = {
                ...updated[pendingIdx],
                pending: false,
                id: data.id || updated[pendingIdx].id
              };
              return updated;
            }
          }

          // Duplicate check: if already present within 5 seconds, ignore (prevents photo/text duplication)
          const isDuplicate = currentMessages.some(m =>
            String(m.userId) === String(incomingUserId) &&
            (Date.now() - (m.time || 0) < 5000) &&
            (incomingImageUri
              ? (m.imageUri === incomingImageUri)
              : (m.text.trim() === cleanText))
          );
          if (isDuplicate) {
            return currentMessages;
          }

          // Add message
          return [...currentMessages, {
            id: `${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            userId: incomingUserId,
            user: incomingUser,
            text: cleanText,
            imageUri: incomingImageUri,
            isMe: isMe,
            pending: false,
            time: Date.now()
          }];
        });
      }
    );

    const seatSub = DeviceEventEmitter.addListener(
      "onSignalRSeatUpdated",
      (data) => {
        console.log("🪑 SignalR SeatUpdated Event:", data);
        if (data) {
          const currentUserId = userId || profile?.id || 1006;
          const uId = data.userId || data.user?.userId;
          const sNum = data.seatNumber;
          const isSeated = Boolean(data.isSeated);
          const isMe = String(uId) === String(currentUserId);

          if (isMe) {
            console.log(`🎤 My seat status updated: isSeated=${isSeated}, seatNumber=${sNum}`);
            setIsUserSeated(isSeated);
          }

          if (isSeated && sNum !== null && sNum !== undefined) {
            setParticipants(prev => {
              const filtered = prev.filter(p => String(p.userId) !== String(uId) && Number(p.seatNumber) !== Number(sNum));
              const newP = {
                userId: Number(uId),
                userName: data.userName || data.user?.userName || 'User',
                seatNumber: Number(sNum),
                isSeated: true,
                isSuperSeat: Boolean(data.isSuperSeat),
                userAvatar: data.userAvatar || data.user?.userAvatar || null,
                profilePictureUrl: data.userAvatar || data.user?.userAvatar || null,
              };
              return [...filtered, newP];
            });
          } else {
            // Unseated / removed from seat -> back to audience
            setParticipants(prev => prev.filter(p => String(p.userId) !== String(uId) && (sNum ? Number(p.seatNumber) !== Number(sNum) : true)));
          }
        }
      }
    );

    const inviteSub = DeviceEventEmitter.addListener(
      "onSignalRSeatInviteReceived",
      (data) => {
        console.log("🪑 SignalR SeatInviteReceived Event:", data);
        if (!data) return;
        const invId = data.id || data.inviteId;
        const sNum = data.seatNumber;
        const rId = data.roomId || activeRoomId;
        const currentUserId = userId || profile?.id || 1006;
        if (invId && rId) {
          Alert.alert(
            'Seat Invitation 🪑',
            `You are invited to Seat No. ${sNum}. Join this seat?`,
            [
              {
                text: 'Decline',
                style: 'cancel',
                onPress: () => apiService.post(`api/Room/${rId}/seat/invite/${invId}/decline`, { userId: Number(currentUserId) }).catch(() => {}),
              },
              {
                text: 'Accept',
                onPress: async () => {
                  try {
                    await apiService.post(`api/Room/${rId}/seat/invite/${invId}/accept`, { userId: Number(currentUserId) });
                    setIsUserSeated(true);
                  } catch (e) {
                    console.log('Accept invite error:', e);
                  }
                },
              },
            ]
          );
        }
      }
    );

    return () => {
      subscription.remove();
      seatSub.remove();
      inviteSub.remove();
      console.log("🔇 Listener Removed");
    };
  }, [activeRoomId, dispatch, userId, profile?.id]);

  // Request Permissions (Audio + Bluetooth for Android 12+)
  const requestPermissions = async () => {
    if (Platform.OS === 'android') {
        const permissions = [
            PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
        ];

        // Android 12+ requires Bluetooth Connect
        if (Platform.Version >= 31) {
            permissions.push(PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT);
        }

        try {
            const granted = await PermissionsAndroid.requestMultiple(permissions);
            
            const recordAudioGranted = granted[PermissionsAndroid.PERMISSIONS.RECORD_AUDIO] === PermissionsAndroid.RESULTS.GRANTED;
            const bluetoothGranted = Platform.Version >= 31 
                ? granted[PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT] === PermissionsAndroid.RESULTS.GRANTED
                : true;

            console.log(`🔐 Permissions Check: Mic=${recordAudioGranted}, BT=${bluetoothGranted}`);
            return recordAudioGranted && bluetoothGranted;
        } catch (err) {
            console.warn(err);
            return false;
        }
    }
    return true;
  };

  // Initialize Agora Engine
  useEffect(() => {
    const initAgora = async () => {
      try {
        if (!await requestPermissions()) {
            Alert.alert('Permission Denied', 'Microphone permission is required for voice chat.');
            return;
        }

        const appId = AgoraService.appId || 'a2f31714e8d54faebcf95d9af61a3f4a';
        agoraEngineRef.current = createAgoraRtcEngine();
        const engine = agoraEngineRef.current;
        
        // Enable audio
        engine.enableAudio();
        
        // 🛠️ CONFIG LIKE "InChat" / "GameParty" APP:
        // 1. Force OpenSL ES Driver (Fixes "No Sound" on OnePlus/Xiaomi)
        engine.setParameters('{"che.audio.opensl":true}');
        
        // 2. Use "Live Broadcasting" (Not Communication) for High Quality Music+Voice
        engine.setChannelProfile(ChannelProfileType.ChannelProfileLiveBroadcasting);
        
        // 3. Audio Profile: High Quality (4) + Game Streaming (3)
        // This forces Android to use "Media Volume" (Music) instead of "Call Volume".
        engine.setAudioProfile(4, 3); // 4=MusicHighQuality, 3=GameStreaming

        engine.initialize({ 
            appId,
            channelProfile: ChannelProfileType.ChannelProfileLiveBroadcasting,
        });
        
        // 4. Force Loudspeaker to be the DEFAULT route
        engine.setDefaultAudioRouteToSpeakerphone(true);
        engine.setEnableSpeakerphone(true); // Immediate force
        
        // 5. Volume Normalization (Don't over-boost, allows standard media controls)
        engine.adjustPlaybackSignalVolume(100); 
        engine.adjustRecordingSignalVolume(100);
        
        // Event Handlers - FULL DEBUG SUITE
        engine.registerEventHandler({
          onJoinChannelSuccess: (_connection, uid) => {
            console.log(`✅ [AGORA] Join Success. Channel: ${_connection.channelId}, LocalUID: ${uid}`);
            setIsJoined(true);
            agoraUidRef.current = uid;
            agoraEngineRef.current?.enableAudioVolumeIndication(200, 3, true);
            
            // 🕒 DELAYED SPEAKER ENFORCEMENT (Fix for OnePlus)
            setTimeout(() => {
                console.log("⏰ Forcing Speakerphone (Delayed)...");
                agoraEngineRef.current?.setEnableSpeakerphone(true);
            }, 1000);
          },
          onLeaveChannel: (_connection, stats) => {
             console.log(`👋 [AGORA] Left Channel. Duration: ${stats.duration}s`);
             setIsJoined(false);
          },
          onUserJoined: (_connection, uid) => {
             console.log(`👤 [AGORA] Remote User Joined: ${uid}`);
             setRemoteUsers(prev => [...prev, uid]);
          },
          onUserOffline: (_connection, uid, reason) => {
             console.log(`👋 [AGORA] Remote User Left: ${uid} (Reason: ${reason})`);
             setRemoteUsers(prev => prev.filter(id => id !== uid));
          },

          // 1. CONNECTION HEALTH
          onConnectionStateChanged: (_connection, state, reason) => {
              const states = ['Disconnected', 'Connecting', 'Connected', 'Reconnecting', 'Failed'];
              const reasons = ['None', 'InvalidArg', 'TimedOut', 'Interrupted', 'Banned', 'TooManyCalls', 'TokenExpired'];
              console.log(`🔌 [AGORA] Connection State: ${states[state] || state} (Reason: ${reasons[reason] || reason})`);
          },

          // 2. AUDIO ROUTING (Speaker/Ear/Headset)
          onAudioRoutingChanged: (routing) => {
              // 0=Default, 1=Headset, 2=Earpiece, 3=Speakerphone, 4=External, 5=Bluetooth
              const routes = ['Default', 'Headset', 'Earpiece', 'Speakerphone', 'External', 'Bluetooth'];
              console.log(`🔊 [AGORA] Audio Route Changed to: ${routes[routing] || routing}`);
          },

          // 3. REMOTE USER AUDIO STATE (Mute/Unmute/Decode)
          onUserMuteAudio: (_connection, uid, muted) => {
              console.log(`🙊 [AGORA] User ${uid} is now ${muted ? 'MUTED' : 'UNMUTED'}`);
          },
          onAudioMixingStateChanged: (state, reason) => {
              // 710: State Playing, 711: Paused, 713: Stopped, 714: Failed
              const states = { 710: "Playing", 711: "Paused", 712: "Restart", 713: "Stopped", 714: "Failed" };
              console.log(`🎵 [MUSIC] State: ${states[state] || state} (Reason: ${reason})`);
              if (state === 714) {
                   Alert.alert("Music Error", `Failed to play song. Network/File Error. Code: ${reason}`);
                   setIsPlayingSound(false);
              }
          },
          onRemoteAudioStateChanged: (_connection, uid, state, reason, elapsed) => {
              const states = ['Stopped', 'Starting', 'Decoding', 'Frozen', 'Failed'];
              console.log(`📡 [AGORA] Remote Audio [User ${uid}]: ${states[state] || state} (Reason: ${reason})`);
          },

          // 4. QUALITY STATS (Bitrate / Packet Loss)
          onLocalAudioStats: (_connection, stats) => {
              // Throttle logs: Only log if bitrate > 0 or packet loss > 0
              if (Math.random() < 0.1 || stats.txPacketLossRate > 0) {
                 console.log(`🎙️ [STATS] Local Audio - Sending: ${stats.sentBitrate} kbps | Loss: ${stats.txPacketLossRate}%`);
              }
          },
          onRemoteAudioStats: (_connection, stats) => {
              if (Math.random() < 0.1 || stats.frozenRate > 0) {
                 console.log(`👂 [STATS] Remote Audio [User ${stats.uid}] - Recv: ${stats.receivedBitrate} kbps | Frozen: ${stats.frozenRate}%`);
              }
          },

          // 5. HARDWARE STATE
          onLocalAudioStateChanged: (connection, state, error) => {
             // 0:Stopped, 1:Recording, 2:Encoding, 3:Failed
             console.log(`🎙️ [AGORA] Local Mic State: ${state} (Error: ${error})`);
             if (state === 3) { 
                 Alert.alert("Mic Error", `Mic Failed (Error ${error}). Check System Permissions.`);
             }
          },

          // 6. VOLUME (VAD)
          onAudioVolumeIndication: (_connection, speakers, _totalVolume) => {
             const newSpeakingUsers = new Set();
             speakers.forEach(speaker => {
                const isLocal = speaker.uid === 0 || speaker.uid === agoraUidRef.current;
                const currentId = userIdRef.current || 1006;
                const speakerId = isLocal ? currentId : speaker.uid;
                
                // Show logs if ANY volume detected
                if (speaker.volume > 2) {
                    console.log(`� [VOL] User:${speakerId} (Local:${isLocal}) | Vol:${speaker.volume} | VoiceDetected:${speaker.vad}`);
                }

                // If local mic is muted, do not flag as speaking
                if (isLocal && isMutedRef.current) {
                   return;
                }

                // Actual voice detected threshold (VAD === 1 or volume above background room noise)
                const isSpeaking = (speaker.vad === 1) || (speaker.volume > 15);
                if (isSpeaking) { 
                   newSpeakingUsers.add(String(speakerId));
                }
             });

             // Prevent unnecessary re-renders if speaking users set has not changed
             setSpeakingUsers(prev => {
                if (prev.size === newSpeakingUsers.size) {
                   let same = true;
                   for (const id of newSpeakingUsers) {
                      if (!prev.has(id)) {
                         same = false;
                         break;
                      }
                   }
                   if (same) return prev;
                }
                return newSpeakingUsers;
             });
          },

          // 7. ERRORS
          onError: (errorCode, msg) => {
             console.error(`❌ [AGORA ERROR] Code: ${errorCode} | Msg: ${msg}`);
          },
          onWarning: (warnCode, msg) => {
             console.warn(`⚠️ [AGORA WARN] Code: ${warnCode} | Msg: ${msg}`);
          }
        });



        console.log("✅ Agora Engine Initialized Successfully");
        setEngineReady(true); // Trigger join effect

      } catch (error) {
        console.error('❌ Agora initialization error:', error);
      }
    };

    initAgora();

    return () => {
      if (agoraEngineRef.current) {
        agoraEngineRef.current.leaveChannel();
        agoraEngineRef.current.release();
        agoraEngineRef.current = null;
      }
    };
  }, []);




  // Join Voice Channel
  useEffect(() => {
    const joinVoiceChannel = async () => {
      // Prevent joining if already joined, or joining is in progress, or params missing
      if (!agoraEngineRef.current || !activeRoomId || !userId || isJoined || isJoining) return;

      try {
        setIsJoining(true); // LOCK

        // Get token from backend
        const credentials = await AgoraService.getToken(
          `room_${activeRoomId}`,
          userId,
          1 // Broadcaster/Host
        );
        
        console.log("✅ Agora Token Generated:", credentials);

        // Determine if user is host
        const isHost = String(userId) === String(displayRoom?.createdBy);

        // Determine if user is seated (in participants list)
        // If they are seated, they should be a Broadcaster (can speak)
        const isSeated = displayRoom?.participants?.some(p => String(p.userId) === String(userId));
        
        const shouldBeBroadcaster = isHost || isSeated;

        console.log("🔍 Role Config:", { 
            isHost, 
            isSeated, 
            shouldBeBroadcaster,
            userId 
        });

        const engine = agoraEngineRef.current;
        if (!engine) {
            console.warn("⚠️ Engine became null during join process. Aborting.");
            return;
        }

        // Set client role (Host OR Seated User = Broadcaster)
        engine.setClientRole(
           shouldBeBroadcaster ? ClientRoleType.ClientRoleBroadcaster : ClientRoleType.ClientRoleAudience
        );

        // 🆔 CRITICAL FIX: Ensure UID is an Integer (Not String)
        // If passed as String, Agora assigns a Random ID -> Token Mismatch -> No Audio
        const uidNum = parseInt(userId, 10);
        console.log(`🔌 Joining Channel '${credentials.channelName}' with UID: ${uidNum} (Type: ${typeof uidNum})`);

        // Join channel
        const joinRes = engine.joinChannel(
           credentials.token, 
           credentials.channelName, 
           uidNum, 
           {}
        );
        console.log("📡 Join Channel Result:", joinRes);
        
        if (joinRes === 0) {
            // Success
        } else if (joinRes === -17) {
            console.log("⚠️ Already joining/joined (-17). Ignoring.");
        } else {
            console.warn(`Agora Join Warning: Code ${joinRes}`);
        }

        // Mute logic
        // If Broadcaster (Host or Seated), start unmuted (or respect previous state logic)
        // If Audience, force mute local (though Agora does this anyway)
        if (shouldBeBroadcaster) {
           engine.muteLocalAudioStream(false);
           setIsMuted(false); 
           engine.enableLocalAudio(true); 
        } else {
           engine.muteLocalAudioStream(true);
           setIsMuted(true);
        }
        
        // RE-FORCE SPEAKERPHONE (Just in case OS overrode it)
        engine.setEnableSpeakerphone(true);

      } catch (error) {
        console.error('❌ Error joining voice channel:', error);
        Alert.alert('Voice Error', 'Could not join voice channel');
      } finally {
        setIsJoining(false); // UNLOCK
      }
    };

    // Retry checking if engine is ready
    if (agoraEngineRef.current && activeRoomId && isEngineReady && !isJoined) {
       joinVoiceChannel();
    } else {
       console.log("⏳ Waiting for Engine/Room/User...", { 
           engine: !!agoraEngineRef.current, 
           room: activeRoomId, 
           user: userId,
           ready: isEngineReady,
           joined: isJoined
       });
    }
  }, [activeRoomId, userId, displayRoom?.createdBy, isEngineReady, isJoined]); // Re-run if room changes or engine becomes ready





  // useEffect(() => {
  //   const currentUserId = userId || 1006;

  //   if (signalRService.isConnected()) {

  //     signalRService.onMessageReceived((data) => {

  //       // 🛑 Ignore self message (duplicate)
  //       if (String(data.userId) === String(currentUserId)) {
  //         console.log("⏩ Ignored self message");
  //         return;
  //       }

  //       // Add message to UI
  //       setMessages(prev => [
  //         ...prev,
  //         {
  //           id: Date.now(),
  //           user: data.username,
  //           text: data.message,
  //           timestamp: new Date().toISOString()
  //         }
  //       ]);
  //     });
  //   }
  // }, []);




  const [showExitModal, setShowExitModal] = useState(false);

  // Handle Minimize
  const handleMinimize = () => {
    setShowExitModal(false);
    
    // Save current room state to redux to show floating widget
    dispatch(minimizeRoom(displayRoom));
    
    // Navigate pack (Home/MainTabs)
    navigation.goBack();
  };

  // Handle leave room (Actual Exit)
  const handleExitRoom = async () => {
      setShowExitModal(false);
      try {
        const roomId = displayRoom?.id;
        const currentUserId = userId || 1006;
        
        // Ensure we clear any minimized state if we are exiting fully
        dispatch(closeMinimizedRoom());

        const resultAction = await dispatch(leaveRoom({
          roomId,
          userId: currentUserId,
        }));
        
        if (leaveRoom.fulfilled.match(resultAction)) {
           // Go back to previous screen (usually Home)
           // If we are in a stack, goBack or navigate MainTabs
           navigation.navigate('MainTabs'); 
        } else {
           // Even if API fails, we often want to let user leave UI 
           navigation.navigate('MainTabs');
        }
      } catch (error) {
        console.error("Leave Room Error:", error);
        navigation.navigate('MainTabs');
      }
  };

  // Triggered by Power Button
  const handlePowerPress = () => {
      setShowExitModal(true);
  };

  // Follow Room Host (Button 2 in Header)
  const handleFollowHost = async () => {
    const effectiveUserId = userId || profile?.id || 1006;
    if (!hostId || !effectiveUserId) {
      Alert.alert('Notice', 'Host information unavailable');
      return;
    }
    try {
      if (isFollowingHost) {
        await apiService.delete(`api/User/${hostId}/follow/${effectiveUserId}`);
        setIsFollowingHost(false);
        Alert.alert('Unfollowed', `You unfollowed ${displayRoom?.title || 'the host'}.`);
      } else {
        await apiService.post(`api/User/${hostId}/follow`, { followerId: Number(effectiveUserId) });
        setIsFollowingHost(true);
        Alert.alert('Followed ❤️', `You are now following ${displayRoom?.title || 'the host'}!`);
      }
    } catch (err) {
      console.log('Follow API error, toggling optimistically:', err);
      setIsFollowingHost(!isFollowingHost);
      Alert.alert(isFollowingHost ? 'Unfollowed' : 'Followed ❤️', isFollowingHost ? 'Unfollowed host.' : 'You are now following this host!');
    }
  };

  // Follow any user from mini profile
  const handleFollowUser = async (targetId, targetName) => {
    const effectiveUserId = userId || profile?.id || 1006;
    if (!targetId || !effectiveUserId) return;
    const isTargetFollowed = followedUsers.has(String(targetId));
    try {
      if (isTargetFollowed) {
        await apiService.delete(`api/User/${targetId}/follow/${effectiveUserId}`);
        setFollowedUsers(prev => {
          const next = new Set(prev);
          next.delete(String(targetId));
          return next;
        });
        Alert.alert('Unfollowed', `Unfollowed ${targetName || 'user'}.`);
      } else {
        await apiService.post(`api/User/${targetId}/follow`, { followerId: Number(effectiveUserId) });
        setFollowedUsers(prev => new Set(prev).add(String(targetId)));
        Alert.alert('Followed ❤️', `Now following ${targetName || 'user'}!`);
      }
    } catch (err) {
      console.log('Follow user error:', err);
      setFollowedUsers(prev => {
        const next = new Set(prev);
        if (next.has(String(targetId))) next.delete(String(targetId));
        else next.add(String(targetId));
        return next;
      });
      Alert.alert('Followed ❤️', `Now following ${targetName || 'user'}!`);
    }
  };

  // Share actions (Button 3 in Header)
  const handleShareAction = (type) => {
    const roomTitle = displayRoom?.title || 'LavaChat Live Room';
    const rId = displayRoom?.id || activeRoomId || '';
    const shareUrl = `https://lavachat.app/room/${rId}`;
    const shareText = `Join my voice room "${roomTitle}" (ID: ${rId}) on LavaChat!\n${shareUrl}`;

    switch (type) {
      case 'invite':
        Clipboard.setString(shareText);
        Alert.alert('Invitation Copied', 'Invite link copied to clipboard! Share it with your friends.');
        setShowShareModal(false);
        break;
      case 'whatsapp':
        Linking.openURL(`whatsapp://send?text=${encodeURIComponent(shareText)}`).catch(() => {
          Alert.alert('Notice', 'WhatsApp is not installed. Link copied to clipboard.');
          Clipboard.setString(shareText);
        });
        setShowShareModal(false);
        break;
      case 'facebook':
        Linking.openURL(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`).catch(() => {
          Alert.alert('Notice', 'Could not open Facebook. Link copied to clipboard.');
          Clipboard.setString(shareUrl);
        });
        setShowShareModal(false);
        break;
      case 'copy':
        Clipboard.setString(shareUrl);
        Alert.alert('Link Copied', 'Room link copied to clipboard!');
        setShowShareModal(false);
        break;
      case 'more':
        Share.share({ message: shareText, url: shareUrl });
        setShowShareModal(false);
        break;
    }
  };

  // Take / Move / Invite a seat (+)
  const handleTakeSeat = async (seatNum) => {
    const rId = displayRoom?.id || activeRoomId;
    const effectiveUserId = userId || profile?.id || 1006;
    if (!rId || !effectiveUserId) return;

    const ownerId = Number(displayRoom?.createdBy || hostId || effectiveUserId);
    const amIOwner = Boolean(
      isRoomOwner ||
      (hostId && String(effectiveUserId) === String(hostId)) ||
      (displayRoom?.createdBy && String(effectiveUserId) === String(displayRoom.createdBy))
    );

    try {
      let seatedImmediately = true;

      if (amIOwner) {
        // Room owner moves their own seat (0 = Hot Seat, 1..maxSeats = grid seat)
        // POST /api/Room/{roomId}/seat/assign
        await apiService.post(`api/Room/${rId}/seat/assign`, {
          roomOwnerUserId: ownerId,
          seatNumber: Number(seatNum),
          isSuperSeat: true,
        });
      } else {
        // Non-owner listener: call seat/invite API
        // POST /api/Room/{roomId}/seat/invite
        const res = await apiService.post(`api/Room/${rId}/seat/invite`, {
          roomOwnerUserId: ownerId,
          userId: Number(effectiveUserId),
          seatNumber: Number(seatNum),
          isSuperSeat: true,
        });
        // If backend SeatAssignRequest = false, user is seated immediately (isRequest === false)
        // Even if isRequest === true, show user image on the invited seat per spec
        if (res?.data?.isRequest === true) {
          seatedImmediately = false;
        }
      }

      if (seatedImmediately || amIOwner) {
        setIsUserSeated(true);
        const engine = agoraEngineRef.current;
        if (engine) {
          engine.setClientRole(ClientRoleType.ClientRoleBroadcaster);
          engine.muteLocalAudioStream(false);
          setIsMuted(false);
        }
      }

      const myParticipant = {
        userId: Number(effectiveUserId),
        userName: amIOwner ? hostName : (welcomeUserName || 'Me'),
        seatNumber: Number(seatNum),
        isSeated: true,
        isSuperSeat: true,
        userAvatar: amIOwner
          ? (hostAvatarUrl || profile?.profilePictureUrl || profile?.avatarUrl || null)
          : (profile?.profilePictureUrl || profile?.avatarUrl || null),
        profilePictureUrl: amIOwner
          ? (hostAvatarUrl || profile?.profilePictureUrl || profile?.avatarUrl || null)
          : (profile?.profilePictureUrl || profile?.avatarUrl || null),
      };

      setParticipants(prev => {
        const filtered = prev.filter(
          p => String(p.userId) !== String(effectiveUserId) && Number(p.seatNumber) !== Number(seatNum)
        );
        return [...filtered, myParticipant];
      });

      setMessages(prev => [
        ...prev,
        {
          id: Date.now(),
          user: 'System',
          text: Number(seatNum) === 0
            ? `${amIOwner ? hostName : (welcomeUserName || 'You')} moved to Hot Seat`
            : `${amIOwner ? hostName : (welcomeUserName || 'You')} ${amIOwner ? 'moved to' : 'invited to'} Seat No. ${seatNum}`,
          system: true
        }
      ]);
    } catch (err) {
      console.error('Seat assign/invite error:', err);
      const errMsg = err?.response?.data?.message || err?.message || 'Could not update seat.';
      Alert.alert('Seat Notice', errMsg);
    }
  };

  // Remove user from seat (Room owner can remove any user; seated user can leave their own seat)
  const handleRemoveSeat = async (seatNum, targetUserId) => {
    const rId = displayRoom?.id || activeRoomId;
    const effectiveUserId = userId || profile?.id || 1006;
    const userToRemove = targetUserId || effectiveUserId;

    const amIOwner = Boolean(
      isRoomOwner ||
      (hostId && String(effectiveUserId) === String(hostId)) ||
      (displayRoom?.createdBy && String(effectiveUserId) === String(displayRoom.createdBy))
    );
    const isRemovingSelf = String(userToRemove) === String(effectiveUserId);

    // Only Room Owner (malik) OR User themselves (user pote) can remove seat
    if (!amIOwner && !isRemovingSelf) {
      Alert.alert('Permission Denied', 'Only the room owner or the seated user can remove this seat.');
      return;
    }

    try {
      await apiService.post(`api/Room/${rId}/seat/remove`, {
        actorUserId: Number(effectiveUserId),
        userId: Number(userToRemove),
      });

      if (isRemovingSelf) {
        setIsUserSeated(false);
        const engine = agoraEngineRef.current;
        if (engine) {
          engine.setClientRole(ClientRoleType.ClientRoleAudience);
          engine.muteLocalAudioStream(true);
          setIsMuted(true);
        }
      }

      setParticipants(prev =>
        prev.filter(
          p => Number(p.seatNumber) !== Number(seatNum) && String(p.userId) !== String(userToRemove)
        )
      );
      setSelectedUserModal(null);
      Alert.alert('Seat Removed', `Seat No. ${seatNum} is now empty.`);
    } catch (err) {
      console.error('Seat remove error:', err);
      const errMsg = err?.response?.data?.message || err?.message || 'Failed to remove seat.';
      Alert.alert('Seat Remove Failed', errMsg);
    }
  };

  // Open User Mini Profile
  const handleOpenUserProfile = (participant, seatNum) => {
    setSelectedUserModal({
      user: participant,
      seatNum,
      isHost: false,
    });
  };

  // Open Host Profile
  const handleOpenHostProfile = () => {
    setSelectedUserModal({
      user: {
        userId: hostId,
        userName: hostName || displayRoom?.creatorName || hostParticipant?.userName || 'Vishal Pareek',
        userAvatar: hostAvatarUrl,
      },
      seatNum: 0,
      isHost: true,
    });
  };

  // Gift catalog & sending
  const GIFT_CATALOG = [
    { id: 1, name: 'Rose', icon: '🌹', price: 10 },
    { id: 2, name: 'Heart', icon: '💖', price: 50 },
    { id: 3, name: 'Diamond', icon: '💎', price: 100 },
    { id: 4, name: 'Sports Car', icon: '🏎️', price: 500 },
    { id: 5, name: 'Rocket', icon: '🚀', price: 1000 },
    { id: 6, name: 'Royal Crown', icon: '👑', price: 5000 },
  ];

  const handleSendGift = async () => {
    const chosenGift = GIFT_CATALOG.find(g => g.id === selectedGiftId) || GIFT_CATALOG[0];
    const target = giftTargetUser || {
      userId: hostId,
      userName: displayRoom?.title || displayRoom?.creatorName || 'Host',
    };
    const totalCost = chosenGift.price * selectedGiftQty;
    const rId = displayRoom?.id || activeRoomId;

    if (userCoinBalance < totalCost) {
      Alert.alert('Coins Insufficient', `You need ${totalCost} coins to send this gift.`);
      return;
    }

    try {
      await apiService.post(`api/Room/${rId}/gift/send`, {
        senderId: Number(userId || 1006),
        receiverId: Number(target.userId || hostId),
        giftId: chosenGift.id,
        quantity: selectedGiftQty
      });
    } catch (err) {
      console.log('Gift API send error (using optimistic UI):', err);
    }

    setUserCoinBalance(prev => Math.max(0, prev - totalCost));

    const senderUId = userId || profile?.id || 1006;
    const giftAnnouncement = {
      id: Date.now(),
      userId: senderUId,
      user: welcomeUserName || 'You',
      text: `Send ${target.userName || 'Host'}`,
      isGift: true,
      giftReceiver: target.userName || 'Host',
      giftQty: selectedGiftQty,
      giftName: chosenGift.name,
      giftIcon: chosenGift.icon,
      isMe: true,
      time: Date.now()
    };
    setMessages(prev => [...prev, giftAnnouncement]);

    setShowGiftModal(false);
    Alert.alert('Gift Sent! 🎁', `You sent ${selectedGiftQty}x ${chosenGift.name} to ${target.userName || 'Host'}!`);
  };




  // Hand Wave action from Figma bottom bar
  const handleWave = async () => {
    const currentUserName = profile?.name || profile?.displayName || "You";
    const currentUserId = userId || profile?.id || 1006;

    const waveMsg = {
      id: `wave-${Date.now()}`,
      userId: currentUserId,
      user: currentUserName,
      text: `👋 ${currentUserName} waved in the room!`,
      system: true,
      time: Date.now()
    };
    setMessages(prev => [...prev, waveMsg]);

    try {
      await signalRService.sendMessage(currentUserId, `👋 waved in the room!`);
    } catch (e) {
      console.log('Wave signalr broadcast error:', e);
    }
  };

  // Gallery Photo Picker action from Figma keyboard bar (Frame 1171276840)
  const handlePickImage = async () => {
    try {
      const result = await launchImageLibrary({ mediaType: 'photo', quality: 0.8 });
      if (result.didCancel || !result.assets || result.assets.length === 0) return;
      const asset = result.assets[0];
      const currentUserName = profile?.name || profile?.displayName || "You";
      const currentUserId = userId || profile?.id || 1006;

      const photoMsg = {
        id: `img-${Date.now()}`,
        userId: currentUserId,
        user: currentUserName,
        text: `Shared a photo`,
        imageUri: asset.uri,
        isMe: true,
        pending: true,
        time: Date.now()
      };
      setMessages(prev => [...prev, photoMsg]);
      setShowInputBar(false);

      try {
        await signalRService.sendMessage(currentUserId, `[PHOTO]:${asset.uri}`);
      } catch (e) {
        console.log('SignalR photo broadcast error:', e);
      }
    } catch (err) {
      console.log('Pick image error:', err);
    }
  };

  // Send Chat Message with Instant Optimistic UI Update & SignalR Broadcast
  const handleSend = async () => {
    const textToSend = inputText.trim();
    if (!textToSend) return;

    const currentUserId = userId || profile?.id || 1006;
    const currentUserName = profile?.name || profile?.displayName || "You";

    // 1. Optimistic UI Update: Show message immediately on ChatScreen!
    const localId = `local-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const optimisticMessage = {
      id: localId,
      userId: currentUserId,
      user: currentUserName,
      text: textToSend,
      isMe: true,
      pending: true,
      time: Date.now()
    };

    setMessages(prev => [...prev, optimisticMessage]);
    setInputText('');
    Keyboard.dismiss();
    setShowInputBar(false);
    setSending(true);

    try {
      // 2. Send via SignalR
      await signalRService.sendMessage(currentUserId, textToSend);
    } catch (err) {
      console.error("Msg Send Failed:", err);
    } finally {
      setSending(false);
    }
  };




  // Toggle Mic (Mute/Unmute)
  const toggleMic = async () => {
    const newMutedState = !isMuted;
    setIsMuted(newMutedState);
    isMutedRef.current = newMutedState;

    // Immediately clear from speaking users when muted
    if (newMutedState) {
      setSpeakingUsers(prev => {
        const currentId = String(userIdRef.current || 1006);
        if (prev.has(currentId)) {
          const next = new Set(prev);
          next.delete(currentId);
          return next;
        }
        return prev;
      });
    }

    const engine = agoraEngineRef.current;
    if (engine) {
      try {
        if (!newMutedState) {
          console.log("🎤 Unmuting: Setting Role to Broadcaster");
          engine.setClientRole(ClientRoleType.ClientRoleBroadcaster);
          engine.enableLocalAudio(true);
        }
        const result = engine.muteLocalAudioStream(newMutedState);
        console.log(`🎤 Mic ${newMutedState ? 'MUTED' : 'UNMUTED'} in Agora (result: ${result})`);
      } catch (error) {
        console.error('Error toggling mic in Agora:', error);
      }
    } else {
      console.log(`🎤 Mic toggled locally to: ${newMutedState ? 'MUTED' : 'UNMUTED'} (Engine not ready)`);
    }
  };

  // Toggle Room Speaker (Mute/Unmute All Remote Audio)
  const toggleSpeaker = async () => {
    const engine = agoraEngineRef.current;
    if (!engine) return;

    try {
      const newMutedState = !isSpeakerMuted;
      engine.muteAllRemoteAudioStreams(newMutedState);
      setIsSpeakerMuted(newMutedState);
      console.log(`🔊 Room Audio Toggled: ${newMutedState ? 'MUTED' : 'UNMUTED'}`);
    } catch (error) {
      console.error('Error toggling speaker:', error);
    }
  };




  if (speakingUsers.size > 0) {
      console.log(`🎨 UI Render Blink Check: Host(${hostId}) Blinking? ${!!isHostBlinking}. Set: ${Array.from(speakingUsers)}`);
  }

  // Check if host moved from Hot Seat (0) down to a grid seat (1..maxSeats) or left seats (isSeated: false)
  const hostMovedToGridSeat = Boolean(
    hostParticipant && (
      (hostParticipant.isSeated !== false && hostParticipant.seatNumber !== null && hostParticipant.seatNumber !== undefined && Number(hostParticipant.seatNumber) > 0) ||
      (hostParticipant.isSeated === false && (hostParticipant.seatNumber === null || hostParticipant.seatNumber === undefined))
    )
  );

  // Filter seated participants for grid (includes host if moved to seat 1..8, and super seats)
  const seatParticipants = participants.filter(
    p => p.isSeated !== false && p.seatNumber !== null && p.seatNumber !== undefined && Number(p.seatNumber) > 0
  );

  if (loading && !displayRoom?.id) {
    return (
      <ImageBackground
        source={bgRoomImg}
        style={styles.container}
        resizeMode="cover"
      >
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </ImageBackground>
    );
  }

  return (
    <ImageBackground
      source={bgRoomImg}
      style={styles.container}
      resizeMode="cover"
    >
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={{ flex: 1 }}
        >

          {/* 1. TOP HEADER */}
          <View style={styles.header}>
            <View style={styles.hostBadgeContainer}>
              {/* Clickable Header Name and Image -> Opens Room Details Popup */}
              <TouchableOpacity
                style={styles.hostHeaderClickable}
                activeOpacity={0.8}
                onPress={() => setShowRoomDetailsModal(true)}
              >
                {/* Header Pill: Room Image & Room Title */}
                <Image
                  source={roomAvatarSource}
                  style={styles.hostAvatar}
                />
                <View style={styles.hostTextCol}>
                  <Text style={styles.hostTitle} numberOfLines={1}>
                    {displayRoom?.title || displayRoom?.name || 'Live Room'}
                  </Text>
                  <View style={styles.hostIdRow}>
                    <Text style={styles.hostIdText}>
                      ID :{displayRoom?.id || '125325'}
                    </Text>
                    <View style={styles.idDivider} />
                    <View style={styles.userCountRow}>
                      <SvgXml xml={USER_ICON_SVG} width={9} height={11} />
                      <Text style={styles.userCountText}>
                        {displayRoom?.totalGathering ?? displayRoom?.participantCount ?? displayRoom?.seatedCount ?? 1}
                      </Text>
                    </View>
                  </View>
                </View>
              </TouchableOpacity>

              {/* Level 20 Wolf Medal Badge (Figma Node 44:269 / 44:249) */}
              <Image
                source={badgeWolfLv20Img}
                style={styles.headerWolfBadge}
                resizeMode="contain"
              />

              {/* Connected Follow / Heart Button */}
              <TouchableOpacity
                style={styles.followCircle}
                activeOpacity={0.8}
                onPress={handleFollowHost}
              >
                {isFollowingHost ? (
                  <View style={styles.followedCircle}>
                    <Heart size={20} color="#f33f4d" fill="#f33f4d" />
                  </View>
                ) : (
                  <Image
                    source={require('../assets/chat_room/figma_green_button_clean.png')}
                    style={styles.followBtnImg}
                  />
                )}
              </TouchableOpacity>
            </View>

            {/* Right Action Icons (Share, Minimize, Power) */}
            <View style={styles.headerRightIcons}>
              {/* Button 3: Share / Invite */}
              <TouchableOpacity
                style={styles.headerIconBtn}
                onPress={() => setShowShareModal(true)}
              >
                <SvgXml xml={SHARE_ICON_SVG} width={20} height={20} />
              </TouchableOpacity>

              {/* Button 4: Minimize */}
              {/* <TouchableOpacity
                style={styles.headerIconBtn}
                onPress={handleMinimize}
              >
                <SvgXml xml={MINIMIZE_ICON_SVG} width={20} height={20} />
              </TouchableOpacity> */}

              {/* Button 5: Exit / Leave */}
              <TouchableOpacity style={styles.headerIconBtn} onPress={handlePowerPress}>
                <SvgXml xml={POWER_ICON_SVG} width={20} height={20} />
              </TouchableOpacity>
            </View>
          </View>

          {/* 2. CENTER ROOM HOST & BADGES (250000k, Sequird, Family, Treasure Chest) */}
          <View style={styles.centerContainer}>
            {/* Top Left: 250000k Trophy Badge (Figma) */}
            <TouchableOpacity
              style={styles.trophyBadge}
              activeOpacity={0.8}
              onPress={() => Alert.alert('Room Popularity 🏆', 'Total Room Contribution: 250,000k')}
            >
              <Image source={iconTrophyImg} style={styles.trophyIcon} />
              <Text style={styles.trophyText}>250000k</Text>
            </TouchableOpacity>

            {/* Top Right: Sequird & Family Badges + Floating Treasure Chest (Figma) */}
            <View style={styles.headerRightBadges}>
              <TouchableOpacity
                style={styles.sequirdBadge}
                activeOpacity={0.8}
                onPress={() => Alert.alert('Secured Room 🛡️', 'This room is verified and secure.')}
              >
                <Text style={styles.sequirdText}>Sequird</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.familyBadge}
                activeOpacity={0.8}
                onPress={() => Alert.alert('Family Room 👨‍👩‍👧‍👦', `${displayRoom?.title || 'This room'} is an official Family Voice Room.`)}
              >
                <Text style={styles.familyText}>Family</Text>
              </TouchableOpacity>

              {/* Floating Treasure Chest */}
              <TouchableOpacity
                style={styles.treasureChestBtn}
                activeOpacity={0.85}
                onPress={() => setShowGameModal(true)}
              >
                <Image source={treasureChestImg} style={styles.treasureChestImg} />
              </TouchableOpacity>
            </View>

            {/* Center Hot Seat (Seat 0) */}
            {hostMovedToGridSeat ? (
              <>
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => {
                    if (isRoomOwner) {
                      handleTakeSeat(0);
                    }
                  }}
                  style={[styles.centerAvatarContainer, ]}
                >
                  <SvgXml xml={SEAT_FRAME_SVG} width={72} height={72} />
                </TouchableOpacity>
                <Text style={styles.centerRoomName} numberOfLines={1}>
                  Hot Seat
                </Text>
              </>
            ) : (
              <>
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={handleOpenHostProfile}
                  style={styles.centerAvatarContainer}
                >
                  {/* Green speaking glow ring: independent overlay, smoothly animated with pulsing breathing glow */}
                  <Animated.View
                    style={[
                      styles.hostSpeakingRing,
                      {
                        opacity: hostSpeakingAnim,
                        transform: [
                          {
                            scale: hostSpeakingAnim.interpolate({
                              inputRange: [0, 0.35, 1],
                              outputRange: [0.96, 1.0, 1.06],
                            }),
                          },
                        ],
                      },
                    ]}
                    pointerEvents="none"
                  />
                  {/* Center Stage: Room Owner Avatar & Owner Name */}
                  <Image
                    source={hostAvatarSource}
                    style={styles.centerAvatar}
                    resizeMode="cover"
                  />
                </TouchableOpacity>
                <Text style={styles.centerRoomName} numberOfLines={1}>
                  {hostName}
                </Text>
              </>
            )}
          </View>

          {/* 3. DYNAMIC SEATS GRID (Handles maxSeats from API: 4, 8, 12, up to 21 seats) */}
          {(() => {
            const roomMaxSeats = Number(displayRoom?.maxSeats);
            const totalSeats = (roomMaxSeats && roomMaxSeats > 0) ? Math.min(roomMaxSeats, 21) : 8;
            const isHighDensity = totalSeats > 16;
            const isMediumDensity = totalSeats > 12 && totalSeats <= 16;
            
            const numColumns = isHighDensity ? 5 : 4;
            const seatCircleSize = isHighDensity ? 44 : (isMediumDensity ? 48 : 56);
            const seatItemWidth = isHighDensity ? (width - 24) / 5 : (width - 32) / 4;
            const seatFontSize = isHighDensity ? 10 : (isMediumDensity ? 11 : 12);

            return (
              <View style={[
                styles.gridContainer,
                isHighDensity && { paddingHorizontal: 12 },
                totalSeats > 12 && { maxHeight: 220 },
                totalSeats <= 4 && { justifyContent: 'space-around', paddingHorizontal: 20 }
              ]}>
                {Array(totalSeats).fill(null).map((_, index) => {
                  const seatNum = index + 1;
                  const participant = participants.find(
                    p => Number(p.seatNumber) === seatNum && p.isSeated !== false
                  );
                  const isHostInSeat = participant && hostId && String(participant.userId) === String(hostId);
                  const isSpeaking = participant && (isHostInSeat ? (isHostBlinking || speakingUsers.has(String(participant.userId))) : speakingUsers.has(String(participant.userId)));
                  const currentUserId = userId || profile?.id || 1006;
                  const isMe = participant && String(participant.userId) === String(currentUserId);
                  const isParticipantMuted = isMe ? isMuted : (participant?.isMuted || false);
                  const seatAvatarUri =
                    (isMe ? myFreshProfileAvatar : null) ||
                    (participant?.userId ? freshAvatarsMap[String(participant.userId)] : null) ||
                    resolveImageUrl(participant?.userAvatar) ||
                    resolveImageUrl(participant?.profilePictureUrl);
                  const seatAvatarSource = seatAvatarUri
                    ? { uri: seatAvatarUri }
                    : (isHostInSeat ? hostAvatarSource : require('../assets/av1.jpg'));

                  return (
                    <View key={`seat-${seatNum}`} style={[styles.seatItem, { width: seatItemWidth }]}>
                      <View style={[styles.seatCircleWrapper, { width: seatCircleSize, height: seatCircleSize }]}>
                        <TouchableOpacity
                          style={[
                            styles.seatCircle,
                            {
                              width: seatCircleSize,
                              height: seatCircleSize,
                              borderRadius: seatCircleSize / 2
                            },
                            isSpeaking && styles.speakingSeatRing,
                            (participant && isParticipantMuted) && styles.mutedSeatRing
                          ]}
                          activeOpacity={0.8}
                          onPress={() => {
                            if (!participant) {
                              handleTakeSeat(seatNum);
                            } else if (isMe) {
                              // User on their own seat can mute/unmute, move back to Hot Seat (if owner), or leave/remove seat
                              const buttons = [
                                { text: 'Cancel', style: 'cancel' },
                                { text: isMuted ? 'Unmute Mic' : 'Mute Mic', onPress: toggleMic },
                              ];
                              if (isRoomOwner) {
                                buttons.push({
                                  text: 'Move to Hot Seat',
                                  onPress: () => handleTakeSeat(0),
                                });
                              }
                              buttons.push({
                                text: 'Remove / Leave Seat',
                                style: 'destructive',
                                onPress: () => handleRemoveSeat(seatNum, currentUserId),
                              });
                              Alert.alert(`Seat No. ${seatNum}`, 'Select an action', buttons);
                            } else {
                              handleOpenUserProfile(participant, seatNum);
                            }
                          }}
                          onLongPress={() => {
                            if (participant) {
                              handleOpenUserProfile(participant, seatNum);
                            }
                          }}
                        >
                          {participant ? (
                            <Image
                              source={seatAvatarSource}
                              style={[
                                styles.seatAvatar,
                                {
                                  width: seatCircleSize - 2,
                                  height: seatCircleSize - 2,
                                  borderRadius: (seatCircleSize - 2) / 2
                                }
                              ]}
                            />
                          ) : (
                            <SvgXml xml={SEAT_FRAME_SVG} width={seatCircleSize} height={seatCircleSize} />
                          )}
                        </TouchableOpacity>

                        {/* Small MicOff Corner Badge outside overflow:hidden */}
                        {participant && isParticipantMuted && (
                          <View style={styles.seatMuteBadge} pointerEvents="none">
                            <MicOff size={isHighDensity ? 8 : 9} color="#FFFFFF" strokeWidth={2.5} />
                          </View>
                        )}
                      </View>
                      <Text style={[styles.seatNumber, { fontSize: seatFontSize }]} numberOfLines={1}>
                        {participant ? (participant.userName || 'User') : `No .${seatNum}`}
                      </Text>
                    </View>
                  );
                })}
              </View>
            );
          })()}

          {/* 4. CHAT & ANNOUNCEMENT AREA WITH ROCKET CARD */}
          <View style={styles.chatAreaContainer}>
            <View style={styles.chatLeftContent}>
              {/* Rules Notice Card */}
              <View style={styles.noticeCard}>
                <Text style={styles.noticeText}>
                  Welcome to monkey Live! Please respect each other and talk politely, abusing third party advertisement are strictly prohibited, please report if you find these situation
                </Text>
              </View>

              {/* Welcome Card */}
              <TouchableOpacity
                activeOpacity={0.8}
                style={styles.welcomeCard}
                onPress={() => {
                  const welcomeUserId = userId || profile?.id || hostId;
                  handleOpenUserProfile(
                    currentParticipant || {
                      userId: welcomeUserId,
                      userName: welcomeUserName,
                      userAvatar: myFreshProfileAvatar || profile?.profilePictureUrl || profile?.avatarUrl || profile?.avatar || '',
                      profilePictureUrl: myFreshProfileAvatar || profile?.profilePictureUrl || profile?.avatarUrl || profile?.avatar || '',
                      seatNumber: currentParticipant?.seatNumber || 0,
                    },
                    currentParticipant?.seatNumber || 0
                  );
                }}
              >
                <Text style={styles.welcomeCardText}>
                  Welcome{' '}
                  <Text style={styles.welcomeHighlight}>
                    {welcomeUserName}
                  </Text>
                  {' in the room'}
                </Text>
              </TouchableOpacity>

              {/* Live Chat Stream (Figma Node 55:298 / 55:465-55:520) */}
              {messages.length > 0 && (
                <View style={styles.chatMessagesWrapper}>
                  <FlatList
                    data={[...messages].reverse()}
                    inverted
                    keyExtractor={(item, index) => (item?.id ? item.id.toString() : String(index))}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.chatFlatListContent}
                    renderItem={({ item }) => {
                      if (item.system && !item.isGift) {
                        return (
                          <View style={styles.msgBubble}>
                            <Text style={styles.msgUser}>
                              {item.user || 'System'}:{' '}
                              <Text style={styles.msgText}>{item.text}</Text>
                            </Text>
                          </View>
                        );
                      }

                      const currentUserId = userId || profile?.id || 1006;
                      const isMe = item.isMe || String(item.userId) === String(currentUserId);
                      const hasImage = Boolean(item.imageUri || item.imageUrl || item.image);
                      const imageSource = item.imageUri || item.imageUrl || item.image;
                      const timeStr = item.time
                        ? new Date(item.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
                        : '';

                      const uidStr = item.userId ? String(item.userId) : '';
                      const senderParticipant = participants.find(p => uidStr && String(p.userId) === uidStr);
                      const senderMeta = uidStr ? userMetaMap[uidStr] : null;

                      // Dynamic name, avatar, level, IL, and SVIP from API / Redux / Participant
                      const senderName = isMe
                        ? (profile?.displayName || profile?.name || item.user || 'You')
                        : (senderMeta?.displayName || senderParticipant?.userName || item.user || 'User');

                      const senderAvatarUri =
                        (isMe ? myFreshProfileAvatar : null) ||
                        (uidStr ? freshAvatarsMap[uidStr] : null) ||
                        resolveImageUrl(senderParticipant?.userAvatar) ||
                        resolveImageUrl(senderParticipant?.profilePictureUrl) ||
                        resolveImageUrl(item.userAvatar);

                      const senderAvatarSource = senderAvatarUri
                        ? { uri: senderAvatarUri }
                        : (uidStr && hostId && uidStr === String(hostId) ? hostAvatarSource : require('../assets/av1.jpg'));

                      const senderSvip =
                        (isMe ? (profile?.svip?.levelCode || profile?.svip?.levelName) : null) ||
                        senderParticipant?.user?.svip?.levelCode ||
                        senderParticipant?.user?.svip?.levelName ||
                        senderMeta?.svip ||
                        'SVIP';

                      const senderLevel =
                        (isMe ? (profile?.level?.levelNumber || profile?.levelNumber) : null) ||
                        senderParticipant?.user?.level?.levelNumber ||
                        senderMeta?.level ||
                        28;

                      const senderIL =
                        (isMe ? (profile?.influenceLevel || profile?.il) : null) ||
                        senderMeta?.il ||
                        25;

                      const trimmedText = (item.text || '').trim();
                      const isPureEmoji = !hasImage && !item.isGift && trimmedText.length > 0 && /^[\p{Emoji_Presentation}\p{Extended_Pictographic}\s]{1,6}$/u.test(trimmedText);

                      return (
                        <View style={styles.figmaChatItemRow}>
                          {/* Left: Sender Avatar with Green Online Dot */}
                          <TouchableOpacity
                            activeOpacity={0.8}
                            onPress={() => {
                              if (item.userId) {
                                handleOpenUserProfile(
                                  senderParticipant || {
                                    userId: item.userId,
                                    userName: senderName,
                                    userAvatar: senderAvatarUri,
                                  },
                                  senderParticipant?.seatNumber || 0
                                );
                              }
                            }}
                            style={styles.figmaChatAvatarWrap}
                          >
                            <Image source={senderAvatarSource} style={styles.figmaChatAvatar} />
                            <View style={styles.figmaChatOnlineDot} />
                          </TouchableOpacity>

                          {/* Right: Dynamic Name + Badges + Message */}
                          <View style={styles.figmaChatContentCol}>
                            {/* Row 1: Name, Gold Seal, SVIP, Lv., IL. */}
                            <View style={styles.figmaChatHeaderRow}>
                              <Text style={styles.figmaChatUserName} numberOfLines={1}>
                                {senderName}
                              </Text>
                              <Image source={badgeGoldVerifiedSealImg} style={styles.figmaChatGoldSeal} resizeMode="contain" />

                              <LinearGradient
                                colors={['#18CF67', '#60E7A0']}
                                start={{ x: 0, y: 0.5 }}
                                end={{ x: 1, y: 0.5 }}
                                style={styles.figmaChatPill}
                              >
                                <SvgXml xml={CHAT_SVIP_ICON_SVG} width={7.6} height={7.6} />
                                <Text style={styles.figmaChatPillText} numberOfLines={1}>{senderSvip}</Text>
                              </LinearGradient>

                              <LinearGradient
                                colors={['#07A4E2', '#53CFFF']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                                style={styles.figmaChatPill}
                              >
                                <SvgXml xml={CHAT_BARS_LEVEL_SVG} width={7.6} height={7.6} />
                                <Text style={styles.figmaChatPillText} numberOfLines={1}>Lv. {senderLevel}</Text>
                              </LinearGradient>

                              <LinearGradient
                                colors={['#E95605', '#EDBF00']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0.2 }}
                                style={styles.figmaChatPill}
                              >
                                <SvgXml xml={CHAT_MONEY_BAG_IL_SVG} width={9.1} height={9.1} />
                                <Text style={styles.figmaChatPillText} numberOfLines={1}>IL.{senderIL}</Text>
                              </LinearGradient>
                            </View>

                            {/* Row 2: Top Sender & Room Supporter Badges */}
                            <View style={styles.figmaChatRolesRow}>
                              <LinearGradient
                                colors={['#18CF67', '#60E7A0']}
                                start={{ x: 0, y: 0.5 }}
                                end={{ x: 1, y: 0.5 }}
                                style={styles.figmaChatRolePill}
                              >
                                <Text style={styles.figmaChatPillText} numberOfLines={1}>Top Sender</Text>
                              </LinearGradient>

                              <LinearGradient
                                colors={['#07A4E2', '#53CFFF']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                                style={styles.figmaChatRolePill}
                              >
                                <Text style={styles.figmaChatPillText} numberOfLines={1}>Room Supporter</Text>
                              </LinearGradient>
                            </View>

                            {/* Row 3: Gift Pill / Emoji / Shared Photo / Text Bubble */}
                            {item.isGift ? (
                              <LinearGradient
                                colors={['#D180F8', '#8C5BF3']}
                                start={{ x: 0, y: 0.5 }}
                                end={{ x: 1, y: 0.5 }}
                                style={styles.figmaGiftMsgPill}
                              >
                                <Text style={styles.figmaGiftSendText} numberOfLines={1}>
                                  Send{' '}
                                  <Text style={styles.figmaGiftReceiverText}>
                                    {item.giftReceiver || 'Host'}
                                  </Text>
                                </Text>
                                <Image source={iconGiftCupChatImg} style={styles.figmaGiftCupIcon} resizeMode="contain" />
                                <Text style={styles.figmaGiftQtyText}>X{item.giftQty || 1}</Text>
                              </LinearGradient>
                            ) : hasImage ? (
                              <View style={styles.msgPhotoContainer}>
                                <TouchableOpacity
                                  activeOpacity={0.88}
                                  onPress={() => setPreviewImageUri(imageSource)}
                                >
                                  <View style={styles.sharedPhotoWrapper}>
                                    <Image
                                      source={typeof imageSource === 'string' ? { uri: imageSource } : imageSource}
                                      style={styles.sharedPhotoThumbnail}
                                      resizeMode="contain"
                                    />
                                  </View>
                                </TouchableOpacity>
                                {timeStr ? (
                                  <Text style={styles.sharedPhotoTime}>{timeStr}</Text>
                                ) : null}
                              </View>
                            ) : isPureEmoji ? (
                              <View style={styles.figmaChatEmojiBubble}>
                                <Text style={styles.figmaChatEmojiText}>{trimmedText}</Text>
                              </View>
                            ) : (
                              <Text style={styles.figmaChatBodyText}>{item.text}</Text>
                            )}
                          </View>
                        </View>
                      );
                    }}
                  />
                </View>
              )}
            </View>

            {/* Right: Rocket Level Banner (hidden when keyboard/input is open) */}
            {(!showInputBar && keyboardHeight === 0) && (
              <View style={styles.rocketContainer}>
                <LinearGradient
                  colors={['rgba(72, 21, 79, 0.92)', 'rgba(142, 26, 122, 0.92)']}
                  style={styles.rocketBox}
                >
                  <Image source={rocketBannerImg} style={styles.rocketImage} resizeMode="contain" />
                </LinearGradient>
                <View style={styles.rocketDotsWrapper}>
                  <SvgXml xml={ROCKET_DOTS_SVG} width={22} height={4} />
                </View>
              </View>
            )}
          </View>

          {/* Backdrop: Tap anywhere OUTSIDE input dock to dismiss keyboard */}
          {showInputBar && (
            <TouchableOpacity
              style={[
                StyleSheet.absoluteFillObject,
                {
                  bottom: (keyboardHeight > 0 ? keyboardHeight : 0) + 56,
                  zIndex: 90,
                }
              ]}
              activeOpacity={1}
              onPress={() => {
                Keyboard.dismiss();
                setShowInputBar(false);
              }}
            />
          )}

          {/* FULL SCREEN PHOTO PREVIEW MODAL */}
          <Modal
            visible={Boolean(previewImageUri)}
            transparent={true}
            animationType="fade"
            onRequestClose={() => setPreviewImageUri(null)}
          >
            <View style={styles.previewImageModalOverlay}>
              <TouchableOpacity
                style={styles.previewImageCloseBtn}
                onPress={() => setPreviewImageUri(null)}
                activeOpacity={0.8}
              >
                <X size={24} color="#FFFFFF" strokeWidth={2.5} />
              </TouchableOpacity>
              {previewImageUri && (
                <Image
                  source={typeof previewImageUri === 'string' ? { uri: previewImageUri } : previewImageUri}
                  style={styles.previewImageFull}
                  resizeMode="contain"
                />
              )}
            </View>
          </Modal>

          {/* 6. BOTTOM DOCK (Chat Input Dock when typing, Bottom Action Bar otherwise) */}
          {showInputBar ? (
            <View style={[styles.figmaInputDock, keyboardHeight > 0 && { marginBottom: keyboardHeight }]}>
              {/* Input Pill Container: Left message icon, TextInput, Yellow Emoji, and Gallery icon */}
              <View style={styles.figmaInputPill}>
                {/* Left Message Icon */}
                <View style={styles.figmaPillLeftIcon}>
                  <SvgXml xml={MESSAGE_ICON_SVG} width={16} height={16} style={{ opacity: 0.6 }} />
                </View>

                {/* TextInput */}
                <TextInput
                  ref={chatInputRef}
                  style={styles.figmaChatInput}
                  placeholder="Say Hi"
                  placeholderTextColor="rgba(255, 255, 255, 0.5)"
                  value={inputText}
                  onChangeText={setInputText}
                  returnKeyType="send"
                  onSubmitEditing={handleSend}
                  autoFocus={true}
                />

                {/* Right Icons inside Pill: Emoji and Gallery */}
                <View style={styles.figmaPillRightIcons}>
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => {
                      setInputText(prev => (prev ? prev + ' 😄' : '😄'));
                      setTimeout(() => chatInputRef.current?.focus(), 50);
                    }}
                    style={styles.figmaPillIconBtn}
                  >
                    <Image
                      source={iconEmojiYellowImg}
                      style={styles.figmaPillEmoji}
                      resizeMode="contain"
                    />
                  </TouchableOpacity>

                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={handlePickImage}
                    style={styles.figmaPillIconBtn}
                  >
                    <Image
                      source={iconKeyboardGalleryImg}
                      style={styles.figmaPillGallery}
                      resizeMode="contain"
                    />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Send Button on the Right */}
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={handleSend}
                disabled={!inputText.trim() || sending}
                hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
                style={[
                  styles.figmaSendBtnWrapper,
                  (!inputText.trim() || sending) && { opacity: 0.5 }
                ]}
              >
                <LinearGradient
                  colors={['#e06e85', '#8a52d0']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.figmaSendGradient}
                >
                  {sending ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <Text style={styles.figmaSendText}>Send</Text>
                  )}
                </LinearGradient>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.bottomBar}>
              {/* 6 Left Action Buttons */}
              <View style={styles.bottomLeftRow}>
                {/* Game Button */}
                <TouchableOpacity
                  style={styles.circleBtn}
                  activeOpacity={0.7}
                  onPress={() => setShowGameModal(true)}
                >
                  <SvgXml xml={GAME_ICON_SVG} width={18} height={17} />
                </TouchableOpacity>

                {/* Mic Button - shown only when seated */}
                {isUserSeated && (
                  <TouchableOpacity
                    style={[styles.circleBtn, isMuted && styles.mutedCircleBtn]}
                    activeOpacity={0.7}
                    onPress={toggleMic}
                  >
                    {isMuted ? (
                      <MicOff size={18} color="#FF3B30" strokeWidth={2.2} />
                    ) : (
                      <SvgXml xml={MIC_ICON_SVG} width={13} height={18} />
                    )}
                    {isMuted && <View style={styles.mutedDot} />}
                  </TouchableOpacity>
                )}

                {/* Speaker / Volume Button */}
                <TouchableOpacity
                  style={styles.circleBtn}
                  activeOpacity={0.7}
                  onPress={toggleSpeaker}
                >
                  <SvgXml
                    xml={VOLUME_ICON_SVG}
                    width={18}
                    height={13}
                    style={isSpeakerMuted ? { opacity: 0.35 } : null}
                  />
                </TouchableOpacity>

                {/* Emoji Button - shown only when seated */}
                {isUserSeated && (
                  <TouchableOpacity
                    style={styles.circleBtn}
                    activeOpacity={0.7}
                    onPress={() => setShowGameModal(true)}
                  >
                    <Image
                      source={iconEmojiYellowImg}
                      style={{ width: 22, height: 22 }}
                      resizeMode="contain"
                    />
                  </TouchableOpacity>
                )}

                {/* Hand Wave Button (Figma) */}
                <TouchableOpacity
                  style={styles.circleBtn}
                  activeOpacity={0.7}
                  onPress={handleWave}
                >
                  <Image
                    source={iconHandWaveImg}
                    style={{ width: 22, height: 22 }}
                    resizeMode="contain"
                  />
                </TouchableOpacity>

                {/* Message / Chat Toggle Button */}
                <TouchableOpacity
                  style={[styles.circleBtn, showInputBar && styles.activeCircleBtn]}
                  activeOpacity={0.7}
                  onPress={() => {
                    if (showInputBar) {
                      setShowInputBar(false);
                    } else {
                      setShowInputBar(true);
                      setTimeout(() => {
                        chatInputRef.current?.focus();
                      }, 50);
                    }
                  }}
                >
                  <SvgXml xml={MESSAGE_ICON_SVG} width={16} height={16} />
                </TouchableOpacity>

                {/* Direct Message / Mail Button -> Opens Messages Popup (Figma Node 30:836) */}
                <TouchableOpacity
                  style={styles.circleBtn}
                  activeOpacity={0.7}
                  onPress={() => {
                    setActiveMessageTab('message');
                    setShowMessagesModal(true);
                  }}
                >
                  <Image
                    source={iconMailSendImg}
                    style={{ width: 18, height: 18, tintColor: '#FFFFFF' }}
                    resizeMode="contain"
                  />
                </TouchableOpacity>
              </View>

              {/* Right Group: Translucent Pill with Glowing Gift + Grid Menu */}
              <View style={styles.rightPill}>
                {/* Gift Button */}
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => {
                    setGiftTargetUser({
                      userId: hostId,
                      userName: displayRoom?.title || displayRoom?.creatorName || 'Host',
                    });
                    setShowGiftModal(true);
                  }}
                >
                  <Image
                    source={giftBoxImg}
                    style={{ width: 36, height: 34 }}
                    resizeMode="contain"
                  />
                </TouchableOpacity>

                {/* 4-Grid Settings Menu Button (Only for Room Owner / Host) */}
                {isRoomOwner && (
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => setShowSettingsModal(true)}
                  >
                    <SvgXml xml={MENU_GRID_SVG} width={24} height={24} />
                  </TouchableOpacity>
                )}
              </View>
            </View>
          )}

          {/* GAME MODAL */}
          <Modal
            transparent={true}
            visible={showGameModal}
            animationType="slide"
            onRequestClose={() => setShowGameModal(false)}
          >
             <View style={styles.settingsModalOverlay}>
                <TouchableOpacity 
                   style={{ flex: 1 }} 
                   onPress={() => setShowGameModal(false)} 
                   activeOpacity={1}
                />
                <View style={[styles.settingsModalContainer, { paddingHorizontal: 0, paddingBottom: 20 }]}>
                    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20 }}>
                        <Text style={styles.gameSectionTitle}>Lucky</Text>
                        <View style={styles.gameGridContainer}>
                            <TouchableOpacity style={styles.gameIconBox} onPress={() => { setShowGameModal(false); setShowLucky777(true); }}>
                              <Text style={styles.gameEmoji}>🎰</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.gameIconBox}><Text style={styles.gameEmoji}>🍬</Text></TouchableOpacity>
                            <TouchableOpacity style={styles.gameIconBox}><Text style={styles.gameEmoji}>🍋</Text></TouchableOpacity>
                            <TouchableOpacity style={styles.gameIconBox}><Text style={styles.gameEmoji}>🏎️</Text></TouchableOpacity>
                            
                            <TouchableOpacity style={styles.gameIconBox} onPress={() => { setShowGameModal(false); setShowLucky777(true); }}>
                              <Text style={styles.gameEmoji}>7️⃣</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.gameIconBox}><Text style={styles.gameEmoji}>🐺</Text></TouchableOpacity>
                            <TouchableOpacity style={styles.gameIconBox} onPress={() => { setShowGameModal(false); setShowLuckyFeast(true); }}>
                              <Text style={styles.gameEmoji}>🦊</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.gameIconBox}><Text style={styles.gameEmoji}>🦅</Text></TouchableOpacity>
                        </View>

                        <Text style={styles.gameSectionTitle}>Social</Text>
                        <View style={styles.gameGridContainer}>
                            <TouchableOpacity style={styles.gameIconBox}><Text style={styles.gameEmoji}>🎮</Text></TouchableOpacity>
                            <TouchableOpacity style={styles.gameIconBox}><Text style={styles.gameEmoji}>🎲</Text></TouchableOpacity>
                            <TouchableOpacity style={styles.gameIconBox}><Text style={styles.gameEmoji}>🃏</Text></TouchableOpacity>
                            <TouchableOpacity style={styles.gameIconBox}><Text style={styles.gameEmoji}>🎱</Text></TouchableOpacity>
                            
                            <TouchableOpacity style={styles.gameIconBox}><Text style={styles.gameEmoji}>🎯</Text></TouchableOpacity>
                        </View>
                    </ScrollView>
                </View>
             </View>
          </Modal>

          {/* ROOM SETTINGS MODAL */}
          <Modal
            transparent={true}
            visible={showSettingsModal}
            animationType="slide"
            onRequestClose={() => {
               if (activeSettingTab) setActiveSettingTab(null);
               else setShowSettingsModal(false);
            }}
          >
             <View style={styles.settingsModalOverlay}>
                <TouchableOpacity 
                  style={{flex: 1}} 
                  onPress={() => setShowSettingsModal(false)} 
                />
                <View style={[styles.settingsModalContainer, activeSettingTab === 'publicScreen' ? { height: '30%' } : {}]}>
                   
                   {/* DYNAMIC HEADER */}
                   <View style={styles.settingsHeader}>
                      {activeSettingTab && (
                        <TouchableOpacity onPress={() => setActiveSettingTab(null)} style={{position: 'absolute', left: 20, padding: 5}}>
                           <ChevronLeft size={24} color="#fff" />
                        </TouchableOpacity>
                      )}
                      
                      <Text style={styles.settingsTitle}>
                        {activeSettingTab === 'roomName' ? 'Room Name' : 
                         activeSettingTab === 'roomNotice' ? 'Room Notice' : 
                         activeSettingTab === 'welcome' ? 'Room Welcome Message Setting' :
                         activeSettingTab === 'publicScreen' ? 'Public Screen' :
                         activeSettingTab === 'roomType' ? 'Room Type' :
                         activeSettingTab === 'sensitiveWords' ? 'Sensitive words' :
                         activeSettingTab === 'micMode' ? 'Mic mode' :
                         activeSettingTab === 'wheatMode' ? 'Wheat mode' :
                         activeSettingTab === 'superMic' ? 'Super Mic' :
                         activeSettingTab === 'effectSwitch' ? 'Effect switch' :
                         activeSettingTab === 'music' ? 'Room music' :
                         activeSettingTab === 'lock' ? 'Set password' :
                         activeSettingTab === 'admin' ? 'Administrator(0/5)' :
                         'Room Setting'}
                      </Text>
                   </View>
                   
                   {/* MAIN SETTINGS LIST */}
                   {!activeSettingTab && (
                     <ScrollView contentContainerStyle={styles.settingsScrollContent}>
                        {/* Room Image */}
                        <View style={styles.roomImageSection}>
                            <Image 
                              source={roomAvatarUrl ? { uri: roomAvatarUrl } : require('../assets/av1.jpg')} 
                              style={styles.settingRoomImage}
                            />
                            <TouchableOpacity style={styles.cameraIconBadge}>
                               <Camera size={14} color="#fff" />
                            </TouchableOpacity>
                        </View>

                        {/* Inputs - NOW CLICKABLE */}
                        <Text style={styles.settingLabel}>Room Name</Text>
                        <TouchableOpacity style={styles.settingInputBtn} onPress={() => setActiveSettingTab('roomName')}>
                           <Text style={styles.settingInputText}>{displayRoom?.title || 'Testing Room'}</Text>
                        </TouchableOpacity>

                        <Text style={styles.settingLabel}>Room Notice</Text>
                        <TouchableOpacity style={styles.settingInputBtn} onPress={() => setActiveSettingTab('roomNotice')}>
                           <Text style={styles.settingInputText} numberOfLines={1}>{displayRoom?.notice || 'Add your room notice...'}</Text>
                        </TouchableOpacity>

                        {/* Options List */}
                        {[
                          { label: 'Room Welcome Message', key: 'welcome' }, 
                          { label: 'Public screen setting', key: 'publicScreen' }, 
                          { label: 'Sensitive words setting', key: 'sensitiveWords' },
                          { label: 'Room Type', key: 'roomType' },
                          { label: 'Mic mode', key: 'micMode' },
                          { label: 'Wheat mode', key: 'wheatMode' },
                          { label: 'Super Mic', key: 'superMic' },
                          { label: 'Effect switch', key: 'effectSwitch' }
                        ].map((option, index) => (
                          <TouchableOpacity 
                            key={index} 
                            style={styles.settingOptionRow}
                            onPress={() => option.key && setActiveSettingTab(option.key)}
                          >
                             <Text style={styles.settingOptionText}>{option.label}</Text>
                             <View style={{flexDirection: 'row', alignItems: 'center'}}>
                                {option.label === 'Room Type' && <Text style={styles.settingValueText}>Chat</Text>}
                                {option.label === 'Mic mode' && <Text style={styles.settingValueText}>open mode</Text>}
                                {option.label === 'Wheat mode' && <Text style={styles.settingValueText}>9 people</Text>}
                                <ChevronRight size={20} color="rgba(255,255,255,0.5)" />
                             </View>
                          </TouchableOpacity>
                        ))}
                        
                        {/* Bottom Grid Actions */}
                        <View style={styles.settingGrid}>
                            <TouchableOpacity style={styles.settingGridItem}>
                               <View style={styles.settingGridIcon}>
                                  <Trash2 size={24} color="#333" />
                               </View>
                               <Text style={styles.settingGridText}>Clear screen</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.settingGridItem}>
                               <View style={styles.settingGridIcon}>
                                  <ImageIcon size={24} color="#333" />
                               </View>
                               <Text style={styles.settingGridText}>Theme</Text>
                            </TouchableOpacity>
                            <TouchableOpacity 
                                style={styles.settingGridItem}
                                onPress={() => setActiveSettingTab('music')}
                            >
                               <View style={styles.settingGridIcon}>
                                  <Music size={24} color="#333" />
                               </View>
                               <Text style={styles.settingGridText}>Music</Text>
                            </TouchableOpacity>
                            <TouchableOpacity 
                                style={styles.settingGridItem}
                                onPress={() => setActiveSettingTab('lock')}
                            >
                               <View style={styles.settingGridIcon}>
                                  <Lock size={24} color="#333" />
                               </View>
                               <Text style={styles.settingGridText}>Lock</Text>
                            </TouchableOpacity>
                            <TouchableOpacity 
                                style={styles.settingGridItem}
                                onPress={() => setActiveSettingTab('admin')}
                            >
                               <View style={styles.settingGridIcon}>
                                  <Shield size={24} color="#333" />
                               </View>
                               <Text style={styles.settingGridText}>Admin</Text>
                            </TouchableOpacity>
                        </View>
                        
                        <View style={{height: 40}} />
                     </ScrollView>
                   )}

                   {/* SUB-PAGES */}
                   
                   {/* 1. ROOM NAME */}
                   {activeSettingTab === 'roomName' && (
                      <View style={styles.subPageContainer}>
                          <Text style={styles.subPageLabel}>Room Name</Text>
                          <TextInput 
                              style={styles.subPageInput} 
                              value={displayRoom?.title || 'Testing Room'} 
                              placeholder="Room Name"
                              placeholderTextColor="rgba(255,255,255,0.4)"
                          />
                          <TouchableOpacity style={styles.saveBtn} onPress={() => setActiveSettingTab(null)}>
                              <Text style={styles.saveBtnText}>Save</Text>
                          </TouchableOpacity>
                      </View>
                   )}

                   {/* 2. ROOM NOTICE */}
                   {activeSettingTab === 'roomNotice' && (
                      <View style={styles.subPageContainer}>
                          <Text style={styles.subPageLabel}>Room Notice</Text>
                          <TextInput 
                              style={[styles.subPageInput, { height: 100, textAlignVertical: 'top' }]} 
                              value={displayRoom?.notice || ''} 
                              placeholder="Add your room notice..."
                              placeholderTextColor="rgba(255,255,255,0.4)"
                              multiline
                          />
                          <TouchableOpacity style={styles.saveBtn} onPress={() => setActiveSettingTab(null)}>
                              <Text style={styles.saveBtnText}>Save</Text>
                          </TouchableOpacity>
                      </View>
                   )}

                   {/* 3. WELCOME MESSAGE */}
                   {activeSettingTab === 'welcome' && (
                      <View style={styles.subPageContainer}>
                          <Text style={styles.descriptionText}>
                            Set the Room Welcome Message, it will be automatically sent when friends enter your room
                          </Text>
                          <View style={styles.textAreaContainer}>
                              <TextInput 
                                  style={styles.textAreaInput} 
                                  placeholder="What you want to say to the friends who enter your room"
                                  placeholderTextColor="rgba(0,0,0,0.3)"
                                  multiline
                              />
                              <Text style={styles.charCount}>0/500</Text>
                          </View>
                          
                          <TouchableOpacity style={styles.saveBtn} onPress={() => setActiveSettingTab(null)}>
                              <Text style={styles.saveBtnText}>Save</Text>
                          </TouchableOpacity>
                          
                          <Text style={styles.smallNote}>
                             Welcome Message will only be sent when you are in your room
                          </Text>
                      </View>
                   )}

                   {/* 4. PUBLIC SCREEN */}
                   {activeSettingTab === 'publicScreen' && (
                      <View style={styles.actionSheetContainer}>
                          <TouchableOpacity style={styles.actionSheetOption}>
                             <Text style={[styles.actionSheetText, { color: '#FF3CAC' }]}>Open public screen to all users</Text>
                          </TouchableOpacity>
                          <TouchableOpacity style={styles.actionSheetOption}>
                             <Text style={styles.actionSheetText}>Close the public screen</Text>
                          </TouchableOpacity>
                          <TouchableOpacity 
                            style={[styles.actionSheetOption, { borderBottomWidth: 0, marginTop: 10 }]}
                            onPress={() => setActiveSettingTab(null)}
                          >
                             <Text style={styles.actionSheetText}>Cancel</Text>
                          </TouchableOpacity>
                      </View>
                   )}
                   
                   {/* 5. ROOM TYPE */}
                   {activeSettingTab === 'roomType' && (
                      <View style={styles.roomTypeContainer}>
                          <View style={styles.roomTypeRow}>
                              <TouchableOpacity style={styles.roomTypeCard}>
                                  <View style={[styles.roomTypeIcon, { backgroundColor: '#FF9900' }]}>
                                     <MessageCircle size={30} color="#fff" />
                                  </View>
                                  <Text style={styles.roomTypeValue}>Chat</Text>
                              </TouchableOpacity>
                              
                              <TouchableOpacity style={styles.roomTypeCard}>
                                  <View style={[styles.roomTypeIcon, { backgroundColor: '#FF3CAC' }]}>
                                     <VideoIcon size={30} color="#fff" />
                                  </View>
                                  <Text style={styles.roomTypeValue}>Video</Text>
                              </TouchableOpacity>
                              
                              <TouchableOpacity style={styles.roomTypeCard}>
                                  <View style={[styles.roomTypeIcon, { backgroundColor: '#8A2BE2' }]}>
                                     <MicIcon size={30} color="#fff" />
                                  </View>
                                  <Text style={styles.roomTypeValue}>Mic Grab</Text>
                              </TouchableOpacity>
                          </View>
                      </View>
                   )}

                   {/* 6. SENSITIVE WORDS */}
                   {activeSettingTab === 'sensitiveWords' && (
                      <View style={styles.subPageContainer}>
                          <View style={{alignSelf: 'flex-start', marginBottom: 10}}>
                             <Text style={styles.subPageLabel}>Add sensitive words (0/10)</Text>
                             <Text style={styles.descriptionTextLeft}>
                               Public screen messages containing sensitive words will not appear in the room
                             </Text>
                          </View>

                          <View style={styles.inputRow}>
                              <TextInput 
                                  style={styles.flexInput} 
                                  placeholder="Please enter sensitive words"
                                  placeholderTextColor="rgba(0,0,0,0.3)"
                              />
                              <TouchableOpacity style={styles.addBtnSmall}>
                                 <Text style={{color: '#333'}}>Add</Text>
                              </TouchableOpacity>
                          </View>
                          
                          <TouchableOpacity style={styles.saveBtn} onPress={() => setActiveSettingTab(null)}>
                              <Text style={styles.saveBtnText}>Save</Text>
                          </TouchableOpacity>
                          
                          <View style={styles.checkboxRow}>
                              <View style={styles.emptyCircle} />
                              <Text style={styles.checkboxLabel}>
                                 Sensitive words included will not appear in private messages
                              </Text>
                          </View>
                      </View>
                   )}

                   {/* 7. MIC MODE */}
                   {activeSettingTab === 'micMode' && (
                      <View style={styles.actionSheetContainer}>
                          <TouchableOpacity style={styles.selectionCard}>
                             <View style={{flex: 1}}>
                                <Text style={styles.cardTitle}>open mode</Text>
                                <Text style={styles.cardDesc}>Viewers are free to mic and chat</Text>
                             </View>
                             <View style={styles.checkCircleSelected}>
                                 <Check size={14} color="#fff" />
                             </View>
                          </TouchableOpacity>

                          <TouchableOpacity style={[styles.selectionCard, {backgroundColor: '#E1E1FF'}]}>
                             <View style={{flex: 1}}>
                                <Text style={styles.cardTitle}>invite mode</Text>
                                <Text style={styles.cardDesc}>After the application is approved or the audience you invite can chat on the microphone</Text>
                             </View>
                             <View style={styles.checkCircleEmpty} />
                          </TouchableOpacity>
                      </View>
                   )}

                   {/* 8. WHEAT MODE */}
                   {activeSettingTab === 'wheatMode' && (
                      <View style={styles.actionSheetContainer}>
                          {/* Mocking similar UI to Mic Mode based on list */}
                          <TouchableOpacity style={styles.selectionCard}>
                             <View style={{flex: 1}}>
                                <Text style={styles.cardTitle}>9 people</Text>
                             </View>
                             <View style={styles.checkCircleSelected}>
                                 <Check size={14} color="#fff" />
                             </View>
                          </TouchableOpacity>
                          <TouchableOpacity style={[styles.selectionCard, {backgroundColor: '#E1E1FF'}]}>
                             <View style={{flex: 1}}>
                                <Text style={styles.cardTitle}>Map Room</Text>
                             </View>
                             <View style={styles.checkCircleEmpty} />
                          </TouchableOpacity>
                      </View>
                   )}

                   {/* 9. SUPER MIC */}
                   {activeSettingTab === 'superMic' && (
                      <View style={styles.toggleListContainer}>
                          <View style={styles.toggleRow}>
                             <Text style={styles.toggleLabel}>Super Mic</Text>
                             <Switch value={false} trackColor={{false: '#ccc', true: '#FF3CAC'}} />
                          </View>
                          <View style={styles.toggleRow}>
                             <Text style={styles.toggleLabel}>Deluxe Super Mic</Text>
                             <Switch value={false} trackColor={{false: '#ccc', true: '#FF3CAC'}} />
                          </View>
                      </View>
                   )}

                   {/* 10. EFFECT SWITCH */}
                   {activeSettingTab === 'effectSwitch' && (
                      <View style={styles.toggleListContainer}>
                          <View style={styles.toggleRow}>
                             <Text style={styles.toggleLabel}>Room Curtain</Text>
                             <Switch value={false} trackColor={{false: '#ccc', true: '#FF3CAC'}} />
                          </View>
                      </View>
                   )}
                   
                   {/* 11. MUSIC */}
                   {activeSettingTab === 'music' && (
                      <View style={styles.subPageContainer}>
                          <View style={styles.musicSearchBar}>
                              <Search size={20} color="#ccc" style={{marginRight: 10}} />
                              <TextInput 
                                  style={{flex: 1, color: '#333'}}
                                  placeholder="Search music or sing"
                                  placeholderTextColor="#ccc"
                              />
                          </View>
                          
                          <View style={styles.musicTabs}>
                              <TouchableOpacity style={styles.musicTabActive}>
                                  <Text style={styles.musicTabTextActive}>Playlist</Text>
                              </TouchableOpacity>
                              <TouchableOpacity style={styles.musicTab}>
                                  <Text style={styles.musicTabText}>Local music</Text>
                              </TouchableOpacity>
                          </View>
                          
                          <View style={styles.emptyStateContainer}>
                              <View style={styles.emptyIconCircle}>
                                  <Music size={40} color="#333" />
                              </View>
                              <Text style={styles.emptyStateText}>No Music</Text>
                              
                              <TouchableOpacity style={styles.gradientBtn}>
                                  <Text style={styles.saveBtnText}>Add songs now</Text>
                              </TouchableOpacity>
                          </View>
                      </View>
                   )}
                   
                   {/* 12. ADMIN */}
                   {activeSettingTab === 'admin' && (
                      <View style={styles.subPageContainer}>
                          <Text style={styles.descriptionTextLeft}>
                             Administrator rights include: Quiet Mic, Block Mic, Kick People, Invite People, Play music
                          </Text>
                          
                          <View style={styles.emptyStateContainer}>
                              <View style={[styles.emptyIconCircle, {backgroundColor: '#FFEBEE'}]}>
                                  <Shield size={40} color="#FF3CAC" />
                              </View>
                              <Text style={styles.emptyStateText}>No administrator</Text>
                              
                              <TouchableOpacity style={styles.gradientBtn}>
                                  <Text style={styles.saveBtnText}>Add</Text>
                              </TouchableOpacity>
                          </View>
                      </View>
                   )}
                   
                   {/* 13. SET PASSWORD (LOCK) */}
                   {activeSettingTab === 'lock' && (
                      <View style={styles.subPageContainer} >
                          <View style={styles.passwordContainer}>
                              {[0, 1, 2, 3].map((_, i) => (
                                  <View key={i} style={styles.passwordInputBox} />
                              ))}
                          </View>
                          
                           <TouchableOpacity style={styles.gradientBtn}>
                                  <Text style={styles.saveBtnText}>Set password</Text>
                          </TouchableOpacity>
                      </View>
                   )}

                </View>
             </View>
          </Modal>

          {/* EXIT MODAL */}
          <Modal
            transparent={true}
            visible={showExitModal}
            animationType="fade"
            onRequestClose={() => setShowExitModal(false)}
          >
             <TouchableOpacity 
                style={styles.modalOverlay} 
                activeOpacity={1} 
                onPress={() => setShowExitModal(false)}
             >
                <View style={styles.exitModalContainer}>
                   <View style={styles.exitModalContent}>
                      <Text style={styles.exitTitle}>Room Options</Text>
                      
                      <View style={styles.exitButtonsRow}>
                          <TouchableOpacity style={styles.exitOptionBtn} onPress={handleMinimize}>
                              <View style={[styles.exitIconCircle, { backgroundColor: '#FF9900' }]}>
                                  <Minimize2 size={24} color="#fff" />
                              </View>
                              <Text style={styles.exitBtnText}>Minimize</Text>
                          </TouchableOpacity>

                          <TouchableOpacity style={styles.exitOptionBtn} onPress={handleExitRoom}>
                              <View style={[styles.exitIconCircle, { backgroundColor: '#FF3CAC' }]}>
                                  <Power size={24} color="#fff" />
                              </View>
                              <Text style={styles.exitBtnText}>Exit Room</Text>
                          </TouchableOpacity>
                      </View>
                   </View>
                </View>
             </TouchableOpacity>
          </Modal>

          {/* INVITE FRIENDS MODAL (Figma Frame 1171276662 / Node 27:744) */}
          <Modal
            transparent={true}
            visible={showShareModal}
            animationType="slide"
            onRequestClose={() => setShowShareModal(false)}
          >
            <View style={styles.inviteFriendsOverlay}>
              <TouchableOpacity
                style={styles.inviteFriendsBackdrop}
                activeOpacity={1}
                onPress={() => setShowShareModal(false)}
              />

              <View style={styles.inviteFriendsSheet}>
                {/* Header Title */}
                <Text style={styles.inviteFriendsTitle}>Invite Friends</Text>

                {/* Search Bar (Figma Frame 34503 / 27:748) */}
                <View style={styles.inviteSearchBox}>
                  <SvgXml xml={LUCIDE_SEARCH_SVG} width={20} height={20} />
                  <TextInput
                    style={styles.inviteSearchInput}
                    placeholder="Invite Friends"
                    placeholderTextColor="rgba(255, 255, 255, 0.5)"
                    value={inviteSearchQuery}
                    onChangeText={setInviteSearchQuery}
                    autoCapitalize="none"
                  />
                  {inviteSearchQuery ? (
                    <TouchableOpacity onPress={() => setInviteSearchQuery('')} style={{ padding: 4 }}>
                      <Text style={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: 14 }}>✕</Text>
                    </TouchableOpacity>
                  ) : null}
                </View>

                {/* Friends List */}
                <FlatList
                  data={filteredFriendsList}
                  keyExtractor={(item) => String(item.id)}
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={styles.inviteFriendsListContent}
                  ListEmptyComponent={
                    <View style={{ alignItems: 'center', justifyContent: 'center', paddingVertical: 40 }}>
                      {loadingFriends ? (
                        <ActivityIndicator size="small" color="#C50D82" />
                      ) : (
                        <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 14 }}>
                          No friends found yet
                        </Text>
                      )}
                    </View>
                  }
                  renderItem={({ item }) => {
                    const isInvited = invitedUserIds.has(item.id);
                    const avatarUrl = resolveImageUrl(item.userAvatar);
                    return (
                      <View style={styles.inviteUserCard}>
                        <View style={styles.inviteUserLeft}>
                          <Image
                            source={avatarUrl ? { uri: avatarUrl } : hostAvatarSample}
                            style={styles.inviteUserAvatar}
                          />
                          <View style={styles.inviteUserInfo}>
                            <Text style={styles.inviteUserName} numberOfLines={1}>
                              {item.userName}
                            </Text>
                            <View style={styles.inviteBadgesRow}>
                              <Image
                                source={badgeLevel22Img}
                                style={styles.badgeLevelImg}
                                resizeMode="contain"
                              />
                              <Image
                                source={badgeLevel10Img}
                                style={styles.badgeLevelImg}
                                resizeMode="contain"
                              />
                            </View>
                          </View>
                        </View>

                        {/* Invite Button */}
                        <TouchableOpacity
                          style={[styles.inviteActionBtn, isInvited && styles.inviteActionBtnActive]}
                          activeOpacity={0.7}
                          onPress={() => handleToggleInvite(item.id)}
                        >
                          <Text style={[styles.inviteActionBtnText, isInvited && styles.inviteActionBtnTextActive]}>
                            {isInvited ? 'Invited' : 'Invite'}
                          </Text>
                        </TouchableOpacity>
                      </View>
                    );
                  }}
                />

                {/* Bottom Social Share Row (Figma 27:768) */}
                <View style={styles.inviteSocialRow}>
                  <TouchableOpacity onPress={() => handleShareSocial('whatsapp')} activeOpacity={0.8}>
                    <Image source={shareSocial1Img} style={styles.inviteSocialIcon} resizeMode="contain" />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleShareSocial('facebook')} activeOpacity={0.8}>
                    <Image source={shareSocial2Img} style={styles.inviteSocialIcon} resizeMode="contain" />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleShareSocial('social3')} activeOpacity={0.8}>
                    <Image source={shareSocial3Img} style={styles.inviteSocialIcon} resizeMode="contain" />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleShareSocial('copy')} activeOpacity={0.8}>
                    <Image source={shareSocial4Img} style={styles.inviteSocialIcon} resizeMode="contain" />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>

          {/* MESSAGES & NOTIFICATIONS MODAL (Figma Group 1000009250 / Node 30:835 / 30:836) */}
          <Modal
            transparent={true}
            visible={showMessagesModal}
            animationType="slide"
            onRequestClose={() => setShowMessagesModal(false)}
          >
            <View style={styles.msgOverlay}>
              <TouchableOpacity
                style={styles.msgBackdrop}
                activeOpacity={1}
                onPress={() => setShowMessagesModal(false)}
              />
              <View style={styles.msgSheet}>
                {/* Tabs Row: Message | Friend */}
                <View style={styles.msgTabsRow}>
                  <TouchableOpacity
                    style={styles.msgTabBtn}
                    onPress={() => setActiveMessageTab('message')}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.msgTabText, activeMessageTab === 'message' && styles.msgTabTextActive]}>
                      Message
                    </Text>
                    {activeMessageTab === 'message' && <View style={styles.msgTabActiveIndicator} />}
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.msgTabBtn}
                    onPress={() => setActiveMessageTab('friend')}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.msgTabText, activeMessageTab === 'friend' && styles.msgTabTextActive]}>
                      Friend
                    </Text>
                    {activeMessageTab === 'friend' && <View style={styles.msgTabActiveIndicator} />}
                  </TouchableOpacity>
                </View>

                {/* Tab Content */}
                {activeMessageTab === 'message' ? (
                  <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.msgListContent}>
                    {/* Acho Official */}
                    <TouchableOpacity
                      style={styles.msgChannelItem}
                      activeOpacity={0.7}
                      onPress={() => Alert.alert('Acho Official', 'No new notifications right now.')}
                    >
                      <View style={styles.msgIconBox}>
                        <SvgXml xml={MSG_ICON_SPEECH_SVG} width={23} height={17} />
                      </View>
                      <View style={styles.msgChannelTextContainer}>
                        <Text style={styles.msgChannelTitle}>Acho Official</Text>
                      </View>
                    </TouchableOpacity>
                    <View style={styles.msgDivider} />

                    {/* System Notification */}
                    <TouchableOpacity
                      style={styles.msgChannelItem}
                      activeOpacity={0.7}
                      onPress={() => Alert.alert('System Notification', 'System is running smoothly.')}
                    >
                      <View style={styles.msgIconBox}>
                        <SvgXml xml={MSG_ICON_FLAG_SVG} width={20} height={20} />
                      </View>
                      <View style={styles.msgChannelTextContainer}>
                        <Text style={styles.msgChannelTitle}>System Notification</Text>
                      </View>
                    </TouchableOpacity>
                    <View style={styles.msgDivider} />

                    {/* Official Announcement */}
                    <TouchableOpacity
                      style={styles.msgChannelItem}
                      activeOpacity={0.7}
                      onPress={() => Alert.alert('Official Announcement', 'No announcements today.')}
                    >
                      <View style={styles.msgIconBox}>
                        <SvgXml xml={MSG_ICON_FAMILY_SVG} width={20} height={20} />
                      </View>
                      <View style={styles.msgChannelTextContainer}>
                        <Text style={styles.msgChannelTitle}>Official Announcement</Text>
                      </View>
                    </TouchableOpacity>
                    <View style={styles.msgDivider} />

                    {/* Moment Notification */}
                    <TouchableOpacity
                      style={styles.msgChannelItem}
                      activeOpacity={0.7}
                      onPress={() => Alert.alert('Moment Notification', 'No moment updates.')}
                    >
                      <View style={styles.msgIconBox}>
                        <SvgXml xml={MSG_ICON_BELL_SVG} width={21} height={25} />
                      </View>
                      <View style={styles.msgChannelTextContainer}>
                        <Text style={styles.msgChannelTitle}>Moment Notification</Text>
                      </View>
                    </TouchableOpacity>

                    {/* Family News */}
                    <TouchableOpacity
                      style={styles.msgChannelItem}
                      activeOpacity={0.7}
                      onPress={() => Alert.alert('Family News', 'No family news right now.')}
                    >
                      <View style={styles.msgIconBox}>
                        <SvgXml xml={MSG_ICON_BELL_SVG} width={21} height={25} />
                      </View>
                      <View style={styles.msgChannelTextContainer}>
                        <Text style={styles.msgChannelTitle}>Family News</Text>
                      </View>
                    </TouchableOpacity>

                    {/* Squad News */}
                    <TouchableOpacity
                      style={styles.msgChannelItem}
                      activeOpacity={0.7}
                      onPress={() => Alert.alert('Squad News', 'No squad news right now.')}
                    >
                      <View style={styles.msgIconBox}>
                        <SvgXml xml={MSG_ICON_BELL_SVG} width={21} height={25} />
                      </View>
                      <View style={styles.msgChannelTextContainer}>
                        <Text style={styles.msgChannelTitle}>Squad News</Text>
                      </View>
                    </TouchableOpacity>
                  </ScrollView>
                ) : (
                  <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.msgListContent}>
                    {loadingFriends && friendsList.length === 0 && friendRequestsList.length === 0 ? (
                      <ActivityIndicator size="small" color="#C50D82" style={{ marginTop: 30 }} />
                    ) : null}

                    {/* Friend Requests Section (GET api/User/{id}/friend-requests & POST approve) */}
                    {friendRequestsList.length > 0 && (
                      <View style={{ marginBottom: 14 }}>
                        <Text style={{ color: '#FF7EBC', fontSize: 13, fontWeight: '600', marginBottom: 8 }}>
                          Friend Requests ({friendRequestsList.length})
                        </Text>
                        {friendRequestsList.map((req) => {
                          const reqAvatar = resolveImageUrl(req.avatarUrl);
                          return (
                            <View key={`req-${req.requestId}`} style={styles.msgChannelItem}>
                              <Image
                                source={reqAvatar ? { uri: reqAvatar } : hostAvatarSample}
                                style={styles.msgFriendAvatar}
                              />
                              <View style={styles.msgChannelTextContainer}>
                                <Text style={styles.msgChannelTitle}>{req.displayName || 'User'}</Text>
                                <Text style={styles.msgFriendSubtitle}>Sent you a friend request</Text>
                              </View>
                              <TouchableOpacity
                                onPress={() => handleApproveFriendRequest(req.requestId, req.displayName)}
                                activeOpacity={0.8}
                                style={{
                                  backgroundColor: '#C50D82',
                                  paddingHorizontal: 14,
                                  paddingVertical: 7,
                                  borderRadius: 16,
                                }}
                              >
                                <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '600' }}>Approve</Text>
                              </TouchableOpacity>
                            </View>
                          );
                        })}
                        <View style={styles.msgDivider} />
                      </View>
                    )}

                    {/* Real Friends List (GET api/User/{id}/friends & DELETE friend) */}
                    {friendsList.length > 0 ? (
                      friendsList.map((f) => {
                        const fAvatar = resolveImageUrl(f.userAvatar);
                        return (
                          <View key={f.id} style={styles.msgChannelItem}>
                            <TouchableOpacity
                              style={{ flexDirection: 'row', alignItems: 'center', flex: 1, gap: 18 }}
                              activeOpacity={0.7}
                              onPress={() => {
                                setShowMessagesModal(false);
                                navigation.navigate('DirectChatScreen', {
                                  friend: { id: f.id, name: f.userName, userId: f.id }
                                });
                              }}
                            >
                              <Image
                                source={fAvatar ? { uri: fAvatar } : hostAvatarSample}
                                style={styles.msgFriendAvatar}
                              />
                              <View style={styles.msgChannelTextContainer}>
                                <Text style={styles.msgChannelTitle}>{f.userName}</Text>
                                <Text style={styles.msgFriendSubtitle}>ID: {f.profileId || f.id}</Text>
                              </View>
                            </TouchableOpacity>
                            <TouchableOpacity
                              onPress={() => handleRemoveFriend(f.id, f.userName)}
                              activeOpacity={0.7}
                              style={{
                                borderWidth: 1,
                                borderColor: 'rgba(255, 80, 100, 0.5)',
                                paddingHorizontal: 10,
                                paddingVertical: 5,
                                borderRadius: 14,
                              }}
                            >
                              <Text style={{ color: '#FF6B81', fontSize: 11, fontWeight: '500' }}>Remove</Text>
                            </TouchableOpacity>
                          </View>
                        );
                      })
                    ) : (
                      !loadingFriends && friendRequestsList.length === 0 && (
                        <View style={{ alignItems: 'center', paddingVertical: 40 }}>
                          <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 14 }}>No friends yet</Text>
                        </View>
                      )
                    )}
                  </ScrollView>
                )}
              </View>
            </View>
          </Modal>

          {/* FIGMA NODE 47:272 - USER / HOST MINI PROFILE BOTTOM SHEET */}
          <Modal
            transparent={true}
            visible={!!selectedUserModal}
            animationType="slide"
            onRequestClose={() => setSelectedUserModal(null)}
          >
            <View style={styles.figmaProfileOverlay}>
              <TouchableOpacity
                style={StyleSheet.absoluteFill}
                activeOpacity={1}
                onPress={() => setSelectedUserModal(null)}
              />
              <View
                style={styles.figmaProfileSheet}
                onLayout={(e) => {
                  const { width: swLayout, height: shLayout } = e.nativeEvent.layout;
                  if (
                    swLayout > 0 &&
                    shLayout > 0 &&
                    (Math.abs(swLayout - profileSheetSize.width) > 1 || Math.abs(shLayout - profileSheetSize.height) > 1)
                  ) {
                    setProfileSheetSize({ width: swLayout, height: shLayout });
                  }
                }}
              >
                {(() => {
                  const sw = profileSheetSize.width || width;
                  const sh = profileSheetSize.height || 470;
                  const r = 30;
                  const fillPath = `M 1,${sh} L 1,${r} A ${r - 1},${r - 1} 0 0 1 ${r},1 L ${sw - r},1 A ${r - 1},${r - 1} 0 0 1 ${sw - 1},${r} L ${sw - 1},${sh} Z`;
                  const borderPath = `M 1,${sh} L 1,${r} A ${r - 1},${r - 1} 0 0 1 ${r},1 L ${sw - r},1 A ${r - 1},${r - 1} 0 0 1 ${sw - 1},${r} L ${sw - 1},${sh}`;
                  return (
                    <Svg
                      width={sw}
                      height={sh}
                      style={StyleSheet.absoluteFill}
                      pointerEvents="none"
                    >
                      <Defs>
                        <SvgLinearGradient id="figmaProfileBgGrad" x1="0" y1="0" x2="0" y2="1">
                          <Stop offset="0" stopColor="#8E1C86" stopOpacity="1" />
                          <Stop offset="1" stopColor="#120B0B" stopOpacity="1" />
                        </SvgLinearGradient>
                        <SvgRadialGradient id="figmaProfileTopGlow" cx="10%" cy="6%" rx="44%" ry="32%">
                          <Stop offset="0" stopColor="#D2297A" stopOpacity="0.42" />
                          <Stop offset="1" stopColor="#D2297A" stopOpacity="0" />
                        </SvgRadialGradient>
                      </Defs>
                      <Path d={fillPath} fill="url(#figmaProfileBgGrad)" />
                      <Path d={fillPath} fill="url(#figmaProfileTopGlow)" />
                      <Path d={borderPath} fill="none" stroke="rgba(255, 255, 255, 0.41)" strokeWidth="2" />
                    </Svg>
                  );
                })()}

                {/* Header Row: "Set as admin" on Left, "Crisis Warning / Close" on Right */}
                <View style={styles.figmaProfileTopBar}>
                  <TouchableOpacity
                    style={styles.figmaAdminBtn}
                    onPress={() => Alert.alert('Admin Settings', 'User admin status toggled')}
                    activeOpacity={0.8}
                  >
                    <LinearGradient
                      colors={['#130215', '#601559']}
                      style={styles.figmaBtnGradient}
                    >
                      <Text style={styles.figmaAdminBtnText}>Set as admin</Text>
                    </LinearGradient>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.figmaCrisisBtn}
                    onPress={() => setSelectedUserModal(null)}
                    activeOpacity={0.8}
                  >
                    <Image source={iconWarningCrisisImg} style={styles.figmaCrisisIcon} />
                  </TouchableOpacity>
                </View>

                {/* Avatar with Circular Ring */}
                <View style={styles.figmaProfileAvatarWrapper}>
                  <Image
                    source={(() => {
                      const modalUid = selectedUserModal?.user?.userId;
                      const isModalMe = modalUid && String(modalUid) === String(userId || profile?.id);
                      const freshModalUri =
                        (isModalMe ? myFreshProfileAvatar : null) ||
                        (modalUid ? freshAvatarsMap[String(modalUid)] : null) ||
                        resolveImageUrl(selectedUserModal?.user?.userAvatar) ||
                        resolveImageUrl(selectedUserModal?.user?.profilePictureUrl);
                      if (freshModalUri) return { uri: freshModalUri };
                      if (selectedUserModal?.isHost) return hostAvatarSource;
                      return userAvatarSampleMaleImg;
                    })()}
                    style={styles.figmaProfileAvatar}
                  />
                </View>

                {/* Name & Verification & Official & Gender Row */}
                <View style={styles.figmaProfileNameRow}>
                  <Text style={styles.figmaProfileName} numberOfLines={1}>
                    {selectedUserModal?.user?.userName || (selectedUserModal?.isHost ? hostName : '') || 'Vishal Pareek'}
                  </Text>
                  <Image source={iconBlueVerifiedImg} style={styles.figmaVerifiedIcon} />
                  <View style={styles.figmaOfficialPill}>
                    <Text style={styles.figmaOfficialText}>Official</Text>
                  </View>
                  <Image source={iconGenderMaleImg} style={styles.figmaGenderIcon} />
                </View>

                {/* ID & Stats & Country Row */}
                <View style={styles.figmaProfileMetaRow}>
                  <Text style={styles.figmaProfileIdText}>
                    ID :{selectedUserModal?.user?.userId || hostId || '125325'}
                  </Text>
                  <View style={styles.figmaMetaFollowers}>
                    <SvgXml xml={USER_ICON_SVG} width={10} height={12} />
                    <Text style={styles.figmaMetaStatText}>112600</Text>
                  </View>
                  <View style={styles.figmaMetaCountry}>
                    <Image source={iconFlagIndiaImg} style={styles.figmaCountryFlag} />
                    <Text style={styles.figmaMetaStatText}>India</Text>
                  </View>
                </View>

                {/* Badges Row: SVIP 9, LV.22, IL.22, Squad.1, Family */}
                <View style={styles.figmaProfileBadgesRow}>
                  <Image source={badgeSvip9Img} style={styles.figmaSvipBadge} resizeMode="contain" />
                  
                  <LinearGradient
                    colors={['#FF458B', '#FF7EBC']}
                    style={styles.figmaBadgePill}
                  >
                    <Text style={styles.figmaBadgeText}>LV.22</Text>
                  </LinearGradient>

                  <View style={[styles.figmaBadgePill, { backgroundColor: '#9D5EEC' }]}>
                    <Text style={styles.figmaBadgeText}>IL.22</Text>
                  </View>

                  <LinearGradient
                    colors={['#0FD658', '#3EDBE1']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.figmaBadgePill}
                  >
                    <Text style={styles.figmaBadgeText}>Squad.1</Text>
                  </LinearGradient>

                  <View style={[styles.figmaBadgePill, { backgroundColor: '#D2297A' }]}>
                    <Text style={styles.figmaBadgeText}>Family</Text>
                  </View>
                </View>

                {/* Medals Gallery: Auto-Sliding Blue Wolf Medals */}
                <MarqueeSlider
                  active={!!selectedUserModal}
                  duration={8500}
                  gap={14}
                  containerStyle={styles.figmaMedalsRow}
                >
                  {[1, 2, 3, 4, 5, 6, 7].map((item) => (
                    <Image
                      key={`modal-wolf-badge-${item}`}
                      source={badgeWolfLv20Img}
                      style={styles.figmaWolfMedalItem}
                      resizeMode="contain"
                    />
                  ))}
                </MarqueeSlider>

                {/* Weekly Top 1 & Family Ribbon Auto-Slider Row */}
                <MarqueeSlider
                  active={!!selectedUserModal}
                  duration={11000}
                  gap={10}
                  containerStyle={styles.figmaRibbonsRow}
                >
                  <Image source={bannerWeeklyTop1Img} style={styles.figmaTopRibbon} resizeMode="contain" />
                  <View style={styles.figmaRibbonFamilyPill}>
                    <Text style={styles.figmaBadgeText}>Family</Text>
                  </View>
                  <Image source={bannerWeeklyTop1Img} style={styles.figmaTopRibbon} resizeMode="contain" />
                  <View style={styles.figmaRibbonFamilyPill}>
                    <Text style={styles.figmaBadgeText}>Family</Text>
                  </View>
                  <Image source={bannerWeeklyTop1Img} style={styles.figmaTopRibbon} resizeMode="contain" />
                  <View style={styles.figmaRibbonFamilyPill}>
                    <Text style={styles.figmaBadgeText}>Family</Text>
                  </View>
                </MarqueeSlider>

                {/* Divider Line */}
                <View style={styles.figmaProfileDivider} />

                {/* Action Buttons Section (Exact Figma Node 47:320) */}
                <View style={styles.figmaButtonsContainer}>
                  {/* Action Buttons Row 1: Follow, Add Friends, Gifts, @ */}
                  <View style={styles.figmaProfileActionsRow}>
                    <TouchableOpacity
                      style={styles.figmaActionGradientBtn}
                      activeOpacity={0.8}
                      onPress={() => handleFollowUser(selectedUserModal?.user?.userId, selectedUserModal?.user?.userName)}
                    >
                      <LinearGradient
                        colors={['#130215', '#601559']}
                        start={{ x: 0.5, y: 0 }}
                        end={{ x: 0.5, y: 1 }}
                        style={styles.figmaActionGradient}
                      >
                        <Text style={styles.figmaActionBtnText} numberOfLines={1}>
                          {followedUsers.has(String(selectedUserModal?.user?.userId)) ? 'Following' : 'Follow'}
                        </Text>
                      </LinearGradient>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.figmaActionGradientBtn}
                      activeOpacity={0.8}
                      onPress={() => {
                        const targetId = selectedUserModal?.user?.userId || hostId;
                        const targetName = selectedUserModal?.user?.userName || 'user';
                        const isAlreadyFriend = friendsList.some(f => String(f.id) === String(targetId));
                        if (isAlreadyFriend) {
                          handleRemoveFriend(targetId, targetName);
                        } else {
                          handleSendFriendRequest(targetId, targetName);
                        }
                      }}
                    >
                      <LinearGradient
                        colors={['#130215', '#601559']}
                        start={{ x: 0.5, y: 0 }}
                        end={{ x: 0.5, y: 1 }}
                        style={styles.figmaActionGradient}
                      >
                        <Text style={styles.figmaActionBtnText} numberOfLines={1}>
                          {friendsList.some(f => String(f.id) === String(selectedUserModal?.user?.userId || hostId))
                            ? 'Unfriend'
                            : sentFriendRequestIds.has(String(selectedUserModal?.user?.userId || hostId))
                            ? 'Requested'
                            : 'Add Friends'}
                        </Text>
                      </LinearGradient>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.figmaActionGradientBtn}
                      activeOpacity={0.8}
                      onPress={() => {
                        const target = selectedUserModal?.user;
                        setSelectedUserModal(null);
                        setGiftTargetUser({
                          userId: target?.userId,
                          userName: target?.userName || 'User',
                        });
                        setShowGiftModal(true);
                      }}
                    >
                      <LinearGradient
                        colors={['#130215', '#601559']}
                        start={{ x: 0.5, y: 0 }}
                        end={{ x: 0.5, y: 1 }}
                        style={styles.figmaActionGradient}
                      >
                        <Text style={styles.figmaActionBtnText} numberOfLines={1}>Gifts</Text>
                      </LinearGradient>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.figmaActionGradientBtn}
                      activeOpacity={0.8}
                      onPress={() => {
                        const uname = selectedUserModal?.user?.userName || 'User';
                        setSelectedUserModal(null);
                        setInputText(`@${uname} `);
                        setShowInputBar(true);
                        setTimeout(() => chatInputRef.current?.focus(), 250);
                      }}
                    >
                      <LinearGradient
                        colors={['#130215', '#601559']}
                        start={{ x: 0.5, y: 0 }}
                        end={{ x: 0.5, y: 1 }}
                        style={[styles.figmaActionGradient, { minWidth: 32 }]}
                      >
                        <Text style={styles.figmaActionBtnText} numberOfLines={1}>@</Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  </View>

                  {/* Action Buttons Row 2: Mute, Remove Seat, Lock, Kickout */}
                  <View style={styles.figmaProfileActionsRow}>
                    <TouchableOpacity
                      style={styles.figmaActionGradientBtn}
                      activeOpacity={0.8}
                      onPress={() => {
                        const effId = userId || profile?.id;
                        const targetUid = selectedUserModal?.user?.userId;
                        if (String(targetUid) === String(effId)) {
                          toggleMic();
                          setSelectedUserModal(null);
                        } else {
                          Alert.alert('Mute', `Toggled mute for ${selectedUserModal?.user?.userName || 'User'}`);
                        }
                      }}
                    >
                      <LinearGradient
                        colors={['#130215', '#601559']}
                        start={{ x: 0.5, y: 0 }}
                        end={{ x: 0.5, y: 1 }}
                        style={styles.figmaActionGradient}
                      >
                        <Text style={styles.figmaActionBtnText} numberOfLines={1}>Mute</Text>
                      </LinearGradient>
                    </TouchableOpacity>

                    {(() => {
                      const effId = userId || profile?.id;
                      const targetUid = selectedUserModal?.user?.userId;
                      const isTargetSelf = targetUid && String(targetUid) === String(effId);
                      const canRemoveThisSeat = Boolean(
                        (isRoomOwner || isTargetSelf) &&
                        (selectedUserModal?.seatNum > 0 || (selectedUserModal?.user?.seatNumber > 0))
                      );
                      const targetSeat = selectedUserModal?.seatNum || selectedUserModal?.user?.seatNumber;
                      return (
                        <TouchableOpacity
                          style={[styles.figmaActionGradientBtn, !canRemoveThisSeat && { opacity: 0.45 }]}
                          activeOpacity={0.8}
                          onPress={() => {
                            if (!isRoomOwner && !isTargetSelf) {
                              Alert.alert('Not Allowed', 'Only the room owner or the user themselves can remove this seat.');
                              return;
                            }
                            if (targetSeat) {
                              handleRemoveSeat(targetSeat, targetUid);
                            } else {
                              setSelectedUserModal(null);
                            }
                          }}
                        >
                          <LinearGradient
                            colors={['#130215', '#601559']}
                            start={{ x: 0.5, y: 0 }}
                            end={{ x: 0.5, y: 1 }}
                            style={styles.figmaActionGradient}
                          >
                            <Text style={styles.figmaActionBtnText} numberOfLines={1}>Remove Seat</Text>
                          </LinearGradient>
                        </TouchableOpacity>
                      );
                    })()}

                    <TouchableOpacity
                      style={styles.figmaActionGradientBtn}
                      activeOpacity={0.8}
                      onPress={() => {
                        Alert.alert('Lock Seat', 'Seat locked successfully');
                      }}
                    >
                      <LinearGradient
                        colors={['#130215', '#601559']}
                        start={{ x: 0.5, y: 0 }}
                        end={{ x: 0.5, y: 1 }}
                        style={styles.figmaActionGradient}
                      >
                        <Text style={styles.figmaActionBtnText} numberOfLines={1}>Lock</Text>
                      </LinearGradient>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.figmaActionGradientBtn}
                      activeOpacity={0.8}
                      onPress={() => {
                        Alert.alert('Kickout', `User ${selectedUserModal?.user?.userName || 'User'} removed from room.`);
                        setSelectedUserModal(null);
                      }}
                    >
                      <LinearGradient
                        colors={['#130215', '#601559']}
                        start={{ x: 0.5, y: 0 }}
                        end={{ x: 0.5, y: 1 }}
                        style={styles.figmaActionGradient}
                      >
                        <Text style={styles.figmaActionBtnText} numberOfLines={1}>Kickout</Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </View>
          </Modal>

          {/* GIFT MODAL (Bottom Bar Purple Gift Box) */}
          <Modal
            transparent={true}
            visible={showGiftModal}
            animationType="slide"
            onRequestClose={() => setShowGiftModal(false)}
          >
            <View style={styles.settingsModalOverlay}>
              <TouchableOpacity
                style={{ flex: 1 }}
                activeOpacity={1}
                onPress={() => setShowGiftModal(false)}
              />
              <View style={styles.giftModalContainer}>
                {/* Header with Coin Balance */}
                <View style={styles.giftHeaderRow}>
                  <Text style={styles.giftModalTitle}>Send Gift</Text>
                  <View style={styles.giftCoinsBadge}>
                    <Text style={{ fontSize: 13 }}>🪙</Text>
                    <Text style={styles.giftCoinsText}>{userCoinBalance.toLocaleString()} Coins</Text>
                  </View>
                </View>

                {/* Target User */}
                <View style={styles.giftTargetRow}>
                  <Text style={styles.giftTargetLabel}>Sending to:</Text>
                  <Text style={styles.giftTargetName}>
                    {giftTargetUser?.userName || displayRoom?.title || 'Room Host'}
                  </Text>
                </View>

                {/* Gifts Grid (6 Gifts) */}
                <View style={styles.giftGrid}>
                  {GIFT_CATALOG.map((g) => {
                    const isSelected = selectedGiftId === g.id;
                    return (
                      <TouchableOpacity
                        key={`gift-${g.id}`}
                        style={[styles.giftCard, isSelected && styles.giftCardSelected]}
                        activeOpacity={0.8}
                        onPress={() => setSelectedGiftId(g.id)}
                      >
                        <Text style={styles.giftEmoji}>{g.icon}</Text>
                        <Text style={styles.giftNameText} numberOfLines={1}>{g.name}</Text>
                        <Text style={styles.giftPriceText}>🪙 {g.price}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* Quantity Selector */}
                <View style={styles.giftQtyRow}>
                  <Text style={styles.giftQtyLabel}>
                    Total: 🪙 {(GIFT_CATALOG.find(g => g.id === selectedGiftId)?.price || 10) * selectedGiftQty}
                  </Text>
                  <View style={styles.giftQtyButtons}>
                    {[1, 5, 10, 99].map(qty => (
                      <TouchableOpacity
                        key={`qty-${qty}`}
                        style={[styles.giftQtyBtn, selectedGiftQty === qty && styles.giftQtyBtnSelected]}
                        onPress={() => setSelectedGiftQty(qty)}
                      >
                        <Text style={styles.giftQtyText}>x{qty}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                {/* Send Button */}
                <TouchableOpacity
                  style={styles.giftSendBtn}
                  activeOpacity={0.85}
                  onPress={handleSendGift}
                >
                  <Text style={styles.giftSendBtnText}>Send Gift</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>

          <LuckyFeastGame 
            visible={showLuckyFeast} 
            onClose={() => {
              setShowLuckyFeast(false);
              setShowGameModal(true);
            }} 
          />

          <Lucky777Game 
            visible={showLucky777} 
            onClose={() => {
              setShowLucky777(false);
              setShowGameModal(true);
            }} 
          />

          {/* ROOM DETAILS POPUP (Figma Frame 1171276663 / Node 20:640) */}
          <Modal
            visible={showRoomDetailsModal}
            transparent={true}
            animationType="slide"
            onRequestClose={() => setShowRoomDetailsModal(false)}
          >
            <View style={styles.roomDetailsOverlay}>
              <TouchableOpacity
                style={styles.roomDetailsBackdrop}
                activeOpacity={1}
                onPress={() => setShowRoomDetailsModal(false)}
              />

              <View style={styles.roomDetailsSheet}>
                {/* Header Row */}
                <View style={styles.roomDetailsHeader}>
                  <Text style={styles.roomDetailsTitle}>Room Details</Text>
                  <TouchableOpacity
                    style={styles.roomDetailsReportBtn}
                    activeOpacity={0.7}
                    onPress={() => {
                      Alert.alert(
                        'Report Room',
                        'Do you want to report this room for inappropriate content or rule violations?',
                        [
                          { text: 'Cancel', style: 'cancel' },
                          {
                            text: 'Report',
                            style: 'destructive',
                            onPress: () => Alert.alert('Reported', 'Thank you. Our moderation team will review this room.')
                          },
                        ]
                      );
                    }}
                  >
                    <Image
                      source={iconWarningCrisisImg}
                      style={styles.warningCrisisIcon}
                      resizeMode="contain"
                    />
                  </TouchableOpacity>
                </View>

                {/* Host Card (Frame 1171276403) */}
                <View style={styles.hostDetailsCard}>
                  <View style={styles.hostDetailsCardLeft}>
                    <Image
                      source={
                        hostAvatarUrl
                          ? { uri: hostAvatarUrl }
                          : hostAvatarSample
                      }
                      style={styles.hostDetailsAvatar}
                    />
                    <View style={styles.hostDetailsInfo}>
                      <Text style={styles.hostDetailsName} numberOfLines={1}>
                        {displayRoom?.creatorName || hostParticipant?.userName || 'Mark Haney'}
                      </Text>
                      <Text style={styles.hostDetailsId}>
                        ID :{displayRoom?.createdBy || displayRoom?.id || '125325'}
                      </Text>
                    </View>
                  </View>

                  <Image
                    source={iconBlueVerifiedImg}
                    style={styles.blueVerifiedBadge}
                    resizeMode="contain"
                  />
                </View>

                {/* Online Room Users Title */}
                <Text style={styles.onlineUsersHeading}>
                  Online room Users ({displayRoom?.participantCount || onlineUsersList.length || 1})
                </Text>

                {/* Search Bar (Frame 34503) */}
                <View style={styles.searchBarBox}>
                  <SvgXml xml={LUCIDE_SEARCH_SVG} width={20} height={20} />
                  <TextInput
                    style={styles.searchBarInput}
                    placeholder="Search..."
                    placeholderTextColor="rgba(255, 255, 255, 0.5)"
                    value={searchUserQuery}
                    onChangeText={setSearchUserQuery}
                    autoCapitalize="none"
                  />
                  {searchUserQuery ? (
                    <TouchableOpacity onPress={() => setSearchUserQuery('')} style={{ padding: 4 }}>
                      <Text style={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: 14 }}>✕</Text>
                    </TouchableOpacity>
                  ) : null}
                </View>

                {/* Online Users List */}
                <FlatList
                  data={filteredOnlineUsers}
                  keyExtractor={(item) => String(item.id || item.userId)}
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={styles.onlineUsersListContent}
                  renderItem={({ item }) => {
                    const userAvatarSrc = resolveImageUrl(item.userAvatar);
                    return (
                      <View style={styles.userItemCard}>
                        <View style={styles.userItemLeft}>
                          <Image
                            source={
                              userAvatarSrc
                                ? { uri: userAvatarSrc }
                                : hostAvatarSample
                            }
                            style={styles.userItemAvatar}
                          />
                          <View style={styles.userItemInfo}>
                            <Text style={styles.userItemName} numberOfLines={1}>
                              {item.userName}
                            </Text>
                            <View style={styles.userItemBadgesRow}>
                              <Image
                                source={badgeLevel22Img}
                                style={styles.badgeLevelImg}
                                resizeMode="contain"
                              />
                              <Image
                                source={badgeLevel10Img}
                                style={styles.badgeLevelImg}
                                resizeMode="contain"
                              />
                            </View>
                          </View>
                        </View>

                        <TouchableOpacity
                          activeOpacity={0.7}
                          onPress={() => {
                            Alert.alert(
                              `Report ${item.userName}`,
                              `Do you want to report ${item.userName} for inappropriate behavior?`,
                              [
                                { text: 'Cancel', style: 'cancel' },
                                {
                                  text: 'Report',
                                  style: 'destructive',
                                  onPress: () => Alert.alert('Reported', `Report against ${item.userName} submitted.`)
                                },
                              ]
                            );
                          }}
                        >
                          <Image
                            source={iconWarningCrisisImg}
                            style={styles.warningCrisisIconSmall}
                            resizeMode="contain"
                          />
                        </TouchableOpacity>
                      </View>
                    );
                  }}
                  ListEmptyComponent={() => (
                    <View style={{ alignItems: 'center', paddingVertical: 24 }}>
                      <Text style={{ color: 'rgba(255, 255, 255, 0.5)', fontSize: 14 }}>
                        No users found
                      </Text>
                    </View>
                  )}
                />
              </View>
            </View>
          </Modal>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  /* HEADER */
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingLeft: 0,
    paddingRight: 12,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 24) + 6 : 48,
    marginBottom: 8,
  },
  hostBadgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(35, 27, 34, 0.9)',
    borderTopLeftRadius: 0,
    borderBottomLeftRadius: 0,
    borderTopRightRadius: 24,
    borderBottomRightRadius: 24,
    paddingLeft: 8,
    paddingRight: 4,
    paddingVertical: 4,
    height: 48,
    maxWidth: width - 100,
    borderWidth: 1,
    borderLeftWidth: 0,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  hostHeaderClickable: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
  },
  hostAvatar: {
    width: 38,
    height: 38,
    borderRadius: 6,
    resizeMode: 'cover',
  },
  hostTextCol: {
    marginLeft: 7,
    marginRight: 6,
    justifyContent: 'center',
    flexShrink: 1,
  },
  hostTitle: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
    fontFamily: 'Poppins',
    maxWidth: 95,
  },
  hostIdRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  hostIdText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontFamily: 'Poppins',
    flexShrink: 0,
  },
  idDivider: {
    width: 0.8,
    height: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    marginHorizontal: 5,
  },
  userCountRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  userCountText: {
    color: '#FFFFFF',
    fontSize: 11.5,
    marginLeft: 4,
    fontWeight: '500',
    fontFamily: 'Poppins',
  },
  headerWolfBadge: {
    width: 34,
    height: 34,
    marginLeft: 6,
    marginRight: 4,
    resizeMode: 'contain',
  },
  followCircle: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  followBtnImg: {
    width: 40,
    height: 40,
    resizeMode: 'contain',
  },
  followedCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#0e4627',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerRightIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  headerIconBtn: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },

  /* 2. CENTER HOST AVATAR & FLOATING TREASURE CHEST */
  centerContainer: {
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 14,
    position: 'relative',
    minHeight: 90,
  },
  trophyBadge: {
    position: 'absolute',
    left: 16,
    top: 0,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(217, 116, 0, 0.22)',
    borderWidth: 1,
    borderColor: '#dcae0a',
    borderRadius: 9.5,
    height: 19,
    paddingHorizontal: 7,
    gap: 4,
    zIndex: 10,
  },
  trophyIcon: {
    width: 13,
    height: 13,
    resizeMode: 'contain',
    transform: [{ rotate: '-15.5deg' }],
  },
  trophyText: {
    color: '#dcae0a',
    fontSize: 10,
    fontWeight: '600',
    fontFamily: 'Open Sans',
    lineHeight: 14,
  },
  headerRightBadges: {
    position: 'absolute',
    right: 16,
    top: -4,
    alignItems: 'center',
    zIndex: 10,
    gap: 5,
  },
  sequirdBadge: {
    backgroundColor: '#500ba5',
    borderWidth: 1,
    borderColor: '#8c7171',
    borderRadius: 12.5,
    paddingHorizontal: 11,
    paddingVertical: 2,
    minWidth: 54,
    height: 17,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sequirdText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '500',
    fontFamily: 'Inter',
    textAlign: 'center',
    lineHeight: 12,
  },
  familyBadge: {
    backgroundColor: '#e13da5',
    borderWidth: 1,
    borderColor: '#8c7171',
    borderRadius: 12.5,
    paddingHorizontal: 11,
    paddingVertical: 2,
    minWidth: 54,
    height: 17,
    justifyContent: 'center',
    alignItems: 'center',
  },
  familyText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '500',
    fontFamily: 'Inter',
    textAlign: 'center',
    lineHeight: 12,
  },
  treasureChestBtn: {
    marginTop: 2,
  },
  treasureChestImg: {
    width: 58,
    height: 64,
    resizeMode: 'contain',
  },
  centerAvatarContainer: {
    width: 78,
    height: 78,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  hostSpeakingRing: {
    position: 'absolute',
    width: 78,
    height: 78,
    borderRadius: 39,
    borderWidth: 2.5,
    borderColor: '#22C55E',
    shadowColor: '#22C55E',
    shadowRadius: 10,
    shadowOpacity: 0.85,
    elevation: 8,
    zIndex: 10,
  },
  centerAvatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#1E182A',
    resizeMode: 'cover',
  },
  centerRoomName: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
    marginTop: 8,
    textAlign: 'center',
    fontFamily: 'Poppins',
  },

  /* 3. SEATS GRID (3 rows x 4 columns = 12 seats) */
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 6,
  },
  seatItem: {
    width: (width - 32 - 42) / 4,
    alignItems: 'center',
    marginBottom: 10,
  },
  seatCircleWrapper: {
    position: 'relative',
    width: 57,
    height: 57,
  },
  seatCircle: {
    width: 57,
    height: 57,
    borderRadius: 28.5,
    backgroundColor: 'rgba(42, 35, 35, 0.81)',
    borderWidth: 1,
    borderColor: 'rgba(145, 83, 202, 0.25)',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  speakingSeatRing: {
    borderColor: '#22C55E',
    borderWidth: 2.2,
    shadowColor: '#22C55E',
    shadowRadius: 8,
    shadowOpacity: 0.85,
  },
  mutedSeatRing: {
    borderColor: '#FF3B30',
    borderWidth: 1.8,
  },
  seatMuteSlashWrapper: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.25)',
  },
  seatMuteSlashLine: {
    width: 48,
    height: 3,
    backgroundColor: '#FF3B30',
    borderRadius: 1.5,
    transform: [{ rotate: '-45deg' }],
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.85)',
  },
  seatMuteBadge: {
    position: 'absolute',
    bottom: -1,
    right: -1,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#FF3B30',
    borderWidth: 1.5,
    borderColor: '#0B0806',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  seatAvatar: {
    width: 55,
    height: 55,
    borderRadius: 27.5,
    resizeMode: 'cover',
  },
  seatNumber: {
    color: '#FFFFFF',
    marginTop: 8,
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'center',
    fontFamily: 'Poppins',
    maxWidth: (width - 32 - 42) / 4,
  },

  /* 4. CHAT & ANNOUNCEMENT AREA */
  chatAreaContainer: {
    flex: 1,
    paddingHorizontal: 12,
    marginTop: 8,
    marginBottom: 14,
    position: 'relative',
  },
  chatFlatListContent: {
    paddingTop: 10,
    paddingBottom: 6,
  },
  chatLeftContent: {
    flex: 1,
    width: '100%',
    paddingRight: 62,
  },
  noticeCard: {
    backgroundColor: 'rgba(42, 35, 35, 0.63)',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    padding: 10,
    marginBottom: 6,
    maxWidth: 260,
    alignSelf: 'flex-start',
  },
  noticeText: {
    color: '#FFFFFF',
    fontSize: 10,
    lineHeight: 15,
    fontFamily: 'Poppins',
  },
  welcomeCard: {
    backgroundColor: 'rgba(42, 35, 35, 0.63)',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignSelf: 'flex-start',
    marginBottom: 4,
    maxWidth: 220,
  },
  welcomeCardText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontFamily: 'Poppins',
  },
  welcomeHighlight: {
    color: '#FFD700',
    fontWeight: 'bold',
  },
  chatMessagesWrapper: {
    flex: 1,
    width: '100%',
  },
  figmaChatItemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 10,
    width: '100%',
  },
  figmaChatAvatarWrap: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#C4C4C4',
    position: 'relative',
    marginTop: 2,
  },
  figmaChatAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    resizeMode: 'cover',
  },
  figmaChatOnlineDot: {
    position: 'absolute',
    width: 9,
    height: 9,
    borderRadius: 4.5,
    backgroundColor: '#18CF67',
    borderWidth: 1.2,
    borderColor: '#120B0B',
    right: -2,
    bottom: -1,
  },
  figmaChatContentCol: {
    flex: 1,
    gap: 4,
  },
  figmaChatHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 4,
  },
  figmaChatUserName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
    fontFamily: 'OpenSans',
    maxWidth: 110,
  },
  figmaChatGoldSeal: {
    width: 14,
    height: 14,
  },
  figmaChatPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2.5,
    minHeight: 15,
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 11.4,
    flexShrink: 0,
  },
  figmaChatPillText: {
    fontSize: 7.5,
    fontWeight: '700',
    color: '#FFFFFF',
    lineHeight: 10,
    includeFontPadding: false,
  },
  figmaChatRolesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 5,
  },
  figmaChatRolePill: {
    minHeight: 15,
    paddingHorizontal: 7,
    paddingVertical: 1.5,
    borderRadius: 11.4,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  figmaGiftMsgPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.16)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    gap: 4,
    marginTop: 2,
  },
  figmaGiftSendText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.9)',
  },
  figmaGiftReceiverText: {
    color: '#F6E770',
    fontWeight: '700',
  },
  figmaGiftCupIcon: {
    width: 24,
    height: 24,
  },
  figmaGiftQtyText: {
    fontSize: 13,
    fontWeight: '700',
    fontStyle: 'italic',
    color: '#FFFFFF',
  },
  figmaChatBodyText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '500',
    fontFamily: 'Poppins',
    marginTop: 2,
    textShadowColor: 'rgba(0, 0, 0, 0.45)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  figmaChatEmojiBubble: {
    width: 45,
    height: 45,
    borderRadius: 22.5,
    backgroundColor: 'rgba(42, 35, 35, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  figmaChatEmojiText: {
    fontSize: 30,
  },
  msgBubble: {
    backgroundColor: 'rgba(42, 35, 35, 0.63)',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginBottom: 4,
    alignSelf: 'flex-start',
    maxWidth: 250,
  },
  msgBubbleWithImage: {
    paddingHorizontal: 8,
    paddingVertical: 7,
    borderRadius: 14,
  },
  msgPhotoContainer: {
    marginTop: 4,
  },
  sharedPhotoWrapper: {
    width: 93,
    height: 102,
    opacity: 1,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    borderBottomRightRadius: 25,
    borderBottomLeftRadius: 4,
    backgroundColor: '#16111D',
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 2,
  },
  sharedPhotoThumbnail: {
    width: '100%',
    height: '100%',
  },
  sharedPhotoTime: {
    color: 'rgba(255, 255, 255, 0.75)',
    fontSize: 10,
    fontFamily: 'Poppins',
    marginTop: 3,
    marginLeft: 2,
  },
  msgUser: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFD700',
    fontFamily: 'Poppins',
  },
  msgText: {
    fontSize: 10,
    color: '#FFFFFF',
    fontWeight: 'normal',
  },
  previewImageModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.94)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewImageCloseBtn: {
    position: 'absolute',
    top: 50,
    right: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 20,
  },
  previewImageFull: {
    width: '92%',
    height: '75%',
  },
  rocketContainer: {
    position: 'absolute',
    right: 12,
    bottom: 2,
    alignItems: 'center',
    width: 52,
    zIndex: 10,
  },
  rocketBox: {
    width: 52,
    height: 82,
    borderRadius: 14,
    borderWidth: 1.2,
    borderColor: 'rgba(255, 255, 255, 0.22)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 5,
    paddingHorizontal: 4,
    overflow: 'hidden',
  },
  rocketImage: {
    width: 36,
    height: 64,
  },
  rocketDotsWrapper: {
    marginTop: 6,
    alignItems: 'center',
  },

  /* 5. FIGMA CHATTING KEYBOARD DOCK (Node 14:509 / Frame 1171276840) */
  chatModalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'flex-end',
    zIndex: 9999,
  },
  chatModalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.25)',
  },
  figmaInputDock: {
    backgroundColor: '#212121',
    height: 56,
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 12,
    paddingRight: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
    zIndex: 1000,
    elevation: 20,
  },
  figmaInputPill: {
    flex: 1,
    height: 36,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 10,
    paddingRight: 8,
    marginRight: 8,
  },
  figmaPillLeftIcon: {
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  figmaChatInput: {
    flex: 1,
    height: 36,
    paddingVertical: 0,
    paddingHorizontal: 0,
    color: '#FFFFFF',
    fontSize: 14,
    fontFamily: 'Poppins',
  },
  figmaPillRightIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginLeft: 4,
  },
  figmaPillIconBtn: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 2,
  },
  figmaPillEmoji: {
    width: 22,
    height: 22,
  },
  figmaPillGallery: {
    width: 20,
    height: 20,
  },
  figmaSendBtnWrapper: {
    width: 72,
    height: 36,
    borderRadius: 18,
    overflow: 'hidden',
    zIndex: 1001,
    elevation: 21,
  },
  figmaSendGradient: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 18,
    paddingHorizontal: 8,
  },
  figmaSendText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
    fontFamily: 'Inter',
    textAlign: 'center',
  },

  /* 6. BOTTOM ACTION BAR */
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    paddingBottom: Platform.OS === 'ios' ? 24 : 12,
    paddingTop: 6,
  },
  bottomLeftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5.5,
  },
  circleBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(42, 35, 35, 0.54)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 0.72,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  mutedCircleBtn: {
    backgroundColor: 'rgba(255, 59, 48, 0.18)',
    borderColor: '#FF3B30',
  },
  activeCircleBtn: {
    backgroundColor: 'rgba(194, 90, 149, 0.4)',
    borderColor: '#c25a95',
  },
  mutedDot: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FF3B30',
  },
  rightPill: {
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(42, 35, 35, 0.54)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    gap: 8,
    borderWidth: 0.72,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  
  /* MODAL */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-start', // Align to top
    paddingTop: 100, // Adjust based on header height
  },
  exitModalContainer: {
    marginHorizontal: 20,
    backgroundColor: colors.background,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    padding: 20,
  },
  exitModalContent: {
      alignItems: 'center'
  },
  exitTitle: {
      color: '#fff',
      fontSize: 16,
      fontWeight: 'bold',
      marginBottom: 20
  },
  exitButtonsRow: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      width: '100%'
  },
  exitOptionBtn: {
      alignItems: 'center',
  },
  exitIconCircle: {
      width: 60,
      height: 60,
      borderRadius: 30,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 10,
      borderWidth: 2,
      borderColor: 'rgba(255,255,255,0.5)'
  },
  exitBtnText: {
      fontWeight: '600',
      color: '#fff'
  },

  /* SETTINGS MODAL */
  settingsModalOverlay: {
    flex: 1,
    justifyContent: 'flex-end', // Bottom Sheet behavior
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  settingsModalContainer: {
    backgroundColor: colors.background, // Dark Theme
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    height: '85%',
    paddingTop: 10,
  },
  settingsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  settingsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  settingsScrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  roomImageSection: {
    alignSelf: 'center',
    marginBottom: 20,
  },
  settingRoomImage: {
    width: 80,
    height: 80,
    borderRadius: 15,
  },
  cameraIconBadge: {
    position: 'absolute',
    bottom: -5,
    right: -5,
    backgroundColor: '#FF9900',
    padding: 4,
    borderRadius: 12,
  },
  settingLabel: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    marginTop: 10,
  },
  settingInput: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 10,
    paddingHorizontal: 15,
    color: '#fff',
    height: 45,
    marginBottom: 5,
  },
  // New Styles
  settingInputBtn: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 10,
    paddingHorizontal: 15,
    justifyContent: 'center',
    height: 45,
    marginBottom: 5,
  },
  settingInputText: {
    color: '#fff',
    fontSize: 14,
  },
  settingOptionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  settingOptionText: {
    color: '#fff',
    fontSize: 15,
  },
  settingValueText: {
    color: 'rgba(255,255,255,0.5)',
    marginRight: 5,
    fontSize: 14,
  },
  
  /* GAME MODAL */
  gameSectionTitle: {
     color: '#ccc',
     fontSize: 14,
     fontWeight: 'bold',
     marginTop: 25,
     marginBottom: 15,
  },
  gameGridContainer: {
     flexDirection: 'row',
     flexWrap: 'wrap',
  },
  gameIconBox: {
     width: '21%',
     aspectRatio: 1,
     backgroundColor: 'rgba(255,255,255,0.08)',
     borderRadius: 15,
     justifyContent: 'center',
     alignItems: 'center',
     marginBottom: 15,
     marginRight: '4%',
  },
  gameEmoji: {
     fontSize: 32,
  },

  /* GRID */
  settingGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 30,
    marginBottom: 20,
  },
  settingGridItem: {
    width: '18%', 
    alignItems: 'center',
    marginBottom: 15,
  },
  settingGridIcon: {
    width: 45,
    height: 45,
    borderRadius: 12,
    backgroundColor: '#fff', 
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 5,
  },
  settingGridText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 10,
    textAlign: 'center',
  },

  /* MUSIC PAGE */
  musicSearchBar: {
     flexDirection: 'row',
     width: '100%',
     backgroundColor: '#fff',
     borderRadius: 20,
     paddingHorizontal: 15,
     alignItems: 'center',
     height: 45,
     marginBottom: 15
  },
  musicTabs: {
     flexDirection: 'row',
     width: '100%',
     borderBottomWidth: 1,
     borderBottomColor: 'rgba(255,255,255,0.1)',
     marginBottom: 30
  },
  musicTabActive: {
     flex: 1,
     alignItems: 'center',
     paddingVertical: 10,
     borderBottomWidth: 2,
     borderBottomColor: '#FF5722' // Active color
  },
  musicTab: {
     flex: 1,
     alignItems: 'center',
     paddingVertical: 10,
  },
  musicTabTextActive: {
     color: '#fff',
     fontWeight: 'bold',
     fontSize: 16
  },
  musicTabText: {
     color: 'rgba(255,255,255,0.5)',
     fontSize: 16
  },
  emptyStateContainer: {
     alignItems: 'center',
     justifyContent: 'center',
     width: '100%',
     marginTop: 40
  },
  emptyIconCircle: {
     width: 100,
     height: 100,
     borderRadius: 50,
     backgroundColor: '#fff', // Or light grey
     justifyContent: 'center',
     alignItems: 'center',
     marginBottom: 20,
     // Add some shadow or illustration vibe?
  },
  emptyStateText: {
     color: 'rgba(255,255,255,0.6)',
     fontSize: 14,
     marginBottom: 30
  },
  gradientBtn: {
     backgroundColor: '#FF3CAC', // Simplify gradient to solid for now or linear gradient if library used
     paddingHorizontal: 40,
     paddingVertical: 12,
     borderRadius: 25,
  },

  /* PASSWORD / LOCK */
  passwordContainer: {
     flexDirection: 'row',
     justifyContent: 'center',
     gap: 15,
     marginBottom: 40,
     marginTop: 40
  },
  passwordInputBox: {
     width: 50,
     height: 50,
     backgroundColor: 'rgba(255,255,255,0.1)',
     borderRadius: 10,
     borderWidth: 1,
     borderColor: 'rgba(255,255,255,0.2)'
  },

  /* SUB PAGES */
  /* INPUT ROW (Sensitive Words) */
  inputRow: {
     flexDirection: 'row',
     width: '100%',
     alignItems: 'center',
     marginBottom: 30
  },
  flexInput: {
     flex: 1,
     backgroundColor: '#F5F5F5',
     borderRadius: 20,
     paddingHorizontal: 20,
     color: '#333',
     height: 50,
     marginRight: 10,
  },
  addBtnSmall: {
     backgroundColor: '#eee',
     paddingHorizontal: 20,
     height: 50,
     borderRadius: 20,
     justifyContent: 'center',
     alignItems: 'center'
  },
  descriptionTextLeft: {
     color: '#ccc',
     fontSize: 12,
     marginBottom: 5,
  },
  checkboxRow: {
     flexDirection: 'row',
     marginTop: 20,
     alignItems: 'center',
     width: '90%'
  },
  emptyCircle: {
     width: 18,
     height: 18,
     borderRadius: 9,
     borderWidth: 1,
     borderColor: '#ccc',
     marginRight: 10
  },
  checkboxLabel: {
     color: '#ccc',
     fontSize: 12,
     flex: 1
  },

  /* SELECTION CARDS (Mic Mode, Wheat Mode) */
  selectionCard: {
     flexDirection: 'row',
     backgroundColor: '#FFE5EC', // Light Pinkish bg for selected
     borderRadius: 15,
     padding: 15,
     alignItems: 'center',
     marginBottom: 10,
  },
  cardTitle: {
     fontSize: 16,
     fontWeight: 'bold',
     color: '#000',
     marginBottom: 4
  },
  cardDesc: {
     fontSize: 12,
     color: '#666',
  },
  checkCircleSelected: {
     width: 20,
     height: 20,
     borderRadius: 10,
     backgroundColor: '#FF5722', // Orange check
     justifyContent: 'center',
     alignItems: 'center'
  },
  checkCircleEmpty: {
     width: 20,
     height: 20,
     borderRadius: 10,
     backgroundColor: '#ddd'
  },

  /* TOGGLE LIST (Super Mic, Effect) */
  toggleListContainer: {
     padding: 20,
  },
  toggleRow: {
     flexDirection: 'row',
     justifyContent: 'space-between',
     alignItems: 'center',
     marginBottom: 25,
  },
  toggleLabel: {
     fontSize: 16,
     fontWeight: 'bold',
     color: '#fff'
  },


  subPageContainer: {
    flex: 1,
    padding: 20,
    alignItems: 'center',
  },
  subPageLabel: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 10,
    alignSelf: 'center'
  },
  subPageInput: {
    width: '100%',
    backgroundColor: '#F5F5F5', // Light BG as per screenshot (or keep dark?) User screenshot shows light input on white card, let's mix for dark theme compatibility
    borderRadius: 20, // Rounded
    paddingHorizontal: 20,
    color: '#333',
    height: 50,
    marginBottom: 30,
  },
  saveBtn: {
    backgroundColor: '#FFCC80', // Gradient-ish
    width: '80%',
    height: 45,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  saveBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  descriptionText: {
    color: '#ccc',
    fontSize: 13,
    marginBottom: 20,
    textAlign: 'center'
  },
  textAreaContainer: {
     width: '100%',
     height: 150,
     backgroundColor: '#F5F5F5',
     borderRadius: 15,
     padding: 10,
     marginBottom: 30
  },
  textAreaInput: {
     flex: 1,
     color: '#333',
     textAlignVertical: 'top',
     fontSize: 14,
  },
  charCount: {
     alignSelf: 'flex-end',
     color: '#999',
     fontSize: 12,
  },
  smallNote: {
     color: 'rgba(255,255,255,0.4)',
     fontSize: 11,
     textAlign: 'center',
     marginTop: 10,
  },

  /* ACTION SHEET */
  actionSheetContainer: {
     flex: 1,
     justifyContent: 'flex-end',
     paddingBottom: 20,
  },
  actionSheetOption: {
     backgroundColor: '#fff',
     paddingVertical: 15,
     alignItems: 'center',
     borderBottomWidth: 1,
     borderBottomColor: '#eee',
     borderRadius: 0,
  },
  actionSheetText: {
     fontSize: 16,
     color: '#333',
  },

  /* ROOM TYPE */
  roomTypeContainer: {
      flex: 1,
      paddingBottom: 40,
      justifyContent: 'flex-end'
  },
  roomTypeRow: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      width: '100%',
  },
  roomTypeCard: {
      alignItems: 'center',
  },
  roomTypeIcon: {
      width: 60,
      height: 60,
      borderRadius: 15, 
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 8,
  },
  roomTypeValue: {
      color: '#fff',
      fontSize: 12,
      fontWeight: '600'
  },

  /* --- SHARE MODAL STYLES --- */
  shareModalContainer: {
    width: '100%',
    backgroundColor: '#1E1528',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: '#3B2D60',
    alignItems: 'center',
  },
  shareModalTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 6,
  },
  shareModalSubtitle: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 13,
    marginBottom: 20,
    textAlign: 'center',
  },
  shareOptionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginVertical: 10,
  },
  shareOptionBtn: {
    alignItems: 'center',
    width: 65,
  },
  shareIconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  shareOptionLabel: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'center',
  },
  shareCancelBtn: {
    width: '100%',
    paddingVertical: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 20,
  },
  shareCancelText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },

  /* --- FIGMA NODE 47:272 USER PROFILE MODAL STYLES --- */
  figmaProfileOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
  },
  figmaProfileSheet: {
    width: '100%',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingTop: 16,
    paddingBottom: 28,
    paddingHorizontal: 16,
    alignItems: 'center',
    overflow: 'hidden',
    backgroundColor: 'transparent',
    position: 'relative',
  },
  figmaProfileTopBar: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  figmaAdminBtn: {
    borderRadius: 6,
    overflow: 'hidden',
  },
  figmaBtnGradient: {
    paddingHorizontal: 10,
    height: 29,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FFFFFF',
    borderRadius: 6,
  },
  figmaAdminBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontFamily: 'Inter',
    fontWeight: '500',
  },
  figmaCrisisBtn: {
    padding: 4,
  },
  figmaCrisisIcon: {
    width: 28,
    height: 28,
    resizeMode: 'contain',
  },
  figmaProfileAvatarWrapper: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 3,
    borderColor: '#000000',
    overflow: 'hidden',
    backgroundColor: '#1E182A',
    marginBottom: 10,
  },
  figmaProfileAvatar: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  figmaProfileNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  figmaProfileName: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
    fontFamily: 'Poppins',
    maxWidth: 160,
  },
  figmaVerifiedIcon: {
    width: 22,
    height: 22,
    resizeMode: 'contain',
  },
  figmaOfficialPill: {
    backgroundColor: '#1A9397',
    borderWidth: 1,
    borderColor: '#FFFFFF',
    borderRadius: 31,
    height: 22,
    paddingHorizontal: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  figmaOfficialText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontFamily: 'Inter',
    fontWeight: '500',
  },
  figmaGenderIcon: {
    width: 23,
    height: 23,
    resizeMode: 'contain',
  },
  figmaProfileMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 10,
  },
  figmaProfileIdText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontFamily: 'Poppins',
  },
  figmaMetaFollowers: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  figmaMetaCountry: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  figmaMetaStatText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontFamily: 'Poppins',
  },
  figmaCountryFlag: {
    width: 14,
    height: 14,
    borderRadius: 7,
    resizeMode: 'cover',
  },
  figmaProfileBadgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginBottom: 12,
    flexWrap: 'wrap',
  },
  figmaSvipBadge: {
    width: 59,
    height: 26,
  },
  figmaBadgePill: {
    borderWidth: 1,
    borderColor: '#FFFFFF',
    borderRadius: 31,
    height: 22,
    paddingHorizontal: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  figmaBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontFamily: 'Inter',
    fontWeight: '600',
  },
  marqueeOuter: {
    width: '100%',
    overflow: 'hidden',
  },
  marqueeTrack: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  marqueeSet: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  figmaMedalsRow: {
    width: '100%',
    marginVertical: 8,
  },
  figmaWolfMedalItem: {
    width: 38,
    height: 38,
  },
  figmaRibbonsRow: {
    width: '100%',
    marginVertical: 6,
  },
  figmaTopRibbon: {
    width: 111,
    height: 26,
    resizeMode: 'contain',
  },
  figmaRibbonFamilyPill: {
    backgroundColor: '#D2297A',
    borderWidth: 1,
    borderColor: '#FFFFFF',
    borderRadius: 31,
    height: 22,
    paddingHorizontal: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  figmaProfileDivider: {
    width: '92%',
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginVertical: 12,
  },
  figmaButtonsContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    gap: 10,
  },
  figmaProfileActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  figmaActionGradientBtn: {
    borderRadius: 6,
    overflow: 'hidden',
  },
  figmaActionGradient: {
    height: 29,
    paddingHorizontal: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FFFFFF',
    borderRadius: 6,
  },
  figmaActionBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontFamily: 'Inter',
    fontWeight: '500',
    textAlign: 'center',
  },
  miniProfileContainer: {
    width: '88%',
    backgroundColor: '#1C162E',
    borderRadius: 24,
    padding: 22,
    borderWidth: 1.5,
    borderColor: '#3B2D60',
    alignItems: 'center',
  },
  miniProfileAvatarWrapper: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 2.5,
    borderColor: '#D82894',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    overflow: 'hidden',
  },
  miniProfileAvatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
  },
  miniProfileName: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  miniProfileId: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 13,
    marginBottom: 6,
  },
  miniProfileRoleBadge: {
    backgroundColor: 'rgba(216, 40, 148, 0.25)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#D82894',
    marginBottom: 16,
  },
  miniProfileRoleText: {
    color: '#FF69B4',
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  miniProfileActionsRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    marginBottom: 10,
  },
  miniProfileBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 14,
    gap: 6,
  },
  miniProfileBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  miniProfileSecondaryRow: {
    width: '100%',
    marginTop: 6,
    gap: 8,
  },
  miniProfileSecondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    gap: 6,
  },
  miniProfileSecondaryText: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: 13,
    fontWeight: '600',
  },

  /* --- GIFT MODAL STYLES --- */
  giftModalContainer: {
    width: '100%',
    backgroundColor: '#1E1528',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: '#3B2D60',
  },
  giftHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  giftModalTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  giftCoinsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 215, 0, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.4)',
    gap: 5,
  },
  giftCoinsText: {
    color: '#FFD700',
    fontSize: 13,
    fontWeight: '700',
  },
  giftTargetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 8,
    marginBottom: 14,
  },
  giftTargetLabel: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 12,
    marginRight: 6,
  },
  giftTargetName: {
    color: '#FF69B4',
    fontSize: 13,
    fontWeight: '700',
  },
  giftGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 16,
  },
  giftCard: {
    width: '31%',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  giftCardSelected: {
    borderColor: '#D82894',
    backgroundColor: 'rgba(216, 40, 148, 0.18)',
  },
  giftEmoji: {
    fontSize: 32,
    marginBottom: 4,
  },
  giftNameText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 2,
  },
  giftPriceText: {
    color: '#FFD700',
    fontSize: 11,
    fontWeight: '700',
  },
  giftQtyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  giftQtyLabel: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 13,
  },
  giftQtyButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  giftQtyBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  giftQtyBtnSelected: {
    backgroundColor: '#D82894',
  },
  giftQtyText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  giftSendBtn: {
    backgroundColor: '#D82894',
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  giftSendBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },

  /* ROOM DETAILS POPUP (Figma Frame 1171276663 / Node 20:640) */
  roomDetailsOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
  },
  roomDetailsBackdrop: {
    flex: 1,
  },
  roomDetailsSheet: {
    backgroundColor: '#160C11',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    borderWidth: 1,
    borderColor: 'rgba(133, 75, 129, 0.49)',
    maxHeight: '82%',
    height: 583,
    paddingTop: 16,
    width: '100%',
  },
  roomDetailsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    paddingVertical: 10,
    marginHorizontal: 16,
  },
  roomDetailsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    fontFamily: 'Inter',
    textAlign: 'center',
  },
  roomDetailsReportBtn: {
    position: 'absolute',
    right: 0,
    top: 8,
    padding: 4,
  },
  warningCrisisIcon: {
    width: 28,
    height: 28,
  },
  warningCrisisIconSmall: {
    width: 28,
    height: 28,
  },
  hostDetailsCard: {
    backgroundColor: '#160C11',
    borderWidth: 1,
    borderColor: 'rgba(135, 72, 247, 0.3)',
    borderRadius: 10,
    marginHorizontal: 16,
    marginTop: 14,
    height: 103,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  hostDetailsCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  hostDetailsAvatar: {
    width: 75,
    height: 75,
    borderRadius: 12,
    backgroundColor: '#332929',
  },
  hostDetailsInfo: {
    flex: 1,
    justifyContent: 'center',
    gap: 6,
  },
  hostDetailsName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    fontFamily: 'Inter',
  },
  hostDetailsId: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
    fontFamily: 'Poppins',
  },
  blueVerifiedBadge: {
    width: 38,
    height: 38,
  },
  onlineUsersHeading: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    fontFamily: 'Inter',
    marginHorizontal: 16,
    marginTop: 18,
    marginBottom: 10,
  },
  searchBarBox: {
    marginHorizontal: 16,
    marginBottom: 14,
    height: 48,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
  },
  searchBarInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 15,
    fontFamily: 'Poppins',
    marginLeft: 10,
    paddingVertical: 0,
  },
  onlineUsersListContent: {
    paddingBottom: 28,
  },
  userItemCard: {
    backgroundColor: '#160C11',
    borderWidth: 1,
    borderColor: 'rgba(135, 72, 247, 0.3)',
    borderRadius: 10,
    marginHorizontal: 16,
    marginBottom: 10,
    height: 70,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  userItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  userItemAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#3a3030',
  },
  userItemInfo: {
    justifyContent: 'center',
    gap: 4,
    flex: 1,
  },
  userItemName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    fontFamily: 'Inter',
  },
  userItemBadgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  badgeLevelImg: {
    width: 35.5,
    height: 15.2,
  },

  /* INVITE FRIENDS POPUP (Figma Frame 1171276662 / Node 27:744) */
  inviteFriendsOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
  },
  inviteFriendsBackdrop: {
    flex: 1,
  },
  inviteFriendsSheet: {
    backgroundColor: '#160C11',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    borderWidth: 1,
    borderColor: 'rgba(133, 75, 129, 0.49)',
    height: 614,
    maxHeight: '85%',
    paddingTop: 18,
    width: '100%',
  },
  inviteFriendsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    fontFamily: 'Inter',
    textAlign: 'center',
    marginBottom: 14,
  },
  inviteSearchBox: {
    marginHorizontal: 16,
    marginBottom: 14,
    height: 50.5,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
  },
  inviteSearchInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 15,
    fontFamily: 'Poppins',
    marginLeft: 10,
    paddingVertical: 0,
  },
  inviteFriendsListContent: {
    paddingBottom: 10,
  },
  inviteUserCard: {
    backgroundColor: '#160C11',
    borderWidth: 1,
    borderColor: 'rgba(135, 72, 247, 0.3)',
    borderRadius: 10,
    marginHorizontal: 16,
    marginBottom: 10,
    height: 70,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  inviteUserLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  inviteUserAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#3a3030',
  },
  inviteUserInfo: {
    justifyContent: 'center',
    gap: 4,
    flex: 1,
  },
  inviteUserName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    fontFamily: 'Inter',
  },
  inviteBadgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  inviteActionBtn: {
    width: 80,
    height: 26,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#705195',
    alignItems: 'center',
    justifyContent: 'center',
  },
  inviteActionBtnActive: {
    borderColor: 'rgba(255, 255, 255, 0.3)',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  inviteActionBtnText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#FFFFFF',
    fontFamily: 'Inter',
  },
  inviteActionBtnTextActive: {
    color: 'rgba(255, 255, 255, 0.5)',
  },
  inviteSocialRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 40,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.05)',
  },
  inviteSocialIcon: {
    width: 45.5,
    height: 45.5,
    borderRadius: 16.4,
  },

  /* MESSAGES & NOTIFICATIONS MODAL (Figma Group 1000009250 / Node 30:835 / 30:836) */
  msgOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
  },
  msgBackdrop: {
    flex: 1,
  },
  msgSheet: {
    backgroundColor: '#160C11',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    borderWidth: 1,
    borderColor: 'rgba(133, 75, 129, 0.49)',
    height: 547,
    maxHeight: '80%',
    width: '100%',
    paddingTop: 14,
  },
  msgTabsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 22,
    paddingTop: 6,
    paddingBottom: 14,
    gap: 28,
  },
  msgTabBtn: {
    alignItems: 'center',
    position: 'relative',
    paddingBottom: 8,
  },
  msgTabText: {
    fontSize: 16,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.6)',
    fontFamily: 'Inter',
  },
  msgTabTextActive: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  msgTabActiveIndicator: {
    position: 'absolute',
    bottom: 0,
    width: 24,
    height: 3,
    borderRadius: 2.5,
    backgroundColor: '#C50D82',
  },
  msgListContent: {
    paddingHorizontal: 18,
    paddingBottom: 30,
  },
  msgChannelItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
    paddingVertical: 10,
  },
  msgIconBox: {
    width: 50,
    height: 50,
    borderRadius: 12,
    backgroundColor: '#1E1717',
    alignItems: 'center',
    justifyContent: 'center',
  },
  msgChannelTextContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  msgChannelTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#FFFFFF',
    fontFamily: 'Inter',
  },
  msgDivider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.07)',
    marginVertical: 2,
  },
  msgFriendAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#332929',
  },
  msgFriendSubtitle: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.5)',
    marginTop: 2,
    fontFamily: 'Poppins',
  }
});
