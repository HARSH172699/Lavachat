import React, { useState, useEffect } from 'react';
import LuckyFeastGame from '../components/LuckyFeastGame';
import Lucky777Game from '../components/Lucky777Game';
import ContributionListModal from '../components/ContributionListModal';
import RoomToolsModal from '../components/RoomToolsModal';
import GamesModal from '../components/GamesModal';
import MessagesCenterModal from '../components/MessagesCenterModal';
import ApplicationUserModal from '../components/ApplicationUserModal';
import {
  EditRoomFigmaView,
  SensitiveWordsFigmaView,
  SuperMicFigmaView,
  SuperEffectFigmaView,
  SeatLimitFigmaView,
  ThemesFigmaView,
  AdminPowerFigmaView,
  MusicFigmaView,
} from '../components/RoomSettingsFigmaViews';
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
  Easing,
  BackHandler,
  AppState,
} from 'react-native';
import Clipboard from '@react-native-clipboard/clipboard';
import { launchImageLibrary } from 'react-native-image-picker';
import LinearGradient from 'react-native-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SvgaPlayer } from '@jayming/svga-player-rn';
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
import {
  syncNativeRoomSession,
  clearNativeRoomSession,
  markPendingOfflineLeave,
  clearPendingOfflineLeave,
  checkNetworkAvailable,
} from '../utils/roomSessionManager';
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
  Polygon,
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
  CHAT_SVIP_ICON_SVG,
  CHAT_BARS_LEVEL_SVG,
  CHAT_MONEY_BAG_IL_SVG,
  REPORT_PLUS_SVG,
  TIPS_BACK_ARROW_SVG
} from '../assets/chat_room/svgIcons';
import { colors } from '../styles/globalStyles';
import { rw, rh, rs, rf, figmaText } from '../utils/responsive';

const bgRoomImg = require('../assets/chat_room/bg_room.png');
const hostAvatarSample = require('../assets/chat_room/host_avatar_sample.png');
const headerRoomSquareSample = require('../assets/chat_room/header_room_square_sample.png');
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
const giftTopUpBenefitsImg = require('../assets/chat_room/gift_topup_benefits.png');
const giftGoldCoinImg = require('../assets/chat_room/gift_gold_coin.png');
const giftBackpackIconImg = require('../assets/chat_room/gift_backpack_icon.png');
const roomUserGenderMaleImg = require('../assets/chat_room/room_user_gender_male.png');
const roomUserFlagIndiaImg = require('../assets/chat_room/room_user_flag_india.png');
const roomUserWolfMedalImg = require('../assets/chat_room/room_user_wolf_medal.png');
const verifiedBadgeImg = require('../assets/room_settings/verified_badge.png');
const iconClearScreenImg = require('../assets/room_settings/icon_clear_screen.png');
const iconThemeImg = require('../assets/room_settings/icon_theme.png');
const iconMusicImg = require('../assets/room_settings/icon_music.png');
const iconLockImg = require('../assets/room_settings/icon_lock.png');
const iconAdminImg = require('../assets/room_settings/icon_admin.png');

const ROOM_SETTINGS_CHEVRON_SVG = `<svg width="23" height="29" viewBox="0 0 23.0374 28.9867" fill="none" xmlns="http://www.w3.org/2000/svg">
<g transform="rotate(180 11.5187 14.49335)">
<path d="M14.4931 8.5441L8.54378 14.4934L14.4931 20.4428" stroke-width="1.7088" stroke="white"/>
</g>
</svg>`;

const ROOM_SETTINGS_SWITCH_ON_SVG = `<svg width="35" height="35" viewBox="0 0 35 35" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M24.0631 7.29199H10.9381C5.70273 7.29199 1.45898 11.5357 1.45898 16.7712C1.45898 22.0066 5.70273 26.2503 10.9381 26.2503H24.0631C29.2986 26.2503 33.5423 22.0066 33.5423 16.7712C33.5423 11.5357 29.2986 7.29199 24.0631 7.29199Z" fill="#4CAF50"/>
<path d="M23.9824 24C27.8484 24 30.9824 20.866 30.9824 17C30.9824 13.134 27.8484 10 23.9824 10C20.1164 10 16.9824 13.134 16.9824 17C16.9824 20.866 20.1164 24 23.9824 24Z" fill="#E8F5E9"/>
</svg>`;

const ROOM_SETTINGS_SWITCH_OFF_SVG = `<svg width="35" height="35" viewBox="0 0 35 35" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M24.0631 7.29199H10.9381C5.70273 7.29199 1.45898 11.5357 1.45898 16.7712C1.45898 22.0066 5.70273 26.2503 10.9381 26.2503H24.0631C29.2986 26.2503 33.5423 22.0066 33.5423 16.7712C33.5423 11.5357 29.2986 7.29199 24.0631 7.29199Z" fill="#ED272B"/>
<path d="M11.9824 23C15.8484 23 18.9824 19.866 18.9824 16C18.9824 12.134 15.8484 9 11.9824 9C8.11643 9 4.98242 12.134 4.98242 16C4.98242 19.866 8.11643 23 11.9824 23Z" fill="#E8F5E9"/>
</svg>`;

const { width, height } = Dimensions.get('window');

const resolveImageUrl = (path) => {
  if (!path || typeof path !== 'string' || path.trim() === '') return null;
  const cleanPath = path.trim();
  const lower = cleanPath.toLowerCase();
  if (lower === 'string' || lower === 'null' || lower === 'undefined' || lower === 'none') {
    return null;
  }
  if (
    cleanPath.startsWith('http://') ||
    cleanPath.startsWith('https://') ||
    cleanPath.startsWith('file://') ||
    cleanPath.startsWith('content://')
  ) {
    return cleanPath;
  }
  return `https://landing.hostingsky.in${cleanPath.startsWith('/') ? '' : '/'}${cleanPath}`;
};

const resolveSvgaSource = (requireAsset, androidAssetName) => {
  if (!requireAsset) return androidAssetName || null;
  if (__DEV__) {
    const resolved = Image.resolveAssetSource(requireAsset);
    return resolved?.uri ? resolved.uri.replace(/ /g, '%20') : androidAssetName;
  }
  if (Platform.OS === 'android') {
    return androidAssetName;
  }
  const resolved = Image.resolveAssetSource(requireAsset);
  return resolved?.uri || androidAssetName;
};

const findMatchedGift = ({ giftId, svgaName, svgaUrl, giftName } = {}, catalogList = null) => {
  const searchLists = catalogList ? [catalogList, SVGA_GIFT_CATALOG] : [SVGA_GIFT_CATALOG];
  const urlFile =
    typeof svgaUrl === 'string' ? svgaUrl.split('?')[0].split('/').pop()?.trim().toLowerCase() : '';
  const normSvgaName = typeof svgaName === 'string' ? svgaName.trim().toLowerCase() : '';
  const normGiftName = typeof giftName === 'string' ? giftName.trim().toLowerCase() : '';

  for (const list of searchLists) {
    if (!Array.isArray(list)) continue;
    if (giftId !== undefined && giftId !== null && giftId !== '') {
      const byId = list.find((g) => String(g.id) === String(giftId));
      if (byId) return byId;
    }
    if (normSvgaName || urlFile) {
      const byFile = list.find((g) => {
        const gAsset = (g.assetName || g.svgaName || '').trim().toLowerCase();
        return (normSvgaName && gAsset === normSvgaName) || (urlFile && gAsset === urlFile);
      });
      if (byFile) return byFile;
    }
    if (normGiftName) {
      const byName = list.find((g) => (g.name || '').trim().toLowerCase() === normGiftName);
      if (byName) return byName;
    }
  }
  return null;
};

const resolveGiftSvgaSource = (giftItem) => {
  if (!giftItem) return null;
  const localMatch = giftItem?.asset
    ? giftItem
    : findMatchedGift({
        giftId: giftItem?.id,
        svgaName: giftItem?.assetName || giftItem?.svgaName,
        svgaUrl: giftItem?.svgaUrl,
        giftName: giftItem?.name,
      });
  if (localMatch?.asset) {
    return resolveSvgaSource(localMatch.asset, localMatch.assetName);
  }
  if (giftItem?.svgaUrl) {
    return resolveImageUrl(giftItem.svgaUrl);
  }
  return resolveSvgaSource(giftItem?.asset, giftItem?.assetName);
};

// Default Fallback Gift SVGA Catalog (overridden dynamically by GET api/Gift/list)
const SVGA_GIFT_CATALOG = [
  { id: 1, name: 'Gift 311', price: 5000, asset: require('../assets/311.svga'), assetName: '311.svga', svgaUrl: 'https://landing.hostingsky.in/uploads/gifts/311.svga' },
  { id: 2, name: 'Gift 312', price: 1000, asset: require('../assets/312.svga'), assetName: '312.svga', svgaUrl: 'https://landing.hostingsky.in/uploads/gifts/312.svga' },
  { id: 3, name: 'Gift 313', price: 2500, asset: require('../assets/313.svga'), assetName: '313.svga', svgaUrl: 'https://landing.hostingsky.in/uploads/gifts/313.svga' },
];

// Room Emoji Popup SVGA Catalog (emoji1..20 + a (9), a (23), a (24), a (30))
const SVGA_EMOJI_CATALOG = [
  { id: 'emoji1', name: 'Emoji 1', asset: require('../assets/emoji1.svga'), assetName: 'emoji1.svga' },
  { id: 'emoji2', name: 'Emoji 2', asset: require('../assets/emoji2.svga'), assetName: 'emoji2.svga' },
  { id: 'emoji3', name: 'Emoji 3', asset: require('../assets/emoji3.svga'), assetName: 'emoji3.svga' },
  { id: 'emoji4', name: 'Emoji 4', asset: require('../assets/emoji4.svga'), assetName: 'emoji4.svga' },
  { id: 'emoji5', name: 'Emoji 5', asset: require('../assets/emoji5.svga'), assetName: 'emoji5.svga' },
  { id: 'emoji6', name: 'Emoji 6', asset: require('../assets/emoji6.svga'), assetName: 'emoji6.svga' },
  { id: 'emoji8', name: 'Emoji 8', asset: require('../assets/emoji8.svga'), assetName: 'emoji8.svga' },
  { id: 'emoji9', name: 'Emoji 9', asset: require('../assets/emoji9.svga'), assetName: 'emoji9.svga' },
  { id: 'emoji10', name: 'Emoji 10', asset: require('../assets/emoji10.svga'), assetName: 'emoji10.svga' },
  { id: 'emoji11', name: 'Emoji 11', asset: require('../assets/emoji11.svga'), assetName: 'emoji11.svga' },
  { id: 'emoji13', name: 'Emoji 13', asset: require('../assets/emoji13.svga'), assetName: 'emoji13.svga' },
  { id: 'emoji14', name: 'Emoji 14', asset: require('../assets/emoji14.svga'), assetName: 'emoji14.svga' },
  { id: 'emoji15', name: 'Emoji 15', asset: require('../assets/emoji15.svga'), assetName: 'emoji15.svga' },
  { id: 'emoji16', name: 'Emoji 16', asset: require('../assets/emoji16.svga'), assetName: 'emoji16.svga' },
  { id: 'emoji17', name: 'Emoji 17', asset: require('../assets/emoji17.svga'), assetName: 'emoji17.svga' },
  { id: 'emoji18', name: 'Emoji 18', asset: require('../assets/emoji18.svga'), assetName: 'emoji18.svga' },
  { id: 'emoji19', name: 'Emoji 19', asset: require('../assets/emoji19.svga'), assetName: 'emoji19.svga' },
  { id: 'emoji20', name: 'Emoji 20', asset: require('../assets/emoji20.svga'), assetName: 'emoji20.svga' },
  { id: 'a9', name: 'Aura 9', asset: require('../assets/a (9).svga'), assetName: 'a (9).svga' },
  { id: 'a23', name: 'Aura 23', asset: require('../assets/a (23).svga'), assetName: 'a (23).svga' },
  { id: 'a24', name: 'Aura 24', asset: require('../assets/a (24).svga'), assetName: 'a (24).svga' },
  { id: 'a30', name: 'Aura 30', asset: require('../assets/a (30).svga'), assetName: 'a (30).svga' },
];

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
  const { userId, profile, token } = useSelector((state) => state.auth);

  // Resolve Room ID
  const roomData = route?.params?.roomData;
  const activeRoomId = roomData?.id || currentRoom?.id;

  // Global Chat State (Restored)
  // const messages = useSelector((state) => state.room.messages[activeRoomId] || []);
  const [messages, setMessages] = useState([]);
  const [showGameModal, setShowGameModal] = useState(false);
  const [showLuckyFeast, setShowLuckyFeast] = useState(false);
  const [showLucky777, setShowLucky777] = useState(false);

  // New Features: Share, Mini Profile, Gift, Follow
  const [showShareModal, setShowShareModal] = useState(false);
  const [showGiftModal, setShowGiftModal] = useState(false);
  const [showEmojiModal, setShowEmojiModal] = useState(false);
  const [showApplicationUserModal, setShowApplicationUserModal] = useState(false);
  const [emojiModalSource, setEmojiModalSource] = useState('seat'); // 'seat' | 'chat'
  const [activeGiftSvga, setActiveGiftSvga] = useState(null);
  const [giftCatalog, setGiftCatalog] = useState(SVGA_GIFT_CATALOG);
  const [roomTotalCoins, setRoomTotalCoins] = useState(null);
  const [sendingGift, setSendingGift] = useState(false);
  const giftCatalogRef = React.useRef(SVGA_GIFT_CATALOG);
  const giftQueueRef = React.useRef([]);
  const giftDedupRef = React.useRef(new Map());
  const giftAnimDedupRef = React.useRef(new Map());
  const [activeSeatEmojis, setActiveSeatEmojis] = useState({});
  const seatEmojiTimersRef = React.useRef({});
  const seatEmojiDedupRef = React.useRef(new Map());
  const [giftTargetUser, setGiftTargetUser] = useState(null);
  const [selectedGiftRecipientIds, setSelectedGiftRecipientIds] = useState([]);
  const [selectedGiftId, setSelectedGiftId] = useState(1);
  const [selectedGiftQty, setSelectedGiftQty] = useState(1);
  const [activeGiftTab, setActiveGiftTab] = useState('Gift');
  const [giftSendToAll, setGiftSendToAll] = useState(false);
  const [showGiftQtyDropdown, setShowGiftQtyDropdown] = useState(false);
  const [toScrollMetrics, setToScrollMetrics] = useState({
    containerWidth: 0,
    contentWidth: 0,
    scrollX: 0,
  });
  const [userCoinBalance, setUserCoinBalance] = useState(0);
  const [selectedUserModal, setSelectedUserModal] = useState(null); // { user, seatNum, isHost }
  const [profileSheetSize, setProfileSheetSize] = useState({ width, height: 470 });
  const [isFollowingHost, setIsFollowingHost] = useState(false);
  const [followedUsers, setFollowedUsers] = useState(new Set());

  const insets = useSafeAreaInsets();
  const [inputText, setInputText] = useState('');
  const [showInputBar, setShowInputBar] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [rootHeight, setRootHeight] = useState(0);
  const baseRootHeightRef = React.useRef(0);
  const chatInputRef = React.useRef(null);
  const chatListRef = React.useRef(null);
  const shouldAutoScrollRef = React.useRef(true);
  const [previewImageUri, setPreviewImageUri] = useState(null);
  const [showRoomDetailsModal, setShowRoomDetailsModal] = useState(false);
  const [roomDetailsTab, setRoomDetailsTab] = useState('details'); // 'details' | 'settings' | 'editRoom' | 'sensitiveWords' | 'superMic' | 'superEffect' | 'seatLimit' | 'themes' | 'music' | 'admin'
  const [freeSeatEnabled, setFreeSeatEnabled] = useState(false);
  const [lockChatEnabled, setLockChatEnabled] = useState(false);
  const [ownerAdminChatEnabled, setOwnerAdminChatEnabled] = useState(true);
  const [onMicGiftEnabled, setOnMicGiftEnabled] = useState(false);
  const [superMicEnabled, setSuperMicEnabled] = useState(false);
  const [deluxeSuperMicEnabled, setDeluxeSuperMicEnabled] = useState(false);
  const [carEffectsEnabled, setCarEffectsEnabled] = useState(false);
  const [giftEffectsEnabled, setGiftEffectsEnabled] = useState(false);
  const [luckyBagPopupEnabled, setLuckyBagPopupEnabled] = useState(false);
  const [roomCurtainEnabled, setRoomCurtainEnabled] = useState(false);
  const [sensitiveWordInput, setSensitiveWordInput] = useState('');
  const [sensitiveWordsList, setSensitiveWordsList] = useState([]);
  const [maxSensitiveWords, setMaxSensitiveWords] = useState(10);
  const [savingSensitiveWord, setSavingSensitiveWord] = useState(false);
  const [editRoomPickedUri, setEditRoomPickedUri] = useState(null);
  const [editRoomImagePayload, setEditRoomImagePayload] = useState(null);
  const [themeSubTab, setThemeSubTab] = useState('theme'); // 'theme' | 'decoration'
  const [selectedThemeKey, setSelectedThemeKey] = useState('default');
  const [customThemeUri, setCustomThemeUri] = useState(null);
  const [selectedDecorationKey, setSelectedDecorationKey] = useState('deco1');
  const [adminPowers, setAdminPowers] = useState({});
  const [musicTab, setMusicTab] = useState('playlist'); // 'playlist' | 'local'
  const [musicSearchQuery, setMusicSearchQuery] = useState('');
  const [localMusicTracks, setLocalMusicTracks] = useState([
    { id: 'local_1', title: '18 Lakh, hariyanvi song', artist: 'Raj Mewar', durationSec: 186, durationLabel: '03:06' },
    { id: 'local_2', title: '18 Lakh, hariyanvi song', artist: 'Raj Mewar', durationSec: 186, durationLabel: '03:06' },
    { id: 'local_3', title: '18 Lakh, hariyanvi song', artist: 'Raj Mewar', durationSec: 186, durationLabel: '03:06' },
    { id: 'local_4', title: '18 Lakh, hariyanvi song', artist: 'Raj Mewar', durationSec: 186, durationLabel: '03:06' },
    { id: 'local_5', title: '18 Lakh, hariyanvi song', artist: 'Raj Mewar', durationSec: 186, durationLabel: '03:06' },
    { id: 'local_6', title: '18 Lakh, hariyanvi song', artist: 'Raj Mewar', durationSec: 186, durationLabel: '03:06' },
  ]);
  const [playlistSongs, setPlaylistSongs] = useState([]);
  const [activeSongId, setActiveSongId] = useState(null);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [musicProgressSec, setMusicProgressSec] = useState(45);
  const [musicVolume, setMusicVolume] = useState(80);
  const [showContributionModal, setShowContributionModal] = useState(false);
  const [showRoomToolsModal, setShowRoomToolsModal] = useState(false);
  const [roomReportMenu, setRoomReportMenu] = useState(null); // { type: 'room' | 'user', name, id, top }
  const [showReportModal, setShowReportModal] = useState(false);
  const [showBlacklistModal, setShowBlacklistModal] = useState(false);
  const [reportTargetInfo, setReportTargetInfo] = useState(null);
  const [selectedReportReason, setSelectedReportReason] = useState('');
  const [selectedReportScene, setSelectedReportScene] = useState('');
  const [reportPhotoUris, setReportPhotoUris] = useState([]);
  const [reportVideoUris, setReportVideoUris] = useState([]);
  const [searchUserQuery, setSearchUserQuery] = useState('');
  const [inviteSearchQuery, setInviteSearchQuery] = useState('');
  const [invitedUserIds, setInvitedUserIds] = useState(new Set());
  const [showMessagesModal, setShowMessagesModal] = useState(false);
  const [unreadPrivateCount, setUnreadPrivateCount] = useState(0);
  const [roomDetails, setRoomDetails] = useState(null);
  const [loading, setLoading] = useState(!roomData?.id && !currentRoom?.id);
  const [sending, setSending] = useState(false);
  const [showBlockedUsersModal, setShowBlockedUsersModal] = useState(false);
  const [blockedUsersList, setBlockedUsersList] = useState([]);
  const [loadingBlockedUsers, setLoadingBlockedUsers] = useState(false);
  const [editRoomTitle, setEditRoomTitle] = useState('');
  const [editRoomNotice, setEditRoomNotice] = useState('');
  const [editRoomWelcome, setEditRoomWelcome] = useState('');
  const [editRoomTypeId, setEditRoomTypeId] = useState(1);
  const [savingRoomSettings, setSavingRoomSettings] = useState(false);

  // Agora Voice States
  const agoraEngineRef = React.useRef(null); // Use Ref for engine to avoid stale closures
  const userIdRef = React.useRef(userId); // Ref to track current userId without re-binding listeners
  const isMutedRef = React.useRef(true);
  const hasManuallyToggledMicRef = React.useRef(false);
  const lastSeatChangeAtRef = React.useRef(0);
  const seatSeqRef = React.useRef(0);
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
  const hostId =
    displayRoom?.createdBy ??
    displayRoom?.ownerId ??
    displayRoom?.hostId ??
    roomData?.createdBy ??
    roomData?.ownerId ??
    roomData?.hostId;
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
    if (Date.now() - lastSeatChangeAtRef.current < 2500) {
      return;
    }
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
  const prevUserSeatedRef = React.useRef(isUserSeated);
  useEffect(() => {
    const engine = agoraEngineRef.current;
    if (!engine) {
      prevUserSeatedRef.current = isUserSeated;
      return;
    }
    if (isUserSeated) {
      engine.setClientRole(ClientRoleType.ClientRoleBroadcaster);
      if (!prevUserSeatedRef.current) {
        engine.muteLocalAudioStream(false);
        setIsMuted(false);
        isMutedRef.current = false;
      } else {
        engine.muteLocalAudioStream(Boolean(isMutedRef.current));
      }
    } else {
      engine.setClientRole(ClientRoleType.ClientRoleAudience);
      engine.muteLocalAudioStream(true);
      setIsMuted(true);
      isMutedRef.current = true;
    }
    prevUserSeatedRef.current = isUserSeated;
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
            followers: profile?.followers ?? 0,
            countryName: profile?.countryName || profile?.country || 'India',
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
              level: d.level?.levelNumber || d.levelNumber || 1,
              il: d.influenceLevel || d.il || 1,
              svip: d.svip?.levelName || d.svip?.levelCode || 'SVIP',
              followers: d.followers ?? 0,
              countryName: d.countryName || d.country || 'India',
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

  // Room cover image (only from uploaded room image; if not uploaded, falls back to square Figma room sample)
  const roomAvatarUrl = 
    roomCoverImageRef.current ||
    resolveImageUrl(displayRoom?.imagePath);

  const roomAvatarSource = React.useMemo(() => {
    return roomAvatarUrl ? { uri: roomAvatarUrl } : headerRoomSquareSample;
  }, [roomAvatarUrl]);

  const hostAvatarSource = React.useMemo(() => {
    return hostAvatarUrl ? { uri: hostAvatarUrl } : hostAvatarSample;
  }, [hostAvatarUrl]);
  
  // Track Agora's assigned UID (int) to map it back to our DB User ID (string)
  const agoraUidRef = React.useRef(0); 

  const currentParticipant = participants.find(p => String(p.userId) === String(userId));

  // Check if host moved from Hot Seat (0) down to a grid seat (1..maxSeats) or left seats (isSeated: false)
  const hostMovedToGridSeat = Boolean(
    hostParticipant && (
      (hostParticipant.isSeated !== false && hostParticipant.seatNumber !== null && hostParticipant.seatNumber !== undefined && Number(hostParticipant.seatNumber) > 0) ||
      (hostParticipant.isSeated === false && (hostParticipant.seatNumber === null || hostParticipant.seatNumber === undefined))
    )
  );

  // Filter seated participants for grid (includes host if moved to seat 1..8, and super seats)
  const seatParticipants = React.useMemo(
    () =>
      participants.filter(
        p => p.isSeated !== false && p.seatNumber !== null && p.seatNumber !== undefined && Number(p.seatNumber) > 0
      ),
    [participants]
  );

  // Recipients shown in Gifts modal "To" row: ONLY users seated on Hot Seat (Seat 0) + Mic Seats (No.1..N)
  const seatedGiftRecipients = React.useMemo(() => {
    const map = new Map();
    const addRec = (uid, uname, rawAv) => {
      if (!uid) return;
      const key = String(uid);
      if (map.has(key)) return;
      map.set(key, {
        userId: uid,
        userName: uname || 'User',
        avatar:
          freshAvatarsMap[key] ||
          resolveImageUrl(rawAv) ||
          (hostId && key === String(hostId) ? hostAvatarUrl : null),
      });
    };

    // 1. Hot Seat (Seat 0): Room host ONLY when live in the room & on Hot Seat, plus any participant on seat 0
    if (hostParticipant && !hostMovedToGridSeat && hostId) {
      addRec(
        hostId,
        hostName || displayRoom?.creatorName || hostParticipant?.userName || 'Host',
        hostParticipant?.userAvatar || hostParticipant?.profilePictureUrl || hostAvatarUrl
      );
    }
    participants.forEach((p) => {
      if (p?.userId && p.isSeated !== false && p.seatNumber !== null && p.seatNumber !== undefined && Number(p.seatNumber) === 0) {
        addRec(p.userId, p.userName || 'User', p.userAvatar || p.profilePictureUrl);
      }
    });

    // 2. Mic Seats (No.1 .. No.N), ordered by seatNumber
    const orderedSeats = [...seatParticipants].sort(
      (a, b) => Number(a.seatNumber || 0) - Number(b.seatNumber || 0)
    );
    orderedSeats.forEach((p) => {
      if (p?.userId) {
        addRec(p.userId, p.userName || 'User', p.userAvatar || p.profilePictureUrl);
      }
    });

    return Array.from(map.values());
  }, [
    hostMovedToGridSeat,
    hostId,
    hostName,
    displayRoom?.creatorName,
    hostParticipant,
    hostAvatarUrl,
    participants,
    seatParticipants,
    freshAvatarsMap,
  ]);

  // All live users currently in room (used in Gifts "To" row when On Mic Gift is OFF)
  const allRoomGiftRecipients = React.useMemo(() => {
    const map = new Map();
    const addRec = (uid, uname, rawAv) => {
      if (!uid) return;
      const key = String(uid);
      if (map.has(key)) return;
      map.set(key, {
        userId: uid,
        userName: uname || 'User',
        avatar:
          freshAvatarsMap[key] ||
          resolveImageUrl(rawAv) ||
          (hostId && key === String(hostId) ? hostAvatarUrl : null),
      });
    };

    seatedGiftRecipients.forEach((r) => addRec(r.userId, r.userName, r.avatar));
    if (hostParticipant && hostId) {
      addRec(
        hostId,
        hostName || displayRoom?.creatorName || hostParticipant?.userName || 'Host',
        hostParticipant?.userAvatar || hostParticipant?.profilePictureUrl || hostAvatarUrl
      );
    }
    participants.forEach((p) => {
      if (p?.userId) {
        addRec(p.userId, p.userName || 'User', p.userAvatar || p.profilePictureUrl);
      }
    });
    return Array.from(map.values());
  }, [
    seatedGiftRecipients,
    hostParticipant,
    hostId,
    hostName,
    displayRoom?.creatorName,
    hostAvatarUrl,
    participants,
    freshAvatarsMap,
  ]);

  const activeGiftRecipients = onMicGiftEnabled ? seatedGiftRecipients : allRoomGiftRecipients;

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
        apiService.get(`api/User/${effUserId}/friend-requests?page=1&pageSize=10`).catch(() => null),
      ]);
      const rawFriends = friendsRes?.data?.data || (Array.isArray(friendsRes?.data) ? friendsRes.data : []);
      if (Array.isArray(rawFriends)) {
        const mappedFriends = rawFriends.map(f => ({
          id: f.id,
          userId: f.id,
          userName: f.displayName || f.userName || 'Friend',
          userAvatar: resolveImageUrl(f.avatarUrl) ? f.avatarUrl : null,
          profileId: f.profileId || f.id,
        }));
        setFriendsList(mappedFriends);

        mappedFriends.forEach((mf) => {
          const fid = String(mf.id || '');
          if (!fid || resolveImageUrl(mf.userAvatar)) return;
          apiService
            .get(`api/User/${fid}/profile`)
            .then((pRes) => {
              const pData = pRes?.data;
              const pic = resolveImageUrl(pData?.profilePictureUrl || pData?.avatarUrl);
              if (pic) {
                setFreshAvatarsMap((prev) => ({ ...prev, [fid]: pic }));
                setFriendsList((prev) =>
                  prev.map((item) => (String(item.id) === fid ? { ...item, userAvatar: pic } : item))
                );
              }
            })
            .catch(() => {});
        });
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

  useEffect(() => {
    const effUserId = userId || profile?.id;
    const targetId = selectedUserModal?.user?.userId || selectedUserModal?.user?.id || (selectedUserModal?.isHost ? hostId : null);
    if (!selectedUserModal || !effUserId || !targetId || String(effUserId) === String(targetId)) return;

    apiService
      .get(`api/User/${targetId}/friend-requests?page=1&pageSize=50`)
      .then((res) => {
        const list = res?.data?.data || (Array.isArray(res?.data) ? res.data : []);
        if (Array.isArray(list) && list.some((r) => String(r.userId) === String(effUserId))) {
          setSentFriendRequestIds((prev) => new Set(prev).add(String(targetId)));
        }
      })
      .catch(() => {});
  }, [selectedUserModal, userId, profile?.id, hostId]);

  const handleSendFriendRequest = async (targetUserId, targetUserName) => {
    const effUserId = userId || profile?.id;
    if (!effUserId || !targetUserId) return;
    if (String(effUserId) === String(targetUserId)) {
      Alert.alert('Info', 'You cannot send a friend request to yourself.');
      return;
    }
    if (sentFriendRequestIds.has(String(targetUserId))) {
      Alert.alert('Friend Request', `Friend request already sent to ${targetUserName || 'user'}.`);
      return;
    }
    try {
      const res = await apiService.post(`api/User/${effUserId}/friend-request`, {
        receiverId: Number(targetUserId),
      });
      if (res?.success || res?.status) {
        setSentFriendRequestIds(prev => new Set(prev).add(String(targetUserId)));
        Alert.alert('Friend Request', res?.message || `Friend request sent to ${targetUserName || 'user'}!`);
      } else {
        const msg = res?.message || 'Could not send friend request.';
        if (String(msg).toLowerCase().includes('already')) {
          setSentFriendRequestIds(prev => new Set(prev).add(String(targetUserId)));
        }
        Alert.alert('Friend Request', msg);
      }
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || 'Failed to send friend request.';
      if (String(msg).toLowerCase().includes('already')) {
        setSentFriendRequestIds(prev => new Set(prev).add(String(targetUserId)));
      }
      Alert.alert('Friend Request', msg);
    }
  };

  const handleApproveFriendRequest = async (requestId, requesterName) => {
    const effUserId = userId || profile?.id;
    if (!effUserId || !requestId) return;
    try {
      const res = await apiService.post(`api/User/${effUserId}/friend-request/${requestId}/approve`, {});
      if (res?.success) {
        setFriendRequestsList(prev => prev.filter(r => String(r.requestId ?? r.id) !== String(requestId)));
        Alert.alert('Approved', `You and ${requesterName || 'user'} are now friends!`);
        fetchFriendsAndRequests();
      } else {
        Alert.alert('Error', res?.message || 'Failed to approve friend request.');
      }
    } catch (err) {
      Alert.alert('Error', err?.response?.data?.message || 'Failed to approve request.');
    }
  };

  const handleDeclineFriendRequest = (requestId) => {
    setFriendRequestsList(prev => prev.filter(r => String(r.requestId ?? r.id) !== String(requestId)));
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

  const handleToggleInvite = async (id) => {
    const effUserId = userId || profile?.id;
    const rId = displayRoom?.id || activeRoomId;
    if (invitedUserIds.has(id)) {
      Alert.alert('Already Invited', 'Room invitation was already sent.');
      return;
    }
    setInvitedUserIds((prev) => new Set(prev).add(id));
    if (effUserId && rId && id) {
      try {
        await apiService.post('api/PrivateMessage/room-invite', {
          senderId: Number(effUserId),
          receiverId: Number(id),
          roomId: Number(rId),
        });
      } catch (err) {
        console.log('Room invite API error:', err?.response?.data || err?.message);
      }
    }
    Alert.alert('Invitation Sent', 'Room invite sent to friend successfully!');
  };

  useEffect(() => {
    const effUserId = userId || profile?.id;
    if (!effUserId) return;
    const refreshUnread = () => {
      apiService
        .get(`api/PrivateMessage/${effUserId}/unread-count`)
        .then((res) => {
          const count = Number(res?.data?.unreadCount ?? res?.unreadCount ?? 0);
          if (!Number.isNaN(count)) setUnreadPrivateCount(count);
        })
        .catch(() => {});
    };
    refreshUnread();
    const sub = DeviceEventEmitter.addListener('onSignalRPrivateMessage', refreshUnread);
    return () => sub.remove();
  }, [userId, profile?.id, showMessagesModal]);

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

  // Fetch dynamic gifts list (GET api/Gift/list) and user wallet coin balance
  const fetchGiftCatalog = React.useCallback(async () => {
    try {
      const res = await apiService.get('api/Gift/list', { page: 1, pageSize: 20 });
      const rawList = res?.data?.data || res?.data || res?.items || [];
      if (Array.isArray(rawList) && rawList.length > 0) {
        const mapped = rawList.map((item) => {
          const fallbackMatch = SVGA_GIFT_CATALOG.find(
            (f) => String(f.id) === String(item.id) || (item.svgaName && f.assetName === item.svgaName)
          );
          return {
            id: item.id,
            name: item.name || fallbackMatch?.name || `Gift ${item.id}`,
            price: Number(item.price ?? fallbackMatch?.price ?? 0),
            iconName: item.iconName || '',
            iconUrl: resolveImageUrl(item.iconUrl),
            svgaName: item.svgaName || fallbackMatch?.assetName || '',
            svgaUrl: resolveImageUrl(item.svgaUrl),
            asset: fallbackMatch?.asset || null,
            assetName: item.svgaName || fallbackMatch?.assetName || '',
          };
        });
        giftCatalogRef.current = mapped;
        setGiftCatalog(mapped);
        setSelectedGiftId((prev) =>
          mapped.some((g) => String(g.id) === String(prev)) ? prev : mapped[0].id
        );
      }
    } catch (err) {
      console.log('⚠️ Failed to fetch dynamic gifts list (using fallback):', err?.message || err);
    }
  }, []);

  const fetchWalletBalance = React.useCallback(async () => {
    const effUserId = userId || profile?.id;
    if (!effUserId) return;
    try {
      const res = await apiService.get(`api/Wallet/${effUserId}/balance`);
      const bal = res?.data?.coinBalance ?? res?.coinBalance;
      if (bal !== undefined && bal !== null && !Number.isNaN(Number(bal))) {
        setUserCoinBalance(Number(bal));
      }
    } catch (err) {
      console.log('⚠️ Failed to fetch wallet balance:', err?.message || err);
    }
  }, [userId, profile?.id]);

  useEffect(() => {
    fetchGiftCatalog();
  }, [fetchGiftCatalog]);

  useEffect(() => {
    fetchWalletBalance();
  }, [fetchWalletBalance]);

  useEffect(() => {
    if (showGiftModal) {
      fetchGiftCatalog();
      fetchWalletBalance();
      fetchRoomDetails();
      const senderUId = Number(userId || profile?.id || 1006);
      const explicitTarget =
        giftTargetUser?.userId &&
        activeGiftRecipients.some((r) => String(r?.userId) === String(giftTargetUser.userId))
          ? Number(giftTargetUser.userId)
          : null;
      const firstOtherRec = activeGiftRecipients.find(
        (r) => r?.userId && String(r.userId) !== String(senderUId)
      );
      const initialTargetId =
        explicitTarget ||
        (firstOtherRec?.userId ? Number(firstOtherRec.userId) : null) ||
        (activeGiftRecipients[0]?.userId ? Number(activeGiftRecipients[0].userId) : null);

      setGiftSendToAll(false);
      setSelectedGiftRecipientIds(initialTargetId ? [initialTargetId] : []);
    }
  }, [showGiftModal]);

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

  const fetchRoomMessages = React.useCallback(async (roomIdToFetch) => {
    const rId = roomIdToFetch || activeRoomId;
    if (!rId) return;
    try {
      const res = await apiService.get(`api/Room/${rId}/messages`, { page: 1, pageSize: 30 });
      const rawList = Array.isArray(res?.data?.data)
        ? res.data.data
        : Array.isArray(res?.data)
        ? res.data
        : Array.isArray(res)
        ? res
        : [];
      if (rawList.length === 0) return;

      const currentUserIdVal = userId || profile?.id || 1006;
      const mapped = rawList
        .map((msg, idx) => {
          const rawText = (msg.text || msg.message || '').trim();
          const rawMedia = msg.mediaUrl || msg.imageUrl || msg.imageUri || null;
          let imgUri = rawMedia ? resolveImageUrl(rawMedia) : null;
          let svgaEmojiId = null;
          let cleanText = rawText;

          if (rawText.includes('[PHOTO]:')) {
            imgUri = resolveImageUrl(rawText.split('[PHOTO]:')[1]?.trim());
            cleanText = 'Shared a photo';
          } else if (rawText.startsWith('[SVGA_EMOJI]:')) {
            svgaEmojiId = rawText.replace('[SVGA_EMOJI]:', '').trim();
          } else if (
            !imgUri &&
            /^(\/uploads\/chat\/|https?:\/\/.+\.(?:jpg|jpeg|png|gif|webp|bmp)(?:\?.*)?$)/i.test(rawText)
          ) {
            imgUri = resolveImageUrl(rawText);
            cleanText = 'Shared a photo';
          }

          if (!cleanText && !imgUri && !svgaEmojiId) return null;
          if (/^api test(?:\s+message)?$/i.test(cleanText)) return null;
          const uid = msg.userId ?? msg.senderId ?? null;
          return {
            id: msg.id ? `hist-${msg.id}` : `hist-${idx}-${msg.createdAt || Date.now()}`,
            serverId: msg.id ?? null,
            userId: uid,
            user: msg.userName || msg.username || msg.senderName || 'User',
            userAvatar: msg.userAvatar || msg.avatarUrl || null,
            text: cleanText,
            imageUri: imgUri,
            svgaEmojiId,
            isMe: uid != null && String(uid) === String(currentUserIdVal),
            pending: false,
            time: msg.createdAt ? new Date(msg.createdAt).getTime() : Date.now(),
          };
        })
        .filter(Boolean);

      if (mapped.length > 0) {
        setMessages((prev) => {
          if (prev.length === 0) return mapped;
          const existingIds = new Set(prev.map((m) => String(m.id)));
          const fresh = mapped.filter((m) => !existingIds.has(String(m.id)));
          return fresh.length > 0 ? [...fresh, ...prev] : prev;
        });
      }
    } catch (err) {
      console.log('⚠️ Failed to fetch room messages:', err?.message || err);
    }
  }, [activeRoomId, userId, profile?.id]);

  const fetchPendingSeatInvites = React.useCallback(async (roomIdToCheck) => {
    const rId = roomIdToCheck || activeRoomId;
    const effUserId = userId || profile?.id;
    if (!rId || !effUserId) return;
    try {
      const res = await apiService.get(`api/Room/${rId}/seat/invites`, { userId: Number(effUserId) });
      const invites = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
      const firstInvite = invites[0];
      if (!firstInvite) return;
      const invId = firstInvite.inviteId ?? firstInvite.id;
      const sNum = firstInvite.seatNumber;
      if (invId != null && sNum != null) {
        Alert.alert(
          'Seat Invitation',
          `You are invited to Seat No. ${sNum}. Join this seat?`,
          [
            {
              text: 'Decline',
              style: 'cancel',
              onPress: () =>
                apiService.post(`api/Room/${rId}/seat/invite/${invId}/decline`, { userId: Number(effUserId) }).catch(() => {}),
            },
            {
              text: 'Accept',
              onPress: async () => {
                try {
                  await apiService.post(`api/Room/${rId}/seat/invite/${invId}/accept`, { userId: Number(effUserId) });
                  fetchRoomDetails();
                } catch (e) {
                  Alert.alert('Seat Error', e?.response?.data?.message || 'Could not accept seat invitation.');
                }
              },
            },
          ]
        );
      }
    } catch (err) {
      console.log('⚠️ Seat invites check:', err?.message || err);
    }
  }, [activeRoomId, userId, profile?.id]);

  const fetchBlockedUsers = React.useCallback(async () => {
    const rId = displayRoom?.id || activeRoomId;
    if (!rId) return;
    setLoadingBlockedUsers(true);
    try {
      const res = await apiService.get(`api/Room/${rId}/blocked-users`);
      const list = Array.isArray(res?.data) ? res.data : Array.isArray(res?.data?.data) ? res.data.data : [];
      setBlockedUsersList(list);
    } catch (err) {
      setBlockedUsersList([]);
    } finally {
      setLoadingBlockedUsers(false);
    }
  }, [displayRoom?.id, activeRoomId]);

  const handleUnblockUser = async (blockedUid, blockedName) => {
    const rId = displayRoom?.id || activeRoomId;
    const ownerIdVal = Number(userId || profile?.id || 1006);
    if (!rId || !blockedUid) return;
    try {
      await apiService.delete(`api/Room/${rId}/block/${blockedUid}`, {
        params: { ownerId: ownerIdVal },
      });
      setBlockedUsersList((prev) => prev.filter((u) => String(u.userId ?? u.id) !== String(blockedUid)));
      Alert.alert('Unblocked', `${blockedName || 'User'} has been unblocked.`);
    } catch (err) {
      Alert.alert('Error', err?.response?.data?.message || 'Failed to unblock user.');
    }
  };

  useEffect(() => {
    if (showBlockedUsersModal) {
      fetchBlockedUsers();
    }
  }, [showBlockedUsersModal, fetchBlockedUsers]);

  const fetchRoomSettings = React.useCallback(async (roomIdToFetch) => {
    const rId = roomIdToFetch || displayRoom?.id || activeRoomId;
    if (!rId) return;
    try {
      const res = await apiService.get(`api/Room/${rId}/settings`);
      const d = res?.data?.data || res?.data || res;
      if (d && typeof d === 'object') {
        if (d.freeSeat !== undefined && d.freeSeat !== null) {
          setFreeSeatEnabled(Boolean(d.freeSeat));
        }
        if (d.lockChat !== undefined && d.lockChat !== null) {
          setLockChatEnabled(Boolean(d.lockChat));
        }
        if (d.onMicGift !== undefined && d.onMicGift !== null) {
          setOnMicGiftEnabled(Boolean(d.onMicGift));
        }
      }
    } catch (err) {
      console.log('⚠️ Failed to fetch room settings:', err?.message || err);
    }
  }, [displayRoom?.id, activeRoomId]);

  const fetchRoomSensitiveWords = React.useCallback(async (roomIdToFetch) => {
    const rId = roomIdToFetch || displayRoom?.id || activeRoomId;
    if (!rId) return;
    try {
      const res = await apiService.get(`api/Room/${rId}/sensitive-words`);
      const d = res?.data?.data || res?.data || res;
      const rawWords = Array.isArray(d?.words) ? d.words : [];
      setSensitiveWordsList(
        rawWords
          .map((w) =>
            typeof w === 'object' && w !== null
              ? { id: w.id ?? w.wordId ?? null, word: String(w.word || '').trim() }
              : { id: null, word: String(w || '').trim() }
          )
          .filter((w) => w.word.length > 0)
      );
      if (d?.maxWords !== undefined && d?.maxWords !== null) {
        setMaxSensitiveWords(Number(d.maxWords) || 10);
      }
    } catch (err) {
      console.log('⚠️ Failed to fetch sensitive words:', err?.message || err);
    }
  }, [displayRoom?.id, activeRoomId]);

  useEffect(() => {
    if (lockChatEnabled && !isRoomOwner && showInputBar) {
      Keyboard.dismiss();
      setShowInputBar(false);
    }
  }, [lockChatEnabled, isRoomOwner, showInputBar]);

  useEffect(() => {
    const rId = displayRoom?.id || activeRoomId;
    if (showRoomDetailsModal && rId) {
      apiService
        .get(`api/Room/${rId}/participants`)
        .then((res) => {
          const pList = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : null;
          if (pList) {
            setParticipants(pList);
          }
        })
        .catch(() => {});
      fetchRoomSettings(rId);
      fetchRoomSensitiveWords(rId);
    }
  }, [showRoomDetailsModal, activeRoomId, displayRoom?.id, fetchRoomSettings, fetchRoomSensitiveWords]);

  const handleUpdateRoomSettings = async ({ title, entryMessage, roomTypeId, image, ...extraFlags } = {}) => {
    const rId = displayRoom?.id || activeRoomId;
    if (!rId) return;
    setSavingRoomSettings(true);
    try {
      const body = {
        title: title !== undefined ? title : (displayRoom?.title || displayRoom?.name || ''),
        entryMessage: entryMessage !== undefined ? entryMessage : (displayRoom?.entryMessage || displayRoom?.notice || ''),
        roomTypeId: Number(roomTypeId !== undefined ? roomTypeId : (displayRoom?.roomTypeId || 1)),
        ...(image ? { image } : {}),
        ...extraFlags,
      };
      await apiService.put(`api/Room/${rId}/update`, body);
      setRoomDetails((prev) => ({
        ...prev,
        ...body,
        notice: body.entryMessage,
      }));
      fetchRoomDetails();
      Alert.alert('Saved', 'Room settings updated.');
    } catch (err) {
      Alert.alert('Update Failed', err?.response?.data?.message || 'Could not update room settings.');
    } finally {
      setSavingRoomSettings(false);
    }
  };

  const handleToggleRoomSwitch = async (fieldName, nextValue, setter) => {
    const rId = displayRoom?.id || activeRoomId;
    const effUserId = Number(userId || profile?.id || 0);
    if (['freeSeat', 'lockChat', 'onMicGift'].includes(fieldName)) {
      if (!isRoomOwner) {
        Alert.alert('Owner Only', 'Only the room owner can change room settings.');
        return;
      }
      setter(nextValue);
      if (!rId || !effUserId) return;
      try {
        const res = await apiService.put(`api/Room/${rId}/settings`, {
          userId: effUserId,
          [fieldName]: nextValue,
        });
        const d = res?.data?.data || res?.data;
        if (d && typeof d === 'object') {
          if (d.freeSeat !== undefined) setFreeSeatEnabled(Boolean(d.freeSeat));
          if (d.lockChat !== undefined) setLockChatEnabled(Boolean(d.lockChat));
          if (d.onMicGift !== undefined) setOnMicGiftEnabled(Boolean(d.onMicGift));
        }
      } catch (err) {
        setter(!nextValue);
        const errMsg = err?.response?.data?.message || err?.message || 'Could not update room setting.';
        Alert.alert('Settings Failed', errMsg);
      }
      return;
    }

    setter(nextValue);
    if (!rId) return;
    try {
      await apiService.put(`api/Room/${rId}/update`, {
        title: displayRoom?.title || displayRoom?.name || '',
        entryMessage: displayRoom?.entryMessage || displayRoom?.notice || '',
        roomTypeId: Number(displayRoom?.roomTypeId || 1),
        [fieldName]: nextValue,
      });
    } catch (err) {
      console.log(`Toggle ${fieldName} sync warning:`, err?.message || err);
    }
  };

  const handlePickRoomThemeImage = async () => {
    try {
      const res = await launchImageLibrary({
        mediaType: 'photo',
        quality: 0.7,
        includeBase64: true,
        selectionLimit: 1,
      });
      const picked = res?.assets?.[0];
      if (!res?.didCancel && picked?.base64) {
        const imgPayload = `data:${picked.type || 'image/jpeg'};base64,${picked.base64}`;
        setShowRoomDetailsModal(false);
        await handleUpdateRoomSettings({ image: imgPayload });
      }
    } catch (e) {
      console.log('Room theme pick error:', e);
    }
  };

  const handleOpenEditRoomFigma = () => {
    setEditRoomTitle(displayRoom?.title || displayRoom?.name || '');
    setEditRoomNotice(displayRoom?.notice || displayRoom?.entryMessage || '');
    setEditRoomWelcome(displayRoom?.welcomeMessage || displayRoom?.entryMessage || '');
    setEditRoomTypeId(Number(displayRoom?.roomTypeId || 1));
    setEditRoomPickedUri(null);
    setEditRoomImagePayload(null);
    setRoomDetailsTab('editRoom');
  };

  const handlePickEditRoomPhoto = async () => {
    try {
      const res = await launchImageLibrary({
        mediaType: 'photo',
        quality: 0.7,
        includeBase64: true,
        selectionLimit: 1,
      });
      const picked = res?.assets?.[0];
      if (!res?.didCancel && picked?.uri) {
        setEditRoomPickedUri(picked.uri);
        if (picked.base64) {
          setEditRoomImagePayload(`data:${picked.type || 'image/jpeg'};base64,${picked.base64}`);
        }
      }
    } catch (e) {
      console.log('Edit room photo pick error:', e);
    }
  };

  const handleSaveEditRoomFigma = async () => {
    await handleUpdateRoomSettings({
      title: editRoomTitle,
      entryMessage: editRoomWelcome || editRoomNotice,
      notice: editRoomNotice,
      welcomeMessage: editRoomWelcome,
      roomTypeId: editRoomTypeId,
      ...(editRoomImagePayload ? { image: editRoomImagePayload } : {}),
    });
    setRoomDetailsTab('settings');
  };

  const removeMessagesByServerIds = React.useCallback((deletedIds) => {
    if (!Array.isArray(deletedIds) || deletedIds.length === 0) return;
    const idSet = new Set(deletedIds.map((x) => String(x)));
    setMessages((prev) =>
      prev.filter((m) => {
        const sId = m?.serverId != null ? String(m.serverId) : null;
        const mIdStr = m?.id != null ? String(m.id) : '';
        const histNumeric = mIdStr.startsWith('hist-') ? mIdStr.slice(5) : null;
        return !(
          (sId && idSet.has(sId)) ||
          (mIdStr && idSet.has(mIdStr)) ||
          (histNumeric && idSet.has(histNumeric))
        );
      })
    );
  }, []);

  const containsSensitiveWord = React.useCallback(
    (text) => {
      if (!text || !Array.isArray(sensitiveWordsList) || sensitiveWordsList.length === 0) {
        return false;
      }
      return sensitiveWordsList.some((item) => {
        const raw = typeof item === 'object' ? item?.word : item;
        const w = String(raw || '').trim();
        if (!w) return false;
        const escaped = w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(`(^|[^\\w])${escaped}([^\\w]|$)`, 'i');
        return regex.test(text);
      });
    },
    [sensitiveWordsList]
  );

  const handleSaveSensitiveWord = async () => {
    const cleanWord = sensitiveWordInput.trim();
    if (!cleanWord) {
      Alert.alert('Enter Word', 'Please type a sensitive word to filter.');
      return;
    }
    const rId = displayRoom?.id || activeRoomId;
    const effUserId = Number(userId || profile?.id || 0);
    if (!rId || !effUserId) return;

    if (sensitiveWordsList.length >= maxSensitiveWords) {
      Alert.alert('Limit Reached', `Maximum ${maxSensitiveWords} sensitive words allowed per room.`);
      return;
    }

    setSavingSensitiveWord(true);
    try {
      const res = await apiService.post(`api/Room/${rId}/sensitive-words`, {
        userId: effUserId,
        word: cleanWord,
      });
      const payloadData = res?.data?.data || res?.data || res;
      const addedWordObj = payloadData?.word;
      const deletedIds = payloadData?.deletedMessageIds;
      if (addedWordObj && addedWordObj.word) {
        setSensitiveWordsList((prev) => {
          const exists = prev.some(
            (w) => String(w?.word || '').toLowerCase() === String(addedWordObj.word).toLowerCase()
          );
          return exists
            ? prev
            : [...prev, { id: addedWordObj.id ?? null, word: String(addedWordObj.word).trim() }];
        });
      } else {
        await fetchRoomSensitiveWords(rId);
      }
      if (Array.isArray(deletedIds) && deletedIds.length > 0) {
        removeMessagesByServerIds(deletedIds);
      }
      setSensitiveWordInput('');
      Alert.alert('Saved', `"${addedWordObj?.word || cleanWord}" will be filtered in this room.`);
    } catch (err) {
      const errMsg = err?.response?.data?.message || err?.message || 'Could not add sensitive word.';
      Alert.alert('Failed', errMsg);
    } finally {
      setSavingSensitiveWord(false);
    }
  };

  const handleRemoveSensitiveWord = async (wordItem) => {
    const rId = displayRoom?.id || activeRoomId;
    const effUserId = Number(userId || profile?.id || 0);
    const wordId = typeof wordItem === 'object' ? wordItem?.id : null;
    const wordLabel = typeof wordItem === 'object' ? wordItem?.word : wordItem;
    if (!rId || !effUserId) return;

    if (wordId == null) {
      setSensitiveWordsList((prev) =>
        prev.filter((w) => String(w?.word || w).toLowerCase() !== String(wordLabel || '').toLowerCase())
      );
      return;
    }

    try {
      await apiService.delete(`api/Room/${rId}/sensitive-words/${wordId}`, {
        params: { userId: effUserId },
      });
      setSensitiveWordsList((prev) => prev.filter((w) => String(w?.id) !== String(wordId)));
    } catch (err) {
      const errMsg = err?.response?.data?.message || err?.message || 'Could not remove sensitive word.';
      Alert.alert('Remove Failed', errMsg);
    }
  };

  const handleSelectSeatLimit = async (count) => {
    setRoomDetails((prev) => ({ ...(prev || {}), maxSeats: count }));
    const rId = displayRoom?.id || activeRoomId;
    if (!rId) return;
    try {
      await apiService.put(`api/Room/${rId}/update`, {
        title: displayRoom?.title || displayRoom?.name || '',
        entryMessage: displayRoom?.entryMessage || displayRoom?.notice || '',
        roomTypeId: Number(displayRoom?.roomTypeId || 1),
        maxSeats: count,
      });
    } catch (err) {
      console.log('Seat limit sync warning:', err?.message || err);
    }
  };

  useEffect(() => {
    if (!isMusicPlaying || !activeSongId) return undefined;
    const timer = setInterval(() => {
      setMusicProgressSec((prev) => {
        const curSong = playlistSongs.find((s) => s.id === activeSongId);
        const maxSec = curSong?.durationSec || 186;
        return prev + 1 >= maxSec ? 0 : prev + 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isMusicPlaying, activeSongId, playlistSongs]);

  const handleToggleAdminPower = async (key, nextVal) => {
    setAdminPowers((prev) => ({ ...prev, [key]: nextVal }));
    const rId = displayRoom?.id || activeRoomId;
    if (!rId) return;
    try {
      await apiService.put(`api/Room/${rId}/update`, {
        title: displayRoom?.title || displayRoom?.name || '',
        entryMessage: displayRoom?.entryMessage || displayRoom?.notice || '',
        roomTypeId: Number(displayRoom?.roomTypeId || 1),
        [key]: nextVal,
      });
    } catch (err) {
      console.log(`Admin power ${key} sync warning:`, err?.message || err);
    }
  };

  const handleScanLocalSongs = () => {
    setLocalMusicTracks((prev) => (prev.length > 0 ? prev : [
      { id: 'local_1', title: '18 Lakh, hariyanvi song', artist: 'Raj Mewar', durationSec: 186, durationLabel: '03:06' },
      { id: 'local_2', title: '18 Lakh, hariyanvi song', artist: 'Raj Mewar', durationSec: 186, durationLabel: '03:06' },
      { id: 'local_3', title: '18 Lakh, hariyanvi song', artist: 'Raj Mewar', durationSec: 186, durationLabel: '03:06' },
      { id: 'local_4', title: '18 Lakh, hariyanvi song', artist: 'Raj Mewar', durationSec: 186, durationLabel: '03:06' },
      { id: 'local_5', title: '18 Lakh, hariyanvi song', artist: 'Raj Mewar', durationSec: 186, durationLabel: '03:06' },
      { id: 'local_6', title: '18 Lakh, hariyanvi song', artist: 'Raj Mewar', durationSec: 186, durationLabel: '03:06' },
    ]));
    Alert.alert('Scan Complete', `${localMusicTracks.length} local songs ready to add.`);
  };

  const handleToggleSongInPlaylist = (song) => {
    setPlaylistSongs((prev) => {
      const exists = prev.some((p) => p.id === song.id);
      if (exists) {
        const nextList = prev.filter((p) => p.id !== song.id);
        if (activeSongId === song.id) {
          setActiveSongId(nextList[0]?.id || null);
          setIsMusicPlaying(false);
        }
        return nextList;
      }
      if (!activeSongId) {
        setActiveSongId(song.id);
      }
      return [...prev, song];
    });
  };

  const handlePlaySong = (song) => {
    if (!song) return;
    if (activeSongId === song.id && isMusicPlaying) {
      setIsMusicPlaying(false);
      try {
        agoraEngineRef.current?.pauseAudioMixing?.();
      } catch (e) {}
      return;
    }
    setActiveSongId(song.id);
    setMusicProgressSec(0);
    setIsMusicPlaying(true);
    try {
      agoraEngineRef.current?.resumeAudioMixing?.();
    } catch (e) {}
  };

  const handleTogglePlayPause = () => {
    if (playlistSongs.length === 0) return;
    if (!activeSongId) {
      setActiveSongId(playlistSongs[0].id);
      setIsMusicPlaying(true);
      return;
    }
    const nextState = !isMusicPlaying;
    setIsMusicPlaying(nextState);
    try {
      if (nextState) {
        agoraEngineRef.current?.resumeAudioMixing?.();
      } else {
        agoraEngineRef.current?.pauseAudioMixing?.();
      }
    } catch (e) {}
  };

  const handlePrevSong = () => {
    if (playlistSongs.length === 0) return;
    const idx = playlistSongs.findIndex((s) => s.id === activeSongId);
    const prevIdx = idx <= 0 ? playlistSongs.length - 1 : idx - 1;
    setActiveSongId(playlistSongs[prevIdx].id);
    setMusicProgressSec(0);
    setIsMusicPlaying(true);
  };

  const handleNextSong = () => {
    if (playlistSongs.length === 0) return;
    const idx = playlistSongs.findIndex((s) => s.id === activeSongId);
    const nextIdx = idx < 0 || idx >= playlistSongs.length - 1 ? 0 : idx + 1;
    setActiveSongId(playlistSongs[nextIdx].id);
    setMusicProgressSec(0);
    setIsMusicPlaying(true);
  };

  const handleMusicVolumePress = () => {
    const nextVol = musicVolume >= 100 ? 40 : musicVolume === 80 ? 100 : musicVolume + 40;
    setMusicVolume(nextVol);
    try {
      agoraEngineRef.current?.adjustAudioMixingVolume?.(nextVol);
    } catch (e) {}
    Alert.alert('Music Volume', `Room music volume set to ${nextVol}%`);
  };

  const handlePickCustomRoomTheme = async () => {
    try {
      const res = await launchImageLibrary({
        mediaType: 'photo',
        quality: 0.85,
        includeBase64: false,
        selectionLimit: 1,
      });
      if (res?.didCancel || !res?.assets?.[0]?.uri) return;
      const asset = res.assets[0];
      setCustomThemeUri(asset.uri);
      setSelectedThemeKey('custom');
      setShowRoomDetailsModal(false);

      const rId = displayRoom?.id || activeRoomId;
      if (rId) {
        try {
          const ext = (asset.fileName || asset.uri || '').split('.').pop()?.split('?')[0]?.toLowerCase();
          const safeExt = ['jpg', 'jpeg', 'png', 'webp', 'bmp'].includes(ext) ? ext : 'jpg';
          const formData = new FormData();
          formData.append('file', {
            uri: asset.uri,
            type: asset.type || (safeExt === 'png' ? 'image/png' : 'image/jpeg'),
            name: asset.fileName || `theme_${Date.now()}.${safeExt}`,
          });
          formData.append('roomId', String(rId));
          const uploadRes = await apiService.post('api/Room/upload-chat-media', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
            timeout: 30000,
          });
          const rawUrl = uploadRes?.data?.mediaUrl || uploadRes?.mediaUrl || uploadRes?.data?.url;
          const resolvedUrl = resolveImageUrl(rawUrl);
          if (resolvedUrl) {
            setCustomThemeUri(resolvedUrl);
            await apiService.put(`api/Room/${rId}/update`, {
              title: displayRoom?.title || displayRoom?.name || '',
              entryMessage: displayRoom?.entryMessage || displayRoom?.notice || '',
              roomTypeId: Number(displayRoom?.roomTypeId || 1),
              themeUrl: resolvedUrl,
            });
          }
        } catch (syncErr) {
          console.log('Custom room theme sync warning:', syncErr?.message || syncErr);
        }
      }
    } catch (e) {
      console.log('Pick custom theme error:', e);
    }
  };

  const activeRoomBackgroundSource =
    selectedThemeKey === 'custom' && customThemeUri
      ? { uri: customThemeUri }
      : selectedThemeKey === 'nature'
      ? require('../assets/room_settings/theme_card_sample.png')
      : bgRoomImg;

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
        fetchRoomSettings(targetRoomId);
        fetchRoomSensitiveWords(targetRoomId);
        fetchRoomMessages(targetRoomId);
        fetchPendingSeatInvites(targetRoomId);
        Promise.all([
          apiService.get(`api/Room/${targetRoomId}/gift/history`, { page: 1, pageSize: 100 }).catch(() => null),
          apiService.get('api/Gift/list', { page: 1, pageSize: 20 }).catch(() => null),
        ]).then(([histRes, giftRes]) => {
          if (!isMounted) return;
          const histList = Array.isArray(histRes?.data)
            ? histRes.data
            : Array.isArray(histRes?.data?.data)
            ? histRes.data.data
            : [];
          const gList = Array.isArray(giftRes?.data?.data)
            ? giftRes.data.data
            : Array.isArray(giftRes?.data)
            ? giftRes.data
            : [];
          const priceMap = { 1: 5000, 2: 1000, 3: 2500 };
          (giftCatalogRef.current || []).forEach((g) => {
            if (g?.id != null && g?.price != null) priceMap[String(g.id)] = Number(g.price);
          });
          gList.forEach((g) => {
            if (g?.id != null && g?.price != null) priceMap[String(g.id)] = Number(g.price);
          });
          const totalCoinsSum = histList.reduce((acc, item) => {
            const qty = Number(item?.quantity || 1);
            const unit = Number(priceMap[String(item?.giftId)] ?? 1000);
            return acc + qty * unit;
          }, 0);
          setRoomTotalCoins(totalCoinsSum);
        });
        const effUserId = userId || profile?.id;
        if (effUserId && targetRoomId) {
          apiService
            .post('api/UserLevel/add-exp', {
              userId: Number(effUserId),
              expGained: 10,
              sourceType: 'RoomJoin',
              referenceId: String(targetRoomId),
              description: 'Joined chat room',
              isChatRoomTask: true,
            })
            .catch(() => {});
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    if (targetRoomId) {
      setMessages([]);
      setRoomTotalCoins(null);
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

  const clearSeatEmojiAnimation = React.useCallback((seatKey) => {
    const k = String(seatKey);
    if (seatEmojiTimersRef.current[k]) {
      clearTimeout(seatEmojiTimersRef.current[k]);
      delete seatEmojiTimersRef.current[k];
    }
    setActiveSeatEmojis((prev) => {
      if (!prev[k]) return prev;
      const next = { ...prev };
      delete next[k];
      return next;
    });
  }, []);

  const triggerSeatEmojiAnimation = React.useCallback(
    ({ seatNum, userId: senderUid, source, fallbackSource = null }) => {
      if (!source) return;
      const seatKey = seatNum !== null && seatNum !== undefined ? String(seatNum) : 'center';
      if (seatEmojiTimersRef.current[seatKey]) {
        clearTimeout(seatEmojiTimersRef.current[seatKey]);
      }
      const animKey = `${seatKey}-${Date.now()}-${Math.random()}`;
      setActiveSeatEmojis((prev) => ({
        ...prev,
        [seatKey]: {
          source,
          fallbackSource,
          userId: senderUid,
          seatNum: seatNum !== null && seatNum !== undefined ? Number(seatNum) : null,
          key: animKey,
        },
      }));
      seatEmojiTimersRef.current[seatKey] = setTimeout(() => {
        clearSeatEmojiAnimation(seatKey);
      }, 4500);
    },
    [clearSeatEmojiAnimation]
  );

  useEffect(() => {
    return () => {
      Object.values(seatEmojiTimersRef.current).forEach((t) => clearTimeout(t));
      seatEmojiTimersRef.current = {};
    };
  }, []);

  const renderSeatEmojiOverlay = (
    seatKey,
    overlayStyle = styles.seatEmojiOverlay,
    playerStyle = { width: '100%', height: '100%' }
  ) => {
    const emojiData = activeSeatEmojis[String(seatKey)];
    if (!emojiData) return null;
    return (
      <View style={overlayStyle} pointerEvents="none" collapsable={false}>
        <SvgaPlayer
          key={`seat-emoji-${seatKey}-${emojiData.key}`}
          source={emojiData.source}
          style={playerStyle}
          loops={1}
          autoPlay={true}
          align="center"
          clearsAfterStop={true}
          onFinished={() => clearSeatEmojiAnimation(seatKey)}
          onError={() => {
            if (emojiData.fallbackSource && emojiData.source !== emojiData.fallbackSource) {
              setActiveSeatEmojis((prev) => {
                const curr = prev[String(seatKey)];
                if (!curr || curr.key !== emojiData.key) return prev;
                return {
                  ...prev,
                  [String(seatKey)]: {
                    ...curr,
                    source: curr.fallbackSource,
                    fallbackSource: null,
                    key: `${curr.key}-fb`,
                  },
                };
              });
            } else {
              clearSeatEmojiAnimation(seatKey);
            }
          }}
        />
      </View>
    );
  };

  useEffect(() => {
    // 1. Force Connect
    const initConnection = async () => {
      const effUserId = userId || profile?.id || 1006;
      console.log("♻️ ChatScreen Mount: Refreshing Connection for user:", effUserId);
      if (activeRoomId) {
        syncNativeRoomSession(activeRoomId, effUserId, signalRService.getConnectionId(), token);
      }
      const connected = await signalRService.startConnection(effUserId);
      if (connected && activeRoomId) {
        await signalRService.joinRoomHub(activeRoomId, effUserId);
        syncNativeRoomSession(activeRoomId, effUserId, signalRService.getConnectionId(), token);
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
        const rawIncomingMedia =
          data.mediaUrl || data.MediaUrl || data.imageUrl || data.ImageUrl || data.imageUri || null;

        // Parse photo or SVGA emoji if present in incoming message BEFORE pending/duplicate checks
        let incomingImageUri = rawIncomingMedia ? resolveImageUrl(rawIncomingMedia) : null;
        let incomingSvgaEmojiId = null;
        let cleanText = incomingText;
        if (incomingText.includes("[PHOTO]:")) {
          const parts = incomingText.split("[PHOTO]:");
          incomingImageUri = resolveImageUrl(parts[1]?.trim());
          cleanText = "Shared a photo";
        } else if (
          !incomingImageUri &&
          /^(\/uploads\/chat\/|https?:\/\/.+\.(?:jpg|jpeg|png|gif|webp|bmp)(?:\?.*)?$)/i.test(incomingText)
        ) {
          incomingImageUri = resolveImageUrl(incomingText);
          cleanText = "Shared a photo";
        } else if (incomingText.startsWith("[SVGA_EMOJI]:")) {
          incomingSvgaEmojiId = incomingText.replace("[SVGA_EMOJI]:", "").trim();
          cleanText = incomingText.trim();
        }

        if (!cleanText && !incomingImageUri) return;

        const incomingUserId = data.userId;
        const isMe = String(incomingUserId) === String(currentUserId);
        const incomingUser = data.userName || data.username || (isMe ? (profile?.name || "You") : "User");

        // Refresh room details if user joined
        if (cleanText.toLowerCase().includes("joined")) {
          fetchRoomDetails();
        }

        setMessages(currentMessages => {
          // If message is from ME, resolve pending local optimistic message (text, photo, or SVGA emoji)
          if (isMe) {
            const pendingIdx = currentMessages.findIndex(m =>
              m.pending &&
              String(m.userId) === String(incomingUserId) &&
              (incomingImageUri
                ? (m.imageUri === incomingImageUri || m.uploadedImageUrl === incomingImageUri || m.text.trim() === cleanText)
                : incomingSvgaEmojiId
                ? (m.svgaEmojiId === incomingSvgaEmojiId || m.text.trim() === cleanText)
                : m.text.trim() === cleanText)
            );
            if (pendingIdx !== -1) {
              const updated = [...currentMessages];
              updated[pendingIdx] = {
                ...updated[pendingIdx],
                pending: false,
                id: data.id || updated[pendingIdx].id,
                serverId: data.id ?? updated[pendingIdx].serverId ?? null,
                ...(incomingImageUri ? { imageUri: incomingImageUri } : null),
              };
              return updated;
            }
          }

          // Duplicate check: if already present within 5 seconds, ignore (prevents photo/text duplication)
          const isDuplicate = currentMessages.some(m =>
            String(m.userId) === String(incomingUserId) &&
            (Date.now() - (m.time || 0) < 5000) &&
            (incomingImageUri
              ? (m.imageUri === incomingImageUri || m.uploadedImageUrl === incomingImageUri)
              : incomingSvgaEmojiId
              ? (m.svgaEmojiId === incomingSvgaEmojiId)
              : (m.text.trim() === cleanText))
          );
          if (isDuplicate) {
            return currentMessages;
          }

          // Add message
          return [...currentMessages, {
            id: `${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            serverId: data.id ?? null,
            userId: incomingUserId,
            user: incomingUser,
            text: cleanText,
            imageUri: incomingImageUri,
            svgaEmojiId: incomingSvgaEmojiId,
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

    const giftSub = DeviceEventEmitter.addListener(
      "onSignalRGiftReceived",
      (data) => {
        console.log("🎁 SignalR GiftReceived Event:", data);
        if (!data) return;
        const payloadRoomId = data.roomId ?? data.RoomId;
        if (payloadRoomId != null && activeRoomId && String(payloadRoomId) !== String(activeRoomId)) {
          return;
        }

        const now = Date.now();
        const senderIdVal = data.senderId ?? data.SenderId ?? data.userId ?? data.UserId;
        const receiverIdVal = data.receiverId ?? data.ReceiverId ?? '';
        const giftIdVal = data.giftId ?? data.GiftId ?? '';
        const qtyVal = Number(data.quantity ?? data.Quantity ?? 1);
        const rawSvgaUrl = data.svgaUrl ?? data.SvgaUrl ?? '';
        const rawSvgaName = data.svgaName ?? data.SvgaName ?? '';
        const rawGiftName = data.giftName ?? data.GiftName ?? '';
        const dedupKey = `${senderIdVal}-${receiverIdVal}-${giftIdVal || rawSvgaName || 'gift'}-${qtyVal}`;
        const lastHandled = giftDedupRef.current.get(dedupKey);
        if (lastHandled && now - lastHandled < 4000) {
          return;
        }
        giftDedupRef.current.set(dedupKey, now);

        const roomCoinsVal = data.roomTotalCoins ?? data.RoomTotalCoins;
        if (roomCoinsVal !== undefined && roomCoinsVal !== null) {
          setRoomTotalCoins(Number(roomCoinsVal));
        }

        const matchedGift = findMatchedGift(
          {
            giftId: giftIdVal,
            svgaName: rawSvgaName,
            svgaUrl: rawSvgaUrl,
            giftName: rawGiftName,
          },
          giftCatalogRef.current
        );
        const localOrMatchedSvga = resolveGiftSvgaSource(matchedGift);
        const remoteSvga = resolveImageUrl(rawSvgaUrl || matchedGift?.svgaUrl);
        const svgaSource = localOrMatchedSvga || remoteSvga;
        const fallbackSource =
          localOrMatchedSvga && remoteSvga && localOrMatchedSvga !== remoteSvga ? remoteSvga : null;
        const giftIconUrl = resolveImageUrl(data.iconUrl ?? data.IconUrl) || matchedGift?.iconUrl || null;
        const senderDisplayName =
          data.senderName ||
          data.SenderName ||
          (String(senderIdVal) === String(userId || profile?.id || 1006)
            ? (profile?.name || profile?.displayName || welcomeUserName || 'You')
            : 'User');
        const receiverDisplayName = data.receiverName || data.ReceiverName || 'Host';
        const giftNameVal = rawGiftName || matchedGift?.name || 'Gift';

        shouldAutoScrollRef.current = true;
        setMessages((prev) => [
          ...prev,
          {
            id: `gift-${now}-${Math.floor(Math.random() * 1000)}`,
            userId: senderIdVal,
            user: senderDisplayName,
            text: `Send ${receiverDisplayName}`,
            isGift: true,
            giftId: giftIdVal || matchedGift?.id || null,
            giftReceiver: receiverDisplayName,
            giftQty: qtyVal,
            giftName: giftNameVal,
            giftIconUrl,
            giftSvgaSource: svgaSource,
            isMe: String(senderIdVal) === String(userId || profile?.id || 1006),
            time: now,
          },
        ]);

        if (svgaSource) {
          const animKey = `${senderIdVal}-${giftIdVal || matchedGift?.id || rawSvgaName || 'gift'}`;
          const lastAnim = giftAnimDedupRef.current.get(animKey);
          if (!lastAnim || now - lastAnim > 1500) {
            giftAnimDedupRef.current.set(animKey, now);
            const nextAnim = {
              source: svgaSource,
              fallbackSource,
              name: giftNameVal,
              key: `${now}-${Math.random()}`,
            };
            setActiveGiftSvga((curr) => {
              if (!curr) return nextAnim;
              giftQueueRef.current.push(nextAnim);
              return curr;
            });
          }
        }
      }
    );

    const seatEmojiSub = DeviceEventEmitter.addListener(
      "onSignalRSeatEmojiReceived",
      (data) => {
        console.log("😀 SignalR SeatEmojiReceived Event:", data);
        if (!data) return;
        const payloadRoomId = data.roomId ?? data.RoomId;
        if (payloadRoomId != null && activeRoomId && String(payloadRoomId) !== String(activeRoomId)) {
          return;
        }

        const senderUId = data.userId ?? data.UserId ?? data.senderId ?? data.SenderId;
        const rawSeatNum = data.seatNumber ?? data.SeatNumber ?? data.seatNum ?? data.SeatNum;
        const emojiIdVal = data.emojiId ?? data.EmojiId ?? '';
        const rawSvgaUrl = data.svgaUrl ?? data.SvgaUrl ?? '';

        const urlFile =
          typeof rawSvgaUrl === 'string'
            ? rawSvgaUrl.split('?')[0].split('/').pop()?.trim().toLowerCase()
            : '';
        const normEmojiId = String(emojiIdVal || '').trim().toLowerCase();
        const matchedEmoji = SVGA_EMOJI_CATALOG.find(
          (e) =>
            (normEmojiId && e.id.toLowerCase() === normEmojiId) ||
            (urlFile && e.assetName.toLowerCase() === urlFile)
        );
        const localSrc = matchedEmoji ? resolveSvgaSource(matchedEmoji.asset, matchedEmoji.assetName) : null;
        const remoteSrc = resolveImageUrl(rawSvgaUrl);
        const svgaSource = localSrc || remoteSrc;
        const fallbackSource = localSrc && remoteSrc && localSrc !== remoteSrc ? remoteSrc : null;
        if (!svgaSource) return;

        const targetSeatNum =
          rawSeatNum !== undefined && rawSeatNum !== null && rawSeatNum !== '' && !Number.isNaN(Number(rawSeatNum))
            ? Number(rawSeatNum)
            : null;

        const now = Date.now();
        const dedupKey = `${senderUId}-${targetSeatNum ?? 'center'}-${normEmojiId || urlFile}`;
        const lastPlayed = seatEmojiDedupRef.current.get(dedupKey);
        if (lastPlayed && now - lastPlayed < 1500) {
          return;
        }
        seatEmojiDedupRef.current.set(dedupKey, now);

        triggerSeatEmojiAnimation({
          seatNum: targetSeatNum,
          userId: senderUId,
          source: svgaSource,
          fallbackSource,
        });
      }
    );

    const settingsSub = DeviceEventEmitter.addListener(
      "onSignalRRoomSettingsUpdated",
      (data) => {
        console.log("⚙️ SignalR RoomSettingsUpdated Event:", data);
        if (!data || typeof data !== 'object') return;
        const payloadRoomId = data.roomId ?? data.RoomId;
        if (payloadRoomId != null && activeRoomId && String(payloadRoomId) !== String(activeRoomId)) {
          return;
        }
        const fSeat = data.freeSeat ?? data.FreeSeat;
        const lChat = data.lockChat ?? data.LockChat;
        const mGift = data.onMicGift ?? data.OnMicGift;
        if (fSeat !== undefined && fSeat !== null) setFreeSeatEnabled(Boolean(fSeat));
        if (lChat !== undefined && lChat !== null) setLockChatEnabled(Boolean(lChat));
        if (mGift !== undefined && mGift !== null) setOnMicGiftEnabled(Boolean(mGift));
      }
    );

    const msgDeletedSub = DeviceEventEmitter.addListener(
      "onSignalRRoomMessagesDeleted",
      (data) => {
        console.log("🗑️ SignalR RoomMessagesDeleted Event:", data);
        if (!data || typeof data !== 'object') return;
        const payloadRoomId = data.roomId ?? data.RoomId;
        if (payloadRoomId != null && activeRoomId && String(payloadRoomId) !== String(activeRoomId)) {
          return;
        }
        const ids = data.messageIds ?? data.MessageIds ?? [];
        removeMessagesByServerIds(ids);
        if (activeRoomId) {
          fetchRoomSensitiveWords(activeRoomId);
        }
      }
    );

    return () => {
      subscription.remove();
      seatSub.remove();
      inviteSub.remove();
      giftSub.remove();
      seatEmojiSub.remove();
      settingsSub.remove();
      msgDeletedSub.remove();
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
           const nextMute = hasManuallyToggledMicRef.current ? Boolean(isMutedRef.current) : false;
           engine.muteLocalAudioStream(nextMute);
           setIsMuted(nextMute);
           isMutedRef.current = nextMute;
           engine.enableLocalAudio(true);
        } else {
           engine.muteLocalAudioStream(true);
           setIsMuted(true);
           isMutedRef.current = true;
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
  const [isExitingRoomLoading, setIsExitingRoomLoading] = useState(false);
  const [exitingLoaderText, setExitingLoaderText] = useState('Exiting room...');
  const [isNetworkOffline, setIsNetworkOffline] = useState(false);
  const allowNavigationExitRef = React.useRef(false);
  const exitConfirmOpenRef = React.useRef(false);
  const isExitingRoomRef = React.useRef(false);
  const offlineGraceTimerRef = React.useRef(null);
  const offlineExitTriggeredRef = React.useRef(false);
  const handleExitRoomRef = React.useRef(null);

  // Handle Minimize
  const handleMinimize = () => {
    setShowExitModal(false);
    allowNavigationExitRef.current = true;

    // Save current room state to redux to show floating widget
    dispatch(minimizeRoom(displayRoom));

    // Navigate back (Home/MainTabs) without exiting the room session
    navigation.goBack();
  };

  // Handle leave room (Actual Exit)
  const handleExitRoom = async (skipNavigate = false) => {
    if (isExitingRoomRef.current) return;
    isExitingRoomRef.current = true;
    setShowExitModal(false);
    if (skipNavigate !== true) {
      setExitingLoaderText('Exiting room...');
      setIsExitingRoomLoading(true);
    }
    allowNavigationExitRef.current = true;

    if (offlineGraceTimerRef.current) {
      clearTimeout(offlineGraceTimerRef.current);
      offlineGraceTimerRef.current = null;
    }

    const roomId = displayRoom?.id || activeRoomId;
    const currentUserId = userId || profile?.id || 1006;
    const connId = signalRService.getConnectionId();

    try {
      // Ensure we clear any minimized state and native swipe-kill session
      dispatch(closeMinimizedRoom());
      clearNativeRoomSession();

      try {
        if (agoraEngineRef.current) {
          agoraEngineRef.current.leaveChannel();
        }
      } catch {}

      try {
        await signalRService.stopConnection();
      } catch {}

      if (roomId) {
        const resultAction = await dispatch(leaveRoom({
          roomId,
          userId: currentUserId,
          connectionId: connId,
        }));

        if (leaveRoom.fulfilled.match(resultAction)) {
          clearPendingOfflineLeave();
        } else {
          markPendingOfflineLeave(roomId, currentUserId, connId);
        }
      }
    } catch (error) {
      console.error("Leave Room Error:", error);
      if (roomId) {
        markPendingOfflineLeave(roomId, currentUserId, connId);
      }
    } finally {
      setIsExitingRoomLoading(false);
      if (skipNavigate !== true) {
        navigation.navigate('MainTabs');
      }
    }
  };

  handleExitRoomRef.current = handleExitRoom;

  const promptExitRoomConfirmation = React.useCallback(() => {
    if (isExitingRoomRef.current) return;
    setShowExitModal(true);
  }, []);

  // (A) Mobile Back Button & Swipe Back -> Open Header Power ("Room Options") Modal
  useEffect(() => {
    const unsubscribeBeforeRemove = navigation.addListener('beforeRemove', (e) => {
      if (allowNavigationExitRef.current) return;
      e.preventDefault();
      promptExitRoomConfirmation();
    });

    const backSub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (allowNavigationExitRef.current) return false;
      if (!navigation.canGoBack()) {
        promptExitRoomConfirmation();
        return true;
      }
      return false;
    });

    return () => {
      unsubscribeBeforeRemove();
      backSub.remove();
    };
  }, [navigation, promptExitRoomConfirmation]);

  // (B) Keep Native Kill Session synced while roomId / userId changes
  useEffect(() => {
    const effRoomId = displayRoom?.id || activeRoomId;
    const effUserId = userId || profile?.id || 1006;
    if (effRoomId && effUserId) {
      syncNativeRoomSession(effRoomId, effUserId, signalRService.getConnectionId(), token);
    }
  }, [displayRoom?.id, activeRoomId, userId, profile?.id, token]);

  // (C) Monitor Network Loss -> Queue Offline Leave + Auto Exit / Sync on Reconnect
  useEffect(() => {
    const effRoomId = displayRoom?.id || activeRoomId;
    const effUserId = userId || profile?.id || 1006;

    const handleConnectivity = async (isConnected) => {
      if (isExitingRoomRef.current) return;
      if (!isConnected) {
        setIsNetworkOffline(true);
        if (effRoomId && effUserId) {
          markPendingOfflineLeave(effRoomId, effUserId, signalRService.getConnectionId());
        }
        if (!offlineGraceTimerRef.current) {
          offlineGraceTimerRef.current = setTimeout(() => {
            offlineExitTriggeredRef.current = true;
          }, 4000);
        }
      } else {
        setIsNetworkOffline(false);
        if (offlineGraceTimerRef.current) {
          clearTimeout(offlineGraceTimerRef.current);
          offlineGraceTimerRef.current = null;
        }
        if (offlineExitTriggeredRef.current) {
          offlineExitTriggeredRef.current = false;
          Alert.alert(
            'Disconnected',
            'Internet connection was lost. Exiting the room.',
            [{ text: 'OK', onPress: () => handleExitRoomRef.current?.() }],
            { cancelable: false }
          );
          handleExitRoomRef.current?.(false);
        } else {
          clearPendingOfflineLeave();
          if (effRoomId && effUserId) {
            syncNativeRoomSession(effRoomId, effUserId, signalRService.getConnectionId(), token);
          }
        }
      }
    };

    checkNetworkAvailable().then((online) => {
      if (!online) handleConnectivity(false);
    });

    const netSub = DeviceEventEmitter.addListener('onNetworkStatusChange', (payload) => {
      handleConnectivity(Boolean(payload?.isConnected));
    });

    const appSub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        checkNetworkAvailable().then((online) => {
          if (!online) handleConnectivity(false);
        });
      }
    });

    return () => {
      netSub.remove();
      appSub.remove();
      if (offlineGraceTimerRef.current) {
        clearTimeout(offlineGraceTimerRef.current);
        offlineGraceTimerRef.current = null;
      }
    };
  }, [displayRoom?.id, activeRoomId, userId, profile?.id, token]);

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

    const mySeatedEntry = participants.find(
      (p) =>
        String(p?.userId) === String(effectiveUserId) &&
        p?.isSeated === true &&
        p?.seatNumber !== null &&
        p?.seatNumber !== undefined
    );
    const amIAlreadySeated = Boolean(isUserSeated || mySeatedEntry);

    if (!amIOwner && Number(seatNum) === 0) {
      return;
    }

    if (!amIOwner && !amIAlreadySeated && !freeSeatEnabled) {
      Alert.alert(
        'Free Seat Off',
        'Seats are locked right now. Only the room owner can invite you to a seat.'
      );
      return;
    }

    // Already on this exact grid seat -> no-op
    if (mySeatedEntry && Number(mySeatedEntry.seatNumber) === Number(seatNum)) {
      return;
    }

    const wasAlreadySeated = Boolean(isUserSeated || amIAlreadySeated);
    const preservedMuted = wasAlreadySeated ? Boolean(isMutedRef.current) : false;
    const prevParticipantsSnapshot = participants;
    const prevSeatedSnapshot = isUserSeated;
    const mySeq = ++seatSeqRef.current;
    lastSeatChangeAtRef.current = Date.now();

    // 1. Instant Optimistic UI + Agora Update (0ms seat-to-seat transfer)
    setIsUserSeated(true);
    const engine = agoraEngineRef.current;
    if (engine) {
      engine.setClientRole(ClientRoleType.ClientRoleBroadcaster);
      engine.muteLocalAudioStream(preservedMuted);
    }
    if (!wasAlreadySeated) {
      setIsMuted(false);
      isMutedRef.current = false;
    }

    const myParticipant = {
      userId: Number(effectiveUserId),
      userName: amIOwner ? hostName : (welcomeUserName || 'Me'),
      seatNumber: Number(seatNum),
      isSeated: true,
      isMuted: preservedMuted,
      isSuperSeat: amIOwner ? true : Boolean(mySeatedEntry?.isSuperSeat),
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

    try {
      if (amIOwner) {
        // Room owner moves their own seat (0 = Hot Seat, 1..maxSeats = grid seat)
        await apiService.post(`api/Room/${rId}/seat/assign`, {
          roomOwnerUserId: Number(effectiveUserId),
          seatNumber: Number(seatNum),
          isSuperSeat: true,
        });
      } else if (amIAlreadySeated || freeSeatEnabled) {
        // Seated participant moves, OR listener takes empty seat directly when Free Seat is ON
        await apiService.post(`api/Room/${rId}/seat/assign`, {
          roomOwnerUserId: Number(effectiveUserId),
          seatNumber: Number(seatNum),
          isSuperSeat: false,
        });
      }
    } catch (err) {
      console.error('Seat assign/invite error:', err);
      if (mySeq === seatSeqRef.current) {
        setParticipants(prevParticipantsSnapshot);
        setIsUserSeated(prevSeatedSnapshot);
        const engineRollback = agoraEngineRef.current;
        if (engineRollback && !prevSeatedSnapshot) {
          engineRollback.setClientRole(ClientRoleType.ClientRoleAudience);
          engineRollback.muteLocalAudioStream(true);
          setIsMuted(true);
          isMutedRef.current = true;
        }
        const errMsg = err?.response?.data?.message || err?.message || 'Could not update seat.';
        Alert.alert('Seat Notice', errMsg);
      }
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
  const GIFT_CATALOG = giftCatalog;

  const advanceGiftAnimation = React.useCallback(() => {
    if (giftQueueRef.current.length > 0) {
      const next = giftQueueRef.current.shift();
      setActiveGiftSvga(next);
    } else {
      setActiveGiftSvga(null);
    }
  }, []);

  useEffect(() => {
    if (!activeGiftSvga) return undefined;
    const t = setTimeout(advanceGiftAnimation, 6000);
    return () => clearTimeout(t);
  }, [activeGiftSvga, advanceGiftAnimation]);

  const handleSelectEmojiSvga = async (emojiItem) => {
    const currentUId = userId || profile?.id || 1006;
    setShowEmojiModal(false);

    if (emojiModalSource === 'chat') {
      const currentUserName = profile?.name || profile?.displayName || welcomeUserName || 'You';
      const markerText = `[SVGA_EMOJI]:${emojiItem.id}`;
      shouldAutoScrollRef.current = true;
      setShowInputBar(false);
      setMessages(prev => [
        ...prev,
        {
          id: `local-emoji-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          userId: currentUId,
          user: currentUserName,
          text: markerText,
          svgaEmojiId: emojiItem.id,
          isMe: true,
          pending: true,
          time: Date.now(),
        },
      ]);
      try {
        await signalRService.sendMessage(currentUId, markerText);
      } catch (err) {
        console.log('SVGA emoji chat send error:', err);
      }
      return;
    }

    const myParticipant = participants.find(
      p => String(p.userId) === String(currentUId) && p.isSeated !== false
    );
    const mySeatNum = myParticipant?.seatNumber ?? (isRoomOwner && !hostMovedToGridSeat ? 0 : null);
    const localSrc = resolveSvgaSource(emojiItem.asset, emojiItem.assetName);

    if (mySeatNum !== null && mySeatNum !== undefined) {
      const dedupKey = `${currentUId}-${mySeatNum}-${String(emojiItem.id).toLowerCase()}`;
      seatEmojiDedupRef.current.set(dedupKey, Date.now());
      triggerSeatEmojiAnimation({
        seatNum: mySeatNum,
        userId: currentUId,
        source: localSrc,
      });

      const rId = Number(displayRoom?.id || activeRoomId || 0);
      if (rId && signalRService.isConnected()) {
        try {
          await signalRService.sendSeatEmoji(rId, currentUId, mySeatNum, emojiItem.id);
        } catch (err) {
          console.log('SendSeatEmoji error:', err);
        }
      }
    } else {
      triggerSeatEmojiAnimation({
        seatNum: null,
        userId: currentUId,
        source: localSrc,
      });
    }
  };

  /** Opens Figma Report or Blacklist (Tips) sheet from Room Details popover without overlapping modals. */
  const handleOpenReportActionModal = (actionType) => {
    if (!roomReportMenu) return;
    const target = {
      type: roomReportMenu.type,
      name: roomReportMenu.name,
      id: roomReportMenu.id,
      action: actionType,
    };
    setRoomReportMenu(null);
    setShowRoomDetailsModal(false);
    setReportTargetInfo(target);
    if (actionType === 'blacklist') {
      setTimeout(() => setShowBlacklistModal(true), 160);
      return;
    }
    setSelectedReportReason('');
    setSelectedReportScene('');
    setReportPhotoUris([]);
    setReportVideoUris([]);
    setTimeout(() => setShowReportModal(true), 160);
  };

  const handleSendGift = async () => {
    if (sendingGift) return;
    const chosenGift = GIFT_CATALOG.find(g => String(g.id) === String(selectedGiftId)) || GIFT_CATALOG[0];
    if (!chosenGift) return;

    const senderUId = Number(userId || profile?.id || 1006);
    const rId = displayRoom?.id || activeRoomId;
    const isSenderSeated =
      isUserSeated ||
      Boolean(hostParticipant && isRoomOwner) ||
      participants.some(
        (p) =>
          String(p?.userId) === String(senderUId) &&
          p?.isSeated !== false &&
          p?.seatNumber !== null &&
          p?.seatNumber !== undefined
      );

    if (onMicGiftEnabled && !isSenderSeated) {
      Alert.alert(
        'On Mic Gift Enabled',
        'Only seated users can send gifts right now. Take a mic seat first!'
      );
      return;
    }

    const firstOtherRec = activeGiftRecipients.find(
      (r) => r?.userId && Number(r.userId) !== senderUId
    );
    const fallbackTarget =
      giftTargetUser?.userId &&
      activeGiftRecipients.some((r) => String(r?.userId) === String(giftTargetUser.userId))
        ? giftTargetUser
        : firstOtherRec || activeGiftRecipients[0] || null;

    const allRoomRecipientIds = giftSendToAll
      ? Array.from(
          new Set(activeGiftRecipients.map((r) => Number(r?.userId)).filter(Boolean))
        ).filter((id) => id && id !== senderUId)
      : [];

    const validSelectedIds = selectedGiftRecipientIds
      .map(Number)
      .filter((id) => id && activeGiftRecipients.some((r) => Number(r.userId) === id));

    const receiverIdsList = giftSendToAll
      ? (allRoomRecipientIds.length > 0
          ? allRoomRecipientIds
          : (fallbackTarget?.userId ? [Number(fallbackTarget.userId)] : []))
      : Array.from(
          new Set(
            validSelectedIds.length > 0
              ? validSelectedIds
              : (fallbackTarget?.userId ? [Number(fallbackTarget.userId)] : [])
          )
        );

    if (receiverIdsList.length === 0) {
      Alert.alert(
        onMicGiftEnabled ? 'No Seated Receiver' : 'No Receiver in Room',
        onMicGiftEnabled
          ? 'No user is currently sitting on a seat or hot seat to receive a gift.'
          : 'No live participant is currently in this room to receive a gift.'
      );
      return;
    }

    const totalCost = chosenGift.price * selectedGiftQty * receiverIdsList.length;
    if (userCoinBalance < totalCost) {
      Alert.alert('Coins Insufficient', `You need ${totalCost} coins to send this gift.`);
      return;
    }

    const payload =
      receiverIdsList.length > 1
        ? {
            senderId: senderUId,
            receiverIds: receiverIdsList,
            giftId: Number(chosenGift.id),
            quantity: Number(selectedGiftQty),
          }
        : {
            senderId: senderUId,
            receiverId: receiverIdsList[0],
            giftId: Number(chosenGift.id),
            quantity: Number(selectedGiftQty),
          };

    setSendingGift(true);
    try {
      const res = await apiService.post(`api/Room/${rId}/gift/send`, payload);
      setUserCoinBalance((prev) => Math.max(0, prev - totalCost));
      fetchWalletBalance();
      setShowGiftModal(false);

      const giftSvgaSource = resolveGiftSvgaSource(chosenGift);
      const remoteGiftSvgaUrl = resolveImageUrl(chosenGift?.svgaUrl);
      const giftFallbackSvgaSource =
        giftSvgaSource && remoteGiftSvgaUrl && giftSvgaSource !== remoteGiftSvgaUrl
          ? remoteGiftSvgaUrl
          : null;
      const giftIconUrl = chosenGift.iconUrl || null;
      const now = Date.now();
      const responseRow = Array.isArray(res?.data) ? res.data[0] : res?.data;
      if (responseRow?.roomTotalCoins !== undefined && responseRow?.roomTotalCoins !== null) {
        setRoomTotalCoins(Number(responseRow.roomTotalCoins));
      }
      apiService
        .post('api/UserLevel/add-exp', {
          userId: Number(senderUId),
          expGained: Math.max(10, Number(selectedGiftQty) * 10),
          sourceType: 'GiftSend',
          referenceId: String(rId),
          description: `Sent ${chosenGift.name} in room`,
          isChatRoomTask: true,
        })
        .catch(() => {});

      // Play full-stage gift SVGA immediately for sender (deduped against SignalR echo)
      if (giftSvgaSource) {
        const animKey = `${senderUId}-${chosenGift.id}`;
        const lastAnim = giftAnimDedupRef.current.get(animKey);
        if (!lastAnim || now - lastAnim > 1500) {
          giftAnimDedupRef.current.set(animKey, now);
          const nextAnim = {
            source: giftSvgaSource,
            fallbackSource: giftFallbackSvgaSource,
            name: chosenGift.name,
            key: `${now}-local`,
          };
          setActiveGiftSvga((curr) => {
            if (!curr) return nextAnim;
            giftQueueRef.current.push(nextAnim);
            return curr;
          });
        }
      }

      // Fallback local chat message render if SignalR is disconnected or didn't echo within 500ms
      setTimeout(() => {
        receiverIdsList.forEach((recId, idx) => {
          const dedupKey = `${senderUId}-${recId}-${chosenGift.id}-${selectedGiftQty}`;
          const alreadyHandled = giftDedupRef.current.get(dedupKey);
          if (alreadyHandled && Date.now() - alreadyHandled < 4000) {
            return;
          }
          giftDedupRef.current.set(dedupKey, Date.now());

          const matchedSeated = seatedGiftRecipients.find((r) => String(r?.userId) === String(recId));
          const matchedParticipant = participants.find((p) => String(p?.userId) === String(recId));
          const recName =
            String(recId) === String(hostId)
              ? (hostName || displayRoom?.creatorName || 'Host')
              : (matchedSeated?.userName || matchedParticipant?.userName || fallbackTarget?.userName || 'User');

          shouldAutoScrollRef.current = true;
          setMessages((prev) => [
            ...prev,
            {
              id: `local-gift-${now}-${idx}`,
              userId: senderUId,
              user: profile?.name || profile?.displayName || welcomeUserName || 'You',
              text: `Send ${recName}`,
              isGift: true,
              giftId: chosenGift.id,
              giftReceiver: recName,
              giftQty: selectedGiftQty,
              giftName: chosenGift.name,
              giftIconUrl,
              giftSvgaSource,
              isMe: true,
              time: now,
            },
          ]);
        });
      }, signalRService.isConnected() ? 500 : 0);
    } catch (err) {
      const errMsg = err?.response?.data?.message || err?.message || 'Failed to send gift.';
      Alert.alert('Gift Failed', errMsg);
    } finally {
      setSendingGift(false);
    }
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
    if (lockChatEnabled && !isRoomOwner) {
      Alert.alert('Chat Locked', 'Only the room owner can send messages in this room.');
      return;
    }
    let localMsgId = null;
    try {
      const result = await launchImageLibrary({ mediaType: 'photo', quality: 0.8 });
      if (result.didCancel || !result.assets || result.assets.length === 0) return;
      const asset = result.assets[0];
      if (!asset?.uri) return;

      const currentUserName = profile?.name || profile?.displayName || "You";
      const currentUserId = userId || profile?.id || 1006;
      const rId = Number(displayRoom?.id || activeRoomId || 0);
      localMsgId = `img-${Date.now()}`;

      const photoMsg = {
        id: localMsgId,
        userId: currentUserId,
        user: currentUserName,
        text: 'Shared a photo',
        imageUri: asset.uri,
        isMe: true,
        pending: true,
        time: Date.now(),
      };
      shouldAutoScrollRef.current = true;
      setMessages(prev => [...prev, photoMsg]);
      setShowInputBar(false);

      const ext = (asset.fileName || asset.uri || '').split('.').pop()?.split('?')[0]?.toLowerCase();
      const safeExt = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp'].includes(ext) ? ext : 'jpg';
      const fileName = asset.fileName || `chat_${Date.now()}.${safeExt}`;
      const mimeType =
        asset.type ||
        (safeExt === 'png'
          ? 'image/png'
          : safeExt === 'webp'
          ? 'image/webp'
          : safeExt === 'gif'
          ? 'image/gif'
          : safeExt === 'bmp'
          ? 'image/bmp'
          : 'image/jpeg');

      const formData = new FormData();
      formData.append('file', {
        uri: asset.uri,
        type: mimeType,
        name: fileName,
      });
      formData.append('roomId', String(rId));

      const uploadRes = await apiService.post('api/Room/upload-chat-media', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 30000,
      });
      const rawMediaUrl =
        uploadRes?.data?.mediaUrl ||
        uploadRes?.mediaUrl ||
        uploadRes?.data?.url ||
        uploadRes?.url;
      const uploadedImageUrl = resolveImageUrl(rawMediaUrl);

      if (!uploadedImageUrl) {
        throw new Error('Server did not return mediaUrl');
      }

      setMessages(prev =>
        prev.map(m =>
          m.id === localMsgId
            ? { ...m, imageUri: uploadedImageUrl, uploadedImageUrl, pending: true }
            : m
        )
      );

      try {
        await signalRService.sendMessage(currentUserId, `[PHOTO]:${uploadedImageUrl}`);
      } catch (e) {
        console.log('SignalR photo broadcast error:', e);
      }
      if (rId) {
        apiService
          .post(`api/Room/${rId}/message`, {
            userId: Number(currentUserId),
            text: 'Shared a photo',
            mediaUrl: uploadedImageUrl,
          })
          .catch(() => {});
      }
    } catch (err) {
      console.log('Pick/upload image error:', err);
      if (localMsgId) {
        setMessages(prev => prev.filter(m => m.id !== localMsgId));
      }
      const errMsg = err?.response?.data?.message || err?.message || 'Failed to upload image.';
      Alert.alert('Image Upload Failed', errMsg);
    }
  };

  // Send Chat Message with Lock Chat + Sensitive Words Enforcement, Optimistic UI & SignalR Broadcast
  const handleSend = async () => {
    const textToSend = inputText.trim();
    if (!textToSend) return;

    if (lockChatEnabled && !isRoomOwner) {
      Alert.alert('Chat Locked', 'Only the room owner can send chat messages right now.');
      Keyboard.dismiss();
      setShowInputBar(false);
      return;
    }

    if (containsSensitiveWord(textToSend)) {
      Alert.alert('Blocked Message', 'Your message contains a sensitive word and cannot be sent.');
      return;
    }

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

    shouldAutoScrollRef.current = true;
    setMessages(prev => [...prev, optimisticMessage]);
    setInputText('');
    Keyboard.dismiss();
    setShowInputBar(false);
    setSending(true);

    try {
      // 2. Persist via Room message API first so server-side sensitive word / lock rules validate before SignalR broadcast
      const rId = displayRoom?.id || activeRoomId;
      let persistedServerId = null;
      if (rId) {
        const msgRes = await apiService.post(`api/Room/${rId}/message`, {
          userId: Number(currentUserId),
          text: textToSend,
          mediaUrl: '',
        });
        persistedServerId =
          msgRes?.data?.id ?? msgRes?.data?.messageId ?? msgRes?.id ?? null;
        if (persistedServerId != null) {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === localId ? { ...m, serverId: persistedServerId } : m
            )
          );
        }
      }
      await signalRService.sendMessage(currentUserId, textToSend);
    } catch (err) {
      console.error("Msg Send Failed:", err);
      const status = err?.response?.status;
      const errMsg = err?.response?.data?.message || err?.message || '';
      if (status === 400 || /sensitive|lock|owner/i.test(errMsg)) {
        setMessages((prev) => prev.filter((m) => m.id !== localId));
        Alert.alert('Message Blocked', errMsg || 'Your message could not be sent.');
      }
    } finally {
      setSending(false);
    }
  };




  // Toggle Mic (Mute/Unmute)
  const toggleMic = async () => {
    hasManuallyToggledMicRef.current = true;
    const newMutedState = !isMuted;
    setIsMuted(newMutedState);
    isMutedRef.current = newMutedState;
    const effUid = userId || profile?.id || 1006;
    setParticipants((prev) =>
      prev.map((p) => (String(p?.userId) === String(effUid) ? { ...p, isMuted: newMutedState } : p))
    );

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

  // Compute exact keyboard offset across Android edge-to-edge (API 35+) and adjustResize devices
  const layoutShrink =
    Platform.OS === 'android' &&
    keyboardHeight > 0 &&
    baseRootHeightRef.current > 0 &&
    rootHeight > 0
      ? Math.max(0, baseRootHeightRef.current - rootHeight)
      : 0;
  const androidKeyboardOffset =
    Platform.OS === 'android' && keyboardHeight > 0
      ? Math.max(0, keyboardHeight + insets.bottom - layoutShrink)
      : 0;

  return (
    <ImageBackground
      source={activeRoomBackgroundSource}
      style={styles.container}
      resizeMode="cover"
      onLayout={(e) => {
        const h = e.nativeEvent.layout.height;
        setRootHeight(h);
        if (keyboardHeight === 0) {
          baseRootHeightRef.current = h;
        }
      }}
    >
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={{ flex: 1 }}
        >
          {isNetworkOffline && (
            <View
              style={{
                backgroundColor: 'rgba(239, 68, 68, 0.92)',
                paddingVertical: 4,
                paddingHorizontal: 12,
                alignItems: 'center',
              }}
            >
              <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '600' }}>
                Internet disconnected — auto exiting room on reconnect...
              </Text>
            </View>
          )}

          {/* 1. TOP HEADER */}
          <View style={styles.header}>
            <View style={styles.hostBadgeContainer}>
              {/* Clickable Header Name and Image -> Opens Room Details Popup */}
              <TouchableOpacity
                style={styles.hostHeaderClickable}
                activeOpacity={0.8}
                onPress={() => {
                  setRoomDetailsTab('details');
                  setShowRoomDetailsModal(true);
                }}
              >
                {/* Header Pill: Room Image & Room Title (Figma Node 44:250) */}
                <View style={styles.hostAvatarWrap}>
                  <Image
                    source={roomAvatarSource}
                    style={styles.hostAvatar}
                    resizeMode="cover"
                  />
                </View>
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
            {/* Top Left: Room Popularity / Contribution Trophy Badge -> Opens Contribution List Modal (Figma Node 82:457) */}
            <TouchableOpacity
              style={styles.trophyBadge}
              activeOpacity={0.8}
              onPress={() => setShowContributionModal(true)}
            >
              <Image source={iconTrophyImg} style={styles.trophyIcon} />
              <Text style={styles.trophyText}>
                {roomTotalCoins !== null
                  ? String(roomTotalCoins)
                  : displayRoom?.totalCoins != null
                  ? String(displayRoom.totalCoins)
                  : '0'}
              </Text>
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
                  Owner Seat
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
                  {renderSeatEmojiOverlay(0)}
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
                        {renderSeatEmojiOverlay(seatNum)}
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
              {/* Live Chat Stream + Scrollable Welcome Notice Cards */}
              <View style={styles.chatMessagesWrapper}>
                <FlatList
                  ref={chatListRef}
                  data={messages}
                  keyExtractor={(item, index) => (item?.id ? item.id.toString() : String(index))}
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={styles.chatFlatListContent}
                  scrollEventThrottle={100}
                  onScroll={(e) => {
                    const { layoutMeasurement, contentOffset, contentSize } = e.nativeEvent;
                    shouldAutoScrollRef.current =
                      layoutMeasurement.height + contentOffset.y >= contentSize.height - 40;
                  }}
                  onContentSizeChange={() => {
                    if (shouldAutoScrollRef.current && messages.length > 0) {
                      chatListRef.current?.scrollToEnd({ animated: true });
                    }
                  }}
                  ListHeaderComponent={
                    <View style={styles.welcomeCardsGroup}>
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
                    </View>
                  }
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
                      const rawImgSource = item.imageUri || item.imageUrl || item.image || item.mediaUrl;
                      const imageSource = typeof rawImgSource === 'string' ? resolveImageUrl(rawImgSource) : rawImgSource;
                      const hasImage = Boolean(imageSource);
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
                              (() => {
                                const matchedGift =
                                  !item.giftSvgaSource && (item.giftId || item.giftName)
                                    ? findMatchedGift(
                                        { giftId: item.giftId, giftName: item.giftName },
                                        GIFT_CATALOG
                                      )
                                    : null;
                                const giftPillSvga =
                                  item.giftSvgaSource || resolveGiftSvgaSource(matchedGift);
                                const giftPillIconUrl =
                                  item.giftIconUrl || matchedGift?.iconUrl || null;
                                const hasCustomIconImg =
                                  giftPillIconUrl &&
                                  !String(giftPillIconUrl).toLowerCase().includes('privilege.png');
                                return (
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
                                    {giftPillSvga ? (
                                      <View style={styles.figmaGiftIconWrap} pointerEvents="none">
                                        <SvgaPlayer
                                          key={`gift-pill-svga-${item.id}`}
                                          source={giftPillSvga}
                                          style={styles.figmaGiftCupIcon}
                                          loops={0}
                                          autoPlay={true}
                                          align="center"
                                          clearsAfterStop={false}
                                        />
                                      </View>
                                    ) : (
                                      <Image
                                        source={
                                          hasCustomIconImg || giftPillIconUrl
                                            ? { uri: giftPillIconUrl }
                                            : giftBoxImg
                                        }
                                        style={styles.figmaGiftCupIcon}
                                        resizeMode="contain"
                                      />
                                    )}
                                  </LinearGradient>
                                );
                              })()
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
                            ) : item.svgaEmojiId || (trimmedText.startsWith('[SVGA_EMOJI]:')) ? (
                              (() => {
                                const eId = item.svgaEmojiId || trimmedText.replace('[SVGA_EMOJI]:', '').trim();
                                const foundEmoji = SVGA_EMOJI_CATALOG.find(e => String(e.id) === String(eId));
                                if (!foundEmoji) return null;
                                return (
                                  <View style={styles.chatSvgaEmojiWrap} pointerEvents="none">
                                    <SvgaPlayer
                                      key={`chat-svga-${item.id || foundEmoji.id}`}
                                      source={resolveSvgaSource(foundEmoji.asset, foundEmoji.assetName)}
                                      style={styles.chatSvgaEmojiPlayer}
                                      loops={0}
                                      autoPlay={true}
                                      align="center"
                                      clearsAfterStop={false}
                                    />
                                  </View>
                                );
                              })()
                            ) : (
                              <Text style={styles.figmaChatBodyText}>{item.text}</Text>
                            )}
                          </View>
                        </View>
                      );
                    }}
                  />
                </View>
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
                  bottom: (androidKeyboardOffset > 0 ? androidKeyboardOffset : 0) + rh(58),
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
            <View
              style={[
                styles.figmaInputDock,
                androidKeyboardOffset > 0 && { marginBottom: androidKeyboardOffset },
              ]}
            >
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

                {/* Right Icons inside Pill: Emoji Popup and Gallery */}
                <View style={styles.figmaPillRightIcons}>
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => {
                      Keyboard.dismiss();
                      setEmojiModalSource('chat');
                      setTimeout(() => setShowEmojiModal(true), 80);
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
            <View
              style={[
                styles.bottomBar,
                { paddingBottom: Math.max(insets.bottom, Platform.OS === 'ios' ? 24 : 12) },
              ]}
            >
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
                    onPress={() => {
                      setEmojiModalSource('seat');
                      setShowEmojiModal(true);
                    }}
                  >
                    <Image
                      source={iconEmojiYellowImg}
                      style={{ width: 22, height: 22 }}
                      resizeMode="contain"
                    />
                  </TouchableOpacity>
                )}

                {/* Hand Wave Button (Figma -> Opens Application User Modal 103:478) */}
                <TouchableOpacity
                  style={styles.circleBtn}
                  activeOpacity={0.7}
                  onPress={() => setShowApplicationUserModal(true)}
                >
                  <Image
                    source={iconHandWaveImg}
                    style={{ width: 22, height: 22 }}
                    resizeMode="contain"
                  />
                </TouchableOpacity>

                {/* Message / Chat Toggle Button */}
                <TouchableOpacity
                  style={[
                    styles.circleBtn,
                    showInputBar && styles.activeCircleBtn,
                    lockChatEnabled && !isRoomOwner && { opacity: 0.45 },
                  ]}
                  activeOpacity={0.7}
                  onPress={() => {
                    if (lockChatEnabled && !isRoomOwner) {
                      Alert.alert('Chat Locked', 'Only the room owner can send chat messages right now.');
                      return;
                    }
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

                {/* Direct Message / Mail Button -> Opens Messages Center Modal (Figma Nodes 81:456 / 81:634 / 81:698 / 81:715 / 81:732 / 94:478 / 94:523) */}
                <TouchableOpacity
                  style={styles.circleBtn}
                  activeOpacity={0.7}
                  onPress={() => setShowMessagesModal(true)}
                >
                  <Image
                    source={iconMailSendImg}
                    style={{ width: 18, height: 18, tintColor: '#FFFFFF' }}
                    resizeMode="contain"
                  />
                  {unreadPrivateCount > 0 ? (
                    <View
                      style={{
                        position: 'absolute',
                        top: -3,
                        right: -3,
                        minWidth: 16,
                        height: 16,
                        borderRadius: 8,
                        backgroundColor: '#FF3B30',
                        paddingHorizontal: 4,
                        justifyContent: 'center',
                        alignItems: 'center',
                      }}
                    >
                      <Text style={{ color: '#FFFFFF', fontSize: 9, fontWeight: '700' }}>
                        {unreadPrivateCount > 99 ? '99+' : unreadPrivateCount}
                      </Text>
                    </View>
                  ) : null}
                </TouchableOpacity>
              </View>

              {/* Right Group: Translucent Pill with Glowing Gift + Grid Menu */}
              <View style={styles.rightPill}>
                {/* Gift Button */}
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => {
                    const senderUId = Number(userId || profile?.id || 1006);
                    const firstOtherRec = activeGiftRecipients.find(
                      (r) => r?.userId && Number(r.userId) !== senderUId
                    );
                    const initialTarget = firstOtherRec || activeGiftRecipients[0] || null;
                    setGiftTargetUser(initialTarget);
                    setShowGiftModal(true);
                  }}
                >
                  <Image
                    source={giftBoxImg}
                    style={{ width: 36, height: 34 }}
                    resizeMode="contain"
                  />
                </TouchableOpacity>

                {/* 4-Grid Menu Button -> Opens Room Tools Modal (Figma Node 86:478) */}
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => setShowRoomToolsModal(true)}
                >
                  <SvgXml xml={MENU_GRID_SVG} width={24} height={24} />
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* GAME MODAL (Figma 101:483) */}
          <GamesModal
            visible={showGameModal}
            onClose={() => setShowGameModal(false)}
          />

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

                          <TouchableOpacity style={styles.exitOptionBtn} onPress={() => handleExitRoom(false)}>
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

          {/* Exiting / Deleting Room Loading Overlay */}
          <Modal
            transparent={true}
            visible={isExitingRoomLoading}
            animationType="fade"
            statusBarTranslucent={true}
            onRequestClose={() => {}}
          >
            <View style={styles.exitLoadingOverlay}>
              <View style={styles.exitLoadingCard}>
                <ActivityIndicator size="large" color="#C50D82" />
                <Text style={styles.exitLoadingText}>{exitingLoaderText}</Text>
              </View>
            </View>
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
                    const avatarUrl =
                      resolveImageUrl(item.userAvatar) ||
                      (item.id ? freshAvatarsMap[String(item.id)] : null) ||
                      null;
                    return (
                      <View style={styles.inviteUserCard}>
                        <View style={styles.inviteUserLeft}>
                          <Image
                            source={avatarUrl ? { uri: avatarUrl } : hostAvatarSample}
                            style={styles.inviteUserAvatar}
                            resizeMode="cover"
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

          {/* MESSAGES & NOTIFICATIONS MODAL (Figma Nodes 81:456, 81:634, 81:698, 81:715, 81:732, 94:478, 94:523) */}
          <MessagesCenterModal
            visible={showMessagesModal}
            onClose={() => setShowMessagesModal(false)}
            currentUserId={userId || profile?.id}
            friendsList={friendsList}
            friendRequestsList={friendRequestsList}
            loadingFriends={loadingFriends}
            onApproveFriendRequest={handleApproveFriendRequest}
            onDeclineFriendRequest={handleDeclineFriendRequest}
            onRefreshRequests={fetchFriendsAndRequests}
            onRemoveFriend={handleRemoveFriend}
            onUnreadCountChange={setUnreadPrivateCount}
            resolveImageUrl={resolveImageUrl}
            navigation={navigation}
          />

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
                {(() => {
                  const modalUid = String(selectedUserModal?.user?.userId || hostId || '');
                  const modalMeta = modalUid ? userMetaMap[modalUid] : null;
                  return (
                    <>
                      <View style={styles.figmaProfileMetaRow}>
                        <Text style={styles.figmaProfileIdText}>
                          ID :{selectedUserModal?.user?.userId || hostId || '125325'}
                        </Text>
                        <View style={styles.figmaMetaFollowers}>
                          <SvgXml xml={USER_ICON_SVG} width={10} height={12} />
                          <Text style={styles.figmaMetaStatText}>{modalMeta?.followers ?? 0}</Text>
                        </View>
                        <View style={styles.figmaMetaCountry}>
                          <Image source={iconFlagIndiaImg} style={styles.figmaCountryFlag} />
                          <Text style={styles.figmaMetaStatText}>{modalMeta?.countryName || 'India'}</Text>
                        </View>
                      </View>

                      {/* Badges Row: SVIP, LV., IL., Squad.1, Family */}
                      <View style={styles.figmaProfileBadgesRow}>
                        <Image source={badgeSvip9Img} style={styles.figmaSvipBadge} resizeMode="contain" />
                        
                        <LinearGradient
                          colors={['#FF458B', '#FF7EBC']}
                          style={styles.figmaBadgePill}
                        >
                          <Text style={styles.figmaBadgeText}>LV.{modalMeta?.level ?? 1}</Text>
                        </LinearGradient>

                        <View style={[styles.figmaBadgePill, { backgroundColor: '#9D5EEC' }]}>
                          <Text style={styles.figmaBadgeText}>IL.{modalMeta?.il ?? 1}</Text>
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
                    </>
                  );
                })()}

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
                        const targetId = selectedUserModal?.user?.userId || selectedUserModal?.user?.id || hostId;
                        const targetName = selectedUserModal?.user?.userName || 'user';
                        const isAlreadyFriend = friendsList.some(f => String(f.id) === String(targetId));
                        if (isAlreadyFriend) {
                          handleRemoveFriend(targetId, targetName);
                          return;
                        }
                        const incomingReq = friendRequestsList.find(r => String(r.userId) === String(targetId));
                        if (incomingReq?.requestId || incomingReq?.id) {
                          handleApproveFriendRequest(incomingReq.requestId ?? incomingReq.id, targetName);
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
                          {(() => {
                            const tid = String(selectedUserModal?.user?.userId || selectedUserModal?.user?.id || hostId || '');
                            if (friendsList.some(f => String(f.id) === tid)) return 'Unfriend';
                            if (friendRequestsList.some(r => String(r.userId) === tid)) return 'Accept Request';
                            if (sentFriendRequestIds.has(tid)) return 'Requested';
                            return 'Add Friends';
                          })()}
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

          {/* GIFT MODAL (Figma Node 66:367) */}
          <Modal
            transparent={true}
            visible={showGiftModal}
            animationType="slide"
            onRequestClose={() => {
              setShowGiftQtyDropdown(false);
              setShowGiftModal(false);
            }}
          >
            <View style={styles.settingsModalOverlay}>
              <TouchableOpacity
                style={{ flex: 1 }}
                activeOpacity={1}
                onPress={() => {
                  setShowGiftQtyDropdown(false);
                  setShowGiftModal(false);
                }}
              />
              <View style={styles.giftModalContainer}>
                {/* Header: Centered "Gifts" + Hairline Divider */}
                <Text style={styles.giftModalTitle}>Gifts</Text>
                <View style={styles.giftHairlineDivider} />

                {/* Recipient "To" Row + Avatars + "All" Dropdown Pill */}
                <View style={styles.giftToRow}>
                  <Text style={styles.giftToLabel}>To</Text>
                  <ScrollView
                    horizontal
                    style={{ flex: 1 }}
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.giftRecipientsScroll}
                    scrollEventThrottle={16}
                    onLayout={(e) => {
                      const w = e.nativeEvent.layout.width;
                      setToScrollMetrics((prev) =>
                        Math.abs(prev.containerWidth - w) > 1 ? { ...prev, containerWidth: w } : prev
                      );
                    }}
                    onContentSizeChange={(cw) => {
                      setToScrollMetrics((prev) =>
                        Math.abs(prev.contentWidth - cw) > 1 ? { ...prev, contentWidth: cw } : prev
                      );
                    }}
                    onScroll={(e) => {
                      const x = e.nativeEvent.contentOffset.x;
                      setToScrollMetrics((prev) => ({ ...prev, scrollX: x }));
                    }}
                  >
                    {(() => {
                      const recipients = activeGiftRecipients;
                      if (recipients.length === 0) {
                        return (
                          <Text style={styles.giftNoSeatedText}>
                            {onMicGiftEnabled ? 'No user on seat' : 'No user in room'}
                          </Text>
                        );
                      }
                      const targetIsSeated =
                        giftTargetUser?.userId &&
                        recipients.some((r) => String(r.userId) === String(giftTargetUser.userId));
                      const fallbackId = Number(
                        (targetIsSeated ? giftTargetUser.userId : recipients[0]?.userId) || 0
                      );
                      const validSelectedIds = selectedGiftRecipientIds.filter((id) =>
                        recipients.some((r) => String(r.userId) === String(id))
                      );
                      const activeIds =
                        validSelectedIds.length > 0
                          ? validSelectedIds
                          : (fallbackId ? [fallbackId] : []);
                      return recipients.map((rec) => {
                        const recIdNum = Number(rec.userId);
                        const isRecSelected =
                          giftSendToAll || activeIds.some((id) => String(id) === String(recIdNum));
                        const recSource = rec.avatar ? { uri: rec.avatar } : hostAvatarSample;
                        return (
                          <TouchableOpacity
                            key={`gift-rec-${rec.userId}`}
                            activeOpacity={0.8}
                            onPress={() => {
                              if (giftSendToAll) {
                                setGiftSendToAll(false);
                                setSelectedGiftRecipientIds([recIdNum]);
                                setGiftTargetUser({ userId: rec.userId, userName: rec.userName });
                                return;
                              }
                              setSelectedGiftRecipientIds((prev) => {
                                const validPrev = prev.filter((id) =>
                                  recipients.some((r) => String(r.userId) === String(id))
                                );
                                const base = validPrev.length > 0 ? validPrev : (fallbackId ? [fallbackId] : []);
                                const exists = base.some((id) => String(id) === String(recIdNum));
                                if (exists) {
                                  const next = base.filter((id) => String(id) !== String(recIdNum));
                                  return next.length > 0 ? next : base;
                                }
                                return [...base, recIdNum];
                              });
                            }}
                            style={[
                              styles.giftRecAvatarWrap,
                              isRecSelected && styles.giftRecAvatarSelected,
                            ]}
                          >
                            <Image source={recSource} style={styles.giftRecAvatar} />
                          </TouchableOpacity>
                        );
                      });
                    })()}
                  </ScrollView>

                  <TouchableOpacity
                    style={[styles.giftAllPill, giftSendToAll && styles.giftAllPillActive]}
                    activeOpacity={0.8}
                    onPress={() => setGiftSendToAll(prev => !prev)}
                  >
                    <Text style={styles.giftAllPillText}>All</Text>
                    <Svg width={rw(10)} height={rh(5)} viewBox="0 0 10 5">
                      <Polygon points="0,0 10,0 5,5" fill="#FFFFFF" />
                    </Svg>
                  </TouchableOpacity>
                </View>

                {/* Divider under To row with dynamic cyan scroll indicator (shown only when scrollable) */}
                <View style={styles.giftToDividerTrack}>
                  {(() => {
                    const { containerWidth, contentWidth, scrollX } = toScrollMetrics;
                    if (containerWidth <= 0 || contentWidth <= containerWidth + 2) return null;
                    const thumbPct = Math.max(25, Math.min(85, (containerWidth / contentWidth) * 100));
                    const maxScroll = contentWidth - containerWidth;
                    const progress = maxScroll > 0 ? Math.min(1, Math.max(0, scrollX / maxScroll)) : 0;
                    const leftPct = progress * (100 - thumbPct);
                    return (
                      <View
                        style={[
                          styles.giftToDividerAccent,
                          { width: `${thumbPct}%`, left: `${leftPct}%` },
                        ]}
                      />
                    );
                  })()}
                </View>

                {/* Category Tabs + Backpack Icon */}
                <View style={styles.giftTabsRow}>
                  <View style={styles.giftTabsLeft}>
                    {['Gift', 'Aristocracy', 'Exclusive', 'Customer'].map((tab) => {
                      const isTabActive = activeGiftTab === tab;
                      return (
                        <TouchableOpacity
                          key={`gift-tab-${tab}`}
                          activeOpacity={0.75}
                          onPress={() => setActiveGiftTab(tab)}
                        >
                          <Text
                            style={[
                              styles.giftTabText,
                              isTabActive && styles.giftTabTextActive,
                            ]}
                          >
                            {tab}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                  <TouchableOpacity
                    activeOpacity={0.75}
                    onPress={() => Alert.alert('Backpack', 'Your backpack gifts will appear here.')}
                  >
                    <Image
                      source={giftBackpackIconImg}
                      style={styles.giftBackpackIcon}
                      resizeMode="contain"
                    />
                  </TouchableOpacity>
                </View>

                {/* 4-Column Gift Cards Area */}
                <ScrollView
                  style={styles.giftGridScroll}
                  contentContainerStyle={styles.giftGridFourCol}
                  showsVerticalScrollIndicator={false}
                >
                  {/* Top Up Benefits Slot */}
                  <TouchableOpacity
                    style={styles.giftFigmaCard}
                    activeOpacity={0.8}
                    onPress={() => {
                      setShowGiftModal(false);
                      navigation.navigate('CoinScreen');
                    }}
                  >
                    <Image
                      source={giftTopUpBenefitsImg}
                      style={styles.giftFigmaArt}
                      resizeMode="contain"
                    />
                    <Text style={styles.giftFigmaLabel} numberOfLines={2}>
                      Top Up Benefits
                    </Text>
                  </TouchableOpacity>

                  {/* Active Dynamic SVGA Gifts from api/Gift/list */}
                  {showGiftModal &&
                    GIFT_CATALOG.map((g) => {
                      const isSelected = String(selectedGiftId) === String(g.id);
                      const svgaSource = resolveGiftSvgaSource(g);
                      return (
                        <TouchableOpacity
                          key={`gift-${g.id}`}
                          style={[
                            styles.giftFigmaCard,
                            isSelected && styles.giftFigmaCardSelected,
                          ]}
                          activeOpacity={0.8}
                          onPress={() => setSelectedGiftId(g.id)}
                        >
                          <View style={styles.giftSvgaWrap} pointerEvents="none">
                            {svgaSource ? (
                              <SvgaPlayer
                                source={svgaSource}
                                style={styles.giftSvgaPreview}
                                loops={0}
                                autoPlay={true}
                                align="center"
                                clearsAfterStop={false}
                              />
                            ) : g.iconUrl ? (
                              <Image
                                source={{ uri: g.iconUrl }}
                                style={styles.giftSvgaPreview}
                                resizeMode="contain"
                              />
                            ) : null}
                          </View>
                          <Text style={styles.giftFigmaLabel} numberOfLines={1}>
                            {g.name}
                          </Text>
                          <View style={styles.giftPriceRow}>
                            <View style={styles.giftCoinSmallWrap}>
                              <Image
                                source={giftGoldCoinImg}
                                style={styles.giftCoinSmallImg}
                                resizeMode="contain"
                              />
                            </View>
                            <Text style={styles.giftPriceText}>{g.price}</Text>
                          </View>
                        </TouchableOpacity>
                      );
                    })}
                </ScrollView>

                {/* Bottom Divider + Balance & Split Send Pill */}
                <View style={styles.giftHairlineDivider} />
                <View style={styles.giftFooterRow}>
                  <View style={styles.giftBalanceRow}>
                    <View style={styles.giftCoinLargeWrap}>
                      <Image
                        source={giftGoldCoinImg}
                        style={styles.giftCoinLargeImg}
                        resizeMode="contain"
                      />
                    </View>
                    <Text style={styles.giftBalanceValue}>{userCoinBalance}</Text>
                  </View>

                  <View style={styles.giftSendGroupWrap}>
                    {showGiftQtyDropdown && (
                      <View style={styles.giftQtyPopover}>
                        {[1, 5, 10, 99].map((qty) => (
                          <TouchableOpacity
                            key={`qty-${qty}`}
                            style={[
                              styles.giftQtyPopItem,
                              selectedGiftQty === qty && styles.giftQtyPopItemActive,
                            ]}
                            onPress={() => {
                              setSelectedGiftQty(qty);
                              setShowGiftQtyDropdown(false);
                            }}
                          >
                            <Text
                              style={[
                                styles.giftQtyPopText,
                                selectedGiftQty === qty && { color: '#000000' },
                              ]}
                            >
                              {qty}
                            </Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    )}

                    <View style={styles.giftSplitPill}>
                      <TouchableOpacity
                        style={styles.giftQtySelectPart}
                        activeOpacity={0.8}
                        onPress={() => setShowGiftQtyDropdown(prev => !prev)}
                      >
                        <Text style={styles.giftQtySelectText}>{selectedGiftQty}</Text>
                        <Svg width={rw(10)} height={rh(5)} viewBox="0 0 10 5">
                          <Polygon points="0,0 10,0 5,5" fill="#FFFFFF" />
                        </Svg>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.giftSendYellowPart, sendingGift && { opacity: 0.6 }]}
                        activeOpacity={0.85}
                        disabled={sendingGift}
                        onPress={() => {
                          setShowGiftQtyDropdown(false);
                          handleSendGift();
                        }}
                      >
                        <Text style={styles.giftSendBlackText}>{sendingGift ? '...' : 'Send'}</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              </View>
            </View>
          </Modal>

          {/* ROOM EMOJI POPUP MODAL (Figma Node 64:344) */}
          <Modal
            transparent={true}
            visible={showEmojiModal}
            animationType="slide"
            onRequestClose={() => setShowEmojiModal(false)}
          >
            <View style={styles.settingsModalOverlay}>
              <TouchableOpacity
                style={{ flex: 1 }}
                activeOpacity={1}
                onPress={() => setShowEmojiModal(false)}
              />
              <View style={[styles.emojiModalContainer, { paddingBottom: Math.max(insets.bottom, rh(20)) }]}>
                <Text style={styles.emojiModalTitle}>Emojis</Text>
                {showEmojiModal && (
                  <FlatList
                    data={SVGA_EMOJI_CATALOG}
                    numColumns={4}
                    keyExtractor={(item) => `emoji-svga-${item.id}`}
                    style={styles.emojiGridList}
                    contentContainerStyle={styles.emojiGridContent}
                    columnWrapperStyle={styles.emojiGridRow}
                    showsVerticalScrollIndicator={false}
                    initialNumToRender={16}
                    maxToRenderPerBatch={8}
                    renderItem={({ item: em }) => (
                      <TouchableOpacity
                        style={styles.emojiSvgaCard}
                        activeOpacity={0.75}
                        onPress={() => handleSelectEmojiSvga(em)}
                      >
                        <View style={styles.emojiSvgaWrap} pointerEvents="none">
                          <SvgaPlayer
                            source={resolveSvgaSource(em.asset, em.assetName)}
                            style={styles.emojiSvgaPreview}
                            loops={0}
                            autoPlay={true}
                            align="center"
                            clearsAfterStop={false}
                          />
                        </View>
                      </TouchableOpacity>
                    )}
                  />
                )}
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

          {/* ROOM DETAILS & OWNER ROOM SETTINGS + 7 SUB-VIEWS (Figma Nodes 112:518, 112:604, 113:1702, 112:772, 112:847, 112:790, 112:1027, 112:1081, 112:1100) */}
          <Modal
            visible={showRoomDetailsModal}
            transparent={true}
            animationType="slide"
            onRequestClose={() => {
              setRoomReportMenu(null);
              if (
                ['editRoom', 'sensitiveWords', 'superMic', 'superEffect', 'seatLimit', 'themes', 'music', 'admin'].includes(
                  roomDetailsTab
                )
              ) {
                setRoomDetailsTab('settings');
              } else {
                setShowRoomDetailsModal(false);
              }
            }}
          >
            <View style={styles.roomDetailsOverlay}>
              <TouchableOpacity
                style={styles.roomDetailsBackdrop}
                activeOpacity={1}
                onPress={() => {
                  setRoomReportMenu(null);
                  setShowRoomDetailsModal(false);
                }}
              />

              <View
                style={[
                  styles.roomDetailsSheet,
                  {
                    height: Math.min(
                      roomDetailsTab === 'music'
                        ? rh(706)
                        : roomDetailsTab === 'admin'
                        ? rh(682)
                        : roomDetailsTab === 'editRoom'
                        ? rh(668)
                        : roomDetailsTab === 'superMic'
                        ? rh(189) + insets.bottom
                        : ['sensitiveWords', 'superEffect', 'seatLimit', 'themes'].includes(roomDetailsTab)
                        ? rh(456)
                        : roomDetailsTab === 'settings' && isRoomOwner
                        ? rh(611)
                        : rh(583),
                      height - Math.max(insets.top, 8)
                    ),
                  },
                  roomDetailsTab === 'music' && {
                    backgroundColor: '#000000',
                    borderTopLeftRadius: rs(16),
                    borderTopRightRadius: rs(16),
                    borderWidth: 0,
                    paddingTop: rh(17),
                  },
                ]}
              >
                {/* Header Row: Shown only for Room Details & Main Room Settings tabs */}
                {(roomDetailsTab === 'details' || roomDetailsTab === 'settings' || !isRoomOwner) && (
                  <View style={styles.roomDetailsHeader}>
                    <View style={styles.roomDetailsTabsRow}>
                      <TouchableOpacity
                        activeOpacity={0.75}
                        onPress={() => setRoomDetailsTab('details')}
                      >
                        <Text
                          style={
                            roomDetailsTab === 'details' || !isRoomOwner
                              ? styles.roomDetailsTabActive
                              : styles.roomDetailsTabInactive
                          }
                        >
                          Room Details
                        </Text>
                      </TouchableOpacity>

                      {isRoomOwner && (
                        <TouchableOpacity
                          activeOpacity={0.75}
                          onPress={() => {
                            setRoomReportMenu(null);
                            setRoomDetailsTab('settings');
                          }}
                        >
                          <Text
                            style={
                              roomDetailsTab === 'settings'
                                ? styles.roomSettingsTabActive
                                : styles.roomSettingsTabInactive
                            }
                          >
                            Room Settings
                          </Text>
                        </TouchableOpacity>
                      )}
                    </View>

                    {(roomDetailsTab === 'details' || !isRoomOwner) && (
                      <TouchableOpacity
                        style={styles.roomDetailsReportBtn}
                        activeOpacity={0.7}
                        onPress={(e) => {
                          const py = e?.nativeEvent?.pageY || height * 0.25;
                          setRoomReportMenu({
                            type: 'room',
                            name: displayRoom?.title || 'this room',
                            id: displayRoom?.id || activeRoomId,
                            top: Math.min(Math.max(py + rh(12), rh(120)), height - rh(175)),
                          });
                        }}
                      >
                        <Image
                          source={iconWarningCrisisImg}
                          style={styles.warningCrisisIcon}
                          resizeMode="contain"
                        />
                      </TouchableOpacity>
                    )}
                  </View>
                )}

                {roomDetailsTab === 'editRoom' && isRoomOwner ? (
                  <EditRoomFigmaView
                    onBack={() => setRoomDetailsTab('settings')}
                    bottomInset={insets.bottom}
                    roomTitle={editRoomTitle}
                    onChangeRoomTitle={setEditRoomTitle}
                    roomNotice={editRoomNotice}
                    onChangeRoomNotice={setEditRoomNotice}
                    roomWelcome={editRoomWelcome}
                    onChangeRoomWelcome={setEditRoomWelcome}
                    roomTypeLabel={
                      Number(editRoomTypeId) === 2
                        ? 'Video'
                        : Number(editRoomTypeId) === 3
                        ? 'Mic Grab'
                        : Number(editRoomTypeId) === 4
                        ? 'Music'
                        : 'Chat'
                    }
                    onCycleRoomType={() =>
                      setEditRoomTypeId((prev) => (prev >= 4 ? 1 : prev + 1))
                    }
                    pickedImageUri={editRoomPickedUri}
                    onPickPhoto={handlePickEditRoomPhoto}
                    onSave={handleSaveEditRoomFigma}
                    saving={savingRoomSettings}
                  />
                ) : roomDetailsTab === 'sensitiveWords' && isRoomOwner ? (
                  <SensitiveWordsFigmaView
                    onBack={() => setRoomDetailsTab('settings')}
                    bottomInset={insets.bottom}
                    wordInput={sensitiveWordInput}
                    onChangeWordInput={setSensitiveWordInput}
                    sensitiveWords={sensitiveWordsList}
                    maxWords={maxSensitiveWords}
                    savingWord={savingSensitiveWord}
                    onRemoveWord={handleRemoveSensitiveWord}
                    onSave={handleSaveSensitiveWord}
                  />
                ) : roomDetailsTab === 'superMic' && isRoomOwner ? (
                  <SuperMicFigmaView
                    onBack={() => setRoomDetailsTab('settings')}
                    bottomInset={insets.bottom}
                    superMic={superMicEnabled}
                    deluxeSuperMic={deluxeSuperMicEnabled}
                    onToggleSuperMic={() =>
                      handleToggleRoomSwitch('superMic', !superMicEnabled, setSuperMicEnabled)
                    }
                    onToggleDeluxeSuperMic={() =>
                      handleToggleRoomSwitch(
                        'deluxeSuperMic',
                        !deluxeSuperMicEnabled,
                        setDeluxeSuperMicEnabled
                      )
                    }
                  />
                ) : roomDetailsTab === 'superEffect' && isRoomOwner ? (
                  <SuperEffectFigmaView
                    onBack={() => setRoomDetailsTab('settings')}
                    bottomInset={insets.bottom}
                    carEffects={carEffectsEnabled}
                    giftEffects={giftEffectsEnabled}
                    luckyBagPopup={luckyBagPopupEnabled}
                    roomCurtain={roomCurtainEnabled}
                    onToggleCarEffects={() =>
                      handleToggleRoomSwitch('carEffects', !carEffectsEnabled, setCarEffectsEnabled)
                    }
                    onToggleGiftEffects={() =>
                      handleToggleRoomSwitch(
                        'giftEffects',
                        !giftEffectsEnabled,
                        setGiftEffectsEnabled
                      )
                    }
                    onToggleLuckyBagPopup={() =>
                      handleToggleRoomSwitch(
                        'luckyBagPopup',
                        !luckyBagPopupEnabled,
                        setLuckyBagPopupEnabled
                      )
                    }
                    onToggleRoomCurtain={() =>
                      handleToggleRoomSwitch(
                        'roomCurtain',
                        !roomCurtainEnabled,
                        setRoomCurtainEnabled
                      )
                    }
                  />
                ) : roomDetailsTab === 'seatLimit' && isRoomOwner ? (
                  <SeatLimitFigmaView
                    onBack={() => setRoomDetailsTab('settings')}
                    bottomInset={insets.bottom}
                    selectedSeatLimit={Number(displayRoom?.maxSeats) === 12 ? 12 : 8}
                    onSelectSeatLimit={handleSelectSeatLimit}
                  />
                ) : roomDetailsTab === 'themes' && isRoomOwner ? (
                  <ThemesFigmaView
                    onBack={() => setRoomDetailsTab('settings')}
                    bottomInset={insets.bottom}
                    activeThemeTab={themeSubTab}
                    onChangeThemeTab={setThemeSubTab}
                    selectedThemeKey={selectedThemeKey}
                    customThemeUri={customThemeUri}
                    onPickCustomTheme={handlePickCustomRoomTheme}
                    onSelectTheme={(key) => {
                      setSelectedThemeKey(key);
                      setShowRoomDetailsModal(false);
                      handleUpdateRoomSettings({ roomTheme: key });
                    }}
                    selectedDecorationKey={selectedDecorationKey}
                    onSelectDecoration={(key) => {
                      setSelectedDecorationKey(key);
                    }}
                  />
                ) : roomDetailsTab === 'music' && isRoomOwner ? (
                  <MusicFigmaView
                    onBack={() => setRoomDetailsTab('settings')}
                    bottomInset={insets.bottom}
                    musicTab={musicTab}
                    onChangeMusicTab={setMusicTab}
                    searchQuery={musicSearchQuery}
                    onChangeSearchQuery={setMusicSearchQuery}
                    playlistSongs={playlistSongs}
                    localSongs={localMusicTracks}
                    activeSongId={activeSongId}
                    isPlaying={isMusicPlaying}
                    progressSeconds={musicProgressSec}
                    durationSeconds={playlistSongs.find((s) => s.id === activeSongId)?.durationSec || 186}
                    onScanLocalSongs={handleScanLocalSongs}
                    onToggleSongInPlaylist={handleToggleSongInPlaylist}
                    onPlaySong={handlePlaySong}
                    onTogglePlayPause={handleTogglePlayPause}
                    onPrevSong={handlePrevSong}
                    onNextSong={handleNextSong}
                    onVolumePress={handleMusicVolumePress}
                  />
                ) : roomDetailsTab === 'admin' && isRoomOwner ? (
                  <AdminPowerFigmaView
                    onBack={() => setRoomDetailsTab('settings')}
                    bottomInset={insets.bottom}
                    adminPowers={adminPowers}
                    onToggleAdminPower={handleToggleAdminPower}
                  />
                ) : roomDetailsTab === 'settings' && isRoomOwner ? (
                  <>
                    <View style={styles.roomSettingsHeaderDivider} />
                    <ScrollView
                      bounces={false}
                      showsVerticalScrollIndicator={false}
                      contentContainerStyle={[
                        styles.roomSettingsScrollContent,
                        { paddingBottom: Math.max(insets.bottom, rh(20)) },
                      ]}
                    >
                      <TouchableOpacity
                        style={styles.roomSettingsRow}
                        activeOpacity={0.75}
                        onPress={handleOpenEditRoomFigma}
                      >
                        <Text style={styles.roomSettingsRowLabel}>{'Edit  Room '}</Text>
                        <SvgXml xml={ROOM_SETTINGS_CHEVRON_SVG} width={rw(23.04)} height={rh(28.99)} />
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.roomSettingsRow}
                        activeOpacity={0.75}
                        onPress={() => handleToggleRoomSwitch('freeSeat', !freeSeatEnabled, setFreeSeatEnabled)}
                      >
                        <Text style={styles.roomSettingsRowLabel}>Free Seat</Text>
                        <View style={styles.roomSettingsToggleGroup}>
                          <Text style={styles.roomSettingsToggleStateText}>
                            {freeSeatEnabled ? 'On' : 'Off'}
                          </Text>
                          <SvgXml
                            xml={freeSeatEnabled ? ROOM_SETTINGS_SWITCH_ON_SVG : ROOM_SETTINGS_SWITCH_OFF_SVG}
                            width={rs(35)}
                            height={rs(35)}
                          />
                        </View>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.roomSettingsRow}
                        activeOpacity={0.75}
                        onPress={() => handleToggleRoomSwitch('lockChat', !lockChatEnabled, setLockChatEnabled)}
                      >
                        <Text style={styles.roomSettingsRowLabel}>Lock Chat</Text>
                        <View style={styles.roomSettingsToggleGroup}>
                          <Text style={styles.roomSettingsToggleStateText}>
                            {lockChatEnabled ? 'On' : 'Off'}
                          </Text>
                          <SvgXml
                            xml={lockChatEnabled ? ROOM_SETTINGS_SWITCH_ON_SVG : ROOM_SETTINGS_SWITCH_OFF_SVG}
                            width={rs(35)}
                            height={rs(35)}
                          />
                        </View>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.roomSettingsRow}
                        activeOpacity={0.75}
                        onPress={() => handleToggleRoomSwitch('ownerAdminChat', !ownerAdminChatEnabled, setOwnerAdminChatEnabled)}
                      >
                        <Text style={styles.roomSettingsRowLabel}>Owner Admin Chat</Text>
                        <View style={styles.roomSettingsToggleGroup}>
                          <Text style={styles.roomSettingsToggleStateText}>
                            {ownerAdminChatEnabled ? 'On' : 'Off'}
                          </Text>
                          <SvgXml
                            xml={ownerAdminChatEnabled ? ROOM_SETTINGS_SWITCH_ON_SVG : ROOM_SETTINGS_SWITCH_OFF_SVG}
                            width={rs(35)}
                            height={rs(35)}
                          />
                        </View>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.roomSettingsRow}
                        activeOpacity={0.75}
                        onPress={() => handleToggleRoomSwitch('onMicGift', !onMicGiftEnabled, setOnMicGiftEnabled)}
                      >
                        <Text style={styles.roomSettingsRowLabel}>On Mic Gift</Text>
                        <View style={styles.roomSettingsToggleGroup}>
                          <Text style={styles.roomSettingsToggleStateText}>
                            {onMicGiftEnabled ? 'On' : 'Off'}
                          </Text>
                          <SvgXml
                            xml={onMicGiftEnabled ? ROOM_SETTINGS_SWITCH_ON_SVG : ROOM_SETTINGS_SWITCH_OFF_SVG}
                            width={rs(35)}
                            height={rs(35)}
                          />
                        </View>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.roomSettingsRow}
                        activeOpacity={0.75}
                        onPress={() => setRoomDetailsTab('sensitiveWords')}
                      >
                        <Text style={styles.roomSettingsRowLabel}>Sensitivity Word Setting</Text>
                        <SvgXml xml={ROOM_SETTINGS_CHEVRON_SVG} width={rw(23.04)} height={rh(28.99)} />
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.roomSettingsRow}
                        activeOpacity={0.75}
                        onPress={() => setRoomDetailsTab('superMic')}
                      >
                        <Text style={styles.roomSettingsRowLabel}>Super MIc</Text>
                        <SvgXml xml={ROOM_SETTINGS_CHEVRON_SVG} width={rw(23.04)} height={rh(28.99)} />
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.roomSettingsRow}
                        activeOpacity={0.75}
                        onPress={() => setRoomDetailsTab('superEffect')}
                      >
                        <Text style={styles.roomSettingsRowLabel}>Super Effect Switch</Text>
                        <SvgXml xml={ROOM_SETTINGS_CHEVRON_SVG} width={rw(23.04)} height={rh(28.99)} />
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.roomSettingsRow}
                        activeOpacity={0.75}
                        onPress={() => setRoomDetailsTab('seatLimit')}
                      >
                        <Text style={styles.roomSettingsRowLabel}>Seat Limit</Text>
                        <SvgXml xml={ROOM_SETTINGS_CHEVRON_SVG} width={rw(23.04)} height={rh(28.99)} />
                      </TouchableOpacity>

                      <View style={styles.roomSettingsBottomDivider} />

                      {/* 5 Colored Quick Action Tiles (Figma 112:689..112:710) */}
                      <View style={styles.roomSettingsGridRow}>
                        <TouchableOpacity
                          style={styles.roomSettingsGridItem}
                          activeOpacity={0.8}
                          onPress={() => {
                            setMessages([]);
                            setShowRoomDetailsModal(false);
                          }}
                        >
                          <View style={[styles.roomSettingsGridBox, { backgroundColor: '#FD8AC1' }]}>
                            <Image source={iconClearScreenImg} style={styles.roomSettingsGridIcon} resizeMode="contain" />
                          </View>
                          <Text style={styles.roomSettingsGridLabel} numberOfLines={1}>Clear Screen</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.roomSettingsGridItem}
                          activeOpacity={0.8}
                          onPress={() => {
                            setThemeSubTab('theme');
                            setRoomDetailsTab('themes');
                          }}
                        >
                          <View style={[styles.roomSettingsGridBox, { backgroundColor: '#8B77E5' }]}>
                            <Image source={iconThemeImg} style={styles.roomSettingsGridIcon} resizeMode="contain" />
                          </View>
                          <Text style={styles.roomSettingsGridLabel} numberOfLines={1}>Theme</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.roomSettingsGridItem}
                          activeOpacity={0.8}
                          onPress={() => setRoomDetailsTab('music')}
                        >
                          <View style={[styles.roomSettingsGridBox, { backgroundColor: '#DF6868' }]}>
                            <Image source={iconMusicImg} style={styles.roomSettingsGridIcon} resizeMode="contain" />
                          </View>
                          <Text style={styles.roomSettingsGridLabel} numberOfLines={1}>Music</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.roomSettingsGridItem}
                          activeOpacity={0.8}
                          onPress={() => Alert.alert('Room Lock', 'Room password lock setting will be available soon.')}
                        >
                          <View style={[styles.roomSettingsGridBox, { backgroundColor: '#31C974' }]}>
                            <Image source={iconLockImg} style={styles.roomSettingsGridIcon} resizeMode="contain" />
                          </View>
                          <Text style={styles.roomSettingsGridLabel} numberOfLines={1}>Lock</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.roomSettingsGridItem}
                          activeOpacity={0.8}
                          onPress={() => setRoomDetailsTab('admin')}
                        >
                          <View style={[styles.roomSettingsGridBox, { backgroundColor: '#D9E662' }]}>
                            <Image source={iconAdminImg} style={styles.roomSettingsGridIcon} resizeMode="contain" />
                          </View>
                          <Text style={styles.roomSettingsGridLabel} numberOfLines={1}>Admin</Text>
                        </TouchableOpacity>
                      </View>
                    </ScrollView>
                  </>
                ) : (
                  <>
                    {/* Room Details Card (Room Image, Room Name, Room ID, Verified Seal - Figma 112:533) */}
                    <View style={styles.hostDetailsCard}>
                      <View style={styles.hostDetailsCardLeft}>
                        <Image
                          source={roomAvatarSource}
                          style={styles.hostDetailsAvatar}
                          resizeMode="cover"
                        />
                        <View style={styles.hostDetailsInfo}>
                          <Text style={styles.hostDetailsName} numberOfLines={1}>
                            {displayRoom?.title || displayRoom?.name || 'Live Room'}
                          </Text>
                          <Text style={styles.hostDetailsId}>
                            ID :{displayRoom?.id || activeRoomId || '125325'}
                          </Text>
                        </View>
                      </View>

                      <Image
                        source={verifiedBadgeImg}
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
                    const uidStr = item.userId ? String(item.userId) : '';
                    const isSelfItem = uidStr && String(userId || profile?.id) === uidStr;
                    const uMeta = uidStr ? userMetaMap[uidStr] : null;
                    const userAvatarSrc =
                      (isSelfItem ? myFreshProfileAvatar : null) ||
                      (uidStr ? freshAvatarsMap[uidStr] : null) ||
                      resolveImageUrl(item.userAvatar);
                    const displayItemName =
                      (isSelfItem ? (profile?.displayName || profile?.name) : null) ||
                      uMeta?.displayName ||
                      item.userName ||
                      'User';
                    const itemSvip =
                      (isSelfItem ? (profile?.svip?.levelCode || profile?.svip?.levelName) : null) ||
                      uMeta?.svip ||
                      'SVIP';
                    const itemLevel =
                      (isSelfItem ? (profile?.level?.levelNumber || profile?.levelNumber) : null) ||
                      uMeta?.level ||
                      56;
                    const itemIL =
                      (isSelfItem ? (profile?.influenceLevel || profile?.il) : null) ||
                      uMeta?.il ||
                      25;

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
                            {/* Row 1: Name + Gender Icon + India Flag */}
                            <View style={styles.userItemNameRow}>
                              <Text style={styles.userItemName} numberOfLines={1}>
                                {displayItemName}
                              </Text>
                              <Image
                                source={roomUserGenderMaleImg}
                                style={styles.userItemGenderIcon}
                                resizeMode="contain"
                              />
                              <Image
                                source={roomUserFlagIndiaImg}
                                style={styles.userItemFlagIcon}
                                resizeMode="cover"
                              />
                            </View>

                            {/* Row 2: SVIP, Lv., IL., Blue Wolf Medal */}
                            <View style={styles.userItemBadgesRow}>
                              <LinearGradient
                                colors={['#18CF67', '#60E7A0']}
                                start={{ x: 0, y: 0.5 }}
                                end={{ x: 1, y: 0.5 }}
                                style={styles.roomUserBadgePill}
                              >
                                <SvgXml xml={CHAT_SVIP_ICON_SVG} width={rs(7.6)} height={rs(7.6)} />
                                <Text style={styles.roomUserBadgeText} numberOfLines={1}>
                                  {itemSvip}
                                </Text>
                              </LinearGradient>

                              <LinearGradient
                                colors={['#07A4E2', '#53CFFF']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                                style={styles.roomUserBadgePill}
                              >
                                <SvgXml xml={CHAT_BARS_LEVEL_SVG} width={rs(7.6)} height={rs(7.6)} />
                                <Text style={styles.roomUserBadgeText} numberOfLines={1}>
                                  Lv. {itemLevel}
                                </Text>
                              </LinearGradient>

                              <LinearGradient
                                colors={['#E95605', '#EDBF00']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0.2 }}
                                style={styles.roomUserBadgePill}
                              >
                                <SvgXml xml={CHAT_MONEY_BAG_IL_SVG} width={rs(9.1)} height={rs(9.1)} />
                                <Text style={styles.roomUserBadgeText} numberOfLines={1}>
                                  IL.{itemIL}
                                </Text>
                              </LinearGradient>

                              <Image
                                source={roomUserWolfMedalImg}
                                style={styles.roomUserWolfIcon}
                                resizeMode="contain"
                              />
                            </View>
                          </View>
                        </View>

                        <TouchableOpacity
                          activeOpacity={0.7}
                          onPress={(e) => {
                            const py = e?.nativeEvent?.pageY || height * 0.55;
                            setRoomReportMenu({
                              type: 'user',
                              name: item.userName || 'User',
                              id: item.userId,
                              top: Math.min(Math.max(py + rh(10), rh(140)), height - rh(175)),
                            });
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
                  </>
                )}
              </View>

              {/* FIGMA NODE 71:459 - ROOM DETAILS REPORT ACTION POPOVER */}
              {roomReportMenu && (
                <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
                  <TouchableOpacity
                    style={StyleSheet.absoluteFill}
                    activeOpacity={1}
                    onPress={() => setRoomReportMenu(null)}
                  />
                  <View style={[styles.figmaReportPopover, { top: roomReportMenu.top }]}>
                    <TouchableOpacity
                      style={styles.figmaReportMenuItem}
                      activeOpacity={0.75}
                      onPress={() => handleOpenReportActionModal('report')}
                    >
                      <Text style={styles.figmaReportMenuText}>Report</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.figmaReportMenuItem}
                      activeOpacity={0.75}
                      onPress={() => handleOpenReportActionModal('blacklist')}
                    >
                      <Text style={styles.figmaReportMenuText}>Add to blacklist</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.figmaReportMenuItem}
                      activeOpacity={0.75}
                      onPress={() => setRoomReportMenu(null)}
                    >
                      <Text style={styles.figmaReportMenuText}>Cancel</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </View>
          </Modal>

          {/* FIGMA NODE 71:467 - REPORT DETAILS BOTTOM SHEET MODAL */}
          <Modal
            visible={showReportModal}
            transparent={true}
            animationType="slide"
            onRequestClose={() => setShowReportModal(false)}
          >
            <View style={styles.roomDetailsOverlay}>
              <TouchableOpacity
                style={styles.roomDetailsBackdrop}
                activeOpacity={1}
                onPress={() => setShowReportModal(false)}
              />
              <View style={styles.figmaReportModalSheet}>
                <Text style={styles.figmaReportModalTitle}>Report</Text>

                <ScrollView
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={styles.figmaReportScrollContent}
                >
                  {/* Section 1: Reason */}
                  <View style={styles.figmaReportSectionBlock}>
                    <Text style={styles.figmaReportSectionLabel}>Reason</Text>
                    <View style={styles.figmaReportPurpleBox}>
                      {[
                        ['Harassment', 'Malicious insult'],
                        ['Porn', 'Swindle'],
                        ['Ads', 'Violence blood'],
                      ].map((pair, rIdx) => (
                        <View key={`report-reason-row-${rIdx}`} style={styles.figmaReportReasonRow}>
                          {pair.map((reason) => {
                            const isActive = selectedReportReason === reason;
                            return (
                              <TouchableOpacity
                                key={`reason-${reason}`}
                                style={[
                                  styles.figmaReportChipCenter,
                                  isActive && styles.figmaReportChipActive,
                                ]}
                                activeOpacity={0.8}
                                onPress={() => setSelectedReportReason(reason)}
                              >
                                <Text style={styles.figmaReportChipText} numberOfLines={1}>
                                  {reason}
                                </Text>
                              </TouchableOpacity>
                            );
                          })}
                        </View>
                      ))}
                    </View>
                  </View>

                  {/* Section 2: Scene */}
                  <View style={styles.figmaReportSectionBlock}>
                    <Text style={styles.figmaReportSectionLabel}>Scene</Text>
                    <View style={styles.figmaReportPurpleBox}>
                      {[
                        'Avtar',
                        'Room Cover',
                        'Public Profile',
                        'In Chat',
                        'Nickname',
                        'Room Name',
                        'Moment reply',
                        'Moment Topic',
                        'Personal cover',
                      ].map((scene) => {
                        const isActive = selectedReportScene === scene;
                        return (
                          <TouchableOpacity
                            key={`scene-${scene}`}
                            style={[
                              styles.figmaReportSceneRow,
                              isActive && styles.figmaReportChipActive,
                            ]}
                            activeOpacity={0.8}
                            onPress={() => setSelectedReportScene(scene)}
                          >
                            <Text style={styles.figmaReportChipText} numberOfLines={1}>
                              {scene}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>

                  {/* Section 3: Reason (Support 4 prctum) */}
                  <View style={styles.figmaReportSectionBlock}>
                    <View style={styles.figmaReportLabelSubRow}>
                      <Text style={styles.figmaReportSectionLabel}>Reason</Text>
                      <Text style={styles.figmaReportSubHint}>(Support 4 prctum)</Text>
                    </View>
                    <View style={styles.figmaReportUploadBox}>
                      <TouchableOpacity
                        style={styles.figmaReportUploadInner}
                        activeOpacity={0.8}
                        onPress={async () => {
                          try {
                            const res = await launchImageLibrary({
                              mediaType: 'photo',
                              selectionLimit: 4,
                            });
                            if (!res?.didCancel && Array.isArray(res?.assets)) {
                              setReportPhotoUris(
                                res.assets.slice(0, 4).map(a => a.uri).filter(Boolean)
                              );
                            }
                          } catch (err) {
                            console.log('Report photo pick error:', err);
                          }
                        }}
                      >
                        {reportPhotoUris.length > 0 ? (
                          <Text style={styles.figmaReportUploadCount}>
                            {reportPhotoUris.length} photo(s) selected
                          </Text>
                        ) : (
                          <View style={{ transform: [{ rotate: '44.66deg' }] }}>
                            <SvgXml xml={REPORT_PLUS_SVG} width={rs(15)} height={rs(15)} />
                          </View>
                        )}
                      </TouchableOpacity>
                    </View>
                  </View>

                  {/* Section 4: Video evidence (Support 3segment) */}
                  <View style={styles.figmaReportSectionBlock}>
                    <View style={styles.figmaReportLabelSubRow}>
                      <Text style={styles.figmaReportSectionLabel}>Video evidence</Text>
                      <Text style={styles.figmaReportSubHint}>(Support 3segment)</Text>
                    </View>
                    <View style={styles.figmaReportUploadBox}>
                      <TouchableOpacity
                        style={styles.figmaReportUploadInner}
                        activeOpacity={0.8}
                        onPress={async () => {
                          try {
                            const res = await launchImageLibrary({
                              mediaType: 'video',
                              selectionLimit: 3,
                            });
                            if (!res?.didCancel && Array.isArray(res?.assets)) {
                              setReportVideoUris(
                                res.assets.slice(0, 3).map(a => a.uri).filter(Boolean)
                              );
                            }
                          } catch (err) {
                            console.log('Report video pick error:', err);
                          }
                        }}
                      >
                        {reportVideoUris.length > 0 ? (
                          <Text style={styles.figmaReportUploadCount}>
                            {reportVideoUris.length} video(s) selected
                          </Text>
                        ) : (
                          <View style={{ transform: [{ rotate: '44.66deg' }] }}>
                            <SvgXml xml={REPORT_PLUS_SVG} width={rs(15)} height={rs(15)} />
                          </View>
                        )}
                      </TouchableOpacity>
                    </View>
                  </View>
                </ScrollView>

                {/* Footer Action Row: Cancel & Gradient Report */}
                <View style={styles.figmaReportFooterRow}>
                  <TouchableOpacity
                    style={styles.figmaReportCancelBtn}
                    activeOpacity={0.8}
                    onPress={() => setShowReportModal(false)}
                  >
                    <Text style={styles.figmaReportFooterBtnText}>Cancel</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.figmaReportSubmitBtnWrap}
                    activeOpacity={0.85}
                    onPress={() => {
                      const targetLabel = reportTargetInfo?.name || 'target';
                      const reasonLabel = selectedReportReason || 'General';
                      const sceneLabel = selectedReportScene || 'Room';
                      const isBlacklist = reportTargetInfo?.action === 'blacklist';
                      setShowReportModal(false);
                      Alert.alert(
                        isBlacklist ? 'Added to Blacklist' : 'Reported',
                        isBlacklist
                          ? `${targetLabel} added to blacklist (${reasonLabel} - ${sceneLabel}).`
                          : `Report submitted for ${targetLabel} (${reasonLabel} - ${sceneLabel}).`
                      );
                    }}
                  >
                    <LinearGradient
                      colors={['#F6625F', '#8952D3']}
                      start={{ x: 0, y: 0.5 }}
                      end={{ x: 1, y: 0.5 }}
                      style={styles.figmaReportSubmitGradient}
                    >
                      <Text style={styles.figmaReportFooterBtnText}>Report</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>

          {/* FIGMA NODE 71:550 - ADD TO BLACKLIST ("Tips") MODAL */}
          <Modal
            visible={showBlacklistModal}
            transparent={true}
            animationType="slide"
            onRequestClose={() => setShowBlacklistModal(false)}
          >
            <View style={styles.roomDetailsOverlay}>
              <TouchableOpacity
                style={styles.roomDetailsBackdrop}
                activeOpacity={1}
                onPress={() => setShowBlacklistModal(false)}
              />
              <View style={styles.figmaTipsSheet}>
                {/* Header: Back Arrow on Left + Centered "Tips" */}
                <View style={styles.figmaTipsHeaderRow}>
                  <TouchableOpacity
                    style={styles.figmaTipsBackBtn}
                    activeOpacity={0.75}
                    onPress={() => setShowBlacklistModal(false)}
                  >
                    <SvgXml xml={TIPS_BACK_ARROW_SVG} width={rs(40)} height={rs(40)} />
                  </TouchableOpacity>
                  <Text style={styles.figmaTipsTitle}>Tips</Text>
                  <View style={styles.figmaTipsHeaderSpacer} />
                </View>

                <View style={styles.figmaTipsDivider} />

                <Text style={styles.figmaTipsBodyText}>
                  if you block someone, you will unfriend unfollow and remove them as a close friend thay will no longer be able to
                </Text>

                <View style={styles.figmaTipsDivider} />

                <View style={styles.figmaTipsRulesList}>
                  <Text style={styles.figmaTipsBodyText}>1.Follow you</Text>
                  <Text style={styles.figmaTipsBodyText}>2.Add you as a friend</Text>
                  <Text style={styles.figmaTipsBodyText}>3.enter your room via your profile</Text>
                  <Text style={styles.figmaTipsBodyText}>4.Like or comment on your posts</Text>
                </View>

                {/* Footer Row: Cancel & Confirm */}
                <View style={styles.figmaReportFooterRow}>
                  <TouchableOpacity
                    style={styles.figmaReportCancelBtn}
                    activeOpacity={0.8}
                    onPress={() => setShowBlacklistModal(false)}
                  >
                    <Text style={styles.figmaReportFooterBtnText}>Cancel</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.figmaReportSubmitBtnWrap}
                    activeOpacity={0.85}
                    onPress={async () => {
                      const targetName = reportTargetInfo?.name || 'User';
                      const rId = displayRoom?.id || activeRoomId;
                      const ownerIdVal = Number(userId || profile?.id || 1006);
                      setShowBlacklistModal(false);
                      if (rId && reportTargetInfo?.id && reportTargetInfo?.type === 'user') {
                        try {
                          const res = await apiService.post(`api/Room/${rId}/block`, {
                            ownerId: ownerIdVal,
                            userId: Number(reportTargetInfo.id),
                          });
                          fetchRoomDetails();
                          Alert.alert('Added to Blacklist', res?.message || `${targetName} has been blocked from this room.`);
                          return;
                        } catch (err) {
                          Alert.alert('Blacklist Error', err?.response?.data?.message || 'Failed to block user.');
                          return;
                        }
                      }
                      Alert.alert('Added to Blacklist', `${targetName} has been added to your blacklist.`);
                    }}
                  >
                    <LinearGradient
                      colors={['#F6625F', '#8952D3']}
                      start={{ x: 0, y: 0.5 }}
                      end={{ x: 1, y: 0.5 }}
                      style={styles.figmaReportSubmitGradient}
                    >
                      <Text style={styles.figmaReportFooterBtnText}>Confirm</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>

          {/* BLOCKED USERS LIST MODAL (GET /api/Room/{roomId}/blocked-users & DELETE /block/{userId}) */}
          <Modal
            visible={showBlockedUsersModal}
            transparent={true}
            animationType="slide"
            onRequestClose={() => setShowBlockedUsersModal(false)}
          >
            <View style={styles.roomDetailsOverlay}>
              <TouchableOpacity
                style={styles.roomDetailsBackdrop}
                activeOpacity={1}
                onPress={() => setShowBlockedUsersModal(false)}
              />
              <View style={styles.figmaTipsSheet}>
                <View style={styles.figmaTipsHeaderRow}>
                  <TouchableOpacity
                    style={styles.figmaTipsBackBtn}
                    activeOpacity={0.75}
                    onPress={() => setShowBlockedUsersModal(false)}
                  >
                    <SvgXml xml={TIPS_BACK_ARROW_SVG} width={rs(40)} height={rs(40)} />
                  </TouchableOpacity>
                  <Text style={styles.figmaTipsTitle}>Blacklist</Text>
                  <View style={styles.figmaTipsHeaderSpacer} />
                </View>

                <View style={styles.figmaTipsDivider} />

                {loadingBlockedUsers ? (
                  <ActivityIndicator size="small" color="#F6625F" style={{ marginVertical: rh(30) }} />
                ) : blockedUsersList.length === 0 ? (
                  <Text style={[styles.figmaTipsBodyText, { textAlign: 'center', marginVertical: rh(32) }]}>
                    No blocked users in this room.
                  </Text>
                ) : (
                  <ScrollView style={{ maxHeight: rh(320), marginTop: rh(10) }}>
                    {blockedUsersList.map((u, idx) => {
                      const bUid = u.userId ?? u.id;
                      const bName = u.userName || u.displayName || `User ${bUid}`;
                      return (
                        <View
                          key={`blk-${bUid || idx}`}
                          style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            paddingVertical: rh(10),
                            borderBottomWidth: 1,
                            borderBottomColor: 'rgba(255,255,255,0.08)',
                          }}
                        >
                          <Text style={{ color: '#FFFFFF', fontSize: rf(14), fontFamily: 'Inter-Medium' }}>
                            {bName}
                          </Text>
                          <TouchableOpacity
                            style={{
                              paddingHorizontal: rw(12),
                              paddingVertical: rh(6),
                              borderRadius: rs(12),
                              backgroundColor: 'rgba(246, 98, 95, 0.2)',
                              borderWidth: 1,
                              borderColor: '#F6625F',
                            }}
                            onPress={() => handleUnblockUser(bUid, bName)}
                          >
                            <Text style={{ color: '#F6625F', fontSize: rf(12), fontFamily: 'Inter-SemiBold' }}>
                              Unblock
                            </Text>
                          </TouchableOpacity>
                        </View>
                      );
                    })}
                  </ScrollView>
                )}
              </View>
            </View>
          </Modal>

          <ContributionListModal
            visible={showContributionModal}
            roomId={displayRoom?.id || activeRoomId}
            navigation={navigation}
            onTotalCoinsUpdated={(sum) => setRoomTotalCoins(sum)}
            onClose={() => setShowContributionModal(false)}
          />

          <RoomToolsModal
            visible={showRoomToolsModal}
            onClose={() => setShowRoomToolsModal(false)}
            navigation={navigation}
            onBlacklistPress={() => setShowBlockedUsersModal(true)}
          />

          <ApplicationUserModal
            visible={showApplicationUserModal}
            onClose={() => setShowApplicationUserModal(false)}
            onApply={handleWave}
          />
        </KeyboardAvoidingView>
      </SafeAreaView>

      {/* FULL-STAGE SVGA GIFT ANIMATION OVERLAY */}
      {activeGiftSvga && (
        <View style={styles.giftSvgaOverlay} pointerEvents="none" collapsable={false}>
          <SvgaPlayer
            key={`active-gift-${activeGiftSvga.key}`}
            source={activeGiftSvga.source}
            style={styles.giftSvgaPlayerFull}
            loops={1}
            autoPlay={true}
            align="center"
            clearsAfterStop={true}
            onFinished={advanceGiftAnimation}
            onError={() => {
              setActiveGiftSvga((curr) => {
                if (curr?.fallbackSource && curr.source !== curr.fallbackSource) {
                  return {
                    ...curr,
                    source: curr.fallbackSource,
                    fallbackSource: null,
                    key: `${curr.key}-fb`,
                  };
                }
                return giftQueueRef.current.length > 0 ? giftQueueRef.current.shift() : null;
              });
            }}
          />
        </View>
      )}

      {/* CENTER FALLBACK SVGA EMOJI OVERLAY (when not mapped to a seat) */}
      {renderSeatEmojiOverlay('center', styles.giftSvgaOverlay, styles.centerEmojiSvgaPlayer)}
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
    backgroundColor: 'rgba(42, 35, 35, 0.81)',
    borderTopLeftRadius: 0,
    borderBottomLeftRadius: 0,
    borderTopRightRadius: rs(50),
    borderBottomRightRadius: rs(50),
    paddingLeft: rw(12),
    paddingRight: rw(4),
    paddingVertical: rh(4),
    height: rh(48),
    maxWidth: width - 96,
  },
  hostHeaderClickable: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
  },
  hostAvatarWrap: {
    width: rs(35.4),
    height: rs(35),
    borderRadius: rs(6),
    overflow: 'hidden',
  },
  hostAvatar: {
    width: '100%',
    height: '100%',
    borderRadius: rs(6),
    resizeMode: 'cover',
  },
  hostTextCol: {
    marginLeft: rw(9),
    marginRight: rw(6),
    justifyContent: 'center',
    gap: rh(4),
    flexShrink: 1,
  },
  hostTitle: {
    color: '#FFFFFF',
    ...figmaText('Poppins', '500', 12, 14.4),
    maxWidth: rw(95),
  },
  hostIdRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  hostIdText: {
    color: '#FFFFFF',
    ...figmaText('Poppins', '400', 12, 14.4),
    flexShrink: 0,
  },
  idDivider: {
    width: 0.6,
    height: rh(13.7),
    backgroundColor: 'rgba(217, 217, 217, 0.15)',
    marginHorizontal: rw(5),
  },
  userCountRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  userCountText: {
    color: '#FFFFFF',
    marginLeft: rw(3),
    ...figmaText('Poppins', '500', 12, 14.4),
  },
  headerWolfBadge: {
    width: rs(34),
    height: rs(34),
    marginLeft: rw(6),
    marginRight: rw(4),
    resizeMode: 'contain',
  },
  followCircle: {
    width: rs(40),
    height: rs(40),
    justifyContent: 'center',
    alignItems: 'center',
  },
  followBtnImg: {
    width: rs(40),
    height: rs(40),
    resizeMode: 'contain',
  },
  followedCircle: {
    width: rs(38),
    height: rs(38),
    borderRadius: rs(19),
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
    paddingHorizontal: rw(12),
    marginTop: rh(8),
    marginBottom: rh(14),
    position: 'relative',
  },
  chatFlatListContent: {
    paddingTop: rh(4),
    paddingBottom: rh(6),
  },
  chatLeftContent: {
    flex: 1,
    width: '100%',
    paddingRight: rw(62),
  },
  noticeCard: {
    backgroundColor: 'rgba(42, 35, 35, 0.63)',
    borderRadius: rs(6),
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    padding: rs(10),
    marginBottom: rh(6),
    maxWidth: rw(260),
    alignSelf: 'flex-start',
  },
  noticeText: {
    color: '#FFFFFF',
    ...figmaText('Poppins', '400', 10, 15),
  },
  welcomeCard: {
    backgroundColor: 'rgba(42, 35, 35, 0.63)',
    borderRadius: rs(6),
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    paddingHorizontal: rw(12),
    paddingVertical: rh(8),
    alignSelf: 'flex-start',
    marginBottom: rh(4),
    maxWidth: rw(220),
  },
  welcomeCardText: {
    color: '#FFFFFF',
    ...figmaText('Poppins', '400', 10),
  },
  welcomeHighlight: {
    color: '#FFD700',
    fontFamily: 'Poppins-Bold',
  },
  welcomeCardsGroup: {
    marginBottom: rh(4),
  },
  chatMessagesWrapper: {
    flex: 1,
    width: '100%',
    overflow: 'hidden',
  },
  figmaChatItemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: rw(8),
    marginBottom: rh(10),
    width: '100%',
  },
  figmaChatAvatarWrap: {
    width: rs(24),
    height: rs(24),
    borderRadius: rs(12),
    backgroundColor: '#C4C4C4',
    position: 'relative',
    marginTop: rh(2),
  },
  figmaChatAvatar: {
    width: rs(24),
    height: rs(24),
    borderRadius: rs(12),
    resizeMode: 'cover',
  },
  figmaChatOnlineDot: {
    position: 'absolute',
    width: rs(9),
    height: rs(9),
    borderRadius: rs(4.5),
    backgroundColor: '#18CF67',
    borderWidth: 1.2,
    borderColor: '#120B0B',
    right: -2,
    bottom: -1,
  },
  figmaChatContentCol: {
    flex: 1,
    gap: rh(4),
  },
  figmaChatHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: rw(4),
  },
  figmaChatUserName: {
    color: '#FFFFFF',
    ...figmaText('OpenSans', '600', 12),
    maxWidth: rw(110),
  },
  figmaChatGoldSeal: {
    width: rs(14),
    height: rs(14),
  },
  figmaChatPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: rw(2.5),
    minHeight: rh(15),
    paddingHorizontal: rw(6),
    paddingVertical: rh(1.5),
    borderRadius: rs(11.4),
    flexShrink: 0,
  },
  figmaChatPillText: {
    color: '#FFFFFF',
    ...figmaText('Inter', '700', 7.5, 10),
  },
  figmaChatRolesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: rw(5),
  },
  figmaChatRolePill: {
    minHeight: rh(15),
    paddingHorizontal: rw(7),
    paddingVertical: rh(1.5),
    borderRadius: rs(11.4),
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  figmaGiftMsgPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: rs(6),
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.16)',
    paddingHorizontal: rw(10),
    paddingVertical: rh(3),
    gap: rw(4),
    marginTop: rh(2),
  },
  figmaGiftSendText: {
    color: 'rgba(255, 255, 255, 0.9)',
    ...figmaText('Inter', '600', 12),
  },
  figmaGiftReceiverText: {
    color: '#F6E770',
    fontFamily: 'Inter-Bold',
  },
  figmaGiftIconWrap: {
    width: rs(44),
    height: rs(44),
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  figmaGiftCupIcon: {
    width: rs(44),
    height: rs(44),
  },
  figmaGiftQtyText: {
    ...figmaText('Inter', '700', 13),
    fontStyle: 'italic',
    color: '#FFFFFF',
  },
  figmaChatBodyText: {
    color: '#FFFFFF',
    ...figmaText('Poppins', '500', 13),
    marginTop: rh(2),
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
  chatSvgaEmojiWrap: {
    width: 45,
    height: 45,
    marginTop: 2,
    alignSelf: 'flex-start',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  chatSvgaEmojiPlayer: {
    width: 45,
    height: 45,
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
    minHeight: rh(54),
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: rh(8),
    paddingLeft: rw(12),
    paddingRight: rw(12),
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
    zIndex: 1000,
    elevation: 20,
  },
  figmaInputPill: {
    flex: 1,
    minHeight: rh(38),
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: rs(10),
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: rw(10),
    paddingRight: rw(8),
    marginRight: rw(8),
  },
  figmaPillLeftIcon: {
    marginRight: rw(10),
    justifyContent: 'center',
    alignItems: 'center',
  },
  figmaChatInput: {
    flex: 1,
    minHeight: rh(38),
    paddingVertical: 0,
    paddingHorizontal: 0,
    color: '#FFFFFF',
    fontSize: rf(14),
    fontFamily: 'Poppins',
    textAlignVertical: 'center',
    includeFontPadding: false,
  },
  figmaPillRightIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: rw(8),
    marginLeft: rw(4),
  },
  figmaPillIconBtn: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: rs(2),
  },
  figmaPillEmoji: {
    width: rs(22),
    height: rs(22),
  },
  figmaPillGallery: {
    width: rs(20),
    height: rs(20),
  },
  figmaSendBtnWrapper: {
    width: rw(72),
    height: rh(38),
    borderRadius: rs(19),
    overflow: 'hidden',
    zIndex: 1001,
    elevation: 21,
  },
  figmaSendGradient: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: rs(19),
    paddingHorizontal: rw(8),
  },
  figmaSendText: {
    color: '#FFFFFF',
    ...figmaText('Inter', '600', 14),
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
    borderTopLeftRadius: rs(30),
    borderTopRightRadius: rs(30),
    paddingTop: rh(16),
    paddingBottom: rh(28),
    paddingHorizontal: rw(16),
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
    marginBottom: rh(4),
  },
  figmaAdminBtn: {
    borderRadius: rs(6),
    overflow: 'hidden',
  },
  figmaBtnGradient: {
    paddingHorizontal: rw(10),
    height: rh(29),
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FFFFFF',
    borderRadius: rs(6),
  },
  figmaAdminBtnText: {
    color: '#FFFFFF',
    ...figmaText('Inter', '500', 12),
  },
  figmaCrisisBtn: {
    padding: rs(4),
  },
  figmaCrisisIcon: {
    width: rs(28),
    height: rs(28),
    resizeMode: 'contain',
  },
  figmaProfileAvatarWrapper: {
    width: rs(90),
    height: rs(90),
    borderRadius: rs(45),
    borderWidth: 3,
    borderColor: '#000000',
    overflow: 'hidden',
    backgroundColor: '#1E182A',
    marginBottom: rh(10),
  },
  figmaProfileAvatar: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  figmaProfileNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: rw(6),
    marginBottom: rh(6),
  },
  figmaProfileName: {
    color: '#FFFFFF',
    ...figmaText('Poppins', '600', 18),
    maxWidth: rw(160),
  },
  figmaVerifiedIcon: {
    width: rs(22),
    height: rs(22),
    resizeMode: 'contain',
  },
  figmaOfficialPill: {
    backgroundColor: '#1A9397',
    borderWidth: 1,
    borderColor: '#FFFFFF',
    borderRadius: rs(31),
    height: rh(22),
    paddingHorizontal: rw(8),
    justifyContent: 'center',
    alignItems: 'center',
  },
  figmaOfficialText: {
    color: '#FFFFFF',
    ...figmaText('Inter', '500', 12),
  },
  figmaGenderIcon: {
    width: rs(23),
    height: rs(23),
    resizeMode: 'contain',
  },
  figmaProfileMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: rw(12),
    marginBottom: rh(10),
  },
  figmaProfileIdText: {
    color: '#FFFFFF',
    ...figmaText('Poppins', '400', 12),
  },
  figmaMetaFollowers: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: rw(4),
  },
  figmaMetaCountry: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: rw(4),
  },
  figmaMetaStatText: {
    color: '#FFFFFF',
    ...figmaText('Poppins', '400', 12),
  },
  figmaCountryFlag: {
    width: rs(14),
    height: rs(14),
    borderRadius: rs(7),
    resizeMode: 'cover',
  },
  figmaProfileBadgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: rw(6),
    marginBottom: rh(12),
    flexWrap: 'wrap',
  },
  figmaSvipBadge: {
    width: rs(59),
    height: rs(26),
  },
  figmaBadgePill: {
    borderWidth: 1,
    borderColor: '#FFFFFF',
    borderRadius: rs(31),
    height: rh(22),
    paddingHorizontal: rw(8),
    justifyContent: 'center',
    alignItems: 'center',
  },
  figmaBadgeText: {
    color: '#FFFFFF',
    ...figmaText('Inter', '600', 10),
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
    marginVertical: rh(8),
  },
  figmaWolfMedalItem: {
    width: rs(38),
    height: rs(38),
  },
  figmaRibbonsRow: {
    width: '100%',
    marginVertical: rh(6),
  },
  figmaTopRibbon: {
    width: rs(111),
    height: rh(26),
    resizeMode: 'contain',
  },
  figmaRibbonFamilyPill: {
    backgroundColor: '#D2297A',
    borderWidth: 1,
    borderColor: '#FFFFFF',
    borderRadius: rs(31),
    height: rh(22),
    paddingHorizontal: rw(10),
    justifyContent: 'center',
    alignItems: 'center',
  },
  figmaProfileDivider: {
    width: '92%',
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginVertical: rh(12),
  },
  figmaButtonsContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    gap: rh(10),
  },
  figmaProfileActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: rw(10),
  },
  figmaActionGradientBtn: {
    borderRadius: rs(6),
    overflow: 'hidden',
  },
  figmaActionGradient: {
    height: rh(29),
    paddingHorizontal: rw(10),
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FFFFFF',
    borderRadius: rs(6),
  },
  figmaActionBtnText: {
    color: '#FFFFFF',
    ...figmaText('Inter', '500', 12),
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

  /* --- GIFT MODAL STYLES (Figma Node 66:367) --- */
  giftModalContainer: {
    width: '100%',
    backgroundColor: '#160C11',
    borderTopLeftRadius: rs(16),
    borderTopRightRadius: rs(16),
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: 'rgba(133, 75, 129, 0.49)',
    height: rh(441),
    paddingTop: rh(13),
    paddingBottom: rh(12),
  },
  giftHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: rh(14),
  },
  giftModalTitle: {
    color: '#FFFFFF',
    ...figmaText('Inter', '600', 18),
    textAlign: 'center',
    marginBottom: rh(10),
  },
  giftHairlineDivider: {
    height: 1,
    backgroundColor: 'rgba(217, 217, 217, 0.1)',
    marginHorizontal: rw(16),
  },
  giftToRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: rw(16),
    paddingVertical: rh(11),
  },
  giftToLabel: {
    color: '#FFFFFF',
    ...figmaText('Inter', '600', 14),
    marginRight: rw(16),
  },
  giftRecipientsScroll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: rw(7),
    paddingRight: rw(8),
  },
  giftNoSeatedText: {
    color: 'rgba(255, 255, 255, 0.45)',
    ...figmaText('Inter', '400', 12),
  },
  giftRecAvatarWrap: {
    width: rs(32),
    height: rs(32),
    borderRadius: rs(16),
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  giftRecAvatarSelected: {
    borderColor: '#20C3F3',
    borderWidth: 2,
  },
  giftRecAvatar: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  giftAllPill: {
    width: rw(69),
    height: rh(29),
    borderRadius: rs(15.5),
    borderWidth: 1,
    borderColor: '#FFCE02',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: rw(6),
    marginLeft: rw(8),
  },
  giftAllPillActive: {
    backgroundColor: 'rgba(255, 206, 2, 0.2)',
  },
  giftAllPillText: {
    color: '#FFFFFF',
    ...figmaText('Inter', '700', 12.36),
  },
  giftToDividerTrack: {
    height: 1,
    backgroundColor: 'rgba(217, 217, 217, 0.1)',
    marginHorizontal: rw(16),
    position: 'relative',
  },
  giftToDividerAccent: {
    position: 'absolute',
    top: 0,
    height: 1.5,
    borderRadius: 1,
    backgroundColor: '#20C3F3',
  },
  giftTabsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: rw(18),
    marginTop: rh(15),
    marginBottom: rh(14),
  },
  giftTabsLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: rw(22),
  },
  giftTabText: {
    color: 'rgba(255, 255, 255, 0.5)',
    ...figmaText('Inter', '500', 12),
  },
  giftTabTextActive: {
    color: '#FFFFFF',
    ...figmaText('Inter', '600', 16),
  },
  giftBackpackIcon: {
    width: rs(24),
    height: rs(24),
  },
  giftGridScroll: {
    flex: 1,
    paddingHorizontal: rw(12),
  },
  giftGridFourCol: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingBottom: rh(8),
  },
  giftFigmaCard: {
    width: '25%',
    alignItems: 'center',
    paddingVertical: rh(6),
    paddingHorizontal: rw(4),
    marginBottom: rh(12),
    borderRadius: rs(10),
    borderWidth: 1,
    borderColor: 'transparent',
  },
  giftFigmaCardSelected: {
    borderColor: '#FFCE02',
    backgroundColor: 'rgba(255, 206, 2, 0.1)',
  },
  giftFigmaArt: {
    width: rs(56),
    height: rs(56),
    marginBottom: rh(8),
  },
  giftSvgaWrap: {
    width: rs(56),
    height: rs(56),
    marginBottom: rh(8),
    justifyContent: 'center',
    alignItems: 'center',
  },
  giftSvgaPreview: {
    width: rs(56),
    height: rs(56),
  },
  giftFigmaLabel: {
    color: '#FFFFFF',
    ...figmaText('Inter', '500', 10),
    textAlign: 'center',
    marginBottom: rh(4),
  },
  giftPriceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: rw(3),
  },
  giftCoinSmallWrap: {
    width: rs(9),
    height: rs(9),
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  giftCoinSmallImg: {
    width: rs(13),
    height: rs(13),
  },
  giftPriceText: {
    color: '#E7881B',
    ...figmaText('Inter', '700', 9),
  },
  giftFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: rw(16),
    paddingTop: rh(11),
  },
  giftBalanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: rw(5),
  },
  giftCoinLargeWrap: {
    width: rs(17),
    height: rs(17),
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  giftCoinLargeImg: {
    width: rs(24),
    height: rs(24),
  },
  giftBalanceValue: {
    color: '#E7881B',
    ...figmaText('Inter', '700', 16.7),
  },
  giftSendGroupWrap: {
    position: 'relative',
  },
  giftQtyPopover: {
    position: 'absolute',
    bottom: rh(34),
    left: 0,
    backgroundColor: '#25141E',
    borderWidth: 1,
    borderColor: '#FFCE02',
    borderRadius: rs(10),
    paddingVertical: rh(4),
    paddingHorizontal: rw(4),
    zIndex: 30,
    gap: rh(2),
  },
  giftQtyPopItem: {
    paddingHorizontal: rw(10),
    paddingVertical: rh(4),
    borderRadius: rs(6),
    alignItems: 'center',
  },
  giftQtyPopItemActive: {
    backgroundColor: '#FFCE02',
  },
  giftQtyPopText: {
    color: '#FFFFFF',
    ...figmaText('Inter', '700', 11),
  },
  giftSplitPill: {
    width: rw(94),
    height: rh(29),
    borderRadius: rs(15.5),
    borderWidth: 1,
    borderColor: '#FFCE02',
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
  },
  giftQtySelectPart: {
    flex: 1,
    height: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: rw(4),
  },
  giftQtySelectText: {
    color: '#FFFFFF',
    ...figmaText('Inter', '700', 12.36),
  },
  giftSendYellowPart: {
    width: rw(56),
    height: '100%',
    backgroundColor: '#FFCE02',
    alignItems: 'center',
    justifyContent: 'center',
  },
  giftSendBlackText: {
    color: '#000000',
    ...figmaText('Inter', '600', 12.36),
  },
  emojiModalContainer: {
    backgroundColor: '#160C11',
    borderTopLeftRadius: rs(16),
    borderTopRightRadius: rs(16),
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: 'rgba(133, 75, 129, 0.49)',
    height: rh(420),
    paddingTop: rh(15),
    paddingHorizontal: rw(14),
    paddingBottom: rh(20),
  },
  emojiModalTitle: {
    color: '#FFFFFF',
    ...figmaText('Inter', '600', 16),
    marginBottom: rh(16),
    marginLeft: rw(2),
  },
  emojiGridList: {
    flex: 1,
  },
  emojiGridContent: {
    paddingBottom: rh(14),
  },
  emojiGridRow: {
    justifyContent: 'flex-start',
    marginBottom: rh(14),
  },
  emojiSvgaCard: {
    width: '25%',
    height: rs(74),
    alignItems: 'center',
    justifyContent: 'center',
  },
  emojiSvgaWrap: {
    width: rs(68),
    height: rs(68),
    justifyContent: 'center',
    alignItems: 'center',
  },
  emojiSvgaPreview: {
    width: rs(68),
    height: rs(68),
  },
  seatEmojiOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 25,
    elevation: 25,
  },
  giftSvgaOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9998,
    elevation: 9998,
  },
  giftSvgaPlayerFull: {
    width: width * 0.86,
    height: width * 0.86,
  },
  centerEmojiSvgaPlayer: {
    width: rs(150),
    height: rs(150),
  },

  /* ROOM DETAILS & ROOM SETTINGS POPUP (Figma Nodes 112:518 & 112:604) */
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
    borderTopLeftRadius: rs(30),
    borderTopRightRadius: rs(30),
    borderWidth: 1,
    borderColor: 'rgba(133, 75, 129, 0.49)',
    height: rh(583),
    paddingTop: rh(21),
    width: '100%',
    overflow: 'hidden',
  },
  roomDetailsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: rw(16),
    minHeight: rh(28),
  },
  roomDetailsTabsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: rw(18),
  },
  roomDetailsTabActive: {
    ...figmaText('Inter', '600', 18),
    color: '#FFFFFF',
  },
  roomDetailsTabInactive: {
    ...figmaText('Inter', '600', 16),
    color: 'rgba(255, 255, 255, 0.60)',
  },
  roomSettingsTabActive: {
    ...figmaText('Inter', '500', 18),
    color: '#FFFFFF',
  },
  roomSettingsTabInactive: {
    ...figmaText('Inter', '600', 16),
    color: 'rgba(255, 255, 255, 0.60)',
  },
  roomDetailsTitle: {
    ...figmaText('Inter', '600', 18),
    color: '#FFFFFF',
  },
  roomDetailsReportBtn: {
    padding: rs(2),
  },
  warningCrisisIcon: {
    width: rs(28),
    height: rs(28),
  },
  warningCrisisIconSmall: {
    width: rs(28),
    height: rs(28),
  },
  hostDetailsCard: {
    backgroundColor: '#2A2323',
    borderWidth: 1,
    borderColor: 'rgba(135, 72, 247, 0.30)',
    borderRadius: rs(10),
    marginHorizontal: rw(16),
    marginTop: rh(22),
    height: rh(103),
    paddingHorizontal: rw(16),
    paddingVertical: rh(14),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  hostDetailsCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: rw(10),
    flex: 1,
  },
  hostDetailsAvatar: {
    width: rs(75),
    height: rs(75),
    borderRadius: rs(12),
    backgroundColor: '#332929',
    overflow: 'hidden',
    resizeMode: 'cover',
  },
  hostDetailsInfo: {
    flex: 1,
    justifyContent: 'center',
    gap: rh(6),
  },
  hostDetailsName: {
    ...figmaText('Inter', '600', 14),
    color: '#FFFFFF',
  },
  hostDetailsId: {
    ...figmaText('Poppins', '400', 12),
    color: 'rgba(255, 255, 255, 0.85)',
  },
  blueVerifiedBadge: {
    width: rs(38),
    height: rs(38),
  },
  roomSettingsHeaderDivider: {
    marginTop: rh(18),
    marginHorizontal: rw(16),
    height: 1,
    backgroundColor: 'rgba(217, 217, 217, 0.10)',
  },
  roomSettingsScrollContent: {
    paddingTop: rh(18),
    paddingHorizontal: rw(15),
    gap: rh(16),
  },
  roomSettingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: rh(29),
  },
  roomSettingsRowLabel: {
    ...figmaText('OpenSans', '600', 14, 20),
    color: '#FFFFFF',
  },
  roomSettingsToggleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: rw(10),
  },
  roomSettingsToggleStateText: {
    ...figmaText('OpenSans', '600', 14, 20),
    color: '#FFFFFF',
  },
  roomSettingsBottomDivider: {
    marginTop: rh(8),
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.10)',
  },
  roomSettingsGridRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: rw(6),
    paddingTop: rh(4),
  },
  roomSettingsGridItem: {
    alignItems: 'center',
    gap: rh(6),
  },
  roomSettingsGridBox: {
    width: rs(41),
    height: rs(41),
    borderRadius: rs(5),
    justifyContent: 'center',
    alignItems: 'center',
  },
  roomSettingsGridIcon: {
    width: rs(20),
    height: rs(20),
  },
  roomSettingsGridLabel: {
    ...figmaText('Inter', '500', 10, 12),
    color: '#FFFFFF',
    textAlign: 'center',
  },
  onlineUsersHeading: {
    ...figmaText('Inter', '600', 16),
    color: '#FFFFFF',
    marginHorizontal: rw(16),
    marginTop: rh(28),
    marginBottom: rh(18),
  },
  searchBarBox: {
    marginHorizontal: rw(16),
    marginBottom: rh(14),
    height: rh(48),
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: rs(12),
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: rw(14),
  },
  searchBarInput: {
    flex: 1,
    color: '#FFFFFF',
    ...figmaText('Poppins', '400', 15),
    marginLeft: rw(10),
    paddingVertical: 0,
  },
  onlineUsersListContent: {
    paddingBottom: rh(28),
  },
  userItemCard: {
    backgroundColor: '#2A2323',
    borderWidth: 1,
    borderColor: 'rgba(135, 72, 247, 0.3)',
    borderRadius: rs(10),
    marginHorizontal: rw(16),
    marginBottom: rh(10),
    height: rh(70),
    paddingHorizontal: rw(16),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  userItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: rw(7),
    flex: 1,
  },
  userItemAvatar: {
    width: rs(42),
    height: rs(42),
    borderRadius: rs(21),
    backgroundColor: '#3a3030',
  },
  userItemInfo: {
    justifyContent: 'center',
    gap: rh(6),
    flex: 1,
  },
  userItemNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: rw(6),
  },
  userItemName: {
    ...figmaText('Inter', '600', 14),
    color: '#FFFFFF',
    maxWidth: rw(140),
  },
  userItemGenderIcon: {
    width: rs(17),
    height: rs(17),
  },
  userItemFlagIcon: {
    width: rs(17),
    height: rs(16),
    borderRadius: rs(8.5),
  },
  userItemBadgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: rw(5),
  },
  roomUserBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: rw(2.3),
    minHeight: rh(13),
    paddingHorizontal: rw(4.5),
    paddingVertical: rh(1.5),
    borderRadius: rs(11.4),
    flexShrink: 0,
  },
  roomUserBadgeText: {
    color: '#FFFFFF',
    ...figmaText('OpenSans', '700', 6.5, 9),
  },
  roomUserWolfIcon: {
    width: rs(16),
    height: rs(15),
  },
  badgeLevelImg: {
    width: rs(35.5),
    height: rs(15.2),
  },
  figmaReportPopover: {
    position: 'absolute',
    right: rw(20),
    backgroundColor: '#000000',
    borderRadius: rs(15),
    paddingVertical: rh(4),
    paddingHorizontal: rw(4),
    gap: rh(4),
    minWidth: rw(125),
    alignItems: 'flex-start',
    elevation: 16,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    zIndex: 60,
  },
  figmaReportMenuItem: {
    width: '100%',
    padding: rs(10),
    justifyContent: 'center',
  },
  figmaReportMenuText: {
    color: '#FFFFFF',
    ...figmaText('OpenSans', '600', 12, 16),
  },
  /* --- FIGMA NODE 71:467 REPORT BOTTOM SHEET STYLES --- */
  figmaReportModalSheet: {
    backgroundColor: '#160C11',
    borderTopLeftRadius: rs(16),
    borderTopRightRadius: rs(16),
    maxHeight: '90%',
    width: '100%',
    paddingHorizontal: rw(16),
    paddingTop: rh(24),
    paddingBottom: rh(24),
  },
  figmaReportModalTitle: {
    color: '#FFFFFF',
    ...figmaText('Inter', '500', 18),
    textAlign: 'center',
    marginBottom: rh(18),
  },
  figmaReportScrollContent: {
    gap: rh(24),
    paddingBottom: rh(18),
  },
  figmaReportSectionBlock: {
    gap: rh(7),
    width: '100%',
  },
  figmaReportSectionLabel: {
    color: '#FFFFFF',
    ...figmaText('Inter', '500', 14),
  },
  figmaReportLabelSubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: rw(7),
  },
  figmaReportSubHint: {
    color: 'rgba(255, 255, 255, 0.6)',
    ...figmaText('Inter', '500', 12),
  },
  figmaReportPurpleBox: {
    backgroundColor: 'rgba(80, 11, 165, 0.18)',
    padding: rs(10),
    gap: rh(10),
    width: '100%',
  },
  figmaReportReasonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: rw(16),
    width: '100%',
  },
  figmaReportChipCenter: {
    flex: 1,
    height: rh(34),
    backgroundColor: '#342249',
    borderRadius: rs(5),
    paddingHorizontal: rw(10),
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  figmaReportSceneRow: {
    width: '100%',
    height: rh(34),
    backgroundColor: '#342249',
    borderRadius: rs(5),
    paddingHorizontal: rw(10),
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  figmaReportChipActive: {
    borderColor: '#8952D3',
    backgroundColor: '#4E2A75',
  },
  figmaReportChipText: {
    color: '#FFFFFF',
    ...figmaText('Inter', '500', 14),
  },
  figmaReportUploadBox: {
    backgroundColor: 'rgba(80, 11, 165, 0.18)',
    height: rh(104),
    padding: rs(10),
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  figmaReportUploadInner: {
    width: rw(144.5),
    height: '100%',
    backgroundColor: '#342249',
    borderRadius: rs(5),
    alignItems: 'center',
    justifyContent: 'center',
  },
  figmaReportUploadCount: {
    color: '#FFFFFF',
    ...figmaText('Inter', '500', 11),
    textAlign: 'center',
  },
  figmaReportFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: rw(16),
    width: '100%',
    paddingTop: rh(6),
  },
  figmaReportCancelBtn: {
    flex: 1,
    height: rh(54),
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: rs(12),
    alignItems: 'center',
    justifyContent: 'center',
  },
  figmaReportSubmitBtnWrap: {
    flex: 1,
    height: rh(54),
    borderRadius: rs(12),
    overflow: 'hidden',
  },
  figmaReportSubmitGradient: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  figmaReportFooterBtnText: {
    color: '#FFFFFF',
    ...figmaText('Poppins', '500', 15),
    textAlign: 'center',
  },
  /* --- FIGMA NODE 71:550 ADD TO BLACKLIST ("Tips") SHEET --- */
  figmaTipsSheet: {
    backgroundColor: '#160C11',
    borderTopLeftRadius: rs(30),
    borderTopRightRadius: rs(30),
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: 'rgba(133, 75, 129, 0.49)',
    width: '100%',
    paddingHorizontal: rw(16),
    paddingTop: rh(17),
    paddingBottom: rh(28),
  },
  figmaTipsHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: rh(16),
  },
  figmaTipsBackBtn: {
    width: rs(40),
    height: rs(40),
    alignItems: 'center',
    justifyContent: 'center',
  },
  figmaTipsTitle: {
    color: '#FFFFFF',
    ...figmaText('Inter', '600', 18),
    textAlign: 'center',
  },
  figmaTipsHeaderSpacer: {
    width: rs(40),
  },
  figmaTipsDivider: {
    height: 1,
    backgroundColor: 'rgba(217, 217, 217, 0.1)',
    width: '100%',
    marginBottom: rh(16),
  },
  figmaTipsBodyText: {
    color: '#FFFFFF',
    ...figmaText('Inter', '400', 14, 22),
    textAlign: 'left',
  },
  figmaTipsRulesList: {
    marginTop: rh(-2),
    marginBottom: rh(24),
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
  exitLoadingOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  exitLoadingCard: {
    minWidth: rw(164),
    paddingHorizontal: rw(24),
    paddingVertical: rh(20),
    borderRadius: rs(16),
    backgroundColor: '#160C11',
    borderWidth: 1,
    borderColor: 'rgba(133, 75, 129, 0.49)',
    alignItems: 'center',
    gap: rh(12),
  },
  exitLoadingText: {
    ...figmaText('Inter', '500', 14),
    color: '#FFFFFF',
  },
});
