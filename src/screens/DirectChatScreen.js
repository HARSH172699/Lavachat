import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  DeviceEventEmitter,
  Alert,
  ActivityIndicator,
  Modal,
  ScrollView,
  useWindowDimensions,
  Keyboard,
  NativeModules,
  PermissionsAndroid,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SvgXml } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { launchImageLibrary } from 'react-native-image-picker';
import { SvgaPlayer } from '@jayming/svga-player-rn';
import { Heart, Pause, Trash2 } from 'lucide-react-native';
import { useDispatch, useSelector } from 'react-redux';
import apiService from '../services/apiService';
import signalRService from '../services/signalRService';
import { joinRoom, closeMinimizedRoom, addToRecentRooms } from '../store/slices/roomSlice';
import { TIPS_BACK_ARROW_SVG } from '../assets/chat_room/svgIcons';
import { SVGA_EMOJI_CATALOG, resolveSvgaEmojiSource, findSvgaEmojiById } from '../constants/emojiCatalog';
import { rw, rh, rs, rf, figmaText } from '../utils/responsive';

const { VoiceAudio } = NativeModules;

const DARLO_AVATAR = require('../assets/direct_chat/darlo_avatar.png');
const BADGE_STAR_22 = require('../assets/direct_chat/badge_star_22.png');
const BADGE_DIAMOND_10 = require('../assets/direct_chat/badge_diamond_10.png');
const ICON_CALL = require('../assets/direct_chat/icon_call.png');
const ICON_MORE = require('../assets/direct_chat/icon_more.png');
const ICON_EMOJI = require('../assets/direct_chat/icon_emoji.png');
const ICON_GALLERY = require('../assets/direct_chat/icon_gallery.png');
const PRIVATE_THEME_SAMPLE = require('../assets/direct_chat/private_theme_sample.png');
const DEFAULT_ROOM_COVER = require('../assets/chat_room/header_room_square_sample.png');

const PRIVATE_THEME_PLUS_SVG = `<svg width="27" height="27" viewBox="0 0 26.8205 26.8205" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M16.4226 13.4102L25.675 4.1579C26.5356 3.29722 26.5356 2.00619 25.675 1.14551C24.8143 0.284829 23.5233 0.284829 22.6626 1.14551L13.4102 10.3978L4.1579 1.14551C3.29722 0.284829 2.00619 0.284829 1.14551 1.14551C0.284829 2.00619 0.284829 3.29722 1.14551 4.1579L10.3978 13.4102L1.14551 22.6626C0.284829 23.5233 0.284829 24.8143 1.14551 25.675C1.57585 26.1053 2.00619 26.3205 2.65171 26.3205C3.29722 26.3205 3.72756 26.1053 4.1579 25.675L13.4102 16.4226L22.6626 25.675C23.0929 26.1053 23.7384 26.3205 24.1688 26.3205C24.5991 26.3205 25.2446 26.1053 25.675 25.675C26.5356 24.8143 26.5356 23.5233 25.675 22.6626L16.4226 13.4102Z" fill="#FFFFFF" stroke="#0E4627" stroke-width="1"/>
</svg>`;

const TOP_RIGHT_GLOW_SVG = `<svg width="343" height="343" viewBox="0 0 343 343" fill="none" xmlns="http://www.w3.org/2000/svg">
<circle cx="171.5" cy="171.5" r="171.5" fill="url(#paint0_radial_106_489)" fill-opacity="0.7"/>
<defs>
<radialGradient id="paint0_radial_106_489" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(171.5 171.5) rotate(90) scale(171.5)">
<stop stop-color="#521D41"/>
<stop offset="1" stop-color="#120B0B" stop-opacity="0"/>
</radialGradient>
</defs>
</svg>`;

const GREEN_CHECKMARK_SVG = `<svg width="13" height="13" viewBox="0 0 12.4 12.4" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M10.8487 2.85932C11.0886 3.0726 11.1102 3.43999 10.8969 3.67992L4.69693 10.6549C4.59058 10.7746 4.43959 10.8451 4.27957 10.8498C4.11956 10.8545 3.96469 10.793 3.85149 10.6798L0.751494 7.57976C0.524502 7.35277 0.524502 6.98474 0.751494 6.75775C0.978486 6.53076 1.34651 6.53076 1.57351 6.75775L4.23761 9.42186L10.0281 2.90759C10.2413 2.66766 10.6087 2.64605 10.8487 2.85932Z" fill-rule="evenodd" clip-rule="evenodd" fill="#03BA3A"/>
</svg>`;

const VOICE_PLAY_TRIANGLE_SVG = `<svg width="13" height="14" viewBox="0 0 12.6147 14" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M2.28547 0.308689C1.02329 -0.415315 0 0.177798 0 1.63238V12.3666C0 13.8226 1.02329 14.415 2.28547 13.6917L11.6677 8.31101C12.9303 7.58675 12.9303 6.41334 11.6677 5.68925L2.28547 0.308689Z" fill="#9954C2"/>
</svg>`;

const VOICE_WAVEFORM_SVG = `<svg width="40" height="28" viewBox="0 0 40.0002 27.7525" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M0.89172 11.5107C0.399236 11.5107 0 11.91 0 12.4025V15.3509C0 15.8434 0.399236 16.2426 0.89172 16.2426C1.3842 16.2426 1.78344 15.8434 1.78344 15.3509V12.4025C1.78344 11.9099 1.3842 11.5107 0.89172 11.5107Z" fill="white"/>
<path d="M4.36633 11.5107C3.87384 11.5107 3.47461 11.91 3.47461 12.4025V15.3509C3.47461 15.8434 3.87384 16.2426 4.36633 16.2426C4.85881 16.2426 5.25805 15.8434 5.25805 15.3509V12.4025C5.25805 11.9099 4.85894 11.5107 4.36633 11.5107Z" fill="white"/>
<path d="M7.84094 10.2627C7.34845 10.2627 6.94922 10.6619 6.94922 11.1544V16.5977C6.94922 17.0902 7.34845 17.4894 7.84094 17.4894C8.33342 17.4894 8.73266 17.0902 8.73266 16.5977V11.1544C8.73266 10.6619 8.33342 10.2627 7.84094 10.2627Z" fill="white"/>
<path d="M11.3136 8.78906C10.8211 8.78906 10.4219 9.1883 10.4219 9.68078V18.0725C10.4219 18.565 10.8211 18.9642 11.3136 18.9642C11.8061 18.9642 12.2053 18.565 12.2053 18.0725V9.68078C12.2053 9.18817 11.8062 8.78906 11.3136 8.78906Z" fill="white"/>
<path d="M14.7902 6.18066C14.2977 6.18066 13.8984 6.5799 13.8984 7.07238V20.6805C13.8984 21.173 14.2977 21.5723 14.7902 21.5723C15.2826 21.5723 15.6819 21.173 15.6819 20.6805V7.07238C15.6819 6.5799 15.2826 6.18066 14.7902 6.18066Z" fill="white"/>
<path d="M18.2629 0C17.7704 0 17.3712 0.399236 17.3712 0.89172V26.8608C17.3712 27.3533 17.7704 27.7525 18.2629 27.7525C18.7554 27.7525 19.1546 27.3533 19.1546 26.8608V0.89172C19.1546 0.399236 18.7554 0 18.2629 0Z" fill="white"/>
<path d="M21.7374 2.21094C21.2449 2.21094 20.8457 2.61017 20.8457 3.10266V24.6492C20.8457 25.1416 21.2449 25.5409 21.7374 25.5409C22.2299 25.5409 22.6291 25.1416 22.6291 24.6492V3.10266C22.6291 2.61005 22.2299 2.21094 21.7374 2.21094Z" fill="white"/>
<path d="M25.212 6.63379C24.7195 6.63379 24.3203 7.03302 24.3203 7.52551V20.2265C24.3203 20.719 24.7195 21.1182 25.212 21.1182C25.7045 21.1182 26.1038 20.719 26.1038 20.2265V7.52551C26.1038 7.03302 25.7045 6.63379 25.212 6.63379Z" fill="white"/>
<path d="M28.6866 9.29883C28.1942 9.29883 27.7949 9.69806 27.7949 10.1905V17.5618C27.7949 18.0542 28.1942 18.4535 28.6866 18.4535C29.1791 18.4535 29.5784 18.0542 29.5784 17.5618V10.1905C29.5784 9.69806 29.1791 9.29883 28.6866 9.29883Z" fill="white"/>
<path d="M32.1613 10.4326C31.6688 10.4326 31.2695 10.8319 31.2695 11.3243V16.4274C31.2695 16.9199 31.6688 17.3191 32.1613 17.3191C32.6537 17.3191 33.053 16.9199 33.053 16.4274V11.3243C33.053 10.8319 32.6537 10.4326 32.1613 10.4326Z" fill="white"/>
<path d="M35.6339 11.5107C35.1414 11.5107 34.7422 11.91 34.7422 12.4025V15.3509C34.7422 15.8434 35.1414 16.2426 35.6339 16.2426C36.1264 16.2426 36.5256 15.8434 36.5256 15.3509V12.4025C36.5256 11.9099 36.1264 11.5107 35.6339 11.5107Z" fill="white"/>
<path d="M39.1085 11.5107C38.616 11.5107 38.2168 11.91 38.2168 12.4025V15.3509C38.2168 15.8434 38.616 16.2426 39.1085 16.2426C39.601 16.2426 40.0002 15.8434 40.0002 15.3509V12.4025C40.0002 11.9099 39.601 11.5107 39.1085 11.5107Z" fill="white"/>
</svg>`;

const SEND_PLANE_SVG = `<svg width="21" height="19" viewBox="0 0 20.7766 18.6245" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M0.839626 7.15073C0.392138 7.31611 0.0746511 7.70345 0.0112843 8.1606C-0.0514292 8.61838 0.15043 9.07175 0.537817 9.34277L4.77882 12.3133L19.8418 0.905996L6.52239 13.5369L12.3201 17.5978C12.6886 17.8556 13.1648 17.933 13.6031 17.8053C14.0408 17.677 14.3897 17.357 14.5465 16.9451L20.7486 0.604795C20.8113 0.438788 20.7669 0.253289 20.6362 0.129413C20.5062 0.00553663 20.3135 -0.0334497 20.141 0.0300603L0.839626 7.15073Z" fill="white"/>
<path d="M3.77148 13.3008L3.80741 13.4901L4.63053 17.8219C4.69194 18.1439 4.91535 18.4137 5.22631 18.5438C5.53726 18.6734 5.89591 18.6457 6.18073 18.469C7.32721 17.7572 8.8245 16.8127 8.78399 16.7574L3.77148 13.3008Z" fill="white"/>
</svg>`;

const MIC_ICON_SVG = `<svg width="18" height="22" viewBox="0 0 17.5 21.5" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M8.75 21.5C8.55109 21.5 8.36032 21.421 8.21967 21.2803C8.07902 21.1397 8 20.9489 8 20.75V17.75C8 17.5511 8.07902 17.3603 8.21967 17.2197C8.36032 17.079 8.55109 17 8.75 17C8.94891 17 9.13968 17.079 9.28033 17.2197C9.42098 17.3603 9.5 17.5511 9.5 17.75V20.75C9.5 20.9489 9.42098 21.1397 9.28033 21.2803C9.13968 21.421 8.94891 21.5 8.75 21.5Z" fill="white"/>
<path d="M8.75 18.5C6.43098 18.4947 4.20845 17.5712 2.56865 15.9314C0.928851 14.2916 0.00528253 12.069 0 9.75C0 9.55109 0.0790175 9.36032 0.21967 9.21967C0.360322 9.07902 0.551088 9 0.75 9C0.948913 9 1.13968 9.07902 1.28033 9.21967C1.42098 9.36032 1.5 9.55109 1.5 9.75C1.50265 11.672 2.26733 13.5145 3.6264 14.8736C4.98546 16.2327 6.82799 16.9974 8.75 17C8.94891 17 9.13968 17.079 9.28033 17.2197C9.42098 17.3603 9.5 17.5511 9.5 17.75C9.5 17.9489 9.42098 18.1397 9.28033 18.2803C9.13968 18.421 8.94891 18.5 8.75 18.5Z" fill="white"/>
<path d="M11.75 17.92C11.5739 17.9226 11.4025 17.8631 11.2659 17.752C11.1292 17.6409 11.036 17.4852 11.0027 17.3123C10.9693 17.1394 10.9978 16.9602 11.0832 16.8062C11.1687 16.6522 11.3056 16.5332 11.47 16.47C12.8108 15.9317 13.9592 15.0035 14.7668 13.8055C15.5744 12.6075 16.004 11.1948 16 9.75C16 9.55109 16.079 9.36032 16.2197 9.21967C16.3603 9.07902 16.5511 9 16.75 9C16.9489 9 17.1397 9.07902 17.2803 9.21967C17.421 9.36032 17.5 9.55109 17.5 9.75C17.5037 11.4938 16.9844 13.1986 16.0093 14.6443C15.0343 16.09 13.6481 17.2101 12.03 17.86C11.9417 17.8988 11.8464 17.9192 11.75 17.92Z" fill="white"/>
<path d="M8.75 15.5C7.22582 15.4974 5.76482 14.8907 4.68706 13.8129C3.60929 12.7352 3.00264 11.2742 3 9.75V5.75C3 4.22501 3.6058 2.76247 4.68414 1.68414C5.76247 0.605802 7.22501 0 8.75 0C10.275 0 11.7375 0.605802 12.8159 1.68414C13.8942 2.76247 14.5 4.22501 14.5 5.75V9.75C14.4974 11.2742 13.8907 12.7352 12.8129 13.8129C11.7352 14.8907 10.2742 15.4974 8.75 15.5ZM8.75 1.5C7.62364 1.50264 6.54417 1.95126 5.74771 2.74771C4.95126 3.54417 4.50264 4.62364 4.5 5.75V9.75C4.5 10.8772 4.94777 11.9582 5.7448 12.7552C6.54183 13.5522 7.62283 14 8.75 14C9.87717 14 10.9582 13.5522 11.7552 12.7552C12.5522 11.9582 13 10.8772 13 9.75V5.75C12.9974 4.62364 12.5487 3.54417 11.7523 2.74771C10.9558 1.95126 9.87636 1.50264 8.75 1.5Z" fill="white"/>
<path d="M9.75 6H7.75C7.55109 6 7.36032 5.92098 7.21967 5.78033C7.07902 5.63968 7 5.44891 7 5.25C7 5.05109 7.07902 4.86032 7.21967 4.71967C7.36032 4.57902 7.55109 4.5 7.75 4.5H9.75C9.94891 4.5 10.1397 4.57902 10.2803 4.71967C10.421 4.86032 10.5 5.05109 10.5 5.25C10.5 5.44891 10.421 5.63968 10.2803 5.78033C10.1397 5.92098 9.94891 6 9.75 6Z" fill="white"/>
<path d="M10.25 8.5H7.25C7.05109 8.5 6.86032 8.42098 6.71967 8.28033C6.57902 8.13968 6.5 7.94891 6.5 7.75C6.5 7.55109 6.57902 7.36032 6.71967 7.21967C6.86032 7.07902 7.05109 7 7.25 7H10.25C10.4489 7 10.6397 7.07902 10.7803 7.21967C10.921 7.36032 11 7.55109 11 7.75C11 7.94891 10.921 8.13968 10.7803 8.28033C10.6397 8.42098 10.4489 8.5 10.25 8.5Z" fill="white"/>
<path d="M9.75 11H7.75C7.55109 11 7.36032 10.921 7.21967 10.7803C7.07902 10.6397 7 10.4489 7 10.25C7 10.0511 7.07902 9.86032 7.21967 9.71967C7.36032 9.57902 7.55109 9.5 7.75 9.5H9.75C9.94891 9.5 10.1397 9.57902 10.2803 9.71967C10.421 9.86032 10.5 10.0511 10.5 10.25C10.5 10.4489 10.421 10.6397 10.2803 10.7803C10.1397 10.921 9.94891 11 9.75 11Z" fill="white"/>
</svg>`;

const QUICK_EMOJIS = ['😀', '😂', '😍', '🥳', '❤️', '🔥', '👏', '✨', '😎', '🙏'];

const isValidAvatarField = (val) =>
  typeof val === 'string' && val.trim().length > 0 && val.trim().toLowerCase() !== 'string';

const resolveMediaUri = (rawUrl) => {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed === 'string') return null;
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('file://') || trimmed.startsWith('content://')) {
    return trimmed;
  }
  return `https://landing.hostingsky.in${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
};

const resolveAvatarSource = (av) => {
  if (!av) return DARLO_AVATAR;
  if (typeof av === 'number') return av;
  if (typeof av === 'object' && av?.uri) return av;
  const resolved = resolveMediaUri(av);
  return resolved ? { uri: resolved } : DARLO_AVATAR;
};

const formatNowTime = () => {
  const now = new Date();
  let hours = now.getHours();
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${hours}:${minutes} ${ampm}`;
};

const formatTodayLabel = () => {
  const now = new Date();
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${days[now.getDay()]}, ${now.getDate()} ${months[now.getMonth()]}`;
};

const formatIsoTime = (isoString) => {
  if (!isoString) return formatNowTime();
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return formatNowTime();
  let hrs = d.getHours();
  const mins = String(d.getMinutes()).padStart(2, '0');
  const ampm = hrs >= 12 ? 'PM' : 'AM';
  hrs = hrs % 12 || 12;
  return `${hrs}:${mins} ${ampm}`;
};

const formatIsoDateKey = (isoString) => {
  if (!isoString) return formatTodayLabel();
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return formatTodayLabel();
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]}`;
};

const buildChatListItems = (rawMessages, myUserId) => {
  const sorted = [...(Array.isArray(rawMessages) ? rawMessages : [])].sort((a, b) => {
    const ta = new Date(a?.sentAt || 0).getTime();
    const tb = new Date(b?.sentAt || 0).getTime();
    if (ta !== tb) return ta - tb;
    return Number(a?.id || 0) - Number(b?.id || 0);
  });

  const out = [];
  let lastDateLabel = null;
  sorted.forEach((m, idx) => {
    const dLabel = formatIsoDateKey(m.sentAt);
    if (dLabel !== lastDateLabel) {
      lastDateLabel = dLabel;
      out.push({ id: `date-${dLabel}-${idx}`, type: 'date', text: dLabel });
    }
    out.push(mapServerPrivateMessage(m, myUserId));
  });
  return out;
};

const mapServerPrivateMessage = (m, myUserId) => {
  const isMine = String(m?.senderId) === String(myUserId);
  const mType = Number(m?.messageType ?? 1);
  const timeText = formatIsoTime(m?.sentAt);
  const msgId = m?.id ? `pm-${m.id}` : `pm-${Date.now()}-${Math.random()}`;
  const rawText = typeof m?.text === 'string' ? m.text : '';
  const resolvedMedia = resolveMediaUri(m?.mediaUrl);

  if (mType === 6) {
    return {
      id: msgId,
      serverId: m?.id || null,
      type: 'room_invite',
      roomId: m?.referenceId || m?.roomId || null,
      roomTitle: m?.roomTitle || m?.roomName || null,
      roomImage: resolvedMedia || resolveMediaUri(m?.roomImage || m?.imagePath),
      isMine,
      text: rawText || "Let's talk about interesting topics together",
      timeText,
      isRead: Boolean(m?.isRead),
      sentAt: m?.sentAt || null,
    };
  }

  if (mType === 2 || rawText.startsWith('[PHOTO]:')) {
    const imgUri = resolvedMedia || resolveMediaUri(rawText.replace('[PHOTO]:', ''));
    return {
      id: msgId,
      serverId: m?.id || null,
      type: isMine ? 'outgoing_image' : 'incoming_image',
      imageUri: imgUri,
      timeText,
      isRead: Boolean(m?.isRead),
      sentAt: m?.sentAt || null,
    };
  }

  if (mType === 3) {
    return {
      id: msgId,
      serverId: m?.id || null,
      type: isMine ? 'outgoing_voice' : 'incoming_voice',
      mediaUrl: resolvedMedia,
      duration: rawText || '00:50',
      timeText,
      isRead: Boolean(m?.isRead),
      sentAt: m?.sentAt || null,
    };
  }

  if (rawText.startsWith('[SVGA_EMOJI]:')) {
    const svgaEmojiId = rawText.replace('[SVGA_EMOJI]:', '').trim();
    return {
      id: msgId,
      serverId: m?.id || null,
      type: isMine ? 'outgoing_svga_emoji' : 'incoming_svga_emoji',
      svgaEmojiId,
      timeText,
      isRead: Boolean(m?.isRead),
      sentAt: m?.sentAt || null,
    };
  }

  let displayText = rawText;
  if (!displayText && mType === 4) displayText = 'Sent you a friend request';
  if (!displayText && mType === 5) displayText = "We have been friends. Let's chat";

  return {
    id: msgId,
    serverId: m?.id || null,
    type: isMine ? 'outgoing_text' : 'incoming_text',
    text: displayText,
    timeText,
    isRead: Boolean(m?.isRead),
    sentAt: m?.sentAt || null,
  };
};

const DoubleCheckMark = () => (
  <View style={styles.doubleCheckWrap}>
    <SvgXml xml={GREEN_CHECKMARK_SVG} width={rs(12.4)} height={rs(12.4)} />
    <View style={styles.doubleCheckSecond}>
      <SvgXml xml={GREEN_CHECKMARK_SVG} width={rs(12.4)} height={rs(12.4)} />
    </View>
  </View>
);

export default function DirectChatScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch();
  const { width: winWidth, height: winHeight } = useWindowDimensions();
  const { userId: currentUserId, profile: authProfile } = useSelector((state) => state.auth);
  const effUserId = currentUserId || authProfile?.id;
  const flatListRef = useRef(null);
  const serverMsgIdsRef = useRef(new Set());
  const recordTimerRef = useRef(null);

  const routeFriend = route?.params?.friend || {
    name: 'Friend',
    avatar: DARLO_AVATAR,
    userId: '5625635',
  };
  const targetUserId = routeFriend?.userId || routeFriend?.id;
  const [friendProfile, setFriendProfile] = useState(routeFriend);
  const friendAvatarSrc = resolveAvatarSource(
    friendProfile.avatar || friendProfile.profilePictureUrl || friendProfile.avatarUrl
  );

  const [inputText, setInputText] = useState('');
  const [showEmojiModal, setShowEmojiModal] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [sendingVoice, setSendingVoice] = useState(false);
  const [playingVoiceId, setPlayingVoiceId] = useState(null);
  const [joiningRoomId, setJoiningRoomId] = useState(null);
  const [loadingChat, setLoadingChat] = useState(false);
  const [roomInviteMeta, setRoomInviteMeta] = useState({});
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showPrivateThemeModal, setShowPrivateThemeModal] = useState(false);
  const [privateThemeTab, setPrivateThemeTab] = useState('svip'); // 'svip' | 'cp'
  const [selectedPrivateTheme, setSelectedPrivateTheme] = useState('default'); // 'default' | 'custom' | 'svip_1' | 'cp_1'
  const [customPrivateThemeUri, setCustomPrivateThemeUri] = useState(null);
  const [messages, setMessages] = useState([]);

  const fetchRoomInviteInfo = (roomIdVal) => {
    const rId = Number(roomIdVal);
    if (!rId || roomInviteMeta[rId]) return;
    apiService
      .get(`api/Room/${rId}`)
      .then((res) => {
        const roomObj = res?.data || res;
        if (roomObj && (roomObj.id || roomObj.title)) {
          setRoomInviteMeta((prev) => ({ ...prev, [rId]: roomObj }));
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    const startSub = DeviceEventEmitter.addListener('onVoicePlaybackStarted', (ev) => {
      if (ev?.messageId) setPlayingVoiceId(ev.messageId);
    });
    const endSub = DeviceEventEmitter.addListener('onVoicePlaybackEnded', () => {
      setPlayingVoiceId(null);
    });
    return () => {
      startSub.remove();
      endSub.remove();
      if (recordTimerRef.current) clearInterval(recordTimerRef.current);
      try {
        VoiceAudio?.cancelRecording?.();
        VoiceAudio?.stopPlaying?.();
      } catch {}
    };
  }, []);

  useEffect(() => {
    if (!targetUserId) return;

    apiService
      .get(`api/User/${targetUserId}/profile`)
      .then((res) => {
        const d = res?.data;
        if (d) {
          setFriendProfile((prev) => ({
            ...prev,
            name: d.displayName || d.name || prev.name,
            avatar: d.profilePictureUrl || d.avatarUrl || prev.avatar,
            ...d,
          }));
        }
      })
      .catch(() => {});

    if (!effUserId) return;
    setLoadingChat(true);

    if (!signalRService.isConnected()) {
      signalRService.startConnection(effUserId).catch(() => {});
    }

    Promise.all([
      apiService.get(`api/PrivateMessage/${effUserId}/chat/${targetUserId}`, {
        page: 1,
        pageSize: 50,
      }),
      apiService.post(`api/PrivateMessage/${effUserId}/read/${targetUserId}`, {}).catch(() => null),
    ])
      .then(([chatRes]) => {
        const data = chatRes?.data;
        if (data?.user) {
          setFriendProfile((prev) => ({
            ...prev,
            name: data.user.userName || prev.name,
            avatar: isValidAvatarField(data.user.userAvatar) ? data.user.userAvatar : prev.avatar,
            svip: data.user.svip || prev.svip,
            level: data.user.level || prev.level,
            isOnline: Boolean(data.isOnline),
          }));
        }

        const rawMsgs = data?.messages?.data || (Array.isArray(data?.messages) ? data.messages : []);
        serverMsgIdsRef.current = new Set(
          rawMsgs.filter((m) => m?.id != null).map((m) => String(m.id))
        );
        rawMsgs.forEach((m) => {
          if (Number(m?.messageType) === 6 && m?.referenceId) {
            fetchRoomInviteInfo(m.referenceId);
          }
        });
        setMessages(buildChatListItems(rawMsgs, effUserId));
      })
      .catch((err) => {
        console.log('PrivateMessage chat fetch error:', err?.message || err);
      })
      .finally(() => {
        setLoadingChat(false);
      });
  }, [targetUserId, effUserId]);

  useEffect(() => {
    if (!targetUserId || !effUserId) return undefined;
    const sub = DeviceEventEmitter.addListener('onSignalRPrivateMessage', (ev) => {
      if (!ev) return;
      const isThisConversation =
        (String(ev.senderId) === String(targetUserId) && String(ev.receiverId) === String(effUserId)) ||
        (String(ev.senderId) === String(effUserId) && String(ev.receiverId) === String(targetUserId));
      if (!isThisConversation) return;

      if (ev.id != null && serverMsgIdsRef.current.has(String(ev.id))) {
        return;
      }
      if (ev.id != null) {
        serverMsgIdsRef.current.add(String(ev.id));
      }

      if (Number(ev.messageType) === 6 && ev.referenceId) {
        fetchRoomInviteInfo(ev.referenceId);
      }

      const mapped = mapServerPrivateMessage(ev, effUserId);
      setMessages((prev) => {
        if (prev.some((m) => m.id === mapped.id)) return prev;
        if (String(ev.senderId) === String(effUserId)) {
          const pendingIdx = prev.findIndex((m) => m.pendingLocal && m.type === mapped.type);
          if (pendingIdx >= 0) {
            const copy = [...prev];
            copy[pendingIdx] = mapped;
            return copy;
          }
        }
        const dateLabel = formatIsoDateKey(ev.sentAt);
        const hasDateHeader = prev.some((item) => item.type === 'date' && item.text === dateLabel);
        const additions = hasDateHeader
          ? [mapped]
          : [{ id: `date-${dateLabel}-${Date.now()}`, type: 'date', text: dateLabel }, mapped];
        return [...prev, ...additions];
      });

      if (String(ev.senderId) === String(targetUserId)) {
        apiService.post(`api/PrivateMessage/${effUserId}/read/${targetUserId}`, {}).catch(() => {});
      }
    });
    return () => sub.remove();
  }, [targetUserId, effUserId]);

  const handleOpenFriendProfile = () => {
    navigation.navigate('UserProfileDetailScreen', {
      userId: friendProfile.userId || friendProfile.id,
      searchedProfile: friendProfile,
    });
  };

  const handleCallPress = () => {
    Alert.alert('Voice Call', `Calling ${friendProfile.name || 'Friend'} is coming soon.`);
  };

  const handleMorePress = () => {
    setShowMoreMenu((prev) => !prev);
  };

  const handleOpenPrivateChatTheme = () => {
    setShowMoreMenu(false);
    setShowPrivateThemeModal(true);
  };

  const handleReportFriend = () => {
    setShowMoreMenu(false);
    Alert.alert(
      'Report User',
      `Are you sure you want to report ${friendProfile.name || 'this user'}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Report',
          style: 'destructive',
          onPress: async () => {
            try {
              const targetId = friendProfile.userId || friendProfile.id;
              if (targetId) {
                await apiService.post(`api/User/${targetId}/report`, {
                  reason: 'Inappropriate behavior in private chat',
                }).catch(() => {});
              }
            } catch (e) {}
            Alert.alert('Reported', 'Thank you. Your report has been submitted.');
          },
        },
      ]
    );
  };

  const handlePickCustomPrivateTheme = async () => {
    try {
      const result = await launchImageLibrary({
        mediaType: 'photo',
        quality: 0.85,
        selectionLimit: 1,
      });
      if (result.didCancel || !result.assets?.[0]?.uri) return;
      setCustomPrivateThemeUri(result.assets[0].uri);
      setSelectedPrivateTheme('custom');
      setShowPrivateThemeModal(false);
    } catch (e) {
      console.log('Private theme pick error:', e);
    }
  };

  const handleApplyPrivateTheme = (themeKey) => {
    setSelectedPrivateTheme(themeKey);
    setShowPrivateThemeModal(false);
  };

  const reconcileLocalMessage = (localId, savedObj) => {
    if (!savedObj || savedObj.id == null) return;
    serverMsgIdsRef.current.add(String(savedObj.id));
    const mapped = mapServerPrivateMessage(savedObj, effUserId);
    setMessages((prev) => {
      const alreadyExists = prev.some((m) => m.id === mapped.id);
      if (alreadyExists) {
        return prev.filter((m) => m.id !== localId);
      }
      return prev.map((m) => (m.id === localId ? mapped : m));
    });
  };

  const handleSend = async () => {
    const textToSend = inputText.trim();
    if (!textToSend || !effUserId || !targetUserId) return;

    const localId = `tmp-${Date.now()}`;
    const todayLabel = formatTodayLabel();
    const newMessage = {
      id: localId,
      pendingLocal: true,
      type: 'outgoing_text',
      text: textToSend,
      timeText: formatNowTime(),
    };
    setMessages((prev) => {
      const hasDate = prev.some((m) => m.type === 'date' && m.text === todayLabel);
      return hasDate
        ? [...prev, newMessage]
        : [...prev, { id: `date-${todayLabel}-${Date.now()}`, type: 'date', text: todayLabel }, newMessage];
    });
    setInputText('');
    setShowEmojiModal(false);

    try {
      const res = await apiService.post('api/PrivateMessage/send', {
        senderId: Number(effUserId),
        receiverId: Number(targetUserId),
        messageType: 1,
        text: textToSend,
        mediaUrl: null,
      });
      if (res?.data?.id != null) {
        reconcileLocalMessage(localId, res.data);
      }
    } catch (err) {
      console.log('DirectChat PrivateMessage send error:', err?.response?.data || err?.message);
    }
  };

  const handleSelectSvgaEmoji = async (em) => {
    if (!em?.id || !effUserId || !targetUserId) return;
    setShowEmojiModal(false);
    const markerText = `[SVGA_EMOJI]:${em.id}`;
    const localId = `tmp-svga-${Date.now()}`;
    const todayLabel = formatTodayLabel();
    const newMessage = {
      id: localId,
      pendingLocal: true,
      type: 'outgoing_svga_emoji',
      svgaEmojiId: em.id,
      timeText: formatNowTime(),
    };
    setMessages((prev) => {
      const hasDate = prev.some((m) => m.type === 'date' && m.text === todayLabel);
      return hasDate
        ? [...prev, newMessage]
        : [...prev, { id: `date-${todayLabel}-${Date.now()}`, type: 'date', text: todayLabel }, newMessage];
    });
    try {
      const res = await apiService.post('api/PrivateMessage/send', {
        senderId: Number(effUserId),
        receiverId: Number(targetUserId),
        messageType: 1,
        text: markerText,
        mediaUrl: null,
      });
      if (res?.data?.id != null) {
        reconcileLocalMessage(localId, res.data);
      }
    } catch (err) {
      console.log('DirectChat SVGA emoji send error:', err?.response?.data || err?.message);
    }
  };

  const handlePickImage = async () => {
    if (!effUserId || !targetUserId) return;
    try {
      const result = await launchImageLibrary({ mediaType: 'photo', quality: 0.8 });
      if (result.didCancel || !result.assets || result.assets.length === 0) return;
      const asset = result.assets[0];
      if (!asset?.uri) return;

      const localMsgId = `img-${Date.now()}`;
      const todayLabel = formatTodayLabel();
      const localMsg = {
        id: localMsgId,
        pendingLocal: true,
        type: 'outgoing_image',
        imageUri: asset.uri,
        timeText: formatNowTime(),
      };
      setMessages((prev) => {
        const hasDate = prev.some((m) => m.type === 'date' && m.text === todayLabel);
        return hasDate
          ? [...prev, localMsg]
          : [...prev, { id: `date-${todayLabel}-${Date.now()}`, type: 'date', text: todayLabel }, localMsg];
      });
      setShowEmojiModal(false);
      setUploadingImage(true);

      const ext = (asset.fileName || asset.uri || '').split('.').pop()?.split('?')[0]?.toLowerCase();
      const safeExt = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp'].includes(ext) ? ext : 'jpg';
      const fileName = asset.fileName || `dm_${Date.now()}.${safeExt}`;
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
      formData.append('userId', String(effUserId));

      const uploadRes = await apiService.post('api/PrivateMessage/upload-media', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 30000,
      });
      const rawMediaUrl =
        uploadRes?.data?.mediaUrl ||
        uploadRes?.mediaUrl ||
        uploadRes?.data?.url ||
        uploadRes?.url;

      if (rawMediaUrl) {
        const sendRes = await apiService.post('api/PrivateMessage/send', {
          senderId: Number(effUserId),
          receiverId: Number(targetUserId),
          messageType: 2,
          text: null,
          mediaUrl: rawMediaUrl,
        });
        if (sendRes?.data?.id != null) {
          reconcileLocalMessage(localMsgId, sendRes.data);
        } else {
          const uploadedImageUrl = resolveMediaUri(rawMediaUrl);
          if (uploadedImageUrl) {
            setMessages((prev) =>
              prev.map((m) => (m.id === localMsgId ? { ...m, imageUri: uploadedImageUrl, pendingLocal: false } : m))
            );
          }
        }
      }
    } catch (err) {
      console.log('DirectChat image upload error:', err?.response?.data || err?.message);
    } finally {
      setUploadingImage(false);
    }
  };

  const handleStartVoiceRecording = async () => {
    if (isRecordingVoice || sendingVoice) return;
    if (!VoiceAudio?.startRecording) {
      Alert.alert('Rebuild Required', 'Voice recorder native module needs app rebuild.');
      return;
    }
    try {
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.RECORD_AUDIO
        );
        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          Alert.alert('Permission Required', 'Microphone permission is needed to record voice messages.');
          return;
        }
      }
      await VoiceAudio.stopPlaying().catch(() => {});
      setPlayingVoiceId(null);
      await VoiceAudio.startRecording();
      setRecordSeconds(0);
      setIsRecordingVoice(true);
      if (recordTimerRef.current) clearInterval(recordTimerRef.current);
      recordTimerRef.current = setInterval(() => {
        setRecordSeconds((s) => s + 1);
      }, 1000);
    } catch (err) {
      Alert.alert('Voice Error', err?.message || 'Could not start recording.');
      setIsRecordingVoice(false);
    }
  };

  const handleCancelVoiceRecording = async () => {
    if (recordTimerRef.current) {
      clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    setIsRecordingVoice(false);
    setRecordSeconds(0);
    try {
      await VoiceAudio?.cancelRecording?.();
    } catch {}
  };

  const handleSendVoiceRecording = async () => {
    if (!isRecordingVoice || !effUserId || !targetUserId) return;
    if (recordTimerRef.current) {
      clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    setIsRecordingVoice(false);
    setSendingVoice(true);

    try {
      const rec = await VoiceAudio.stopRecording();
      setRecordSeconds(0);
      if (!rec?.uri) return;

      const localVoiceId = `voice-${Date.now()}`;
      const todayLabel = formatTodayLabel();
      const localMsg = {
        id: localVoiceId,
        pendingLocal: true,
        type: 'outgoing_voice',
        mediaUrl: rec.uri,
        duration: rec.durationLabel || '00:01',
        timeText: formatNowTime(),
      };
      setMessages((prev) => {
        const hasDate = prev.some((m) => m.type === 'date' && m.text === todayLabel);
        return hasDate
          ? [...prev, localMsg]
          : [...prev, { id: `date-${todayLabel}-${Date.now()}`, type: 'date', text: todayLabel }, localMsg];
      });

      const formData = new FormData();
      formData.append('file', {
        uri: rec.uri,
        type: 'audio/mp4',
        name: `voice_${Date.now()}.m4a`,
      });
      formData.append('userId', String(effUserId));

      const uploadRes = await apiService.post('api/PrivateMessage/upload-media', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 30000,
      });
      const rawMediaUrl = uploadRes?.data?.mediaUrl || uploadRes?.mediaUrl;
      if (rawMediaUrl) {
        const sendRes = await apiService.post('api/PrivateMessage/send', {
          senderId: Number(effUserId),
          receiverId: Number(targetUserId),
          messageType: 3,
          text: rec.durationLabel || '00:01',
          mediaUrl: rawMediaUrl,
        });
        if (sendRes?.data?.id != null) {
          reconcileLocalMessage(localVoiceId, sendRes.data);
        }
      }
    } catch (err) {
      console.log('Voice send error:', err?.response?.data || err?.message);
      Alert.alert('Voice Send Failed', err?.response?.data?.message || err?.message || 'Could not send voice message.');
    } finally {
      setSendingVoice(false);
    }
  };

  const handleToggleVoicePlay = async (item) => {
    if (!VoiceAudio?.startPlaying) {
      Alert.alert('Rebuild Required', 'Voice player native module needs app rebuild.');
      return;
    }
    try {
      if (playingVoiceId === item.id) {
        await VoiceAudio.stopPlaying();
        setPlayingVoiceId(null);
        return;
      }
      if (!item.mediaUrl) {
        Alert.alert('Voice Unavailable', 'Audio file URL not found.');
        return;
      }
      setPlayingVoiceId(item.id);
      await VoiceAudio.startPlaying(item.mediaUrl, item.id);
    } catch (err) {
      setPlayingVoiceId(null);
      Alert.alert('Playback Error', 'Could not play voice message.');
    }
  };

  const renderMessageItem = ({ item }) => {
    switch (item.type) {
      case 'date':
        return (
          <View style={styles.dateRow}>
            <View style={styles.dateLine} />
            <Text style={styles.dateText}>{item.text}</Text>
            <View style={styles.dateLine} />
          </View>
        );

      case 'incoming_image':
        return (
          <View style={styles.incomingMsgWrap}>
            <View style={styles.incomingImageOuter}>
              <Image source={{ uri: item.imageUri }} style={styles.msgImageInner} resizeMode="cover" />
            </View>
            <Text style={styles.imageTimeText}>{item.timeText || '10:11 AM'}</Text>
          </View>
        );

      case 'outgoing_image':
        return (
          <View style={styles.outgoingMsgWrap}>
            <View style={styles.outgoingImageOuter}>
              <Image source={{ uri: item.imageUri }} style={styles.outgoingMsgImageInner} resizeMode="cover" />
            </View>
            <View style={styles.outgoingMetaRow}>
              <Text style={styles.mutedTimeText}>{item.timeText || '10:12 AM'}</Text>
              <DoubleCheckMark />
            </View>
          </View>
        );

      case 'incoming_text':
        return (
          <View style={styles.incomingMsgWrap}>
            <View style={styles.incomingBubble}>
              <Text style={styles.bubbleText}>{item.text}</Text>
            </View>
            <Text style={styles.mutedTimeText}>{item.timeText || '10:11 AM'}</Text>
          </View>
        );

      case 'outgoing_text':
        return (
          <View style={styles.outgoingMsgWrap}>
            <View style={styles.outgoingBubble}>
              <Text style={styles.outgoingBubbleText}>{item.text}</Text>
            </View>
            <View style={styles.outgoingMetaRow}>
              <Text style={styles.mutedTimeText}>{item.timeText || '10:12 AM'}</Text>
              <DoubleCheckMark />
            </View>
          </View>
        );

      case 'incoming_svga_emoji':
      case 'outgoing_svga_emoji': {
        const em = findSvgaEmojiById(item.svgaEmojiId);
        const isOut = item.type === 'outgoing_svga_emoji';
        return (
          <View style={isOut ? styles.outgoingMsgWrap : styles.incomingMsgWrap}>
            {em ? (
              <SvgaPlayer
                source={resolveSvgaEmojiSource(em.asset, em.assetName)}
                style={styles.chatSvgaEmoji}
                loops={0}
                autoPlay={true}
                align="center"
                clearsAfterStop={false}
              />
            ) : (
              <View style={isOut ? styles.outgoingBubble : styles.incomingBubble}>
                <Text style={isOut ? styles.outgoingBubbleText : styles.bubbleText}>
                  {item.svgaEmojiId || '😊'}
                </Text>
              </View>
            )}
            {isOut ? (
              <View style={styles.outgoingMetaRow}>
                <Text style={styles.mutedTimeText}>{item.timeText || ''}</Text>
                <DoubleCheckMark />
              </View>
            ) : (
              <Text style={styles.mutedTimeText}>{item.timeText || ''}</Text>
            )}
          </View>
        );
      }

      case 'outgoing_voice': {
        const isPlay = playingVoiceId === item.id;
        return (
          <View style={styles.outgoingMsgWrap}>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => handleToggleVoicePlay(item)}
              style={styles.outgoingVoiceBubble}
            >
              <View style={styles.voicePlayCircle}>
                {isPlay ? (
                  <Pause size={rs(15)} color="#9954C2" fill="#9954C2" />
                ) : (
                  <View style={styles.voicePlayTriangleWrap}>
                    <SvgXml xml={VOICE_PLAY_TRIANGLE_SVG} width={rw(12.6)} height={rh(14)} />
                  </View>
                )}
              </View>
              <View style={styles.voiceBarShort} />
              <View style={styles.voiceWaveRow}>
                <SvgXml xml={VOICE_WAVEFORM_SVG} width={rw(40)} height={rh(27.75)} />
                <SvgXml xml={VOICE_WAVEFORM_SVG} width={rw(40)} height={rh(27.75)} />
                <SvgXml xml={VOICE_WAVEFORM_SVG} width={rw(40)} height={rh(27.75)} />
              </View>
              <View style={styles.voiceBarTail} />
              <Text style={styles.voiceDurationText}>{item.duration || '00:50'}</Text>
            </TouchableOpacity>
            <View style={styles.outgoingMetaRow}>
              <Text style={styles.mutedTimeText}>{item.timeText || '10:12 AM'}</Text>
              <DoubleCheckMark />
            </View>
          </View>
        );
      }

      case 'incoming_voice': {
        const isPlay = playingVoiceId === item.id;
        return (
          <View style={styles.incomingMsgWrap}>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => handleToggleVoicePlay(item)}
              style={[styles.outgoingVoiceBubble, styles.incomingVoiceBubble]}
            >
              <View style={styles.voicePlayCircle}>
                {isPlay ? (
                  <Pause size={rs(15)} color="#9954C2" fill="#9954C2" />
                ) : (
                  <View style={styles.voicePlayTriangleWrap}>
                    <SvgXml xml={VOICE_PLAY_TRIANGLE_SVG} width={rw(12.6)} height={rh(14)} />
                  </View>
                )}
              </View>
              <View style={styles.voiceBarShort} />
              <View style={styles.voiceWaveRow}>
                <SvgXml xml={VOICE_WAVEFORM_SVG} width={rw(40)} height={rh(27.75)} />
                <SvgXml xml={VOICE_WAVEFORM_SVG} width={rw(40)} height={rh(27.75)} />
                <SvgXml xml={VOICE_WAVEFORM_SVG} width={rw(40)} height={rh(27.75)} />
              </View>
              <View style={styles.voiceBarTail} />
              <Text style={styles.voiceDurationText}>{item.duration || '00:50'}</Text>
            </TouchableOpacity>
            <Text style={styles.mutedTimeText}>{item.timeText || '10:11 AM'}</Text>
          </View>
        );
      }

      case 'room_invite': {
        const rIdNum = Number(item.roomId);
        const rInfo = rIdNum ? roomInviteMeta[rIdNum] : null;
        const rTitle = (rInfo?.title || rInfo?.name || item.roomTitle || 'Room Invitation').trim();
        const rImageUri = resolveMediaUri(
          rInfo?.imagePath || rInfo?.roomImage || rInfo?.coverImage || item.roomImage
        );
        const isJoiningThis = joiningRoomId === rIdNum;
        const openInvitedRoom = async () => {
          if (!rIdNum || joiningRoomId) return;
          setJoiningRoomId(rIdNum);
          try {
            let fullRoom = rInfo;
            if (!fullRoom) {
              const rRes = await apiService.get(`api/Room/${rIdNum}`).catch(() => null);
              fullRoom = rRes?.data || rRes || { id: rIdNum, title: rTitle };
            }
            if (effUserId) {
              if (!signalRService.isConnected()) {
                await signalRService.startConnection(effUserId);
              }
              const connId = signalRService.getConnectionId();
              const joinRes = await dispatch(
                joinRoom({
                  roomId: rIdNum,
                  userId: Number(effUserId),
                  connectionId: connId,
                })
              );
              dispatch(addToRecentRooms(fullRoom));
              dispatch(closeMinimizedRoom());
              navigation.navigate('ChatScreen', {
                roomData: fullRoom,
                joinData: joinRes?.payload?.data || null,
              });
            } else {
              navigation.navigate('ChatScreen', { roomData: fullRoom });
            }
          } catch (err) {
            Alert.alert('Room Join Failed', err?.message || 'Could not join room.');
          } finally {
            setJoiningRoomId(null);
          }
        };
        return (
          <View style={item.isMine ? styles.outgoingMsgWrap : styles.incomingMsgWrap}>
            <TouchableOpacity
              activeOpacity={0.88}
              disabled={isJoiningThis}
              onPress={openInvitedRoom}
              style={styles.roomInviteCard}
            >
              <View style={styles.roomInviteTopRow}>
                <Text style={styles.roomInviteTitle} numberOfLines={1}>
                  {rTitle}
                </Text>
                {rIdNum ? (
                  <Text style={styles.roomInviteIdBadge} numberOfLines={1}>
                    ID:{rIdNum}
                  </Text>
                ) : null}
              </View>
              <Text style={styles.roomInviteSubtitle} numberOfLines={2}>
                Let's talk about interesting topics together
              </Text>
              <Image
                source={rImageUri ? { uri: rImageUri } : DEFAULT_ROOM_COVER}
                style={styles.roomInviteCover}
                resizeMode="cover"
              />
              <TouchableOpacity
                activeOpacity={0.85}
                disabled={isJoiningThis}
                onPress={openInvitedRoom}
                style={styles.roomInviteActionBtn}
              >
                {isJoiningThis ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.roomInviteActionText}>Room Invitation</Text>
                )}
              </TouchableOpacity>
            </TouchableOpacity>
            {item.isMine ? (
              <View style={styles.outgoingMetaRow}>
                <Text style={styles.mutedTimeText}>{item.timeText || ''}</Text>
                <DoubleCheckMark />
              </View>
            ) : (
              <Text style={styles.mutedTimeText}>{item.timeText || ''}</Text>
            )}
          </View>
        );
      }

      case 'proposal_card':
        return (
          <View style={styles.outgoingMsgWrap}>
            <LinearGradient
              colors={['#2B133B', '#461066']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.cpCard}
            >
              <Heart color="#FF4F7E" fill="#FF4F7E" size={rs(22)} />
              <View style={styles.cpCardTextWrap}>
                <Text style={styles.cpCardTitle}>{item.title}</Text>
                <Text style={styles.cpCardDesc}>{item.desc}</Text>
              </View>
              <TouchableOpacity
                style={styles.cpViewBtn}
                onPress={() => navigation.navigate('CPSpaceScreen')}
              >
                <Text style={styles.cpViewBtnText}>{item.btnText || 'View'}</Text>
              </TouchableOpacity>
            </LinearGradient>
          </View>
        );

      default:
        return null;
    }
  };

  const topInset = Math.max(insets.top, StatusBar.currentHeight || 0);
  const displayId = friendProfile.profileId || friendProfile.userId || friendProfile.id || '5625635';

  const activeThemeBackground =
    selectedPrivateTheme === 'custom' && customPrivateThemeUri
      ? { uri: customPrivateThemeUri }
      : selectedPrivateTheme === 'svip_1' || selectedPrivateTheme === 'cp_1'
      ? PRIVATE_THEME_SAMPLE
      : null;

  const themeHPad = Math.floor(rw(18));
  const themeColGap = Math.floor(rw(13));
  const themeInnerW = winWidth - 2 - themeHPad * 2;
  const themeCardW = Math.floor((themeInnerW - themeColGap - 2) / 2);
  const themeSheetHeight = Math.min(
    rh(608) + Math.max(insets.bottom - rh(12), 0),
    winHeight - Math.max(insets.top, 8)
  );
  const moreMenuTop = topInset + rh(9) + rs(40) + rh(4);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#120B0B" translucent />

      {activeThemeBackground ? (
        <>
          <Image
            source={activeThemeBackground}
            style={StyleSheet.absoluteFillObject}
            resizeMode="cover"
          />
          <View pointerEvents="none" style={styles.themeBgOverlay} />
        </>
      ) : null}

      {/* Top-right Figma radial glow (106:489) */}
      <View pointerEvents="none" style={styles.topRightGlow}>
        <SvgXml xml={TOP_RIGHT_GLOW_SVG} width={rs(343)} height={rs(343)} />
      </View>

      {/* Header (106:496..106:618) */}
      <View style={[styles.headerWrap, { paddingTop: topInset + rh(9) }]}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => navigation.goBack()} activeOpacity={0.75} style={styles.backBtn}>
            <SvgXml xml={TIPS_BACK_ARROW_SVG} width={rs(40)} height={rs(40)} />
          </TouchableOpacity>

          <Text style={styles.headerName} numberOfLines={1}>
            {friendProfile.name || 'Friend'}
          </Text>

          <View style={styles.headerActions}>
            <TouchableOpacity onPress={handleCallPress} activeOpacity={0.75} style={styles.headerActionBtn}>
              <Image source={ICON_CALL} style={styles.headerCallIcon} resizeMode="contain" />
            </TouchableOpacity>
            <TouchableOpacity onPress={handleMorePress} activeOpacity={0.75} style={styles.headerActionBtn}>
              <Image source={ICON_MORE} style={styles.headerMoreIcon} resizeMode="contain" />
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.headerDivider} />
      </View>

      {/* Chat List + Scrollable Purple Friend Card + KeyboardAvoiding Footer */}
      <KeyboardAvoidingView
        style={styles.flexOne}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={0}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderMessageItem}
          contentContainerStyle={[styles.chatListContent, { flexGrow: 1 }]}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <LinearGradient
              colors={['#9954C2', '#6708A0']}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={styles.profileBannerCard}
            >
              <TouchableOpacity onPress={handleOpenFriendProfile} activeOpacity={0.85}>
                <Image source={friendAvatarSrc} style={styles.bannerAvatar} resizeMode="cover" />
              </TouchableOpacity>

              <View style={styles.bannerInfo}>
                <Text style={styles.bannerName} numberOfLines={1}>
                  {friendProfile.name || 'Friend'}
                </Text>
                <Text style={styles.bannerId} numberOfLines={1}>
                  ID {displayId}
                </Text>
                <View style={styles.bannerBadgesRow}>
                  <Image source={BADGE_STAR_22} style={styles.badgeStar} resizeMode="contain" />
                  <Image source={BADGE_DIAMOND_10} style={styles.badgeDiamond} resizeMode="contain" />
                </View>
              </View>

              <TouchableOpacity
                style={styles.viewHomeBtn}
                onPress={handleOpenFriendProfile}
                activeOpacity={0.8}
              >
                <Text style={styles.viewHomeBtnText}>View Home</Text>
              </TouchableOpacity>
            </LinearGradient>
          }
          ListEmptyComponent={
            <View style={styles.chatEmptyWrap}>
              {loadingChat ? (
                <ActivityIndicator size="small" color="#9954C2" />
              ) : (
                <Text style={styles.chatEmptyText}>Say hi to start chatting</Text>
              )}
            </View>
          }
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
        />

        {/* Bottom Input Bar / Recording Bar (106:596..106:620) */}
        {isRecordingVoice ? (
          <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, rh(12)) }]}>
            <TouchableOpacity
              style={styles.micBtn}
              activeOpacity={0.75}
              onPress={handleCancelVoiceRecording}
            >
              <Trash2 size={rs(20)} color="#FFFFFF" />
            </TouchableOpacity>

            <View style={[styles.inputPill, styles.recordingPill]}>
              <View style={styles.recordingDot} />
              <Text style={styles.recordingTimerText}>
                {`Recording ${String(Math.floor(recordSeconds / 60)).padStart(2, '0')}:${String(recordSeconds % 60).padStart(2, '0')}`}
              </Text>
            </View>

            <TouchableOpacity
              onPress={handleSendVoiceRecording}
              activeOpacity={0.8}
              style={styles.sendBtn}
              disabled={sendingVoice}
            >
              {sendingVoice ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <SvgXml xml={SEND_PLANE_SVG} width={rw(20.78)} height={rh(18.62)} />
              )}
            </TouchableOpacity>
          </View>
        ) : (
          <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, rh(12)) }]}>
            <TouchableOpacity
              style={styles.micBtn}
              activeOpacity={0.75}
              disabled={sendingVoice}
              onPress={handleStartVoiceRecording}
            >
              {sendingVoice ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <SvgXml xml={MIC_ICON_SVG} width={rw(17.5)} height={rh(21.5)} />
              )}
            </TouchableOpacity>

            <View style={styles.inputPill}>
              <TextInput
                style={styles.textInput}
                placeholder="Type a message"
                placeholderTextColor="rgba(255, 255, 255, 0.90)"
                value={inputText}
                onChangeText={setInputText}
                returnKeyType="send"
                onSubmitEditing={handleSend}
              />
              <TouchableOpacity
                onPress={() => {
                  Keyboard.dismiss();
                  setTimeout(() => setShowEmojiModal(true), 80);
                }}
                activeOpacity={0.75}
                style={styles.pillIconBtn}
              >
                <Image source={ICON_EMOJI} style={styles.emojiIcon} resizeMode="contain" />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handlePickImage}
                activeOpacity={0.75}
                style={styles.galleryBtn}
                disabled={uploadingImage}
              >
                {uploadingImage ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Image source={ICON_GALLERY} style={styles.galleryIcon} resizeMode="contain" />
                )}
              </TouchableOpacity>
            </View>

            <TouchableOpacity onPress={handleSend} activeOpacity={0.8} style={styles.sendBtn}>
              <SvgXml xml={SEND_PLANE_SVG} width={rw(20.78)} height={rh(18.62)} />
            </TouchableOpacity>
          </View>
        )}
      </KeyboardAvoidingView>

      {/* SVGA Emoji Popup Modal (Matches ChatRoom Keyboard Emoji Popup) */}
      <Modal
        transparent={true}
        visible={showEmojiModal}
        animationType="slide"
        statusBarTranslucent={true}
        onRequestClose={() => setShowEmojiModal(false)}
      >
        <View style={styles.themeModalBackdrop}>
          <TouchableOpacity
            style={styles.themeModalDismissArea}
            activeOpacity={1}
            onPress={() => setShowEmojiModal(false)}
          />
          <View style={[styles.emojiModalContainer, { paddingBottom: Math.max(insets.bottom, rh(20)) }]}>
            <Text style={styles.emojiModalTitle}>Emojis</Text>
            {showEmojiModal && (
              <FlatList
                data={SVGA_EMOJI_CATALOG}
                numColumns={4}
                keyExtractor={(item) => `dm-emoji-svga-${item.id}`}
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
                    onPress={() => handleSelectSvgaEmoji(em)}
                  >
                    <View style={styles.emojiSvgaWrap} pointerEvents="none">
                      <SvgaPlayer
                        source={resolveSvgaEmojiSource(em.asset, em.assetName)}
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

      {/* Header 3-Dots Popover Menu (Figma 116:746) */}
      <Modal
        visible={showMoreMenu}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setShowMoreMenu(false)}
      >
        <View style={styles.moreMenuBackdrop}>
          <TouchableOpacity
            style={StyleSheet.absoluteFillObject}
            activeOpacity={1}
            onPress={() => setShowMoreMenu(false)}
          />
          <View style={[styles.moreMenuCard, { top: moreMenuTop, right: rw(16) }]}>
            <TouchableOpacity
              activeOpacity={0.75}
              onPress={handleOpenPrivateChatTheme}
              style={styles.moreMenuItemBtn}
            >
              <Text style={styles.moreMenuItemText} numberOfLines={1}>
                Private chat theme
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.75}
              onPress={handleReportFriend}
              style={styles.moreMenuItemBtn}
            >
              <Text style={styles.moreMenuItemText} numberOfLines={1}>
                Report
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.75}
              onPress={() => setShowMoreMenu(false)}
              style={styles.moreMenuItemBtn}
            >
              <Text style={styles.moreMenuItemText} numberOfLines={1}>
                Cancel
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Private Chat Theme Bottom Sheet (Figma 116:756 SVIP & 116:791 CP) */}
      <Modal
        visible={showPrivateThemeModal}
        transparent
        animationType="slide"
        statusBarTranslucent
        onRequestClose={() => setShowPrivateThemeModal(false)}
      >
        <View style={styles.themeModalBackdrop}>
          <TouchableOpacity
            style={styles.themeModalDismissArea}
            activeOpacity={1}
            onPress={() => setShowPrivateThemeModal(false)}
          />
          <View style={[styles.themeSheet, { height: themeSheetHeight }]}>
            {/* Header Row (116:769 Back Arrow + 116:759 Title) */}
            <View style={styles.themeHeaderRow}>
              <TouchableOpacity
                activeOpacity={0.75}
                onPress={() => setShowPrivateThemeModal(false)}
                style={styles.themeBackBtn}
              >
                <SvgXml xml={TIPS_BACK_ARROW_SVG} width={rs(40)} height={rs(40)} />
              </TouchableOpacity>
              <Text style={styles.themeHeaderTitle} numberOfLines={1}>
                Private Chat Theme
              </Text>
            </View>

            {/* Header Divider (116:768) */}
            <View style={styles.themeHeaderDivider} />

            {/* Tabs Row: SVIP | CP (116:760..116:762, 116:772, 116:807) */}
            <View style={styles.themeTabsRow}>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setPrivateThemeTab('svip')}
                style={styles.themeTabCol}
              >
                <Text
                  style={[
                    styles.themeTabLabel,
                    privateThemeTab === 'svip' && styles.themeTabLabelActive,
                  ]}
                >
                  SVIP
                </Text>
                {privateThemeTab === 'svip' ? (
                  <View style={styles.themeTabUnderline} />
                ) : (
                  <View style={styles.themeTabUnderlinePlaceholder} />
                )}
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setPrivateThemeTab('cp')}
                style={styles.themeTabCol}
              >
                <Text
                  style={[
                    styles.themeTabLabel,
                    privateThemeTab === 'cp' && styles.themeTabLabelActive,
                  ]}
                >
                  CP
                </Text>
                {privateThemeTab === 'cp' ? (
                  <View style={styles.themeTabUnderline} />
                ) : (
                  <View style={styles.themeTabUnderlinePlaceholder} />
                )}
              </TouchableOpacity>
            </View>

            {/* 2x2 Theme Cards Grid (116:773..116:787) */}
            <ScrollView
              bounces={false}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={[
                styles.themeGridScrollContent,
                {
                  paddingHorizontal: themeHPad,
                  paddingBottom: Math.max(insets.bottom, rh(24)),
                },
              ]}
            >
              {/* Row 1: Custom '+' Card + Default Themes Card */}
              <View style={[styles.themeGridRow, { gap: themeColGap }]}>
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={handlePickCustomPrivateTheme}
                  style={[
                    styles.themePlusCard,
                    { width: themeCardW },
                    selectedPrivateTheme === 'custom' && styles.themeSelectedBorder,
                  ]}
                >
                  {customPrivateThemeUri ? (
                    <Image
                      source={{ uri: customPrivateThemeUri }}
                      style={[StyleSheet.absoluteFillObject, { borderRadius: rs(12) }]}
                      resizeMode="cover"
                    />
                  ) : null}
                  <View style={styles.themePlusRotateWrap}>
                    <SvgXml xml={PRIVATE_THEME_PLUS_SVG} width={rs(25.82)} height={rs(25.82)} />
                  </View>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => handleApplyPrivateTheme('default')}
                  style={[
                    styles.themeImgCard,
                    { width: themeCardW },
                    selectedPrivateTheme === 'default' && styles.themeCardActiveGlow,
                  ]}
                >
                  <Image
                    source={PRIVATE_THEME_SAMPLE}
                    style={styles.themeCardBgImg}
                    resizeMode="cover"
                  />
                  <View style={styles.themeDefaultFooter}>
                    <Text style={styles.themeCardTagText} numberOfLines={1}>
                      Default Themes
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>

              {/* Row 2: SVIP Card + CP Card */}
              <View style={[styles.themeGridRow, { gap: themeColGap, marginTop: rh(16) }]}>
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => handleApplyPrivateTheme('svip_1')}
                  style={[
                    styles.themeImgCard,
                    { width: themeCardW },
                    selectedPrivateTheme === 'svip_1' && styles.themeCardActiveGlow,
                  ]}
                >
                  <Image
                    source={PRIVATE_THEME_SAMPLE}
                    style={styles.themeCardBgImg}
                    resizeMode="cover"
                  />
                  <View style={styles.themeTopLeftBadge}>
                    <Text style={styles.themeCardTagText}>SVIP</Text>
                  </View>
                  <View style={styles.themeBottomApplyPill}>
                    <Text style={styles.themeCardTagText}>
                      {selectedPrivateTheme === 'svip_1' ? 'Applied' : 'Apply Theme'}
                    </Text>
                  </View>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => handleApplyPrivateTheme('cp_1')}
                  style={[
                    styles.themeImgCard,
                    { width: themeCardW },
                    selectedPrivateTheme === 'cp_1' && styles.themeCardActiveGlow,
                  ]}
                >
                  <Image
                    source={PRIVATE_THEME_SAMPLE}
                    style={styles.themeCardBgImg}
                    resizeMode="cover"
                  />
                  <View style={styles.themeTopLeftBadge}>
                    <Text style={styles.themeCardTagText}>CP</Text>
                  </View>
                  <View style={styles.themeBottomApplyPill}>
                    <Text style={styles.themeCardTagText}>
                      {selectedPrivateTheme === 'cp_1' ? 'Applied' : 'Apply Theme'}
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  flexOne: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: '#120B0B',
  },
  topRightGlow: {
    position: 'absolute',
    left: rw(169),
    top: -rh(105.5),
    width: rs(343),
    height: rs(343),
  },
  headerWrap: {
    paddingHorizontal: rw(16),
  },
  headerRow: {
    height: rs(40),
    flexDirection: 'row',
    alignItems: 'center',
  },
  backBtn: {
    width: rs(40),
    height: rs(40),
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerName: {
    flex: 1,
    marginLeft: rw(16),
    ...figmaText('Inter', '600', 18),
    color: '#FFFFFF',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: rw(13),
  },
  headerActionBtn: {
    width: rs(28),
    height: rs(28),
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCallIcon: {
    width: rs(25),
    height: rs(25),
  },
  headerMoreIcon: {
    width: rs(24.67),
    height: rs(24.67),
    transform: [{ rotate: '90.8deg' }],
  },
  headerDivider: {
    marginTop: rh(16),
    height: 1,
    backgroundColor: 'rgba(217, 217, 217, 0.10)',
  },
  profileBannerCard: {
    marginTop: rh(7),
    marginHorizontal: rw(1),
    marginBottom: rh(14),
    height: rh(89),
    borderRadius: rs(16),
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.53)',
    paddingHorizontal: rw(13),
    flexDirection: 'row',
    alignItems: 'center',
  },
  bannerAvatar: {
    width: rs(66),
    height: rs(66),
    borderRadius: rs(33),
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.47)',
    backgroundColor: '#241A1F',
  },
  bannerInfo: {
    flex: 1,
    marginLeft: rw(11),
    marginRight: rw(8),
    justifyContent: 'center',
  },
  bannerName: {
    ...figmaText('OpenSans', '600', 16, 22),
    color: '#FFFFFF',
  },
  bannerId: {
    ...figmaText('OpenSans', '600', 12, 18),
    color: '#FFFFFF',
    marginTop: rh(1),
  },
  bannerBadgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: rh(5),
  },
  badgeStar: {
    width: rw(27.14),
    height: rh(11.63),
  },
  badgeDiamond: {
    width: rw(27.14),
    height: rh(11.63),
    marginLeft: rw(3.83),
  },
  viewHomeBtn: {
    width: rw(100),
    height: rh(34),
    borderRadius: rs(16),
    backgroundColor: '#461066',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.47)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  viewHomeBtnText: {
    ...figmaText('OpenSans', '600', 12, 16),
    color: '#FFFFFF',
  },
  chatListContent: {
    paddingHorizontal: rw(13),
    paddingTop: rh(10),
    paddingBottom: rh(18),
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: rw(14),
    marginVertical: rh(14),
  },
  dateLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(217, 217, 217, 0.30)',
  },
  dateText: {
    ...figmaText('Inter', '400', 12, 16),
    color: 'rgba(255, 255, 255, 0.72)',
    marginHorizontal: rw(17),
  },
  incomingMsgWrap: {
    alignItems: 'flex-start',
    marginBottom: rh(12),
  },
  outgoingMsgWrap: {
    alignItems: 'flex-end',
    marginBottom: rh(12),
  },
  incomingImageOuter: {
    width: rw(107),
    height: rh(118),
    padding: rs(7),
    backgroundColor: 'rgba(255, 255, 255, 0.17)',
    borderTopLeftRadius: rs(25),
    borderTopRightRadius: rs(25),
    borderBottomRightRadius: rs(25),
    borderBottomLeftRadius: 0,
  },
  msgImageInner: {
    width: '100%',
    height: '100%',
    borderTopLeftRadius: rs(20),
    borderTopRightRadius: rs(20),
    borderBottomRightRadius: rs(20),
    borderBottomLeftRadius: 0,
  },
  outgoingImageOuter: {
    width: rw(130),
    height: rh(144),
    padding: rs(7),
    backgroundColor: '#9954C2',
    borderTopLeftRadius: rs(25),
    borderTopRightRadius: rs(25),
    borderBottomLeftRadius: rs(25),
    borderBottomRightRadius: 0,
  },
  outgoingMsgImageInner: {
    width: '100%',
    height: '100%',
    borderTopLeftRadius: rs(20),
    borderTopRightRadius: rs(20),
    borderBottomLeftRadius: rs(20),
    borderBottomRightRadius: 0,
  },
  imageTimeText: {
    ...figmaText('Inter', '700', 10),
    color: '#FFFFFF',
    marginTop: rh(5),
  },
  incomingBubble: {
    backgroundColor: '#241A1F',
    minHeight: rh(38),
    maxWidth: rw(260),
    paddingHorizontal: rw(20),
    paddingVertical: rh(9),
    borderTopLeftRadius: rs(25),
    borderTopRightRadius: rs(25),
    borderBottomRightRadius: rs(25),
    borderBottomLeftRadius: 0,
    justifyContent: 'center',
  },
  outgoingBubble: {
    backgroundColor: '#9954C2',
    minHeight: rh(38),
    maxWidth: rw(260),
    paddingHorizontal: rw(20),
    paddingVertical: rh(9),
    borderTopLeftRadius: rs(25),
    borderTopRightRadius: rs(25),
    borderBottomLeftRadius: rs(25),
    borderBottomRightRadius: 0,
    justifyContent: 'center',
  },
  bubbleText: {
    ...figmaText('OpenSans', '600', 14, 20),
    color: '#FFFFFF',
  },
  outgoingBubbleText: {
    ...figmaText('OpenSans', '600', 14, 18),
    color: '#FFFFFF',
  },
  mutedTimeText: {
    ...figmaText('Inter', '700', 10),
    color: 'rgba(255, 255, 255, 0.50)',
    marginTop: rh(4),
  },
  outgoingMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: rw(4),
    marginTop: rh(4),
  },
  doubleCheckWrap: {
    height: rs(15),
    justifyContent: 'center',
  },
  doubleCheckSecond: {
    marginTop: -rh(9),
  },
  outgoingVoiceBubble: {
    width: rw(294),
    height: rh(53),
    backgroundColor: '#9954C2',
    borderTopLeftRadius: rs(25),
    borderTopRightRadius: rs(25),
    borderBottomLeftRadius: rs(25),
    borderBottomRightRadius: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: rw(10),
  },
  voicePlayCircle: {
    width: rs(34),
    height: rs(34),
    borderRadius: rs(17),
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  voicePlayTriangleWrap: {
    marginLeft: rw(2),
  },
  voiceBarShort: {
    width: rw(11),
    height: rh(2),
    borderRadius: 1,
    backgroundColor: '#FFFFFF',
    marginLeft: rw(10),
  },
  voiceWaveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: rw(2),
    marginLeft: rw(2),
  },
  voiceBarTail: {
    flex: 1,
    height: rh(2),
    borderRadius: 1,
    backgroundColor: '#FFFFFF',
    marginLeft: rw(2),
  },
  voiceDurationText: {
    ...figmaText('Inter', '700', 10),
    color: 'rgba(255, 255, 255, 0.60)',
    marginLeft: rw(8),
  },
  cpCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: rs(12),
    borderRadius: rs(16),
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.35)',
    maxWidth: rw(290),
    gap: rw(10),
  },
  cpCardTextWrap: {
    flex: 1,
  },
  cpCardTitle: {
    ...figmaText('OpenSans', '600', 13, 18),
    color: '#FFFFFF',
  },
  cpCardDesc: {
    ...figmaText('OpenSans', '400', 11, 15),
    color: 'rgba(255, 255, 255, 0.78)',
  },
  cpViewBtn: {
    backgroundColor: '#9954C2',
    paddingHorizontal: rw(12),
    paddingVertical: rh(6),
    borderRadius: rs(14),
  },
  cpViewBtnText: {
    ...figmaText('OpenSans', '600', 11),
    color: '#FFFFFF',
  },
  emojiBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: '#1E1220',
    paddingVertical: rh(8),
    paddingHorizontal: rw(10),
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.12)',
  },
  emojiChip: {
    paddingHorizontal: rw(4),
    paddingVertical: rh(2),
  },
  emojiChipText: {
    fontSize: rf(20),
  },
  bottomBar: {
    backgroundColor: '#9954C2',
    paddingTop: rh(12),
    paddingHorizontal: rw(16),
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.08,
    shadowRadius: 11,
    elevation: 10,
  },
  micBtn: {
    width: rs(24),
    height: rs(24),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: rw(12),
  },
  inputPill: {
    flex: 1,
    height: rh(40),
    borderRadius: rs(20),
    backgroundColor: 'rgba(244, 244, 244, 0.06)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: rw(18),
    paddingRight: rw(12),
  },
  textInput: {
    flex: 1,
    ...figmaText('OpenSans', '400', 14),
    color: '#FFFFFF',
    paddingVertical: 0,
  },
  pillIconBtn: {
    marginLeft: rw(8),
    justifyContent: 'center',
    alignItems: 'center',
  },
  emojiIcon: {
    width: rs(24),
    height: rs(24),
  },
  galleryBtn: {
    marginLeft: rw(10),
    justifyContent: 'center',
    alignItems: 'center',
  },
  galleryIcon: {
    width: rs(20),
    height: rs(20),
  },
  sendBtn: {
    marginLeft: rw(14),
    width: rw(41.56),
    height: rh(40),
    borderRadius: rs(20),
    backgroundColor: 'rgba(255, 255, 255, 0.19)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  themeBgOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(18, 11, 11, 0.45)',
  },
  moreMenuBackdrop: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  moreMenuCard: {
    position: 'absolute',
    width: rw(139),
    minHeight: rh(110),
    backgroundColor: '#150A0A',
    borderRadius: rs(10),
    paddingHorizontal: rw(14),
    paddingVertical: rh(15),
    gap: rh(16),
    elevation: 20,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
  },
  moreMenuItemBtn: {
    minHeight: rh(16),
    justifyContent: 'center',
  },
  moreMenuItemText: {
    ...figmaText('OpenSans', '600', 12, 16),
    color: '#FFFFFF',
  },
  themeModalBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },
  themeModalDismissArea: {
    flex: 1,
  },
  themeSheet: {
    width: '100%',
    backgroundColor: '#160C11',
    borderTopLeftRadius: rs(30),
    borderTopRightRadius: rs(30),
    borderWidth: 1,
    borderColor: 'rgba(133, 75, 129, 0.49)',
    overflow: 'hidden',
  },
  themeHeaderRow: {
    marginTop: rh(17),
    height: rs(40),
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  themeBackBtn: {
    position: 'absolute',
    left: rw(20.98),
    width: rs(40),
    height: rs(40),
    justifyContent: 'center',
    alignItems: 'center',
  },
  themeHeaderTitle: {
    ...figmaText('Inter', '500', 18),
    color: '#FFFFFF',
    textAlign: 'center',
    paddingLeft: rw(16),
  },
  themeHeaderDivider: {
    marginTop: rh(12.1),
    marginHorizontal: rw(16),
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.10)',
  },
  themeTabsRow: {
    marginTop: rh(18.2),
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: rw(28),
  },
  themeTabCol: {
    flex: 1,
    alignItems: 'center',
  },
  themeTabLabel: {
    ...figmaText('Inter', '500', 16),
    color: '#FFFFFF',
    textAlign: 'center',
  },
  themeTabLabelActive: {
    color: '#2B88FB',
  },
  themeTabUnderline: {
    marginTop: rh(6),
    width: rw(41),
    height: rh(2),
    backgroundColor: '#2B88FB',
  },
  themeTabUnderlinePlaceholder: {
    marginTop: rh(6),
    width: rw(41),
    height: rh(2),
    backgroundColor: 'transparent',
  },
  themeGridScrollContent: {
    paddingTop: rh(19),
  },
  themeGridRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  themePlusCard: {
    height: rh(214),
    borderRadius: rs(12),
    backgroundColor: 'rgba(255, 255, 255, 0.20)',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  themeSelectedBorder: {
    borderWidth: 1,
    borderColor: '#FFFFFF',
  },
  themePlusRotateWrap: {
    transform: [{ rotate: '44.66deg' }],
    justifyContent: 'center',
    alignItems: 'center',
  },
  themeImgCard: {
    height: rh(214),
    borderRadius: rs(12),
    borderWidth: 1,
    borderColor: '#FFFFFF',
    overflow: 'hidden',
    position: 'relative',
  },
  themeCardActiveGlow: {
    borderWidth: 1.5,
    borderColor: '#D65D80',
  },
  themeCardBgImg: {
    width: '100%',
    height: '100%',
    borderRadius: rs(11),
  },
  themeDefaultFooter: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: rh(36),
    backgroundColor: '#9954C2',
    borderTopWidth: 1,
    borderColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  themeTopLeftBadge: {
    position: 'absolute',
    top: 0,
    left: 0,
    height: rh(26),
    paddingHorizontal: rw(10),
    backgroundColor: '#9954C2',
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#FFFFFF',
    borderBottomRightRadius: rs(10),
    justifyContent: 'center',
    alignItems: 'center',
  },
  themeBottomApplyPill: {
    position: 'absolute',
    bottom: 0,
    alignSelf: 'center',
    height: rh(26),
    paddingHorizontal: rw(11),
    backgroundColor: '#9954C2',
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: '#FFFFFF',
    borderTopLeftRadius: rs(10),
    borderTopRightRadius: rs(10),
    justifyContent: 'center',
    alignItems: 'center',
  },
  themeCardTagText: {
    ...figmaText('OpenSans', '600', 12, 16),
    color: '#FFFFFF',
  },
  chatEmptyWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: rh(40),
  },
  chatEmptyText: {
    ...figmaText('Inter', '400', 13),
    color: 'rgba(255, 255, 255, 0.5)',
  },
  incomingVoiceBubble: {
    backgroundColor: '#241A1F',
    borderTopLeftRadius: rs(25),
    borderTopRightRadius: rs(25),
    borderBottomRightRadius: rs(25),
    borderBottomLeftRadius: 0,
  },
  roomInviteCard: {
    width: rw(258),
    backgroundColor: '#2A2323',
    borderRadius: rs(12),
    padding: rw(12),
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
  },
  roomInviteTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: rw(8),
  },
  roomInviteTitle: {
    ...figmaText('OpenSans', '600', 14, 19),
    color: '#FFFFFF',
    flex: 1,
  },
  roomInviteIdBadge: {
    ...figmaText('Inter', '600', 11),
    color: '#D65D80',
    backgroundColor: 'rgba(214, 93, 128, 0.16)',
    paddingHorizontal: rw(6),
    paddingVertical: rh(2),
    borderRadius: rs(6),
  },
  chatSvgaEmoji: {
    width: rs(88),
    height: rs(88),
  },
  recordingPill: {
    justifyContent: 'flex-start',
    gap: rw(8),
  },
  recordingDot: {
    width: rs(10),
    height: rs(10),
    borderRadius: rs(5),
    backgroundColor: '#FF3B30',
  },
  recordingTimerText: {
    ...figmaText('Inter', '600', 13),
    color: '#FFFFFF',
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
  roomInviteSubtitle: {
    ...figmaText('OpenSans', '400', 11, 15),
    color: 'rgba(255, 255, 255, 0.78)',
    marginTop: rh(2),
    marginBottom: rh(8),
  },
  roomInviteCover: {
    width: '100%',
    height: rh(174),
    borderRadius: rs(10),
    backgroundColor: '#1B141A',
  },
  roomInviteActionBtn: {
    alignSelf: 'flex-end',
    marginTop: -rh(18),
    marginRight: rw(2),
    backgroundColor: '#9954C2',
    borderRadius: rs(8),
    paddingHorizontal: rw(14),
    paddingVertical: rh(8),
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    elevation: 4,
  },
  roomInviteActionText: {
    ...figmaText('OpenSans', '600', 12, 16),
    color: '#FFFFFF',
  },
});
