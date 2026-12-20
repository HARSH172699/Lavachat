import { Dimensions, PixelRatio, Platform } from 'react-native';

// Figma mobile base artboard dimensions
export const FIGMA_WIDTH = 375;
export const FIGMA_HEIGHT = 812;

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const rawWidthRatio = SCREEN_WIDTH / FIGMA_WIDTH;
const rawHeightRatio = SCREEN_HEIGHT / FIGMA_HEIGHT;

// Clamped ratios keep UI faithful to Figma on standard phones while preventing extreme stretch
const widthRatio = Math.min(Math.max(rawWidthRatio, 0.85), 1.25);
const heightRatio = Math.min(Math.max(rawHeightRatio, 0.85), 1.25);

/** Horizontal scale relative to 375px Figma width (margins, horizontal paddings, widths). */
export const rw = (size) => PixelRatio.roundToNearestPixel(size * widthRatio);

/** Vertical scale relative to 812px Figma height (vertical heights, top/bottom spacing). */
export const rh = (size) => PixelRatio.roundToNearestPixel(size * heightRatio);

/** Balanced moderate scale relative to 375px Figma width (icons, radii, card padding, square sizes). */
export const rs = (size, factor = 0.5) =>
  PixelRatio.roundToNearestPixel(size + (size * widthRatio - size) * factor);

/** Responsive font size relative to 375px Figma width so text matches Figma across phone densities. */
export const rf = (size, factor = 0.4) =>
  PixelRatio.roundToNearestPixel(size + (size * widthRatio - size) * factor);

/** Exact bundled Figma font files mapped by family and weight. */
export const FONTS = {
  Inter: {
    '400': 'Inter-Regular',
    regular: 'Inter-Regular',
    '500': 'Inter-Medium',
    medium: 'Inter-Medium',
    '600': 'Inter-SemiBold',
    semibold: 'Inter-SemiBold',
    '700': 'Inter-Bold',
    bold: 'Inter-Bold',
  },
  Poppins: {
    '400': 'Poppins-Regular',
    regular: 'Poppins-Regular',
    '500': 'Poppins-Medium',
    medium: 'Poppins-Medium',
    '600': 'Poppins-SemiBold',
    semibold: 'Poppins-SemiBold',
    '700': 'Poppins-Bold',
    bold: 'Poppins-Bold',
  },
  OpenSans: {
    '400': 'OpenSans-Regular',
    regular: 'OpenSans-Regular',
    '600': 'OpenSans-SemiBold',
    semibold: 'OpenSans-SemiBold',
    '700': 'OpenSans-Bold',
    bold: 'OpenSans-Bold',
  },
};

/**
 * Returns a cross-platform text style object that binds the exact bundled TTF weight
 * on Android (avoiding Roboto fallback) and disables Android extra vertical font padding.
 */
export const figmaText = (family = 'Poppins', weight = '400', size = 14, lineHeight) => {
  const normalizedWeight = String(weight).toLowerCase();
  const familyMap = FONTS[family] || FONTS.Poppins;
  const resolvedFamily = familyMap[normalizedWeight] || familyMap.regular;

  const style = {
    fontFamily: resolvedFamily,
    fontSize: rf(size),
    ...(Platform.OS === 'android' ? { includeFontPadding: false } : null),
  };

  if (Platform.OS === 'ios') {
    style.fontWeight = String(weight);
  }

  if (lineHeight) {
    style.lineHeight = rf(lineHeight);
  }

  return style;
};

export { SCREEN_WIDTH, SCREEN_HEIGHT };
