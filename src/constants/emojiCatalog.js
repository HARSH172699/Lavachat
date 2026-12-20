import { Image, Platform } from 'react-native';

export const SVGA_EMOJI_CATALOG = [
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

export const resolveSvgaEmojiSource = (requireAsset, androidAssetName) => {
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

export const findSvgaEmojiById = (emojiId) => {
  const cleanId = typeof emojiId === 'string' ? emojiId.trim() : '';
  if (!cleanId) return null;
  return SVGA_EMOJI_CATALOG.find((e) => e.id === cleanId) || null;
};
