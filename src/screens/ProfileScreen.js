import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  ImageBackground,
  Alert,
  StatusBar,
  StyleSheet,
  useWindowDimensions,
  ActivityIndicator,
} from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import LinearGradient from 'react-native-linear-gradient';
import { SvgXml } from 'react-native-svg';
import Clipboard from '@react-native-clipboard/clipboard';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { setProfile } from '../store/slices/authSlice';
import apiService from '../services/apiService';
import { rw, rh, rs, figmaText } from '../utils/responsive';

// Exact Figma Assets (Node 120:666 "Me")
const HERO_LOUNGE_BG = require('../assets/profile_me/hero_lounge_bg.png');
const AVATAR_SAMPLE = require('../assets/profile_me/avatar_sample.png');
const VERIFIED_BADGE_IMG = require('../assets/profile_me/verified_badge.png');
const ICON_COPY_IMG = require('../assets/profile_me/icon_copy.png');
const GOLD_DIVIDER_IMG = require('../assets/profile_me/gold_divider.png');
const BTN_GET_SVIP_IMG = require('../assets/profile_me/btn_get_svip.png');
const ICON_EDIT_PENCIL_IMG = require('../assets/profile_me/icon_edit_pencil.png');

const ICON_ARISTOCRACY_IMG = require('../assets/profile_me/icon_aristocracy.png');
const ICON_MY_LEVEL_IMG = require('../assets/profile_me/icon_my_level.png');
const ICON_GAME_LEVEL_IMG = require('../assets/profile_me/icon_game_level.png');
const ICON_INFLUENCE_IMG = require('../assets/profile_me/icon_influence.png');

const CARD_COINS_IMG = require('../assets/profile_me/card_coins.png');
const CARD_LUEX_CREDIT_IMG = require('../assets/profile_me/card_luex_credit.png');
const CARD_MEDAL_TITLE_IMG = require('../assets/profile_me/card_medal_title.png');
const CARD_CP_NEST_IMG = require('../assets/profile_me/card_cp_nest.png');
const CARD_STORE_IMG = require('../assets/profile_me/card_store.png');
const CARD_BACKPACK_IMG = require('../assets/profile_me/card_backpack.png');
const CARD_INVITE_FRIEND_IMG = require('../assets/profile_me/card_invite_friend.png');
const CARD_MYSTERY_IMG = require('../assets/profile_me/card_mystery.png');

const ICON_COIN_SMALL_IMG = require('../assets/profile_me/icon_coin_gold.png');
const ICON_LUEX_GEM_IMG = require('../assets/profile_me/icon_luex_gem.png');
const BADGE_RECHARGE_IMG = require('../assets/profile_me/badge_recharge.png');

const BOTTOM_BAR_BG_IMG = require('../assets/profile_me/bottom_bar_bg.png');
const ICON_ACCOUNT_IMG = require('../assets/profile_me/icon_account.png');
const ICON_SETTINGS_IMG = require('../assets/profile_me/icon_settings.png');
const ICON_FOLLOW_US_IMG = require('../assets/profile_me/icon_follow_us.png');
const ICON_CUSTOMER_SERVICE_IMG = require('../assets/profile_me/icon_customer_service.png');

const HERO_GLOW_ELLIPSE_SVG = `<svg preserveAspectRatio="none" width="343" height="343" viewBox="0 0 343 343" fill="none" xmlns="http://www.w3.org/2000/svg">
<circle cx="171.5" cy="171.5" r="171.5" fill="url(#paint0_radial_0_78)" fill-opacity="0.7"/>
<defs>
<radialGradient id="paint0_radial_0_78" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(171.5 171.5) rotate(90) scale(171.5)">
<stop stop-color="#521D41"/>
<stop offset="1" stop-color="#120B0B"/>
</radialGradient>
</defs>
</svg>`;

const EDIT_CIRCLE_BG_SVG = `<svg preserveAspectRatio="none" width="42" height="42" viewBox="0 0 42 42" fill="none" xmlns="http://www.w3.org/2000/svg">
<g opacity="0.3">
<path d="M41 21C41 32.0457 32.0457 41 21 41C9.9543 41 1 32.0457 1 21C1 9.9543 9.9543 1 21 1C32.0457 1 41 9.9543 41 21Z" fill="white"/>
<mask id="stroke0_0_30" maskUnits="userSpaceOnUse" x="0" y="0" width="42" height="42" fill="black">
<rect fill="white" width="42" height="42"/>
<path d="M41 21C41 32.0457 32.0457 41 21 41C9.9543 41 1 32.0457 1 21C1 9.9543 9.9543 1 21 1C32.0457 1 41 9.9543 41 21Z"/>
</mask>
<path d="M41 21C41 32.0457 32.0457 41 21 41C9.9543 41 1 32.0457 1 21C1 9.9543 9.9543 1 21 1C32.0457 1 41 9.9543 41 21Z" stroke-width="2" stroke="white" mask="url(#stroke0_0_30)"/>
</g>
</svg>`;

const resolveProfileImageUrl = (raw) => {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.toLowerCase() === 'string') return null;
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) return trimmed;
  return `https://landing.hostingsky.in${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
};

const formatCompactCount = (num) => {
  const n = Number(num || 0);
  if (Number.isNaN(n)) return '0';
  if (n >= 1000000) return `${(n / 1000000).toFixed(1).replace(/\.0$/, '')}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, '')}K`;
  return String(Math.floor(n));
};

export default function ProfileScreen() {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();

  const userId = useSelector((state) => state.auth.userId);
  const profile = useSelector((state) => state.auth.profile);

  const [loading, setLoading] = useState(false);
  const [followersCount, setFollowersCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  const [coinBalance, setCoinBalance] = useState(0);

  // Responsive Grid Anti-Wrap Math (Figma 375px: paddingHorizontal 15, colGap 9, 2 cols -> 168x54 cards)
  const gridHPad = Math.floor(rw(15));
  const gridColGap = Math.floor(rw(9));
  const gridInnerWidth = screenWidth - gridHPad * 2;
  const cardWidth = Math.floor((gridInnerWidth - gridColGap - 1) / 2);
  const cardHeight = Math.round(cardWidth * (54 / 168));
  const bottomBarWidth = Math.min(screenWidth - rw(16), rw(351));
  const bottomBarHeight = Math.round(bottomBarWidth * (69 / 351));

  const fetchProfileData = useCallback(async () => {
    if (!userId) return;
    try {
      const [profileRes, followersRes, followingRes, walletRes] = await Promise.all([
        apiService.get(`api/User/${userId}/profile`).catch(() => null),
        apiService.get(`api/User/${userId}/followers?page=1&pageSize=10`).catch(() => null),
        apiService.get(`api/User/${userId}/following`).catch(() => null),
        apiService.get(`api/Wallet/${userId}/balance`).catch(() => null),
      ]);

      if ((profileRes?.success || profileRes?.status) && profileRes?.data) {
        dispatch(setProfile(profileRes.data));
      }

      const totalFollowers =
        followersRes?.data?.pagination?.totalCount ??
        (Array.isArray(followersRes?.data?.data) ? followersRes.data.data.length : 0);
      const totalFollowing =
        followingRes?.data?.pagination?.totalCount ??
        (Array.isArray(followingRes?.data?.data)
          ? followingRes.data.data.length
          : Array.isArray(followingRes?.data)
          ? followingRes.data.length
          : 0);

      setFollowersCount(totalFollowers);
      setFollowingCount(totalFollowing);

      const bal = walletRes?.data?.coinBalance ?? walletRes?.coinBalance;
      if (bal !== undefined && bal !== null && !Number.isNaN(Number(bal))) {
        setCoinBalance(Number(bal));
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  }, [userId, dispatch]);

  useFocusEffect(
    useCallback(() => {
      fetchProfileData();
    }, [fetchProfileData])
  );

  const uploadBackground = async () => {
    const result = await launchImageLibrary({ mediaType: 'photo', quality: 0.8 });
    if (result.didCancel || !result.assets || result.assets.length === 0) return;

    const asset = result.assets[0];
    const formData = new FormData();
    formData.append('image', {
      uri: asset.uri,
      type: asset.type || 'image/jpeg',
      name: asset.fileName || 'background.jpg',
    });

    try {
      setLoading(true);
      const response = await apiService.post(`api/User/${userId}/profile-background`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (response?.success || response?.status) {
        await fetchProfileData();
      }
    } catch (error) {
      console.error('Upload background error', error);
      Alert.alert('Error', 'Failed to upload background.');
    } finally {
      setLoading(false);
    }
  };

  const removeBackground = async () => {
    try {
      setLoading(true);
      const response = await apiService.delete(`api/User/${userId}/profile-background`);
      if (response?.success || response?.status) {
        await fetchProfileData();
      }
    } catch (error) {
      console.error('Remove background error', error);
      Alert.alert('Error', 'Failed to remove background.');
    } finally {
      setLoading(false);
    }
  };

  const handleBackgroundOptions = () => {
    Alert.alert('Profile Background', 'Choose an action', [
      { text: 'Change Photo', onPress: uploadBackground },
      { text: 'Remove Photo', onPress: removeBackground, style: 'destructive' },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const customBgUrl = resolveProfileImageUrl(profile?.backgroundPhotoUrl);
  const avatarUrl = resolveProfileImageUrl(profile?.avatarUrl || profile?.profilePictureUrl);
  const displayName = profile?.displayName || profile?.name || 'Vishal Pareek';
  const displayId = String(profile?.profileId || profile?.id || userId || '125325');

  const followingVal = formatCompactCount(followingCount || profile?.following || 0);
  const followersVal = formatCompactCount(followersCount || profile?.followers || 0);
  const likesVal = formatCompactCount(profile?.likes ?? 0);
  const visitorsVal = formatCompactCount(profile?.visitors ?? 0);
  const luexCreditVal = profile?.luexCredit ?? 0;

  const handleCopyId = () => {
    Clipboard.setString(displayId);
    Alert.alert('Copied', `ID ${displayId} copied to clipboard.`);
  };

  const topMetrics = [
    {
      key: 'aristocracy',
      label: 'Aristocracy',
      icon: ICON_ARISTOCRACY_IMG,
      iconW: rw(49),
      iconH: rh(45),
      iconTop: rh(3),
      route: 'VIPScreen',
    },
    {
      key: 'myLevel',
      label: 'My Level',
      icon: ICON_MY_LEVEL_IMG,
      iconW: rw(50),
      iconH: rh(42),
      iconTop: rh(6),
      route: 'LevelScreen',
    },
    {
      key: 'gameLevel',
      label: 'Game Level',
      icon: ICON_GAME_LEVEL_IMG,
      iconW: rw(62),
      iconH: rh(41),
      iconTop: rh(6),
      route: 'GameLevelScreen',
    },
    {
      key: 'influence',
      label: 'Influence',
      icon: ICON_INFLUENCE_IMG,
      iconW: rw(57),
      iconH: rh(52),
      iconTop: 0,
      route: 'InfluenceScreen',
    },
  ];

  const menuCards = [
    {
      key: 'medal',
      title: 'Medal & Title',
      bg: CARD_MEDAL_TITLE_IMG,
      route: 'MedalAndTitleScreen',
    },
    {
      key: 'cpNest',
      title: 'CP Nest',
      bg: CARD_CP_NEST_IMG,
      route: 'CPSpaceScreen',
    },
    {
      key: 'store',
      title: 'Store',
      bg: CARD_STORE_IMG,
      route: 'StoreScreen',
    },
    {
      key: 'backpack',
      title: 'Back Pack',
      bg: CARD_BACKPACK_IMG,
      route: 'BackpackScreen',
    },
    {
      key: 'invite',
      title: 'Invite Friend',
      bg: CARD_INVITE_FRIEND_IMG,
      route: 'InviteFriendScreen',
    },
    {
      key: 'mystery',
      title: 'Mystery',
      bg: CARD_MYSTERY_IMG,
      route: 'MysteryScreen',
    },
  ];

  const barScale = bottomBarWidth / 351;
  const bottomMenuItems = [
    {
      key: 'account',
      label: 'Account',
      icon: ICON_ACCOUNT_IMG,
      w: 20 * barScale,
      h: 20 * barScale,
      left: 35 * barScale,
      width: 52 * barScale,
      route: 'AccountScreen',
    },
    {
      key: 'settings',
      label: 'Settings',
      icon: ICON_SETTINGS_IMG,
      w: 20 * barScale,
      h: 20 * barScale,
      left: 96 * barScale,
      width: 52 * barScale,
      route: 'SettingScreen',
    },
    {
      key: 'followUs',
      label: 'Follow Us',
      icon: ICON_FOLLOW_US_IMG,
      w: 20 * barScale,
      h: 20 * barScale,
      left: 191 * barScale,
      width: 50 * barScale,
      route: 'FollowUsScreen',
    },
    {
      key: 'customerService',
      label: 'Customer Service',
      icon: ICON_CUSTOMER_SERVICE_IMG,
      w: 20 * barScale,
      h: 18 * barScale,
      left: 242 * barScale,
      width: 90 * barScale,
      route: 'CustomerServiceScreen',
    },
  ];

  return (
    <View style={styles.root}>
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />

      <ScrollView
        bounces={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Top Hero Area (Figma 120:744, 120:746, 120:847, 120:880..881) */}
        <TouchableOpacity
          activeOpacity={0.96}
          onLongPress={handleBackgroundOptions}
          onPress={handleBackgroundOptions}
          style={[styles.heroContainer, { height: rh(296) }]}
        >
          {customBgUrl ? (
            <Image source={{ uri: customBgUrl }} style={styles.heroCustomImage} resizeMode="cover" />
          ) : (
            <Image
              source={HERO_LOUNGE_BG}
              style={{
                position: 'absolute',
                left: rw(-38),
                top: 0,
                width: rw(432),
                height: rh(243),
              }}
              resizeMode="cover"
            />
          )}

          {/* Top-right radial glow (Figma 120:744) */}
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              left: rw(169),
              top: rh(-107),
              width: rs(343),
              height: rs(343),
            }}
          >
            <SvgXml xml={HERO_GLOW_ELLIPSE_SVG} width={rs(343)} height={rs(343)} />
          </View>

          {/* Bottom dark fade vignette over hero */}
          <LinearGradient
            colors={['rgba(18, 11, 11, 0)', 'rgba(18, 11, 11, 0.55)', '#120B0B']}
            locations={[0.35, 0.72, 1]}
            style={styles.heroBottomFade}
            pointerEvents="none"
          />

          {/* Top-right Edit Profile Button (Figma 120:880 + 120:881) */}
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => navigation.navigate('ProfileEditScreen')}
            style={[
              styles.editCircleBtn,
              {
                top: Math.max(insets.top + rh(12), rh(61)),
                right: rw(14),
              },
            ]}
          >
            <SvgXml xml={EDIT_CIRCLE_BG_SVG} width={rs(42)} height={rs(42)} />
            <Image
              source={ICON_EDIT_PENCIL_IMG}
              style={styles.editPencilIcon}
              resizeMode="contain"
            />
          </TouchableOpacity>

          {/* Profile Info Block (Figma 120:847 topprofile: top 106, left 15, right 17) */}
          <View style={[styles.topProfileBlock, { top: Math.max(insets.top + rh(56), rh(106)) }]}>
            {/* Circular Avatar (Figma 120:848: 62.76 x 62.76) */}
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => navigation.navigate('EditProfileScreen')}
              style={styles.avatarWrap}
            >
              <Image
                source={avatarUrl ? { uri: avatarUrl } : AVATAR_SAMPLE}
                style={styles.avatarImg}
                resizeMode="cover"
              />
            </TouchableOpacity>

            {/* Name + Verified Badge + ID + Copy (Figma 120:856) */}
            <View style={styles.nameSection}>
              <View style={styles.nameRow}>
                <Text style={styles.profileNameText} numberOfLines={1}>
                  {displayName}
                </Text>
                <Image
                  source={VERIFIED_BADGE_IMG}
                  style={styles.verifiedBadgeImg}
                  resizeMode="contain"
                />
              </View>

              <TouchableOpacity
                activeOpacity={0.75}
                onPress={handleCopyId}
                style={styles.idRow}
              >
                <Text style={styles.profileIdText} numberOfLines={1}>
                  {`ID :${displayId} `}
                </Text>
                <Image source={ICON_COPY_IMG} style={styles.copyIconImg} resizeMode="contain" />
              </TouchableOpacity>
            </View>

            {/* Stats Row + GET SVIP Button (Figma 120:849..863) */}
            <View style={styles.statsSvipRow}>
              <View style={styles.statsGroup}>
                <TouchableOpacity
                  activeOpacity={0.75}
                  onPress={() => navigation.navigate('Message', { initialTab: 'Friends' })}
                  style={styles.statColWide}
                >
                  <Text style={styles.statValueText} numberOfLines={1}>
                    {followingVal}
                  </Text>
                  <Text style={styles.statLabelText} numberOfLines={1}>
                    Following
                  </Text>
                </TouchableOpacity>

                <View style={styles.statDividerWrap}>
                  <Image source={GOLD_DIVIDER_IMG} style={styles.statDividerImg} resizeMode="contain" />
                </View>

                <TouchableOpacity
                  activeOpacity={0.75}
                  onPress={() => navigation.navigate('Message', { initialTab: 'Friends' })}
                  style={styles.statColWide}
                >
                  <Text style={styles.statValueText} numberOfLines={1}>
                    {followersVal}
                  </Text>
                  <Text style={styles.statLabelText} numberOfLines={1}>
                    Followers
                  </Text>
                </TouchableOpacity>

                <View style={styles.statDividerWrap}>
                  <Image source={GOLD_DIVIDER_IMG} style={styles.statDividerImg} resizeMode="contain" />
                </View>

                <View style={styles.statColNarrow}>
                  <Text style={styles.statValueText} numberOfLines={1}>
                    {likesVal}
                  </Text>
                  <Text style={styles.statLabelText} numberOfLines={1}>
                    Likes
                  </Text>
                </View>

                <View style={styles.statDividerWrap}>
                  <Image source={GOLD_DIVIDER_IMG} style={styles.statDividerImg} resizeMode="contain" />
                </View>

                <View style={styles.statColVisitors}>
                  <Text style={styles.statValueText} numberOfLines={1}>
                    {visitorsVal}
                  </Text>
                  <Text style={styles.statLabelText} numberOfLines={1}>
                    Visitors
                  </Text>
                </View>
              </View>

              {/* GET SVIP Button (Figma 120:862 + 120:863: 80 x 24) */}
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => navigation.navigate('SVIPScreen')}
              >
                <ImageBackground
                  source={BTN_GET_SVIP_IMG}
                  style={styles.getSvipBtn}
                  resizeMode="stretch"
                >
                  <Text style={styles.getSvipText} numberOfLines={1}>
                    GET SVIP
                  </Text>
                </ImageBackground>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>

        {/* Bottom Rounded Obsidian Sheet (Figma 120:797: #160C11, border rgba(133,75,129,0.49), radiusTop 30) */}
        <View
          style={[
            styles.bottomSheet,
            {
              width: screenWidth + 2,
              marginLeft: -1,
              marginTop: rh(-20),
              paddingBottom: Math.max(insets.bottom, rh(18)),
            },
          ]}
        >
          {/* Section 1: 4 Top Badges (Aristocracy, My Level, Game Level, Influence) */}
          <View style={styles.topMetricsRow}>
            {topMetrics.map((item, idx) => (
              <React.Fragment key={item.key}>
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => navigation.navigate(item.route)}
                  style={styles.topMetricItem}
                >
                  <View style={styles.topMetricIconBox}>
                    <Image
                      source={item.icon}
                      style={{
                        width: item.iconW,
                        height: item.iconH,
                        marginTop: item.iconTop,
                      }}
                      resizeMode="contain"
                    />
                  </View>
                  <Text style={styles.topMetricLabel} numberOfLines={1}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
                {idx < topMetrics.length - 1 && (
                  <View style={styles.topMetricDividerWrap}>
                    <Image
                      source={GOLD_DIVIDER_IMG}
                      style={styles.topMetricDivider}
                      resizeMode="contain"
                    />
                  </View>
                )}
              </React.Fragment>
            ))}
          </View>

          {/* Section 2: 2-Column x 4-Row Golden-Purple Cards (Figma 120:824) */}
          <View style={[styles.cardsGridWrap, { paddingHorizontal: gridHPad, gap: rh(11) }]}>
            {/* Row 1: Coins + LUEX CREDIT */}
            <View style={[styles.cardsRow, { gap: gridColGap }]}>
              <TouchableOpacity
                activeOpacity={0.86}
                onPress={() => navigation.navigate('CoinScreen')}
              >
                <ImageBackground
                  source={CARD_COINS_IMG}
                  style={{ width: cardWidth, height: cardHeight }}
                  resizeMode="stretch"
                >
                  <Text style={styles.coinTitleText} numberOfLines={1}>
                    Coins
                  </Text>
                  <Image
                    source={BADGE_RECHARGE_IMG}
                    style={styles.rechargeBadgeImg}
                    resizeMode="contain"
                  />
                  <View style={styles.coinValueRow}>
                    <Image
                      source={ICON_COIN_SMALL_IMG}
                      style={styles.smallCurrencyIcon}
                      resizeMode="cover"
                    />
                    <Text style={styles.currencyValueText} numberOfLines={1}>
                      {coinBalance.toLocaleString()}
                    </Text>
                  </View>
                </ImageBackground>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.86}
                onPress={() =>
                  Alert.alert('LUEX CREDIT', `Current LUEX Credit: ${luexCreditVal}`)
                }
              >
                <ImageBackground
                  source={CARD_LUEX_CREDIT_IMG}
                  style={{ width: cardWidth, height: cardHeight }}
                  resizeMode="stretch"
                >
                  <Text style={styles.luexTitleText} numberOfLines={1}>
                    LUEX CREDIT
                  </Text>
                  <View style={styles.luexValueRow}>
                    <Image
                      source={ICON_LUEX_GEM_IMG}
                      style={styles.smallCurrencyIcon}
                      resizeMode="cover"
                    />
                    <Text style={styles.currencyValueText} numberOfLines={1}>
                      {luexCreditVal}
                    </Text>
                  </View>
                </ImageBackground>
              </TouchableOpacity>
            </View>

            {/* Rows 2–4: Medal & Title / CP Nest / Store / Back Pack / Invite Friend / Mystery */}
            {[0, 2, 4].map((startIdx) => (
              <View key={`card-row-${startIdx}`} style={[styles.cardsRow, { gap: gridColGap }]}>
                {menuCards.slice(startIdx, startIdx + 2).map((card) => (
                  <TouchableOpacity
                    key={card.key}
                    activeOpacity={0.86}
                    onPress={() => navigation.navigate(card.route)}
                  >
                    <ImageBackground
                      source={card.bg}
                      style={[styles.featureCardBg, { width: cardWidth, height: cardHeight }]}
                      resizeMode="stretch"
                    >
                      <Text style={styles.featureCardLabel} numberOfLines={1}>
                        {card.title}
                      </Text>
                    </ImageBackground>
                  </TouchableOpacity>
                ))}
              </View>
            ))}
          </View>

          {/* Section 3: Bottom Gold Capsule Menu (Figma 120:869) */}
          <ImageBackground
            source={BOTTOM_BAR_BG_IMG}
            style={[
              styles.bottomGoldBar,
              { width: bottomBarWidth, height: bottomBarHeight },
            ]}
            resizeMode="stretch"
          >
            {bottomMenuItems.map((item) => (
              <TouchableOpacity
                key={item.key}
                activeOpacity={0.8}
                onPress={() => navigation.navigate(item.route)}
                style={[
                  styles.bottomGoldItem,
                  {
                    left: item.left,
                    width: item.width,
                    top: 15 * barScale,
                  },
                ]}
              >
                <Image
                  source={item.icon}
                  style={{ width: item.w, height: item.h }}
                  resizeMode="contain"
                />
                <Text
                  style={styles.bottomGoldLabel}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.82}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ImageBackground>
        </View>
      </ScrollView>

      {loading && (
        <View style={styles.loadingOverlay} pointerEvents="auto">
          <ActivityIndicator size="large" color="#F7C948" />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#120B0B',
  },
  scrollContent: {
    flexGrow: 1,
    backgroundColor: '#120B0B',
  },
  heroContainer: {
    width: '100%',
    backgroundColor: '#050D22',
    overflow: 'hidden',
  },
  heroCustomImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  heroBottomFade: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: rh(140),
  },
  editCircleBtn: {
    position: 'absolute',
    width: rs(42),
    height: rs(42),
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  editPencilIcon: {
    position: 'absolute',
    width: rs(19),
    height: rs(19),
  },
  topProfileBlock: {
    position: 'absolute',
    left: rw(15),
    right: rw(17),
    zIndex: 5,
  },
  avatarWrap: {
    width: rs(63),
    height: rs(63),
    borderRadius: rs(31.5),
    overflow: 'hidden',
  },
  avatarImg: {
    width: '100%',
    height: '100%',
  },
  nameSection: {
    marginTop: rh(11),
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileNameText: {
    color: '#FFFFFF',
    ...figmaText('Poppins', '500', 18, 22),
    maxWidth: rw(240),
  },
  verifiedBadgeImg: {
    width: rs(22),
    height: rs(22),
    marginLeft: rw(6),
  },
  idRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: rh(4),
    alignSelf: 'flex-start',
  },
  profileIdText: {
    color: '#FFFFFF',
    ...figmaText('Poppins', '400', 12, 15),
  },
  copyIconImg: {
    width: rs(12),
    height: rs(12),
    marginLeft: rw(4),
  },
  statsSvipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: rh(9),
  },
  statsGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: rw(8),
  },
  statColWide: {
    minWidth: rw(40),
  },
  statColNarrow: {
    minWidth: rw(26),
  },
  statColVisitors: {
    minWidth: rw(34),
  },
  statValueText: {
    color: '#FFFFFF',
    ...figmaText('Poppins', '600', 8, 11),
  },
  statLabelText: {
    color: '#FFFFFF',
    ...figmaText('Poppins', '600', 8, 11),
  },
  statDividerWrap: {
    width: rw(6),
    height: rh(19),
    marginHorizontal: rw(6),
    alignItems: 'center',
    justifyContent: 'center',
  },
  statDividerImg: {
    width: rw(19),
    height: rh(6),
    transform: [{ rotate: '90deg' }],
  },
  getSvipBtn: {
    width: rw(80),
    height: rh(24),
    justifyContent: 'center',
  },
  getSvipText: {
    color: '#FFFFFF',
    ...figmaText('Poppins', '600', 9, 11),
    marginLeft: rw(30),
  },
  bottomSheet: {
    flex: 1,
    backgroundColor: '#160C11',
    borderTopLeftRadius: rs(30),
    borderTopRightRadius: rs(30),
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: 'rgba(133, 75, 129, 0.49)',
    paddingTop: rh(4),
  },
  topMetricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: rw(20),
    height: rh(62),
  },
  topMetricItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    height: rh(59),
  },
  topMetricIconBox: {
    height: rh(48),
    alignItems: 'center',
    justifyContent: 'center',
  },
  topMetricLabel: {
    color: '#FFFFFF',
    ...figmaText('Poppins', '500', 8, 10),
    textAlign: 'center',
  },
  topMetricDividerWrap: {
    width: rw(11),
    height: rh(34),
    marginTop: rh(18),
    alignItems: 'center',
    justifyContent: 'center',
  },
  topMetricDivider: {
    width: rw(34),
    height: rh(11),
    transform: [{ rotate: '90deg' }],
  },
  cardsGridWrap: {
    marginTop: rh(14),
  },
  cardsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  coinTitleText: {
    position: 'absolute',
    left: rw(12),
    top: rh(12),
    color: '#FFFFFF',
    ...figmaText('Poppins', '600', 11, 13),
  },
  rechargeBadgeImg: {
    position: 'absolute',
    left: rw(62),
    top: rh(7),
    width: rw(50),
    height: rh(17),
  },
  coinValueRow: {
    position: 'absolute',
    left: rw(12),
    top: rh(28),
    flexDirection: 'row',
    alignItems: 'center',
  },
  luexTitleText: {
    position: 'absolute',
    left: rw(11),
    top: rh(13),
    color: '#FFFFFF',
    ...figmaText('Poppins', '600', 11, 13),
  },
  luexValueRow: {
    position: 'absolute',
    left: rw(11),
    top: rh(29),
    flexDirection: 'row',
    alignItems: 'center',
  },
  smallCurrencyIcon: {
    width: rs(13),
    height: rs(13),
    borderRadius: rs(6.5),
    marginRight: rw(6),
  },
  currencyValueText: {
    color: '#FFFFFF',
    ...figmaText('Poppins', '600', 9, 11),
  },
  featureCardBg: {
    justifyContent: 'center',
    paddingLeft: rw(12),
  },
  featureCardLabel: {
    color: '#FFFFFF',
    ...figmaText('Poppins', '600', 11, 13),
  },
  bottomGoldBar: {
    alignSelf: 'center',
    marginTop: rh(20),
    position: 'relative',
  },
  bottomGoldItem: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  bottomGoldLabel: {
    color: '#FFFFFF',
    ...figmaText('Poppins', '600', 8, 10),
    marginTop: rh(3),
    textAlign: 'center',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
