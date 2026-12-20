import React, { useState, useEffect, useCallback } from 'react';
import {
  Modal,
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Dimensions,
  useWindowDimensions,
  Platform,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronLeft } from 'lucide-react-native';
import { rh, rs } from '../utils/responsive';
import apiService from '../services/apiService';

const contribPodiumBg = require('../assets/chat_room/contrib_podium_bg.png');
const contribBottomGlow = require('../assets/chat_room/contrib_bottom_glow.png');
const contribAvatarRank1 = require('../assets/chat_room/contrib_avatar_rank1.png');
const contribAvatarRank2 = require('../assets/chat_room/contrib_avatar_rank2.png');
const contribAvatarRank3 = require('../assets/chat_room/contrib_avatar_rank3.png');
const contribAvatarRow = require('../assets/chat_room/contrib_avatar_row.png');
const contribBadgeStar22 = require('../assets/chat_room/contrib_badge_star_22.png');
const contribBadgeDiamond10 = require('../assets/chat_room/contrib_badge_diamond_10.png');
const contribCoinIcon = require('../assets/chat_room/contrib_coin_icon.png');

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const S = SCREEN_WIDTH / 375;

const EMPTY_SLOT = {
  userId: null,
  name: '---',
  score: '0',
  avatar: null,
  isEmpty: true,
};

const FALLBACK_GIFT_PRICES = { 1: 5000, 2: 1000, 3: 2500 };

const resolveAvatarUrl = (raw) => {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  const lower = trimmed.toLowerCase();
  if (!trimmed || lower === 'string' || lower === 'null' || lower === 'undefined' || lower === 'none') {
    return null;
  }
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  return `https://landing.hostingsky.in${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
};

const buildLeaderboardFromHistory = (historyItems, priceMap, profilesMap, isDaily) => {
  if (!Array.isArray(historyItems) || historyItems.length === 0) {
    return {
      podium: { first: EMPTY_SLOT, second: EMPTY_SLOT, third: EMPTY_SLOT },
      rows: [],
    };
  }
  const now = Date.now();
  const windowMs = (isDaily ? 1 : 7) * 24 * 60 * 60 * 1000;
  const filtered = historyItems.filter((item) => {
    if (!item?.sentAt) return true;
    const t = new Date(item.sentAt).getTime();
    return Number.isNaN(t) || now - t <= windowMs;
  });
  if (filtered.length === 0) {
    return {
      podium: { first: EMPTY_SLOT, second: EMPTY_SLOT, third: EMPTY_SLOT },
      rows: [],
    };
  }

  const totalsBySender = new Map();
  filtered.forEach((item) => {
    const sidNum = item.senderId ?? null;
    const sid = String(sidNum ?? item.senderName ?? Math.random());
    const qty = Number(item.quantity || 1);
    const unitPrice = Number(priceMap[String(item.giftId)] ?? FALLBACK_GIFT_PRICES[item.giftId] ?? 1000);
    const coins = qty * unitPrice;
    const existing = totalsBySender.get(sid);
    if (existing) {
      existing.total += coins;
    } else {
      totalsBySender.set(sid, {
        id: `contrib-${sid}`,
        userId: sidNum ? Number(sidNum) : null,
        name: item.senderName || `User ${sid}`,
        total: coins,
      });
    }
  });

  const sorted = Array.from(totalsBySender.values()).sort((a, b) => b.total - a.total);
  if (sorted.length === 0) {
    return {
      podium: { first: EMPTY_SLOT, second: EMPTY_SLOT, third: EMPTY_SLOT },
      rows: [],
    };
  }

  const formatEntry = (entry, fallbackAvatar) => {
    const prof = entry.userId ? profilesMap[String(entry.userId)] : null;
    return {
      userId: entry.userId,
      name: prof?.name || entry.name,
      score: String(entry.total),
      avatar: prof?.avatarUrl ? { uri: prof.avatarUrl } : fallbackAvatar,
      level: prof?.level || 1,
      isEmpty: false,
    };
  };

  const podium = {
    first: sorted[0] ? formatEntry(sorted[0], contribAvatarRank1) : EMPTY_SLOT,
    second: sorted[1] ? formatEntry(sorted[1], contribAvatarRank2) : EMPTY_SLOT,
    third: sorted[2] ? formatEntry(sorted[2], contribAvatarRank3) : EMPTY_SLOT,
  };
  const rows = sorted.slice(3).map((entry, idx) => {
    const formatted = formatEntry(entry, contribAvatarRow);
    return {
      id: entry.id,
      rank: idx + 4,
      userId: formatted.userId,
      name: formatted.name,
      score: formatted.score,
      avatar: formatted.avatar,
      level: formatted.level,
      showDiamond: true,
    };
  });

  return { podium, rows };
};

export default function ContributionListModal({
  visible,
  onClose,
  roomId,
  navigation,
  onTotalCoinsUpdated,
}) {
  const insets = useSafeAreaInsets();
  const { height: screenHeight } = useWindowDimensions();
  const [activeTab, setActiveTab] = useState('daily'); // 'daily' | 'weekly'
  const [giftHistory, setGiftHistory] = useState([]);
  const [giftPriceMap, setGiftPriceMap] = useState(FALLBACK_GIFT_PRICES);
  const [senderProfilesMap, setSenderProfilesMap] = useState({});
  const onTotalCoinsUpdatedRef = React.useRef(onTotalCoinsUpdated);
  onTotalCoinsUpdatedRef.current = onTotalCoinsUpdated;

  const fetchContributionData = useCallback(async () => {
    if (!roomId) return;
    try {
      const [histRes, giftRes] = await Promise.all([
        apiService.get(`api/Room/${roomId}/gift/history`, { page: 1, pageSize: 100 }).catch(() => null),
        apiService.get('api/Gift/list', { page: 1, pageSize: 20 }).catch(() => null),
      ]);
      const histList = Array.isArray(histRes?.data)
        ? histRes.data
        : Array.isArray(histRes?.data?.data)
        ? histRes.data.data
        : [];
      setGiftHistory(histList);

      const gList = Array.isArray(giftRes?.data?.data)
        ? giftRes.data.data
        : Array.isArray(giftRes?.data)
        ? giftRes.data
        : [];
      const nextMap = { ...FALLBACK_GIFT_PRICES };
      if (gList.length > 0) {
        gList.forEach((g) => {
          if (g?.id != null && g?.price != null) {
            nextMap[String(g.id)] = Number(g.price);
          }
        });
        setGiftPriceMap(nextMap);
      }

      const overallCoins = histList.reduce((acc, item) => {
        const qty = Number(item?.quantity || 1);
        const unit = Number(nextMap[String(item?.giftId)] ?? 1000);
        return acc + qty * unit;
      }, 0);
      onTotalCoinsUpdatedRef.current?.(overallCoins);

      const uniqueSenderIds = Array.from(
        new Set(histList.map((i) => i?.senderId).filter((id) => id != null))
      );
      uniqueSenderIds.forEach((sid) => {
        const key = String(sid);
        apiService
          .get(`api/User/${key}/profile`)
          .then((pRes) => {
            const p = pRes?.data;
            if (!p) return;
            const avatarUrl = resolveAvatarUrl(p.profilePictureUrl || p.avatarUrl);
            setSenderProfilesMap((prev) => ({
              ...prev,
              [key]: {
                name: p.displayName || p.name || null,
                avatarUrl,
                level: p.level?.levelNumber || p.levelNumber || 1,
              },
            }));
          })
          .catch(() => {});
      });
    } catch (err) {
      console.log('Contribution fetch error:', err?.message || err);
    }
  }, [roomId]);

  useEffect(() => {
    if (visible && roomId) {
      fetchContributionData();
    }
  }, [visible, roomId, fetchContributionData]);

  const handleOpenContributorProfile = (uid) => {
    if (!uid) return;
    onClose?.();
    navigation?.navigate('UserProfileDetailScreen', { userId: uid });
  };

  const liveBoard = buildLeaderboardFromHistory(
    giftHistory,
    giftPriceMap,
    senderProfilesMap,
    activeTab === 'daily'
  );
  const podium = liveBoard.podium;
  const rows = liveBoard.rows;
  const sheetHeight = Math.min(rh(658), Math.floor(screenHeight * 0.83));

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      statusBarTranslucent={true}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onClose} />

        <View style={[styles.sheet, { height: sheetHeight }]}>
          {/* Royal Purple-Gold Podium Hall Background */}
          <Image
            source={contribPodiumBg}
            style={styles.podiumBgImage}
            resizeMode="cover"
          />

          {/* Bottom Deep Blue Glow Overlay */}
          <Image
            source={contribBottomGlow}
            style={styles.bottomGlowImage}
            resizeMode="stretch"
          />

          {/* Fixed Podium Stage matching 375px Figma proportions */}
        <View style={styles.podiumStage}>
          {/* Subtle Back Button */}
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={onClose}
            style={styles.backBtn}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <ChevronLeft size={18 * S} color="#FFFFFF" strokeWidth={2.4} />
          </TouchableOpacity>

          {/* Title Pill: Contribution list */}
          <View style={styles.titlePill}>
            <Text style={styles.titlePillText}>Contribution list</Text>
          </View>

          {/* Segmented Tabs: Daily list / Weekly list */}
          <View style={styles.tabsRow}>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => setActiveTab('daily')}
              style={[
                styles.tabBtn,
                styles.tabBtnLeft,
                activeTab === 'daily' ? styles.tabBtnActive : styles.tabBtnInactive,
              ]}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === 'daily' ? styles.tabTextActive : styles.tabTextInactive,
                ]}
              >
                Daily list
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => setActiveTab('weekly')}
              style={[
                styles.tabBtn,
                styles.tabBtnRight,
                activeTab === 'weekly' ? styles.tabBtnActive : styles.tabBtnInactive,
              ]}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === 'weekly' ? styles.tabTextActive : styles.tabTextInactive,
                ]}
              >
                Weekly list
              </Text>
            </TouchableOpacity>
          </View>

          {/* Rank #1 (Center Gold Podium) */}
          <View style={styles.coinPillRank1}>
            <Image source={contribCoinIcon} style={styles.coinIconSmall} resizeMode="contain" />
            <Text style={styles.coinPillText}>{podium.first.score}</Text>
          </View>
          <TouchableOpacity
            activeOpacity={podium.first.userId ? 0.8 : 1}
            disabled={!podium.first.userId}
            onPress={() => handleOpenContributorProfile(podium.first.userId)}
            style={[styles.avatarRank1, podium.first.isEmpty && styles.emptyPodiumAvatar]}
          >
            {podium.first.avatar ? (
              <Image source={podium.first.avatar} style={styles.podiumAvatarImgLarge} resizeMode="cover" />
            ) : (
              <Text style={styles.emptySlotGlyph}>?</Text>
            )}
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={podium.first.userId ? 0.8 : 1}
            disabled={!podium.first.userId}
            onPress={() => handleOpenContributorProfile(podium.first.userId)}
            style={styles.infoColRank1}
          >
            <Text style={styles.nameRank1} numberOfLines={1}>
              {podium.first.name}
            </Text>
            {!podium.first.isEmpty ? (
              <View style={styles.badgesRowRank1}>
                <Image source={contribBadgeStar22} style={styles.badgeStarRank1} resizeMode="contain" />
                <Image source={contribBadgeDiamond10} style={styles.badgeDiamondRank1} resizeMode="contain" />
              </View>
            ) : null}
          </TouchableOpacity>

          {/* Rank #2 (Left Silver/Blue Podium) */}
          <View style={styles.coinPillRank2}>
            <Image source={contribCoinIcon} style={styles.coinIconSmall} resizeMode="contain" />
            <Text style={styles.coinPillText}>{podium.second.score}</Text>
          </View>
          <TouchableOpacity
            activeOpacity={podium.second.userId ? 0.8 : 1}
            disabled={!podium.second.userId}
            onPress={() => handleOpenContributorProfile(podium.second.userId)}
            style={[styles.avatarRank2, podium.second.isEmpty && styles.emptyPodiumAvatar]}
          >
            {podium.second.avatar ? (
              <Image source={podium.second.avatar} style={styles.podiumAvatarImgSide} resizeMode="cover" />
            ) : (
              <Text style={styles.emptySlotGlyph}>?</Text>
            )}
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={podium.second.userId ? 0.8 : 1}
            disabled={!podium.second.userId}
            onPress={() => handleOpenContributorProfile(podium.second.userId)}
            style={styles.infoColRank2}
          >
            <Text style={styles.nameRankSide} numberOfLines={1}>
              {podium.second.name}
            </Text>
            {!podium.second.isEmpty ? (
              <View style={styles.badgesRowSide}>
                <Image source={contribBadgeStar22} style={styles.badgeStarSide} resizeMode="contain" />
                <Image source={contribBadgeDiamond10} style={styles.badgeDiamondSide} resizeMode="contain" />
              </View>
            ) : null}
          </TouchableOpacity>

          {/* Rank #3 (Right Bronze Podium) */}
          <View style={styles.coinPillRank3}>
            <Image source={contribCoinIcon} style={styles.coinIconSmall} resizeMode="contain" />
            <Text style={styles.coinPillText}>{podium.third.score}</Text>
          </View>
          <TouchableOpacity
            activeOpacity={podium.third.userId ? 0.8 : 1}
            disabled={!podium.third.userId}
            onPress={() => handleOpenContributorProfile(podium.third.userId)}
            style={[styles.avatarRank3, podium.third.isEmpty && styles.emptyPodiumAvatar]}
          >
            {podium.third.avatar ? (
              <Image source={podium.third.avatar} style={styles.podiumAvatarImgSide} resizeMode="cover" />
            ) : (
              <Text style={styles.emptySlotGlyph}>?</Text>
            )}
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={podium.third.userId ? 0.8 : 1}
            disabled={!podium.third.userId}
            onPress={() => handleOpenContributorProfile(podium.third.userId)}
            style={styles.infoColRank3}
          >
            <Text style={styles.nameRankSide} numberOfLines={1}>
              {podium.third.name}
            </Text>
            {!podium.third.isEmpty ? (
              <View style={styles.badgesRowSide}>
                <Image source={contribBadgeStar22} style={styles.badgeStarSide} resizeMode="contain" />
                <Image source={contribBadgeDiamond10} style={styles.badgeDiamondSide} resizeMode="contain" />
              </View>
            ) : null}
          </TouchableOpacity>
        </View>

        {/* Scrollable Ranked Rows */}
        <ScrollView
          style={styles.listScroll}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: Math.max(insets.bottom, 16 * S) + 8 * S },
          ]}
          showsVerticalScrollIndicator={false}
        >
          {rows.length === 0 ? (
            <View style={styles.emptyRowsWrap}>
              <Text style={styles.emptyRowsText}>
                {podium.first.isEmpty
                  ? 'No contributions in this period yet'
                  : 'No more contributors yet'}
              </Text>
            </View>
          ) : (
            rows.map((item) => (
              <TouchableOpacity
                key={item.id}
                activeOpacity={item.userId ? 0.85 : 1}
                disabled={!item.userId}
                onPress={() => handleOpenContributorProfile(item.userId)}
              >
                <LinearGradient
                  colors={['#3e5ed7', '#132187']}
                  start={{ x: 0, y: 0.5 }}
                  end={{ x: 1, y: 0.5 }}
                  style={styles.rowCard}
                >
                  <View style={styles.rowLeftGroup}>
                    <LinearGradient
                      colors={['#182991', '#070c2b']}
                      start={{ x: 0.5, y: 0 }}
                      end={{ x: 0.5, y: 1 }}
                      style={styles.rowRankCircle}
                    >
                      <Text style={styles.rowRankText}>{item.rank}</Text>
                    </LinearGradient>

                    <Image source={item.avatar} style={styles.rowAvatar} resizeMode="cover" />

                    <View style={styles.rowInfoCol}>
                      <Text style={styles.rowName} numberOfLines={1}>
                        {item.name}
                      </Text>
                      <View style={styles.rowBadges}>
                        <Image source={contribBadgeStar22} style={styles.rowBadgeStar} resizeMode="contain" />
                        <Image source={contribBadgeDiamond10} style={styles.rowBadgeDiamond} resizeMode="contain" />
                      </View>
                    </View>
                  </View>

                  <View style={styles.rowRightGroup}>
                    <Image source={contribCoinIcon} style={styles.rowDiamondIcon} resizeMode="contain" />
                    <Text style={styles.rowScoreText}>{item.score}</Text>
                  </View>
                </LinearGradient>
              </TouchableOpacity>
            ))
          )}
        </ScrollView>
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
    backgroundColor: '#120b0b',
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: 'rgba(133, 75, 129, 0.49)',
    borderTopLeftRadius: rs(30),
    borderTopRightRadius: rs(30),
    overflow: 'hidden',
  },
  podiumBgImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: 666 * S,
  },
  bottomGlowImage: {
    position: 'absolute',
    left: -70 * S,
    bottom: 0,
    width: 516.77 * S,
    height: 283.31 * S,
  },
  podiumStage: {
    width: SCREEN_WIDTH,
    height: 353 * S,
    position: 'relative',
  },
  backBtn: {
    position: 'absolute',
    left: 14 * S,
    top: 11 * S,
    width: 29 * S,
    height: 29 * S,
    borderRadius: 14.5 * S,
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  titlePill: {
    position: 'absolute',
    top: 11 * S,
    alignSelf: 'center',
    width: 172 * S,
    height: 29 * S,
    backgroundColor: '#1661c3',
    borderWidth: 2,
    borderColor: '#e29f12',
    borderRadius: 35 * S,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titlePillText: {
    fontFamily: 'Inter-SemiBold',
    ...(Platform.OS === 'ios' ? { fontWeight: '600' } : null),
    fontSize: 16 * S,
    color: '#FFF9EC',
    includeFontPadding: false,
  },
  tabsRow: {
    position: 'absolute',
    top: 60 * S,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
  },
  tabBtn: {
    width: 97 * S,
    height: 26 * S,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBtnLeft: {
    borderTopLeftRadius: 35 * S,
    borderBottomLeftRadius: 35 * S,
  },
  tabBtnRight: {
    borderTopRightRadius: 35 * S,
    borderBottomRightRadius: 35 * S,
  },
  tabBtnActive: {
    backgroundColor: '#116be3',
  },
  tabBtnInactive: {
    backgroundColor: 'rgba(0, 0, 0, 0.17)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.26)',
  },
  tabText: {
    fontFamily: 'Inter-Medium',
    ...(Platform.OS === 'ios' ? { fontWeight: '500' } : null),
    fontSize: 12 * S,
    includeFontPadding: false,
  },
  tabTextActive: {
    color: '#FAF3E1',
  },
  tabTextInactive: {
    color: 'rgba(255, 255, 255, 0.49)',
  },

  /* Rank #1 */
  coinPillRank1: {
    position: 'absolute',
    top: 124 * S,
    left: 153 * S,
    width: 69 * S,
    height: 15 * S,
    borderRadius: 30 * S,
    backgroundColor: 'rgba(0, 0, 0, 0.42)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.32)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3 * S,
  },
  avatarRank1: {
    position: 'absolute',
    top: 147 * S,
    left: 151 * S,
    width: 73 * S,
    height: 73 * S,
    borderRadius: 36.5 * S,
    overflow: 'hidden',
  },
  infoColRank1: {
    position: 'absolute',
    top: 223 * S,
    left: 152 * S,
    width: 70 * S,
    alignItems: 'center',
    gap: 4.4 * S,
  },
  nameRank1: {
    fontFamily: 'Inter-SemiBold',
    ...(Platform.OS === 'ios' ? { fontWeight: '600' } : null),
    fontSize: 11.78 * S,
    color: '#FFFFFF',
    textAlign: 'center',
  },
  badgesRowRank1: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3.89 * S,
  },
  badgeStarRank1: {
    width: 27.59 * S,
    height: 11.83 * S,
  },
  badgeDiamondRank1: {
    width: 27.59 * S,
    height: 11.82 * S,
  },

  /* Rank #2 & #3 */
  coinPillRank2: {
    position: 'absolute',
    top: 167 * S,
    left: 41 * S,
    width: 69 * S,
    height: 15 * S,
    borderRadius: 30 * S,
    backgroundColor: 'rgba(0, 0, 0, 0.42)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.32)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3 * S,
  },
  coinPillRank3: {
    position: 'absolute',
    top: 167 * S,
    left: 271 * S,
    width: 69 * S,
    height: 15 * S,
    borderRadius: 30 * S,
    backgroundColor: 'rgba(0, 0, 0, 0.42)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.32)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3 * S,
  },
  coinIconSmall: {
    width: 8 * S,
    height: 8 * S,
    borderRadius: 4 * S,
  },
  coinPillText: {
    fontFamily: 'Inter-SemiBold',
    ...(Platform.OS === 'ios' ? { fontWeight: '600' } : null),
    fontSize: 10 * S,
    color: '#f6c150',
    includeFontPadding: false,
  },
  avatarRank2: {
    position: 'absolute',
    top: 192 * S,
    left: 45 * S,
    width: 61 * S,
    height: 61 * S,
    borderRadius: 30.5 * S,
    overflow: 'hidden',
  },
  avatarRank3: {
    position: 'absolute',
    top: 192 * S,
    left: 275 * S,
    width: 61 * S,
    height: 61 * S,
    borderRadius: 30.5 * S,
    overflow: 'hidden',
  },
  infoColRank2: {
    position: 'absolute',
    top: 254 * S,
    left: 45 * S,
    width: 61 * S,
    alignItems: 'center',
    gap: 3 * S,
  },
  infoColRank3: {
    position: 'absolute',
    top: 254 * S,
    left: 275 * S,
    width: 61 * S,
    alignItems: 'center',
    gap: 3 * S,
  },
  nameRankSide: {
    fontFamily: 'Inter-SemiBold',
    ...(Platform.OS === 'ios' ? { fontWeight: '600' } : null),
    fontSize: 8 * S,
    color: '#FFFFFF',
    textAlign: 'center',
  },
  badgesRowSide: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2.64 * S,
  },
  badgeStarSide: {
    width: 18.73 * S,
    height: 8.03 * S,
  },
  badgeDiamondSide: {
    width: 18.73 * S,
    height: 8.03 * S,
  },

  /* Scrollable Ranked List */
  listScroll: {
    flex: 1,
    width: '100%',
  },
  listContent: {
    paddingHorizontal: 16 * S,
    gap: 10 * S,
  },
  rowCard: {
    width: '100%',
    height: 70 * S,
    borderRadius: 10 * S,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.21)',
    paddingHorizontal: 16 * S,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowLeftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7 * S,
  },
  rowRankCircle: {
    width: 27 * S,
    height: 27 * S,
    borderRadius: 13.5 * S,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.34)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowRankText: {
    fontFamily: 'Inter-SemiBold',
    ...(Platform.OS === 'ios' ? { fontWeight: '600' } : null),
    fontSize: 13.67 * S,
    color: '#FFFFFF',
    textAlign: 'center',
    includeFontPadding: false,
  },
  rowAvatar: {
    width: 42.14 * S,
    height: 42.14 * S,
    borderRadius: 21.07 * S,
  },
  rowInfoCol: {
    gap: 6 * S,
    alignItems: 'flex-start',
  },
  rowName: {
    fontFamily: 'Inter-SemiBold',
    ...(Platform.OS === 'ios' ? { fontWeight: '600' } : null),
    fontSize: 14 * S,
    color: '#FFFFFF',
    maxWidth: 130 * S,
  },
  rowBadges: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5 * S,
  },
  rowBadgeStar: {
    width: 35.45 * S,
    height: 15.19 * S,
  },
  rowBadgeDiamond: {
    width: 35.44 * S,
    height: 15.19 * S,
  },
  rowRightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6.67 * S,
  },
  rowDiamondIcon: {
    width: 16.67 * S,
    height: 16.67 * S,
  },
  rowScoreText: {
    fontFamily: 'Inter-SemiBold',
    ...(Platform.OS === 'ios' ? { fontWeight: '600' } : null),
    fontSize: 13.67 * S,
    color: '#f6c150',
    includeFontPadding: false,
  },
  podiumAvatarImgLarge: {
    width: 73 * S,
    height: 73 * S,
    borderRadius: 36.5 * S,
  },
  podiumAvatarImgSide: {
    width: 61 * S,
    height: 61 * S,
    borderRadius: 30.5 * S,
  },
  emptyPodiumAvatar: {
    backgroundColor: 'rgba(18, 11, 11, 0.55)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.42)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptySlotGlyph: {
    color: 'rgba(255, 255, 255, 0.65)',
    fontSize: 20 * S,
    fontWeight: '700',
  },
  emptyRowsWrap: {
    paddingVertical: 32 * S,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyRowsText: {
    color: 'rgba(255, 255, 255, 0.55)',
    fontSize: 13 * S,
    fontFamily: 'Inter-Medium',
  },
});
