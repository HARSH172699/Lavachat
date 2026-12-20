import React from 'react';
import {
  Modal,
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { rw, rh, rs, figmaText } from '../utils/responsive';

const menuPartyGameCardImg = require('../assets/chat_room/menu_party_game_card.png');
const menuBlacklistIconImg = require('../assets/chat_room/menu_blacklist_icon.png');
const menuBackpackIconImg = require('../assets/chat_room/menu_backpack_icon.png');
const menuVideoRoomIconImg = require('../assets/chat_room/menu_videoroom_icon.png');
const menuStoreIconImg = require('../assets/chat_room/menu_store_icon.png');

const SHEET_BORDER_WIDTH = 1;
const SHEET_H_PADDING = Math.floor(rw(18));
const GRID_GAP = Math.floor(rw(15));
const ACTION_H_PADDING = Math.floor(rw(16));
const ACTION_GAP = Math.floor(rw(16));

const PARTY_ITEMS = [
  { id: 'room-pk', label: 'Room PK' },
  { id: '1v1-pk', label: '1 vs 1 PK' },
  { id: 'group-pk', label: 'Group PK' },
  { id: 'mic-pk', label: 'MIC PK' },
  { id: 'lucky-number', label: 'Luckey Number' },
  { id: 'lucky-bag', label: 'Lucky Bag' },
];

const GAMES_ITEMS = [
  { id: 'o-and-x', label: 'O And X' },
  { id: 'air-hockey', label: 'Air Hockey' },
  { id: 'ludo', label: 'Ludo' },
  { id: 'carom', label: 'Carom' },
];

export default function RoomToolsModal({ visible, onClose, navigation, onBlacklistPress }) {
  const insets = useSafeAreaInsets();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();

  // Subtract borderWidth * 2 and floor with safety margin so 4 cols / 3 cols never wrap across DPIs
  const gridInnerWidth = screenWidth - SHEET_BORDER_WIDTH * 2 - SHEET_H_PADDING * 2;
  const cardWidth = Math.floor((gridInnerWidth - GRID_GAP * 3 - 2) / 4);

  const actionInnerWidth = screenWidth - SHEET_BORDER_WIDTH * 2 - ACTION_H_PADDING * 2;
  const actionTileWidth = Math.floor((actionInnerWidth - ACTION_GAP * 2 - 2) / 3);

  // Figma 86:480 sheet is 732px tall inside 740px frame; keep responsive & never overlap status bar
  const sheetHeight = Math.min(rh(732), Math.floor(screenHeight * 0.9));

  const handleFeaturePress = (label) => {
    onClose?.();
    Alert.alert(label, `${label} feature will be available soon.`);
  };

  return (
    <Modal
      transparent={true}
      visible={visible}
      animationType="slide"
      statusBarTranslucent={true}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onClose} />

        <View
          style={[
            styles.sheet,
            {
              height: sheetHeight,
              paddingBottom: Math.max(insets.bottom, rh(16)),
            },
          ]}
        >
          <ScrollView
            bounces={false}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {/* Section 1: Party */}
            <Text style={styles.sectionTitle}>Party</Text>
            <View style={styles.fourColGrid}>
              {PARTY_ITEMS.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={[styles.gameCard, { width: cardWidth }]}
                  activeOpacity={0.82}
                  onPress={() => handleFeaturePress(item.label)}
                >
                  <Image
                    source={menuPartyGameCardImg}
                    style={styles.gameThumb}
                    resizeMode="cover"
                  />
                  <Text style={styles.gameLabel}>{item.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.divider} />

            {/* Section 2: Games */}
            <Text style={styles.sectionTitle}>Games</Text>
            <View style={styles.fourColGrid}>
              {GAMES_ITEMS.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={[styles.gameCard, { width: cardWidth }]}
                  activeOpacity={0.82}
                  onPress={() => handleFeaturePress(item.label)}
                >
                  <Image
                    source={menuPartyGameCardImg}
                    style={styles.gameThumb}
                    resizeMode="cover"
                  />
                  <Text style={styles.gameLabel}>{item.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.divider} />

            {/* Section 3: Quick Action Tiles (Blacklist, Backpack, VideoRoom, Store) */}
            <View style={styles.actionsRow}>
              <TouchableOpacity
                style={[styles.actionTile, { width: actionTileWidth }]}
                activeOpacity={0.82}
                onPress={() => {
                  if (onBlacklistPress) {
                    onClose?.();
                    onBlacklistPress();
                  } else {
                    handleFeaturePress('Blacklist');
                  }
                }}
              >
                <Image
                  source={menuBlacklistIconImg}
                  style={styles.actionIcon}
                  resizeMode="contain"
                />
                <Text style={styles.actionLabel} numberOfLines={1}>
                  Blacklist
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionTile, { width: actionTileWidth }]}
                activeOpacity={0.82}
                onPress={() => {
                  onClose?.();
                  navigation?.navigate('BackpackScreen');
                }}
              >
                <Image
                  source={menuBackpackIconImg}
                  style={styles.actionIcon}
                  resizeMode="contain"
                />
                <Text style={styles.actionLabel} numberOfLines={1}>
                  Backpack
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionTile, { width: actionTileWidth }]}
                activeOpacity={0.82}
                onPress={() => handleFeaturePress('VideoRoom')}
              >
                <Image
                  source={menuVideoRoomIconImg}
                  style={styles.actionIcon}
                  resizeMode="contain"
                />
                <Text style={styles.actionLabel} numberOfLines={1}>
                  VideoRoom
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.storeRow}>
              <TouchableOpacity
                style={styles.storeTile}
                activeOpacity={0.82}
                onPress={() => {
                  onClose?.();
                  navigation?.navigate('StoreScreen');
                }}
              >
                <Image
                  source={menuStoreIconImg}
                  style={styles.actionIcon}
                  resizeMode="contain"
                />
                <Text style={styles.actionLabel} numberOfLines={1}>
                  Store
                </Text>
              </TouchableOpacity>
            </View>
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
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
  },
  backdrop: {
    flex: 1,
  },
  sheet: {
    backgroundColor: '#160c11',
    borderWidth: SHEET_BORDER_WIDTH,
    borderBottomWidth: 0,
    borderColor: 'rgba(133, 75, 129, 0.49)',
    borderTopLeftRadius: rs(16),
    borderTopRightRadius: rs(16),
    width: '100%',
    paddingTop: rh(20),
  },
  scrollContent: {
    paddingBottom: rh(12),
  },
  sectionTitle: {
    ...figmaText('Inter', '600', 16),
    color: '#FFFFFF',
    paddingHorizontal: SHEET_H_PADDING,
    marginBottom: rh(16),
  },
  fourColGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: SHEET_H_PADDING,
    columnGap: GRID_GAP,
    rowGap: rh(16),
  },
  gameCard: {
    alignItems: 'center',
    gap: rh(10),
  },
  gameThumb: {
    width: '100%',
    height: rh(68),
    borderRadius: rs(9.189),
  },
  gameLabel: {
    ...figmaText('Inter', '600', 12),
    color: '#FFFFFF',
    textAlign: 'center',
    width: '100%',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(217, 217, 217, 0.1)',
    marginHorizontal: ACTION_H_PADDING,
    marginTop: rh(20),
    marginBottom: rh(20),
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: ACTION_H_PADDING,
    gap: ACTION_GAP,
  },
  actionTile: {
    backgroundColor: 'rgba(255, 255, 255, 0.07)',
    borderRadius: rs(6),
    paddingHorizontal: rw(8),
    paddingVertical: rh(6),
    alignItems: 'center',
    justifyContent: 'center',
    gap: rh(12),
  },
  storeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: ACTION_H_PADDING,
    marginTop: rh(14),
  },
  storeTile: {
    backgroundColor: 'rgba(255, 255, 255, 0.07)',
    borderRadius: rs(6),
    paddingHorizontal: rw(16),
    paddingVertical: rh(6),
    alignItems: 'center',
    justifyContent: 'center',
    gap: rh(12),
  },
  actionIcon: {
    width: rs(24),
    height: rs(24),
  },
  actionLabel: {
    ...figmaText('Inter', '600', 14),
    color: '#FFFFFF',
    textAlign: 'center',
  },
});
