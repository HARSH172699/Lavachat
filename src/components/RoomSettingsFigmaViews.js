import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  Image,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SvgXml } from 'react-native-svg';
import { rw, rh, rs, figmaText } from '../utils/responsive';

const THEME_CARD_SAMPLE_IMG = require('../assets/room_settings/theme_card_sample.png');
const MUSIC_SAD_EMOJI_IMG = require('../assets/room_settings/music_sad_emoji.png');
const MUSIC_CHECKMARK_IMG = require('../assets/room_settings/music_checkmark.png');

const BACK_BUTTON_40_SVG = `<svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
<path opacity="0.11" d="M20 0C23.9556 0 27.8224 1.17298 31.1114 3.37061C34.4004 5.56824 36.9638 8.69181 38.4776 12.3463C39.9913 16.0009 40.3874 20.0222 39.6157 23.9018C38.844 27.7814 36.9392 31.3451 34.1421 34.1421C31.3451 36.9392 27.7814 38.844 23.9018 39.6157C20.0222 40.3874 16.0009 39.9913 12.3463 38.4776C8.69181 36.9638 5.56824 34.4004 3.37061 31.1114C1.17298 27.8224 0 23.9556 0 20C0 14.6957 2.10714 9.60859 5.85786 5.85786C9.60859 2.10714 14.6957 0 20 0Z" fill="white"/>
<path d="M22 26L16 20L22 14" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="white"/>
</svg>`;

const SOLAR_CAMERA_BOLD_SVG = `<svg width="26" height="26" viewBox="0 0 25.2903 25.2903" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M10.3072 22.1297H14.9902C18.279 22.1297 19.9239 22.1297 21.1052 21.3552C21.615 21.0213 22.054 20.5902 22.3971 20.0865C23.1863 18.9273 23.1863 17.3119 23.1863 14.0832C23.1863 10.8544 23.1863 9.23902 22.3971 8.07988C22.054 7.57618 21.615 7.14505 21.1052 6.81115C20.3465 6.31272 19.396 6.13463 17.9407 6.07141C17.2463 6.07141 16.6488 5.55506 16.5129 4.88592C16.409 4.39579 16.1391 3.95654 15.7487 3.64243C15.3584 3.32832 14.8716 3.1586 14.3706 3.16197H10.9269C9.88574 3.16197 8.98899 3.8838 8.78456 4.88592C8.64862 5.55506 8.05114 6.07141 7.35671 6.07141C5.90252 6.13463 4.95202 6.31377 4.19226 6.81115C3.6828 7.14515 3.24416 7.57628 2.9014 8.07988C2.11107 9.23902 2.11107 10.8534 2.11107 14.0832C2.11107 17.313 2.11107 18.9263 2.90034 20.0865C3.24176 20.5881 3.68013 21.019 4.19226 21.3552C5.37353 22.1297 7.01845 22.1297 10.3072 22.1297ZM12.6487 9.77223C10.224 9.77223 8.25768 11.7017 8.25768 14.0821C8.25768 16.4626 10.2251 18.3952 12.6487 18.3952C15.0724 18.3952 17.0397 16.4647 17.0397 14.0842C17.0397 11.7038 15.0724 9.77223 12.6487 9.77223ZM12.6487 11.4962C11.1945 11.4962 10.0143 12.6543 10.0143 14.0832C10.0143 15.511 11.1945 16.6691 12.6487 16.6691C14.1029 16.6691 15.2831 15.511 15.2831 14.0832C15.2831 12.6553 14.1029 11.4962 12.6487 11.4962ZM17.6246 10.6342C17.6246 10.1579 18.0176 9.77223 18.5034 9.77223H19.6731C20.1578 9.77223 20.5519 10.1579 20.5519 10.6342C20.5497 10.8649 20.456 11.0852 20.2914 11.2468C20.1268 11.4085 19.9048 11.4982 19.6742 11.4962H18.5034C18.3891 11.4973 18.2757 11.4759 18.1697 11.4332C18.0637 11.3904 17.9671 11.3273 17.8855 11.2472C17.8039 11.1672 17.7388 11.0718 17.6941 10.9667C17.6493 10.8615 17.6257 10.7485 17.6246 10.6342Z" fill-rule="evenodd" clip-rule="evenodd" fill="url(#paint0_linear_camera)"/>
<defs>
<linearGradient id="paint0_linear_camera" x1="2.11107" y1="12.6458" x2="23.1863" y2="12.6458" gradientUnits="userSpaceOnUse">
<stop stop-color="#F6625F"/>
<stop offset="1" stop-color="#8952D3"/>
</linearGradient>
</defs>
</svg>`;

const SWITCH_ON_GREEN_SVG = `<svg width="35" height="35" viewBox="0 0 35 35" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M24.0631 7.29199H10.9381C5.70273 7.29199 1.45898 11.5357 1.45898 16.7712C1.45898 22.0066 5.70273 26.2503 10.9381 26.2503H24.0631C29.2986 26.2503 33.5423 22.0066 33.5423 16.7712C33.5423 11.5357 29.2986 7.29199 24.0631 7.29199Z" fill="#4CAF50"/>
<path d="M23.9824 24C27.8484 24 30.9824 20.866 30.9824 17C30.9824 13.134 27.8484 10 23.9824 10C20.1164 10 16.9824 13.134 16.9824 17C16.9824 20.866 20.1164 24 23.9824 24Z" fill="#E8F5E9"/>
</svg>`;

const SWITCH_OFF_RED_SVG = `<svg width="35" height="35" viewBox="0 0 35 35" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M24.0631 7.29199H10.9381C5.70273 7.29199 1.45898 11.5357 1.45898 16.7712C1.45898 22.0066 5.70273 26.2503 10.9381 26.2503H24.0631C29.2986 26.2503 33.5423 22.0066 33.5423 16.7712C33.5423 11.5357 29.2986 7.29199 24.0631 7.29199Z" fill="#ED272B"/>
<path d="M11.9824 23C15.8484 23 18.9824 19.866 18.9824 16C18.9824 12.134 15.8484 9 11.9824 9C8.11643 9 4.98242 12.134 4.98242 16C4.98242 19.866 8.11643 23 11.9824 23Z" fill="#E8F5E9"/>
</svg>`;

const SEAT_HOST_RADIAL_SVG = `<svg width="31" height="31" viewBox="0 0 31 31" fill="none" xmlns="http://www.w3.org/2000/svg">
<circle cx="15.5" cy="15.5" r="15.5" fill="url(#paint0_radial_host)"/>
<defs>
<radialGradient id="paint0_radial_host" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(15.5 15.5) rotate(90) scale(15.5)">
<stop stop-color="#4A117E" stop-opacity="0"/>
<stop offset="1" stop-color="#8520E4"/>
</radialGradient>
</defs>
</svg>`;

const SEAT_GRID_RADIAL_SVG = `<svg width="30" height="29" viewBox="0 0 30 29" fill="none" xmlns="http://www.w3.org/2000/svg">
<ellipse cx="15" cy="14.5" rx="15" ry="14.5" fill="url(#paint0_radial_grid)"/>
<defs>
<radialGradient id="paint0_radial_grid" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(15 14.5) rotate(90) scale(14.5 15)">
<stop stop-color="#4A117E" stop-opacity="0"/>
<stop offset="1" stop-color="#8520E4"/>
</radialGradient>
</defs>
</svg>`;

const THEME_PLUS_ICON_SVG = `<svg width="38" height="38" viewBox="0 0 38 38" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M19 7V31M7 19H31" stroke="white" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

const ADMIN_OFF_LIME_SVG = `<svg width="35" height="35" viewBox="0 0 35 35" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M24.0631 7.29199H10.9381C5.70273 7.29199 1.45898 11.5357 1.45898 16.7712C1.45898 22.0066 5.70273 26.2503 10.9381 26.2503H24.0631C29.2986 26.2503 33.5423 22.0066 33.5423 16.7712C33.5423 11.5357 29.2986 7.29199 24.0631 7.29199Z" fill="#77AD02"/>
<path d="M11.9824 23C15.8484 23 18.9824 19.866 18.9824 16C18.9824 12.134 15.8484 9 11.9824 9C8.11643 9 4.98242 12.134 4.98242 16C4.98242 19.866 8.11643 23 11.9824 23Z" fill="#E8F5E9"/>
</svg>`;

const MUSIC_PLAY_WHITE_SVG = `<svg width="24" height="24" viewBox="0 0 23.9999 23.9999" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M12 0C5.37257 0 0 5.37257 0 12C0 18.6274 5.37257 23.9999 12 23.9999C18.6274 23.9999 23.9999 18.6274 23.9999 12C23.9929 5.37554 18.6245 0.00708147 12 0ZM17.0536 12.3823C16.9706 12.549 16.8355 12.6841 16.6688 12.7671V12.7714L9.8117 16.2C9.38822 16.4116 8.87343 16.2399 8.66179 15.8164C8.60162 15.696 8.57063 15.5631 8.57139 15.4286V8.57144C8.57119 8.09804 8.95474 7.71413 9.42815 7.71388C9.56129 7.71383 9.69262 7.74477 9.8117 7.80428L16.6688 11.2329C17.0925 11.444 17.2648 11.9586 17.0536 12.3823Z" fill="white"/>
</svg>`;

const MUSIC_PLAY_ACTIVE_SVG = `<svg width="24" height="24" viewBox="0 0 23.9999 23.9999" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M12 0C5.37257 0 0 5.37257 0 12C0 18.6274 5.37257 23.9999 12 23.9999C18.6274 23.9999 23.9999 18.6274 23.9999 12C23.9929 5.37554 18.6245 0.00708147 12 0ZM17.0536 12.3823C16.9706 12.549 16.8355 12.6841 16.6688 12.7671V12.7714L9.8117 16.2C9.38822 16.4116 8.87343 16.2399 8.66179 15.8164C8.60162 15.696 8.57063 15.5631 8.57139 15.4286V8.57144C8.57119 8.09804 8.95474 7.71413 9.42815 7.71388C9.56129 7.71383 9.69262 7.74477 9.8117 7.80428L16.6688 11.2329C17.0925 11.444 17.2648 11.9586 17.0536 12.3823Z" fill="#20C3F3"/>
</svg>`;

const MUSIC_PREV_SVG = `<svg width="30" height="29" viewBox="0 0 29.7875 28.1267" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M0 26.368V1.75867C0 0.787922 0.787069 0.000853542 1.75781 0.000853542C2.72856 0.000853542 3.51562 0.787922 3.51562 1.75867V26.368C3.51562 27.3388 2.72856 28.1259 1.75781 28.1259C0.787069 28.1259 0 27.3388 0 26.368Z" fill="white"/>
<path d="M10.25 10.511L22.5125 0.957921C23.8813 -0.110792 25.7 -0.298301 27.2562 0.461074C28.8219 1.22983 29.7875 2.77667 29.7875 4.51108V23.6173C29.7875 25.3517 28.8219 26.8986 27.2563 27.6673C26.6281 27.9767 25.9438 28.1267 25.2781 28.1267C24.2938 28.1267 23.3281 27.7985 22.5125 27.1704L10.25 17.6173C9.1438 16.7548 8.51562 15.4611 8.51562 14.0642C8.51562 12.6673 9.1438 11.3642 10.25 10.511Z" fill="white"/>
</svg>`;

const MUSIC_BIG_PLAY_SVG = `<svg width="57" height="57" viewBox="0 0 57 57" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M28.5 0C12.7599 0 0 12.7599 0 28.5C0 44.2401 12.7599 57 28.5 57C44.2401 57 57 44.2401 57 28.5C56.9833 12.7669 44.2332 0.0168185 28.5 0ZM40.5025 29.4081C40.3052 29.8039 39.9844 30.1247 39.5885 30.322V30.3321L23.3028 38.4751C22.2971 38.9776 21.0744 38.5698 20.5718 37.564C20.4289 37.2781 20.3553 36.9625 20.3571 36.6429V20.3572C20.3566 19.2329 21.2676 18.3211 22.3919 18.3205C22.7081 18.3204 23.02 18.3939 23.3028 18.5352L39.5885 26.6781C40.5948 27.1796 41.004 28.4018 40.5025 29.4081Z" fill="white"/>
</svg>`;

const MUSIC_ADD_LIST_SVG = `<svg width="22" height="22" viewBox="0 0 21.5 21.5" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M12.75 7.56C12.2061 7.56 11.6744 7.72128 11.2222 8.02346C10.7699 8.32563 10.4175 8.75512 10.2093 9.25762C10.0012 9.76012 9.94673 10.3131 10.0528 10.8465C10.159 11.3799 10.4209 11.87 10.8055 12.2545C11.1901 12.6391 11.6801 12.9011 12.2135 13.0072C12.747 13.1133 13.2999 13.0588 13.8024 12.8507C14.3049 12.6425 14.7344 12.2901 15.0365 11.8378C15.3387 11.3856 15.5 10.8539 15.5 10.31V5.75C15.5012 5.26843 15.3756 4.79503 15.1356 4.37751C14.8956 3.95999 14.5498 3.61309 14.1331 3.37177C13.7163 3.13044 13.2433 3.00322 12.7618 3.00291C12.2802 3.00259 11.8071 3.12921 11.39 3.37L8.39 5.08C7.96792 5.32017 7.61696 5.66782 7.37281 6.08762C7.12866 6.50741 7.00003 6.98437 7 7.47V9.87C6.61334 9.67025 6.18519 9.56407 5.75 9.56C5.2061 9.56 4.67442 9.72128 4.22218 10.0235C3.76995 10.3256 3.41747 10.7551 3.20933 11.2576C3.00119 11.7601 2.94673 12.3131 3.05284 12.8465C3.15895 13.3799 3.42086 13.87 3.80546 14.2545C4.19005 14.6391 4.68005 14.9011 5.2135 15.0072C5.74695 15.1133 6.29988 15.0588 6.80238 14.8507C7.30488 14.6425 7.73437 14.2901 8.03654 13.8378C8.33872 13.3856 8.5 12.8539 8.5 12.31V7.47C8.49919 7.24882 8.55708 7.03139 8.66776 6.8399C8.77844 6.6484 8.93795 6.4897 9.13 6.38L12.13 4.67C12.3197 4.56163 12.5345 4.50488 12.753 4.5054C12.9715 4.50592 13.186 4.56369 13.3752 4.67295C13.5644 4.78222 13.7216 4.93916 13.8312 5.12814C13.9409 5.31712 13.9991 5.53153 14 5.75V7.87C13.6133 7.67025 13.1852 7.56407 12.75 7.56ZM5.75 13.56C5.50277 13.56 5.2611 13.4867 5.05554 13.3493C4.84998 13.212 4.68976 13.0168 4.59515 12.7884C4.50054 12.5599 4.47579 12.3086 4.52402 12.0661C4.57225 11.8237 4.6913 11.6009 4.86612 11.4261C5.04093 11.2513 5.26366 11.1323 5.50614 11.084C5.74861 11.0358 5.99995 11.0605 6.22835 11.1552C6.45676 11.2498 6.65199 11.41 6.78934 11.6155C6.92669 11.8211 7 12.0628 7 12.31C7 12.6415 6.8683 12.9595 6.63388 13.1939C6.39946 13.4283 6.08152 13.56 5.75 13.56ZM12.75 11.56C12.5028 11.56 12.2611 11.4867 12.0555 11.3493C11.85 11.212 11.6898 11.0168 11.5952 10.7884C11.5005 10.5599 11.4758 10.3086 11.524 10.0661C11.5723 9.82366 11.6913 9.60093 11.8661 9.42612C12.0409 9.2513 12.2637 9.13225 12.5061 9.08402C12.7486 9.03579 12.9999 9.06054 13.2284 9.15515C13.4568 9.24976 13.652 9.40998 13.7893 9.61554C13.9267 9.8211 14 10.0628 14 10.31C14 10.6415 13.8683 10.9595 13.6339 11.1939C13.3995 11.4283 13.0815 11.56 12.75 11.56Z" fill="white"/>
<path d="M16.75 0H4.75C3.49022 0 2.28204 0.500445 1.39124 1.39124C0.500445 2.28204 0 3.49022 0 4.75V16.75C0 18.0098 0.500445 19.218 1.39124 20.1088C2.28204 20.9996 3.49022 21.5 4.75 21.5H12.75C12.9489 21.5 13.1397 21.421 13.2803 21.2803C13.421 21.1397 13.5 20.9489 13.5 20.75C13.5 20.5511 13.421 20.3603 13.2803 20.2197C13.1397 20.079 12.9489 20 12.75 20H4.75C3.88886 19.9974 3.06374 19.6541 2.45482 19.0452C1.84589 18.4363 1.50264 17.6111 1.5 16.75V4.75C1.50264 3.88886 1.84589 3.06374 2.45482 2.45482C3.06374 1.84589 3.88886 1.50264 4.75 1.5H16.75C17.6111 1.50264 18.4363 1.84589 19.0452 2.45482C19.6541 3.06374 19.9974 3.88886 20 4.75V12.75C20 12.9489 20.079 13.1397 20.2197 13.2803C20.3603 13.421 20.5511 13.5 20.75 13.5C20.9489 13.5 21.1397 13.421 21.2803 13.2803C21.421 13.1397 21.5 12.9489 21.5 12.75V4.75C21.5 3.49022 20.9996 2.28204 20.1088 1.39124C19.218 0.500445 18.0098 0 16.75 0Z" fill="white"/>
<path d="M20.75 17H18.5V14.75C18.5 14.5511 18.421 14.3603 18.2803 14.2197C18.1397 14.079 17.9489 14 17.75 14C17.5511 14 17.3603 14.079 17.2197 14.2197C17.079 14.3603 17 14.5511 17 14.75V17H14.75C14.5511 17 14.3603 17.079 14.2197 17.2197C14.079 17.3603 14 17.5511 14 17.75C14 17.9489 14.079 18.1397 14.2197 18.2803C14.3603 18.421 14.5511 18.5 14.75 18.5H17V20.75C17 20.9489 17.079 21.1397 17.2197 21.2803C17.3603 21.421 17.5511 21.5 17.75 21.5C17.9489 21.5 18.1397 21.421 18.2803 21.2803C18.421 21.1397 18.5 20.9489 18.5 20.75V18.5H20.75C20.9489 18.5 21.1397 18.421 21.2803 18.2803C21.421 18.1397 21.5 17.9489 21.5 17.75C21.5 17.5511 21.421 17.3603 21.2803 17.2197C21.1397 17.079 20.9489 17 20.75 17Z" fill="white"/>
</svg>`;

const MUSIC_VOLUME_UP_SVG = `<svg width="23" height="23" viewBox="0 0 22.5 22.3589" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M12.624 0.17751C12.3604 0.0415741 12.0641 -0.0182226 11.7685 0.00482836C11.4728 0.0278793 11.1893 0.132866 10.95 0.30801L4.25625 5.18301H0.75C0.551088 5.18301 0.360322 5.26203 0.21967 5.40268C0.0790176 5.54333 0 5.7341 0 5.93301V16.433C0 16.6319 0.0790176 16.8227 0.21967 16.9633C0.360322 17.104 0.551088 17.183 0.75 17.183H4.25625L10.95 22.0505C11.1894 22.2252 11.4725 22.3302 11.7679 22.3538C12.0633 22.3774 12.3595 22.3188 12.6236 22.1843C12.8877 22.0499 13.1094 21.8449 13.2641 21.5921C13.4188 21.3393 13.5004 21.0486 13.5 20.7523V1.60701C13.501 1.31093 13.4195 1.02042 13.2648 0.767971C13.1101 0.51552 12.8882 0.311079 12.624 0.17751ZM1.5 15.683V6.68301H3.75V15.683H1.5ZM12 20.7553C12.0013 20.7746 11.9966 20.7938 11.9865 20.8103C11.9764 20.8268 11.9615 20.8398 11.9437 20.8475C11.9269 20.8575 11.9074 20.8621 11.8878 20.8608C11.8683 20.8595 11.8496 20.8522 11.8342 20.84L5.175 15.9943C5.22252 15.8973 5.24813 15.791 5.25 15.683V6.30801L11.8342 1.52301C11.8494 1.51074 11.8678 1.50332 11.8872 1.50172C11.9066 1.50011 11.9261 1.50439 11.943 1.51401C11.9609 1.52181 11.9759 1.53491 11.9861 1.55154C11.9963 1.56818 12.0012 1.58754 12 1.60701V20.7553Z" fill="white"/>
<path d="M21.75 10.3584H19.5V8.1084C19.5 7.90949 19.421 7.71872 19.2803 7.57807C19.1397 7.43742 18.9489 7.3584 18.75 7.3584C18.5511 7.3584 18.3603 7.43742 18.2197 7.57807C18.079 7.71872 18 7.90949 18 8.1084V10.3584H15.75C15.5511 10.3584 15.3603 10.4374 15.2197 10.5781C15.079 10.7187 15 10.9095 15 11.1084C15 11.3073 15.079 11.4981 15.2197 11.6387C15.3603 11.7794 15.5511 11.8584 15.75 11.8584H18V14.1084C18 14.3073 18.079 14.4981 18.2197 14.6387C18.3603 14.7794 18.5511 14.8584 18.75 14.8584C18.9489 14.8584 19.1397 14.7794 19.2803 14.6387C19.421 14.4981 19.5 14.3073 19.5 14.1084V11.8584H21.75C21.9489 11.8584 22.1397 11.7794 22.2803 11.6387C22.421 11.4981 22.5 11.3073 22.5 11.1084C22.5 10.9095 22.421 10.7187 22.2803 10.5781C22.1397 10.4374 21.9489 10.3584 21.75 10.3584Z" fill="white"/>
</svg>`;

const SheetHeader = ({ title, onBack }) => (
  <View style={styles.headerContainer}>
    <View style={styles.headerRow}>
      <TouchableOpacity onPress={onBack} activeOpacity={0.75} style={styles.backBtn}>
        <SvgXml xml={BACK_BUTTON_40_SVG} width={rs(40)} height={rs(40)} />
      </TouchableOpacity>
      <Text style={styles.headerTitle} numberOfLines={1}>
        {title}
      </Text>
      <View style={styles.headerRightSpacer} />
    </View>
    <View style={styles.headerDivider} />
  </View>
);

const ToggleRow = ({ label, value, onToggle }) => (
  <TouchableOpacity style={styles.toggleRow} activeOpacity={0.75} onPress={onToggle}>
    <Text style={styles.toggleLabel}>{label}</Text>
    <View style={styles.toggleRightGroup}>
      <Text style={styles.toggleStateText}>{value ? 'On' : 'Off'}</Text>
      <SvgXml
        xml={value ? SWITCH_ON_GREEN_SVG : SWITCH_OFF_RED_SVG}
        width={rs(35)}
        height={rs(35)}
      />
    </View>
  </TouchableOpacity>
);

export const EditRoomFigmaView = ({
  onBack,
  bottomInset = 0,
  roomTitle,
  onChangeRoomTitle,
  roomNotice,
  onChangeRoomNotice,
  roomWelcome,
  onChangeRoomWelcome,
  roomTypeLabel,
  onCycleRoomType,
  pickedImageUri,
  onPickPhoto,
  onSave,
  saving,
}) => (
  <View style={styles.flexOne}>
    <SheetHeader title="Edit Room" onBack={onBack} />
    <ScrollView
      bounces={false}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[
        styles.editScrollContent,
        { paddingBottom: Math.max(bottomInset, rh(26)) },
      ]}
    >
      {/* Gradient Camera Upload Card (Figma 113:1739) */}
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={onPickPhoto}
        style={styles.cameraOuterShadow}
      >
        <LinearGradient
          colors={['#F6625F', '#8952D3']}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={styles.cameraGradientBox}
        >
          {pickedImageUri ? (
            <Image
              source={{ uri: pickedImageUri }}
              style={StyleSheet.absoluteFill}
              resizeMode="cover"
            />
          ) : null}
          <View style={styles.cameraInnerBadge}>
            <SvgXml xml={SOLAR_CAMERA_BOLD_SVG} width={rs(25.29)} height={rs(25.29)} />
          </View>
        </LinearGradient>
      </TouchableOpacity>

      {/* Form Fields */}
      <View style={styles.editFormWrap}>
        <Text style={styles.fieldLabel}>Room name</Text>
        <TextInput
          style={styles.fieldInput}
          value={roomTitle}
          onChangeText={onChangeRoomTitle}
          placeholder="johan"
          placeholderTextColor="#B09898"
        />
        <View style={styles.fieldLine} />

        <Text style={[styles.fieldLabel, { marginTop: rh(19) }]}>Room Notice</Text>
        <TextInput
          style={styles.fieldInput}
          value={roomNotice}
          onChangeText={onChangeRoomNotice}
          placeholder="Hello my name is johan Harper"
          placeholderTextColor="#B09898"
        />
        <View style={styles.fieldLine} />

        <Text style={[styles.fieldLabel, { marginTop: rh(19) }]}>Room Welcome Message</Text>
        <TextInput
          style={styles.fieldInput}
          value={roomWelcome}
          onChangeText={onChangeRoomWelcome}
          placeholder="Music"
          placeholderTextColor="#B09898"
        />
        <View style={styles.fieldLine} />

        <Text style={[styles.fieldLabel, { marginTop: rh(10) }]}>Room Type</Text>
        <TouchableOpacity activeOpacity={0.75} onPress={onCycleRoomType}>
          <Text style={styles.fieldValueText}>{roomTypeLabel || 'Music'}</Text>
        </TouchableOpacity>
        <View style={styles.fieldLine} />
      </View>

      {/* Primary Gradient Save Room Button (Figma 113:1733) */}
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={onSave}
        disabled={saving}
        style={styles.primaryBtnWrap}
      >
        <LinearGradient
          colors={['#F6625F', '#8952D3']}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={styles.primaryBtnGradient}
        >
          <Text style={styles.primaryBtnText}>{saving ? 'Saving...' : 'Save Room'}</Text>
        </LinearGradient>
      </TouchableOpacity>
    </ScrollView>
  </View>
);

export const SensitiveWordsFigmaView = ({
  onBack,
  bottomInset = 0,
  wordInput,
  onChangeWordInput,
  sensitiveWords = [],
  maxWords = 10,
  savingWord = false,
  onRemoveWord,
  onSave,
}) => (
  <View style={styles.flexOne}>
    <SheetHeader title="Sensitive word Settings" onBack={onBack} />
    <ScrollView
      bounces={false}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[
        styles.sensitiveScrollContent,
        { paddingBottom: Math.max(bottomInset, rh(24)) },
      ]}
    >
      <Text style={styles.sensitiveDesc}>
        {`Add sensitive words that will not show in the room (${sensitiveWords.length}/${maxWords})`}
      </Text>

      <View style={styles.sensitiveInputBox}>
        <TextInput
          style={styles.sensitiveTextInput}
          value={wordInput}
          onChangeText={onChangeWordInput}
          placeholder="Type word"
          placeholderTextColor="rgba(255, 255, 255, 0.50)"
          autoCapitalize="none"
          maxLength={100}
        />
      </View>

      {sensitiveWords.length > 0 && (
        <View style={styles.wordChipsWrap}>
          {sensitiveWords.map((w, idx) => {
            const label = typeof w === 'object' ? w?.word : w;
            const keyVal = typeof w === 'object' && w?.id != null ? `sw-${w.id}` : `sw-${label}-${idx}`;
            return (
              <TouchableOpacity
                key={keyVal}
                style={styles.wordChip}
                onPress={() => onRemoveWord?.(w)}
              >
                <Text style={styles.wordChipText}>{label} ✕</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      <TouchableOpacity
        activeOpacity={0.85}
        disabled={savingWord}
        onPress={onSave}
        style={[styles.sensitiveSaveWrap, savingWord && { opacity: 0.7 }]}
      >
        <LinearGradient
          colors={['#F6625F', '#8952D3']}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={styles.primaryBtnGradient}
        >
          <Text style={styles.primaryBtnText}>{savingWord ? 'Saving...' : 'Save'}</Text>
        </LinearGradient>
      </TouchableOpacity>
    </ScrollView>
  </View>
);

export const SuperMicFigmaView = ({
  onBack,
  bottomInset = 0,
  superMic,
  deluxeSuperMic,
  onToggleSuperMic,
  onToggleDeluxeSuperMic,
}) => (
  <View style={styles.flexOne}>
    <SheetHeader title="Super Mic" onBack={onBack} />
    <View style={[styles.togglesListContainer, { paddingBottom: Math.max(bottomInset, rh(18)) }]}>
      <ToggleRow label="Super Mic" value={superMic} onToggle={onToggleSuperMic} />
      <ToggleRow
        label="Deluxe Super MIc"
        value={deluxeSuperMic}
        onToggle={onToggleDeluxeSuperMic}
      />
    </View>
  </View>
);

export const SuperEffectFigmaView = ({
  onBack,
  bottomInset = 0,
  carEffects,
  giftEffects,
  luckyBagPopup,
  roomCurtain,
  onToggleCarEffects,
  onToggleGiftEffects,
  onToggleLuckyBagPopup,
  onToggleRoomCurtain,
}) => (
  <View style={styles.flexOne}>
    <SheetHeader title="Super Effect Swich" onBack={onBack} />
    <View style={[styles.togglesListContainer, { paddingBottom: Math.max(bottomInset, rh(24)) }]}>
      <ToggleRow label="Car Effects" value={carEffects} onToggle={onToggleCarEffects} />
      <ToggleRow label="Gift Effects" value={giftEffects} onToggle={onToggleGiftEffects} />
      <ToggleRow
        label="Lucky Bag Pop-up window"
        value={luckyBagPopup}
        onToggle={onToggleLuckyBagPopup}
      />
      <ToggleRow label="Room Curtain" value={roomCurtain} onToggle={onToggleRoomCurtain} />
    </View>
  </View>
);

export const SeatLimitFigmaView = ({ onBack, bottomInset = 0, selectedSeatLimit = 8, onSelectSeatLimit }) => {
  const { width: winWidth } = useWindowDimensions();
  const hPad = Math.floor(rw(20));
  const gap = Math.floor(rw(18));
  const cardWidth = Math.floor((winWidth - 2 - hPad * 2 - gap - 2) / 2);
  const circleSize = Math.floor((cardWidth - rs(20) - rw(21)) / 4);

  return (
    <View style={styles.flexOne}>
      <SheetHeader title="Seat Limit" onBack={onBack} />
      <ScrollView
        bounces={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.seatLimitContainer,
          { paddingHorizontal: hPad, paddingBottom: Math.max(bottomInset, rh(24)) },
        ]}
      >
        <View style={[styles.seatCardsRow, { gap }]}>
          {/* 8 Seat Card (1 + 2x4) */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => onSelectSeatLimit(8)}
            style={[
              styles.seatCard,
              { width: cardWidth },
              selectedSeatLimit === 8 && styles.seatCardActive,
            ]}
          >
            <Text style={styles.seatCardTitle}>8 Seat</Text>
            <View style={styles.seatHostCircleWrap}>
              <SvgXml xml={SEAT_HOST_RADIAL_SVG} width={rs(31)} height={rs(31)} />
            </View>
            <View style={styles.seatGridRows}>
              {[0, 1].map((rowIdx) => (
                <View key={rowIdx} style={styles.seatCircleRow}>
                  {[0, 1, 2, 3].map((colIdx) => (
                    <SvgXml
                      key={colIdx}
                      xml={SEAT_GRID_RADIAL_SVG}
                      width={circleSize}
                      height={Math.round(circleSize * (29 / 30))}
                    />
                  ))}
                </View>
              ))}
            </View>
          </TouchableOpacity>

          {/* 12 Seat Card (1 + 3x4) */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => onSelectSeatLimit(12)}
            style={[
              styles.seatCard,
              { width: cardWidth },
              selectedSeatLimit === 12 && styles.seatCardActive,
            ]}
          >
            <Text style={styles.seatCardTitle}>12 Seat</Text>
            <View style={styles.seatHostCircleWrap}>
              <SvgXml xml={SEAT_HOST_RADIAL_SVG} width={rs(31)} height={rs(31)} />
            </View>
            <View style={styles.seatGridRows}>
              {[0, 1, 2].map((rowIdx) => (
                <View key={rowIdx} style={styles.seatCircleRow}>
                  {[0, 1, 2, 3].map((colIdx) => (
                    <SvgXml
                      key={colIdx}
                      xml={SEAT_GRID_RADIAL_SVG}
                      width={circleSize}
                      height={Math.round(circleSize * (29 / 30))}
                    />
                  ))}
                </View>
              ))}
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

export const ThemesFigmaView = ({
  onBack,
  bottomInset = 0,
  activeThemeTab = 'theme', // 'theme' | 'decoration'
  onChangeThemeTab,
  selectedThemeKey = 'default',
  onSelectTheme,
  customThemeUri = null,
  onPickCustomTheme,
  selectedDecorationKey = 'deco1',
  onSelectDecoration,
}) => {
  const { width: winWidth } = useWindowDimensions();
  const hPad = Math.floor(rw(18));
  const gap = Math.floor(rw(13));
  const cardWidth = Math.floor((winWidth - 2 - hPad * 2 - gap - 2) / 2);

  return (
    <View style={styles.flexOne}>
      <SheetHeader title="Themes" onBack={onBack} />
      <ScrollView
        bounces={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: Math.max(bottomInset, rh(24)) }}
      >
        {/* Sub-tabs: Room Theme / Room Decoration (Figma 112:1084 & 112:1103) */}
        <View style={styles.themesSubTabsRow}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => onChangeThemeTab('theme')}
            style={styles.themeTabBtn}
          >
            <Text
              style={[
                styles.themeTabText,
                activeThemeTab === 'theme' ? styles.themeTabTextActive : styles.themeTabTextInactive,
              ]}
            >
              Room Theme
            </Text>
            {activeThemeTab === 'theme' ? <View style={styles.themeTabUnderline} /> : <View style={styles.themeTabUnderlinePlaceholder} />}
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => onChangeThemeTab('decoration')}
            style={styles.themeTabBtn}
          >
            <Text
              style={[
                styles.themeTabText,
                activeThemeTab === 'decoration' ? styles.themeTabTextActive : styles.themeTabTextInactive,
              ]}
            >
              Room Decoration
            </Text>
            {activeThemeTab === 'decoration' ? <View style={styles.themeTabUnderline} /> : <View style={styles.themeTabUnderlinePlaceholder} />}
          </TouchableOpacity>
        </View>

        {/* Cards Row (Figma 112:1097 & 112:1115) */}
        {activeThemeTab === 'theme' ? (
          <View style={[styles.themesCardsRow, { paddingHorizontal: hPad, gap }]}>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={onPickCustomTheme}
              style={[
                styles.themeBlankCard,
                { width: cardWidth },
                selectedThemeKey === 'custom' && styles.themeCardSelectedGlow,
              ]}
            >
              {customThemeUri ? (
                <>
                  <Image
                    source={{ uri: customThemeUri }}
                    style={styles.themeCardImg}
                    resizeMode="cover"
                  />
                  <View style={styles.themePlusOverlayBadge}>
                    <SvgXml xml={THEME_PLUS_ICON_SVG} width={rs(26)} height={rs(26)} />
                  </View>
                </>
              ) : (
                <SvgXml xml={THEME_PLUS_ICON_SVG} width={rs(38)} height={rs(38)} />
              )}
            </TouchableOpacity>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => onSelectTheme('nature')}
              style={[
                styles.themeImageCard,
                { width: cardWidth },
                selectedThemeKey === 'nature' && styles.themeCardSelectedGlow,
              ]}
            >
              <Image source={THEME_CARD_SAMPLE_IMG} style={styles.themeCardImg} resizeMode="cover" />
            </TouchableOpacity>
          </View>
        ) : (
          <View style={[styles.themesCardsRow, { paddingHorizontal: hPad, gap }]}>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => onSelectDecoration('deco1')}
              style={[
                styles.themeImageCard,
                { width: cardWidth },
                selectedDecorationKey === 'deco1' && styles.themeCardSelectedGlow,
              ]}
            >
              <Image source={THEME_CARD_SAMPLE_IMG} style={styles.themeCardImg} resizeMode="cover" />
            </TouchableOpacity>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => onSelectDecoration('deco2')}
              style={[
                styles.themeImageCard,
                { width: cardWidth },
                selectedDecorationKey === 'deco2' && styles.themeCardSelectedGlow,
              ]}
            >
              <Image source={THEME_CARD_SAMPLE_IMG} style={styles.themeCardImg} resizeMode="cover" />
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const ADMIN_POWER_OPTIONS = [
  { key: 'bannedWheat', label: 'Banned Wheat' },
  { key: 'inviteUsersMic', label: 'Invite users to on mic' },
  { key: 'kickOffMic', label: 'Kik user off the mic' },
  { key: 'kickOutRoom', label: 'Kick the user out of th room' },
  { key: 'playMusic', label: 'Play Music' },
  { key: 'publicScreen', label: 'Public screen setting' },
  { key: 'wheatMode', label: 'Wheat mode' },
  { key: 'clearScreen', label: 'Clear screen' },
  { key: 'roomType', label: 'Room Type' },
  { key: 'micMode', label: 'Mic mode' },
  { key: 'micPk', label: 'Mic PK' },
  { key: 'groupPk', label: 'Group PK' },
];

export const AdminPowerFigmaView = ({
  onBack,
  bottomInset = 0,
  adminPowers = {},
  onToggleAdminPower,
}) => (
  <View style={styles.flexOne}>
    <SheetHeader title="Admin Power" onBack={onBack} />
    <ScrollView
      bounces={false}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[
        styles.adminListContainer,
        { paddingBottom: Math.max(bottomInset, rh(24)) },
      ]}
    >
      {ADMIN_POWER_OPTIONS.map((item) => {
        const isEnabled = Boolean(adminPowers[item.key]);
        return (
          <TouchableOpacity
            key={item.key}
            style={styles.toggleRow}
            activeOpacity={0.75}
            onPress={() => onToggleAdminPower?.(item.key, !isEnabled)}
          >
            <Text style={styles.toggleLabel}>{item.label}</Text>
            <View style={styles.toggleRightGroup}>
              <Text style={styles.toggleStateText}>{isEnabled ? 'On' : 'Off'}</Text>
              <SvgXml
                xml={isEnabled ? SWITCH_ON_GREEN_SVG : ADMIN_OFF_LIME_SVG}
                width={rs(35)}
                height={rs(35)}
              />
            </View>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  </View>
);

export const MusicFigmaView = ({
  onBack,
  bottomInset = 0,
  musicTab = 'playlist', // 'playlist' | 'local'
  onChangeMusicTab,
  searchQuery = '',
  onChangeSearchQuery,
  playlistSongs = [],
  localSongs = [],
  activeSongId = null,
  isPlaying = false,
  progressSeconds = 0,
  durationSeconds = 186,
  onScanLocalSongs,
  onToggleSongInPlaylist,
  onPlaySong,
  onTogglePlayPause,
  onPrevSong,
  onNextSong,
  onVolumePress,
}) => {
  const { width: winWidth } = useWindowDimensions();
  const normalizedQuery = (searchQuery || '').trim().toLowerCase();
  const filteredPlaylist = playlistSongs.filter(
    (s) =>
      !normalizedQuery ||
      s.title.toLowerCase().includes(normalizedQuery) ||
      s.artist.toLowerCase().includes(normalizedQuery)
  );
  const filteredLocal = localSongs.filter(
    (s) =>
      !normalizedQuery ||
      s.title.toLowerCase().includes(normalizedQuery) ||
      s.artist.toLowerCase().includes(normalizedQuery)
  );
  const activeSong =
    playlistSongs.find((s) => s.id === activeSongId) ||
    filteredPlaylist[0] ||
    playlistSongs[0] ||
    null;

  const trackWidth = Math.max(winWidth - rw(40), 200);
  const progressRatio = durationSeconds > 0 ? Math.min(Math.max(progressSeconds / durationSeconds, 0), 1) : 0;
  const formatTimeLabel = (sec) => {
    const mins = Math.floor((sec || 0) / 60);
    const secs = Math.floor((sec || 0) % 60);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  return (
    <View style={[styles.flexOne, styles.musicBlackBg]}>
      <SheetHeader title="Music" onBack={onBack} />

      {/* Search Music Box (Figma 115:1797) */}
      <View style={styles.musicSearchBox}>
        <TextInput
          style={styles.musicSearchInput}
          placeholder="Search Music"
          placeholderTextColor="rgba(255, 255, 255, 0.50)"
          value={searchQuery}
          onChangeText={onChangeSearchQuery}
          autoCapitalize="none"
        />
      </View>

      {/* Segmented Tabs: Playlist | Local Music (Figma 115:1800) */}
      <View style={styles.musicTabsWrap}>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => onChangeMusicTab('playlist')}
          style={styles.musicTabHalf}
        >
          {musicTab === 'playlist' ? (
            <LinearGradient
              colors={['#D65D80', '#AD57AC']}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={[styles.musicTabBtn, styles.musicTabLeftRadius]}
            >
              <Text style={styles.musicTabActiveText}>Playlist</Text>
            </LinearGradient>
          ) : (
            <View style={[styles.musicTabBtn, styles.musicTabLeftRadius, styles.musicTabInactiveBg]}>
              <Text style={styles.musicTabInactiveText}>Playlist</Text>
            </View>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => onChangeMusicTab('local')}
          style={styles.musicTabHalf}
        >
          {musicTab === 'local' ? (
            <LinearGradient
              colors={['#D65D80', '#AD57AC']}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={[styles.musicTabBtn, styles.musicTabRightRadius]}
            >
              <Text style={styles.musicTabActiveText}>Local Music</Text>
            </LinearGradient>
          ) : (
            <View style={[styles.musicTabBtn, styles.musicTabRightRadius, styles.musicTabInactiveBg]}>
              <Text style={styles.musicTabInactiveText}>Local Music</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {musicTab === 'playlist' ? (
        playlistSongs.length === 0 ? (
          /* Empty Playlist View (Figma 115:1784) */
          <View style={styles.musicEmptyContainer}>
            <Image source={MUSIC_SAD_EMOJI_IMG} style={styles.musicSadEmoji} resizeMode="contain" />
            <Text style={styles.musicEmptyLabel}>No Music</Text>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => onChangeMusicTab('local')}
              style={styles.musicAddMoreWrap}
            >
              <LinearGradient
                colors={['#F36162', '#8A52D2']}
                start={{ x: 0, y: 0.5 }}
                end={{ x: 1, y: 0.5 }}
                style={styles.musicAddMorePill}
              >
                <Text style={styles.musicAddMoreText}>Add More Songs</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        ) : (
          /* Playlist With Songs + Bottom Player Deck (Figma 115:1906) */
          <View style={styles.flexOne}>
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.musicListScroll}
            >
              {filteredPlaylist.map((song) => {
                const isActive = activeSong?.id === song.id;
                return (
                  <TouchableOpacity
                    key={song.id}
                    style={styles.musicSongRow}
                    activeOpacity={0.75}
                    onPress={() => onPlaySong?.(song)}
                  >
                    <View style={styles.musicSongTextCol}>
                      <Text style={styles.musicSongTitle} numberOfLines={1}>
                        {song.title}
                      </Text>
                      <Text style={styles.musicSongArtist} numberOfLines={1}>
                        {song.artist}
                      </Text>
                    </View>
                    <SvgXml
                      xml={isActive ? MUSIC_PLAY_ACTIVE_SVG : MUSIC_PLAY_WHITE_SVG}
                      width={rs(24)}
                      height={rs(24)}
                    />
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* Bottom Audio Player Deck (Figma 115:1963..115:1995) */}
            <View style={[styles.musicPlayerDeck, { paddingBottom: Math.max(bottomInset, rh(18)) }]}>
              <Text style={styles.playerSongTitle} numberOfLines={1}>
                {activeSong?.title || '18 Lakh, hariyanvi song'}
              </Text>

              <View style={styles.playerSeekBarWrap}>
                <View style={styles.playerSeekTrackBg}>
                  <View
                    style={[
                      styles.playerSeekTrackFill,
                      { width: Math.max(trackWidth * progressRatio, rw(49)) },
                    ]}
                  />
                  <View style={styles.playerSeekKnob} />
                </View>
              </View>

              <View style={styles.playerTimeRow}>
                <Text style={styles.playerTimeText}>
                  {formatTimeLabel(progressSeconds || 45)}
                </Text>
                <Text style={styles.playerTimeText}>
                  {activeSong?.durationLabel || formatTimeLabel(durationSeconds)}
                </Text>
              </View>

              <View style={styles.playerControlsRow}>
                <TouchableOpacity
                  activeOpacity={0.75}
                  onPress={() => onChangeMusicTab('local')}
                  style={styles.playerSideIconBtn}
                >
                  <SvgXml xml={MUSIC_ADD_LIST_SVG} width={rs(21.5)} height={rs(21.5)} />
                </TouchableOpacity>

                <View style={styles.playerCenterControls}>
                  <TouchableOpacity activeOpacity={0.75} onPress={onPrevSong}>
                    <SvgXml xml={MUSIC_PREV_SVG} width={rw(29.79)} height={rh(28.13)} />
                  </TouchableOpacity>

                  <TouchableOpacity activeOpacity={0.8} onPress={onTogglePlayPause}>
                    {isPlaying ? (
                      <View style={styles.playerPauseCircle}>
                        <View style={styles.playerPauseBars}>
                          <View style={styles.playerPauseBar} />
                          <View style={styles.playerPauseBar} />
                        </View>
                      </View>
                    ) : (
                      <SvgXml xml={MUSIC_BIG_PLAY_SVG} width={rs(57)} height={rs(57)} />
                    )}
                  </TouchableOpacity>

                  <TouchableOpacity activeOpacity={0.75} onPress={onNextSong}>
                    <View style={styles.playerNextMirror}>
                      <SvgXml xml={MUSIC_PREV_SVG} width={rw(29.79)} height={rh(28.13)} />
                    </View>
                  </TouchableOpacity>
                </View>

                <TouchableOpacity
                  activeOpacity={0.75}
                  onPress={onVolumePress}
                  style={styles.playerSideIconBtn}
                >
                  <SvgXml xml={MUSIC_VOLUME_UP_SVG} width={rs(22.5)} height={rs(22.36)} />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )
      ) : (
        /* Local Music Tab (Figma 115:1822) */
        <View style={styles.flexOne}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={onScanLocalSongs}
            style={styles.scanToAddBtn}
          >
            <Text style={styles.scanToAddText}>Scan to add</Text>
          </TouchableOpacity>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[
              styles.localMusicScroll,
              { paddingBottom: Math.max(bottomInset, rh(24)) },
            ]}
          >
            {filteredLocal.map((song) => {
              const isSelected = playlistSongs.some((p) => p.id === song.id);
              return (
                <TouchableOpacity
                  key={song.id}
                  style={styles.musicSongRow}
                  activeOpacity={0.75}
                  onPress={() => onToggleSongInPlaylist?.(song)}
                >
                  <View style={styles.musicSongTextCol}>
                    <Text style={styles.musicSongTitle} numberOfLines={1}>
                      {song.title}
                    </Text>
                    <Text style={styles.musicSongArtist} numberOfLines={1}>
                      {song.artist}
                    </Text>
                  </View>
                  {isSelected ? (
                    <Image
                      source={MUSIC_CHECKMARK_IMG}
                      style={styles.localCheckmarkImg}
                      resizeMode="contain"
                    />
                  ) : (
                    <View style={styles.localUncheckedBox} />
                  )}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  flexOne: {
    flex: 1,
  },
  headerContainer: {
    paddingTop: 0,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: rw(20),
    height: rs(40),
  },
  backBtn: {
    width: rs(40),
    height: rs(40),
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    ...figmaText('Inter', '500', 18),
    color: '#FFFFFF',
    textAlign: 'center',
    flex: 1,
  },
  headerRightSpacer: {
    width: rs(40),
  },
  headerDivider: {
    marginTop: rh(15),
    marginHorizontal: rw(17),
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.10)',
  },
  editScrollContent: {
    paddingTop: rh(28),
  },
  cameraOuterShadow: {
    alignSelf: 'center',
    borderRadius: rs(18),
    padding: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
  },
  cameraGradientBox: {
    width: rs(107.36),
    height: rs(102.52),
    borderRadius: rs(16.57),
    borderWidth: 1.04,
    borderColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  cameraInnerBadge: {
    width: rs(37.48),
    height: rs(37.48),
    borderRadius: rs(12.65),
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  editFormWrap: {
    marginTop: rh(37),
    marginHorizontal: rw(20),
  },
  fieldLabel: {
    ...figmaText('OpenSans', '600', 14, 20),
    color: '#FFFFFF',
  },
  fieldInput: {
    ...figmaText('OpenSans', '600', 16, 22),
    color: '#B09898',
    paddingVertical: 0,
    marginTop: rh(8),
  },
  fieldValueText: {
    ...figmaText('OpenSans', '600', 16, 22),
    color: '#B09898',
    marginTop: rh(8),
  },
  fieldLine: {
    marginTop: rh(11),
    height: 1,
    backgroundColor: 'rgba(176, 152, 152, 0.30)',
  },
  primaryBtnWrap: {
    marginTop: rh(30),
    alignSelf: 'center',
  },
  primaryBtnGradient: {
    width: rw(298),
    height: rh(54),
    borderRadius: rs(12),
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryBtnText: {
    ...figmaText('Poppins', '500', 15),
    color: '#FFFFFF',
  },
  sensitiveScrollContent: {
    paddingTop: rh(14),
    paddingHorizontal: rw(16),
  },
  sensitiveDesc: {
    ...figmaText('OpenSans', '600', 12, 18),
    color: '#FFFFFF',
    marginHorizontal: rw(4),
  },
  sensitiveInputBox: {
    marginTop: rh(14),
    height: rh(48),
    borderRadius: rs(12),
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    paddingHorizontal: rw(14),
    justifyContent: 'center',
  },
  sensitiveTextInput: {
    ...figmaText('Poppins', '400', 15),
    color: '#FFFFFF',
    paddingVertical: 0,
  },
  wordChipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: rw(8),
    marginTop: rh(12),
  },
  wordChip: {
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: rs(14),
    paddingHorizontal: rw(10),
    paddingVertical: rh(4),
  },
  wordChipText: {
    ...figmaText('OpenSans', '600', 12),
    color: '#FFFFFF',
  },
  sensitiveSaveWrap: {
    marginTop: rh(24),
    alignSelf: 'center',
  },
  togglesListContainer: {
    marginTop: rh(18),
    paddingHorizontal: rw(20),
    gap: rh(13),
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: rs(35),
  },
  toggleLabel: {
    ...figmaText('OpenSans', '600', 14, 20),
    color: '#FFFFFF',
  },
  toggleRightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: rw(10),
  },
  toggleStateText: {
    ...figmaText('OpenSans', '600', 14, 20),
    color: '#FFFFFF',
  },
  seatLimitContainer: {
    paddingTop: rh(20),
  },
  seatCardsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  seatCard: {
    height: rh(237),
    backgroundColor: 'rgba(80, 11, 165, 0.37)',
    borderRadius: rs(16),
    padding: rs(10),
  },
  seatCardActive: {
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  seatCardTitle: {
    ...figmaText('Inter', '500', 16),
    color: '#FFFFFF',
  },
  seatHostCircleWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: rh(10),
  },
  seatGridRows: {
    marginTop: rh(15),
    gap: rh(10),
  },
  seatCircleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  themesSubTabsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: rw(60),
    marginTop: rh(20),
  },
  themeTabBtn: {
    alignItems: 'center',
  },
  themeTabText: {
    ...figmaText('Inter', '500', 16),
  },
  themeTabTextActive: {
    color: '#2B88FB',
  },
  themeTabTextInactive: {
    color: '#FFFFFF',
  },
  themeTabUnderline: {
    width: rw(41),
    height: rh(2),
    backgroundColor: '#2B88FB',
    marginTop: rh(6),
    borderRadius: 1,
  },
  themeTabUnderlinePlaceholder: {
    height: rh(2),
    marginTop: rh(6),
  },
  themesCardsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: rh(20),
  },
  themeBlankCard: {
    height: rh(214),
    borderRadius: rs(12),
    backgroundColor: 'rgba(255, 255, 255, 0.20)',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  themePlusOverlayBadge: {
    position: 'absolute',
    width: rs(44),
    height: rs(44),
    borderRadius: rs(22),
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    alignItems: 'center',
  },
  themeCardSelectedBorder: {
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  themeImageCard: {
    height: rh(214),
    borderRadius: rs(12),
    borderWidth: 1,
    borderColor: '#FFFFFF',
    overflow: 'hidden',
  },
  themeCardSelectedGlow: {
    borderWidth: 2,
    borderColor: '#2B88FB',
  },
  themeCardImg: {
    width: '100%',
    height: '100%',
  },
  adminListContainer: {
    paddingTop: rh(14),
    paddingHorizontal: rw(20),
    gap: rh(13),
  },
  musicBlackBg: {
    backgroundColor: '#000000',
  },
  musicSearchBox: {
    marginTop: rh(19),
    marginHorizontal: rw(21),
    height: rh(48),
    borderRadius: rs(12),
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    paddingHorizontal: rw(14),
    justifyContent: 'center',
  },
  musicSearchInput: {
    ...figmaText('Poppins', '400', 15),
    color: '#FFFFFF',
    paddingVertical: 0,
  },
  musicTabsWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: rh(16),
    marginHorizontal: rw(21),
    height: rh(33.37),
    gap: rw(1),
  },
  musicTabHalf: {
    flex: 1,
    height: '100%',
  },
  musicTabBtn: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  musicTabLeftRadius: {
    borderTopLeftRadius: rs(10),
    borderBottomLeftRadius: rs(10),
  },
  musicTabRightRadius: {
    borderTopRightRadius: rs(10),
    borderBottomRightRadius: rs(10),
  },
  musicTabInactiveBg: {
    backgroundColor: '#292929',
  },
  musicTabActiveText: {
    ...figmaText('Inter', '500', 13),
    color: '#FFFFFF',
  },
  musicTabInactiveText: {
    ...figmaText('Inter', '400', 13),
    color: 'rgba(255, 255, 255, 0.60)',
  },
  musicEmptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: rh(55),
    gap: rh(10),
  },
  musicSadEmoji: {
    width: rs(58),
    height: rs(58),
  },
  musicEmptyLabel: {
    ...figmaText('OpenSans', '600', 12, 21),
    color: '#FFFFFF',
  },
  musicAddMoreWrap: {
    marginTop: rh(4),
  },
  musicAddMorePill: {
    width: rw(120),
    height: rh(28),
    borderRadius: rs(20),
    justifyContent: 'center',
    alignItems: 'center',
  },
  musicAddMoreText: {
    ...figmaText('Poppins', '500', 10),
    color: '#FFFFFF',
  },
  scanToAddBtn: {
    marginTop: rh(16),
    marginHorizontal: rw(21),
    paddingVertical: rh(10),
    borderRadius: rs(10),
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.34)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanToAddText: {
    ...figmaText('Poppins', '400', 15),
    color: 'rgba(255, 255, 255, 0.50)',
  },
  localMusicScroll: {
    paddingTop: rh(14),
    paddingHorizontal: rw(15),
    gap: rh(10),
  },
  musicListScroll: {
    paddingTop: rh(14),
    paddingHorizontal: rw(15),
    paddingBottom: rh(16),
    gap: rh(8),
  },
  musicSongRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: rh(10),
  },
  musicSongTextCol: {
    flex: 1,
    marginRight: rw(12),
    gap: rh(6),
  },
  musicSongTitle: {
    ...figmaText('OpenSans', '600', 14, 20),
    color: '#FFFFFF',
  },
  musicSongArtist: {
    ...figmaText('OpenSans', '600', 12, 15),
    color: '#626F7B',
  },
  localCheckmarkImg: {
    width: rs(27),
    height: rs(27),
  },
  localUncheckedBox: {
    width: rs(31),
    height: rs(31),
    borderRadius: rs(5),
    backgroundColor: '#000000',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  musicPlayerDeck: {
    backgroundColor: '#000000',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.30)',
    paddingTop: rh(16),
  },
  playerSongTitle: {
    ...figmaText('OpenSans', '600', 15, 21),
    color: '#FFFFFF',
    paddingHorizontal: rw(18),
  },
  playerSeekBarWrap: {
    marginTop: rh(12),
    paddingHorizontal: rw(20),
  },
  playerSeekTrackBg: {
    height: rh(2),
    backgroundColor: 'rgba(255, 255, 255, 0.11)',
    flexDirection: 'row',
    alignItems: 'center',
  },
  playerSeekTrackFill: {
    height: rh(2),
    backgroundColor: '#FFFFFF',
  },
  playerSeekKnob: {
    width: rs(6.5),
    height: rs(6.5),
    borderRadius: rs(3.25),
    backgroundColor: '#FFFFFF',
  },
  playerTimeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: rw(24),
    marginTop: rh(10),
  },
  playerTimeText: {
    ...figmaText('OpenSans', '700', 8),
    color: '#FFFFFF',
  },
  playerControlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: rw(18),
    marginTop: rh(14),
  },
  playerSideIconBtn: {
    padding: rs(4),
  },
  playerCenterControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: rw(37),
  },
  playerPauseCircle: {
    width: rs(57),
    height: rs(57),
    borderRadius: rs(28.5),
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  playerPauseBars: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: rw(6),
  },
  playerPauseBar: {
    width: rw(5.5),
    height: rh(21),
    borderRadius: rs(3),
    backgroundColor: '#000000',
  },
  playerNextMirror: {
    transform: [{ rotate: '180deg' }],
  },
});
