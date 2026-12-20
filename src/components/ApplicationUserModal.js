import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SvgXml } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { rw, rh, rs, figmaText } from '../utils/responsive';
import { TIPS_BACK_ARROW_SVG } from '../assets/chat_room/svgIcons';

const SHEET_BORDER_WIDTH = 1;

export default function ApplicationUserModal({ visible, onClose, onApply }) {
  const insets = useSafeAreaInsets();
  const { height: screenHeight } = useWindowDimensions();

  // Figma 103:478 visible frame is 375 x 566
  const sheetHeight = Math.min(rh(566), Math.floor(screenHeight * 0.78));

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
          {/* Header Row: Back Button + Centered "Application user" */}
          <View style={styles.headerRow}>
            <TouchableOpacity
              style={styles.backBtn}
              activeOpacity={0.8}
              onPress={onClose}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <SvgXml xml={TIPS_BACK_ARROW_SVG} width={rs(40)} height={rs(40)} />
            </TouchableOpacity>
            <Text style={styles.headerTitle} numberOfLines={1}>
              Application user
            </Text>
          </View>

          {/* 1px Divider */}
          <View style={styles.divider} />

          {/* Main Body Area */}
          <View style={styles.bodySpacer} />

          {/* Bottom Gradient CTA Button ("Apply now") */}
          <View style={[styles.footerWrap, { paddingBottom: Math.max(insets.bottom, rh(36)) }]}>
            <TouchableOpacity
              style={styles.applyBtn}
              activeOpacity={0.85}
              onPress={() => {
                onClose?.();
                onApply?.();
              }}
            >
              <LinearGradient
                colors={['#F6625F', '#8952D3']}
                start={{ x: 0, y: 0.5 }}
                end={{ x: 1, y: 0.5 }}
                style={styles.applyGradient}
              >
                <Text style={styles.applyText} numberOfLines={1}>
                  Apply now
                </Text>
              </LinearGradient>
            </TouchableOpacity>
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
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
  },
  backdrop: {
    flex: 1,
  },
  sheet: {
    width: '100%',
    backgroundColor: '#160C11',
    borderWidth: SHEET_BORDER_WIDTH,
    borderBottomWidth: 0,
    borderColor: 'rgba(133, 75, 129, 0.49)',
    borderTopLeftRadius: rs(30),
    borderTopRightRadius: rs(30),
    overflow: 'hidden',
  },
  headerRow: {
    height: rh(78),
    paddingHorizontal: rw(16),
    alignItems: 'center',
    justifyContent: 'flex-start',
    position: 'relative',
  },
  backBtn: {
    position: 'absolute',
    left: rw(16),
    top: rh(17),
    width: rs(40),
    height: rs(40),
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
  },
  headerTitle: {
    marginTop: rh(26),
    ...figmaText('Inter', '600', 18),
    color: '#FFFFFF',
    textAlign: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(217, 217, 217, 0.1)',
    marginHorizontal: rw(16),
  },
  bodySpacer: {
    flex: 1,
  },
  footerWrap: {
    alignItems: 'center',
  },
  applyBtn: {
    width: rw(298),
    height: rh(54),
    borderRadius: rs(12),
    overflow: 'hidden',
  },
  applyGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  applyText: {
    ...figmaText('Poppins', '500', 15),
    color: '#FFFFFF',
    textAlign: 'center',
  },
});
