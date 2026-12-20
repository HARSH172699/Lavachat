import React from 'react';
import {
  Modal,
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  useWindowDimensions,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { rw, rh, rs, figmaText } from '../utils/responsive';

const SHEET_BORDER_WIDTH = 1;
const TITLE_H_PADDING = Math.floor(rw(15));
const GRID_H_PADDING = Math.floor(rw(18));
const GRID_COL_GAP = Math.round(rw(14.7));
const GRID_ROW_GAP = Math.round(rh(10.5));
const TILE_ASPECT_RATIO = 68 / 73.514;

const GAME_ITEMS = [
  { id: 'free-fire', title: 'Free Fire', image: require('../assets/games/game_1.png') },
  { id: 'free-fire-max', title: 'Free Fire MAX', image: require('../assets/games/game_2.png') },
  { id: 'roblox', title: 'Roblox', image: require('../assets/games/game_3.png') },
  { id: 'ludo-king', title: 'Ludo King', image: require('../assets/games/game_4.png') },
  { id: 'donut-stack', title: 'Donut Stack', image: require('../assets/games/game_5.png') },
  { id: 'car-vlog', title: 'Car Adventure', image: require('../assets/games/game_6.png') },
  { id: 'arrow-puzzle', title: 'Arrow Escape', image: require('../assets/games/game_7.png') },
  { id: 'bubble-shooter', title: 'Bubble Shooter', image: require('../assets/games/game_8.png') },
  { id: 'ludo-classic', title: 'Brand-New Ludo', image: require('../assets/games/game_9.png') },
  { id: 'ludo-3d', title: 'Ludo 3D', image: require('../assets/games/game_10.png') },
  { id: 'count-masters', title: 'Count Masters', image: require('../assets/games/game_11.png') },
  { id: 'subway-surfers', title: 'Subway Surfers', image: require('../assets/games/game_12.png') },
];

/**
 * Room Games bottom-sheet modal matching Figma Group 1000009262 (node 101:483).
 */
export default function GamesModal({ visible, onClose, onSelectGame }) {
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();

  const gridInnerWidth = screenWidth - SHEET_BORDER_WIDTH * 2 - GRID_H_PADDING * 2;
  const tileWidth = Math.floor((gridInnerWidth - GRID_COL_GAP * 3) / 4);
  const tileHeight = Math.round(tileWidth * TILE_ASPECT_RATIO);

  const handleGamePress = (item) => {
    if (onSelectGame) {
      onSelectGame(item);
      return;
    }
    onClose?.();
    Alert.alert(item.title, `${item.title} will be available soon.`);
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
            { paddingBottom: Math.max(insets.bottom, rh(23)) },
          ]}
        >
          <Text style={styles.title}>Games</Text>

          <View style={styles.grid}>
            {GAME_ITEMS.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={[styles.tile, { width: tileWidth, height: tileHeight }]}
                activeOpacity={0.82}
                onPress={() => handleGamePress(item)}
              >
                <Image
                  source={item.image}
                  style={styles.tileImage}
                  resizeMode="cover"
                />
              </TouchableOpacity>
            ))}
          </View>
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
    width: '100%',
    backgroundColor: '#160c11',
    borderWidth: SHEET_BORDER_WIDTH,
    borderBottomWidth: 0,
    borderColor: 'rgba(133, 75, 129, 0.49)',
    borderTopLeftRadius: rs(16),
    borderTopRightRadius: rs(16),
    paddingTop: rh(20),
    overflow: 'hidden',
  },
  title: {
    ...figmaText('Inter', '600', 16),
    color: '#FFFFFF',
    paddingHorizontal: TITLE_H_PADDING,
    marginBottom: rh(8),
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: GRID_H_PADDING,
    columnGap: GRID_COL_GAP,
    rowGap: GRID_ROW_GAP,
  },
  tile: {
    borderRadius: rs(9.189),
    overflow: 'hidden',
    backgroundColor: '#24141d',
  },
  tileImage: {
    width: '100%',
    height: '100%',
  },
});
