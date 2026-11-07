import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Image,
  Animated,
  Easing,
  Modal,
  ScrollView,
  Alert,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Svg, { Line, Circle } from 'react-native-svg';
import { X } from 'lucide-react-native';
import {
  executeServerSpin,
  getServerUserState,
  setPayoutMode,
  getPayoutMode,
  PAYTABLE,
  PAYLINES,
  CONFIG,
} from '../services/lucky777ServerEngine';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

// Available Bet Stakes (19 Levels as requested)
const BET_GEARS = [
  100,
  500,
  1000,
  2500,
  5000,
  10000,
  20000,
  30000,
  50000,
  100000,
  200000,
  300000,
  500000,
  1000000,
  2000000,
  3000000,
  5000000,
  10000000,
  20000000,
];

// Complete 7 Symbols mapped to images with official multipliers
export const SYMBOL_ASSETS = {
  seven: {
    id: 'seven',
    name: 'Lucky 7',
    multiplier: 200,
    image: require('../assets/lucky777/clean/uncut_seven.png'),
    emoji: '7️⃣',
  },
  bell: {
    id: 'bell',
    name: 'Bell',
    multiplier: 60,
    image: require('../assets/lucky777/clean/uncut_bell.png'),
    emoji: '🔔',
  },
  diamond: {
    id: 'diamond',
    name: 'Diamond',
    multiplier: 20,
    image: require('../assets/lucky777/clean/symbol_diamond.png'),
    emoji: '💎',
  },
  watermelon: {
    id: 'watermelon',
    name: 'Watermelon',
    multiplier: 10,
    image: require('../assets/lucky777/clean/symbol_watermelon.png'),
    emoji: '🍉',
  },
  grapes: {
    id: 'grapes',
    name: 'Grapes',
    multiplier: 6,
    image: require('../assets/lucky777/clean/uncut_grapes.png'),
    emoji: '🍇',
  },
  mango: {
    id: 'mango',
    name: 'Mango',
    multiplier: 3,
    image: require('../assets/lucky777/clean/symbol_mango.png'),
    emoji: '🥭',
  },
  cherry: {
    id: 'cherry',
    name: 'Cherry',
    multiplier: 1,
    image: require('../assets/lucky777/clean/symbol_cherry.png'),
    emoji: '🍒',
  },
};

// Rich spinning sequences featuring Sevens, Bells, Grapes, Watermelons, Diamonds, Mangoes, Cherries
// Ensures full continuous rotations with all symbols spinning past at high speed
const REEL_SEQUENCE_0 = [
  SYMBOL_ASSETS.seven,
  SYMBOL_ASSETS.bell,
  SYMBOL_ASSETS.grapes,
  SYMBOL_ASSETS.watermelon,
  SYMBOL_ASSETS.seven,
  SYMBOL_ASSETS.diamond,
  SYMBOL_ASSETS.bell,
  SYMBOL_ASSETS.grapes,
  SYMBOL_ASSETS.seven,
  SYMBOL_ASSETS.mango,
  SYMBOL_ASSETS.bell,
  SYMBOL_ASSETS.grapes,
  SYMBOL_ASSETS.cherry,
  SYMBOL_ASSETS.seven,
  SYMBOL_ASSETS.bell,
  SYMBOL_ASSETS.grapes,
  SYMBOL_ASSETS.watermelon,
  SYMBOL_ASSETS.seven,
  SYMBOL_ASSETS.bell,
  SYMBOL_ASSETS.grapes,
  SYMBOL_ASSETS.diamond,
];

const REEL_SEQUENCE_1 = [
  SYMBOL_ASSETS.bell,
  SYMBOL_ASSETS.grapes,
  SYMBOL_ASSETS.seven,
  SYMBOL_ASSETS.diamond,
  SYMBOL_ASSETS.bell,
  SYMBOL_ASSETS.seven,
  SYMBOL_ASSETS.watermelon,
  SYMBOL_ASSETS.grapes,
  SYMBOL_ASSETS.bell,
  SYMBOL_ASSETS.seven,
  SYMBOL_ASSETS.mango,
  SYMBOL_ASSETS.grapes,
  SYMBOL_ASSETS.bell,
  SYMBOL_ASSETS.seven,
  SYMBOL_ASSETS.cherry,
  SYMBOL_ASSETS.bell,
  SYMBOL_ASSETS.grapes,
  SYMBOL_ASSETS.seven,
  SYMBOL_ASSETS.watermelon,
  SYMBOL_ASSETS.bell,
  SYMBOL_ASSETS.grapes,
];

const REEL_SEQUENCE_2 = [
  SYMBOL_ASSETS.grapes,
  SYMBOL_ASSETS.seven,
  SYMBOL_ASSETS.bell,
  SYMBOL_ASSETS.watermelon,
  SYMBOL_ASSETS.grapes,
  SYMBOL_ASSETS.bell,
  SYMBOL_ASSETS.seven,
  SYMBOL_ASSETS.diamond,
  SYMBOL_ASSETS.grapes,
  SYMBOL_ASSETS.seven,
  SYMBOL_ASSETS.bell,
  SYMBOL_ASSETS.mango,
  SYMBOL_ASSETS.grapes,
  SYMBOL_ASSETS.bell,
  SYMBOL_ASSETS.seven,
  SYMBOL_ASSETS.cherry,
  SYMBOL_ASSETS.grapes,
  SYMBOL_ASSETS.seven,
  SYMBOL_ASSETS.bell,
  SYMBOL_ASSETS.grapes,
  SYMBOL_ASSETS.seven,
];

export default function Lucky777Game({ visible, onClose, userId = 'user_001' }) {
  // Game Balances and Bets (Initialized from Server state)
  const [balance, setBalance] = useState(1509000); // 1,509,000 Coins
  const [betIndex, setBetIndex] = useState(3);     // Default 2,500 (index 3 in 19-gear list)
  const [todaysWin, setTodaysWin] = useState(0);    // Server Today's Win
  const [lastWin, setLastWin] = useState(0);        // Last Spin Win
  const [freeSpinsLeft, setFreeSpinsLeft] = useState(1);

  // Game States
  const [isSpinning, setIsSpinning] = useState(false);
  const [hasServerResult, setHasServerResult] = useState(false);
  const [activeWinningLines, setActiveWinningLines] = useState([]);
  const [autoSpin, setAutoSpin] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Drum window dimensions (measured dynamically)
  const [drumHeight, setDrumHeight] = useState(210);
  const cellHeight = drumHeight / 3;

  // Active 3x3 Grid of Visible Symbols
  const [grid, setGrid] = useState([
    [SYMBOL_ASSETS.bell, SYMBOL_ASSETS.bell, SYMBOL_ASSETS.bell],     // Reel 1: Bells
    [SYMBOL_ASSETS.seven, SYMBOL_ASSETS.seven, SYMBOL_ASSETS.seven], // Reel 2: 7s
    [SYMBOL_ASSETS.grapes, SYMBOL_ASSETS.grapes, SYMBOL_ASSETS.grapes], // Reel 3: Grapes
  ]);

  // Strips rendered inside each reel lane.
  // At rest, strip has 3 symbols. While spinning, expands to 27 symbols.
  const [strips, setStrips] = useState([
    [SYMBOL_ASSETS.bell, SYMBOL_ASSETS.bell, SYMBOL_ASSETS.bell],
    [SYMBOL_ASSETS.seven, SYMBOL_ASSETS.seven, SYMBOL_ASSETS.seven],
    [SYMBOL_ASSETS.grapes, SYMBOL_ASSETS.grapes, SYMBOL_ASSETS.grapes],
  ]);

  // Sub-Modals
  const [showRulesModal, setShowRulesModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [showRankModal, setShowRankModal] = useState(false);
  const [rankingTab, setRankingTab] = useState('yesterday'); // 'today' | 'yesterday'
  const [winCelebration, setWinCelebration] = useState({
    visible: false,
    amount: 0,
    title: '',
    multiplier: 0,
    spinId: '',
  });

  // Server Spin History Log
  const [history, setHistory] = useState([
    { spinId: 'SPIN-INIT-01', symbols: ['bell', 'bell', 'bell'], win: 150000, time: '1m ago' },
    { spinId: 'SPIN-INIT-02', symbols: ['grapes', 'seven', 'bell'], win: 0, time: '3m ago' },
    { spinId: 'SPIN-INIT-03', symbols: ['grapes', 'grapes', 'grapes'], win: 15000, time: '5m ago' },
  ]);

  const [payoutMode, setLocalPayoutMode] = useState(getPayoutMode());

  // Synchronize with Authoritative Server State when component opens
  useEffect(() => {
    if (visible) {
      const serverUser = getServerUserState(userId);
      setBalance(serverUser.balance);
      setTodaysWin(serverUser.todaysWin);
      setHistory(serverUser.history);
      setLocalPayoutMode(getPayoutMode());
    }
  }, [visible, userId]);

  // Reel Rolling Animations
  const reel1Anim = useRef(new Animated.Value(0)).current;
  const reel2Anim = useRef(new Animated.Value(0)).current;
  const reel3Anim = useRef(new Animated.Value(0)).current;
  const isAutoSpinActive = useRef(false);
  const spinTimeoutRef = useRef(null);
  const autoSpinTimer = useRef(null);

  const currentBet = BET_GEARS[betIndex];

  useEffect(() => {
    return () => {
      isAutoSpinActive.current = false;
      if (spinTimeoutRef.current) clearTimeout(spinTimeoutRef.current);
      if (autoSpinTimer.current) clearTimeout(autoSpinTimer.current);
    };
  }, []);

  const formatBetCounter = (betVal) => {
    const s = String(betVal);
    const targetLen = 7;
    if (s.length >= targetLen) return s;
    return '0'.repeat(targetLen - s.length) + s;
  };

  const handleBetMinus = () => {
    if (isSpinning) return;
    setBetIndex((prev) => (prev > 0 ? prev - 1 : prev));
  };

  const handleBetPlus = () => {
    if (isSpinning) return;
    setBetIndex((prev) => (prev < BET_GEARS.length - 1 ? prev + 1 : prev));
  };

  const toggleAutoSpin = () => {
    if (isAutoSpinActive.current) {
      isAutoSpinActive.current = false;
      setAutoSpin(false);
      if (autoSpinTimer.current) {
        clearTimeout(autoSpinTimer.current);
        autoSpinTimer.current = null;
      }
    } else {
      isAutoSpinActive.current = true;
      setAutoSpin(true);
      if (!isSpinning) {
        handleSpinPress();
      }
    }
  };

  /**
   * AUTHORITATIVE FULL SPEED SPIN ANIMATION & SERVER RESOLUTION
   * Spins all symbols (7, bell, grapes, etc.) continuously at high speed
   * and decelerates smoothly onto the authoritative server result!
   */
  const handleSpinPress = async () => {
    if (isSpinning) return;

    const isFree = freeSpinsLeft > 0;
    const betCost = isFree ? 0 : currentBet;

    if (!isFree && balance < betCost) {
      Alert.alert('Insufficient Balance', 'You do not have enough coins to place this bet.');
      isAutoSpinActive.current = false;
      setAutoSpin(false);
      return;
    }

    if (isFree) {
      setFreeSpinsLeft((prev) => prev - 1);
    }

    setIsSpinning(true);
    setHasServerResult(true);
    setActiveWinningLines([]);
    setLastWin(0);

    // Reset animated values
    reel1Anim.setValue(0);
    reel2Anim.setValue(0);
    reel3Anim.setValue(0);

    try {
      // 1. Authoritative Server-Side Spin Call
      const serverResponse = await executeServerSpin({
        userId,
        betAmount: currentBet,
        currentBalance: balance,
        currentTodaysWin: todaysWin,
      });

      if (!serverResponse.success) {
        setIsSpinning(false);
        isAutoSpinActive.current = false;
        setAutoSpin(false);
        Alert.alert('Server Error', serverResponse.message || 'Spin failed on server.');
        return;
      }

      // 2. Convert Server Grid IDs to Symbol Objects
      const mappedGrid = serverResponse.grid.map((reel) =>
        reel.map((symId) => SYMBOL_ASSETS[symId] || SYMBOL_ASSETS.cherry)
      );

      // 3. Assemble full 27-symbol strips: [...current3, ...21_sequence, ...target3]
      const newStrips = [
        [...grid[0], ...REEL_SEQUENCE_0, ...mappedGrid[0]],
        [...grid[1], ...REEL_SEQUENCE_1, ...mappedGrid[1]],
        [...grid[2], ...REEL_SEQUENCE_2, ...mappedGrid[2]],
      ];
      setStrips(newStrips);

      // 4. Distance to travel: 24 symbols (so target3 lands exactly inside 3-row drum window)
      const targetTranslateY = -(24 * cellHeight);

      // 5. Staggered Native Driver Animations for thrilling real casino deceleration
      const anim1 = Animated.timing(reel1Anim, {
        toValue: targetTranslateY,
        duration: 1100,
        easing: Easing.bezier(0.12, 0.8, 0.32, 1),
        useNativeDriver: true,
      });
      const anim2 = Animated.timing(reel2Anim, {
        toValue: targetTranslateY,
        duration: 1500,
        easing: Easing.bezier(0.12, 0.8, 0.32, 1),
        useNativeDriver: true,
      });
      const anim3 = Animated.timing(reel3Anim, {
        toValue: targetTranslateY,
        duration: 1900,
        easing: Easing.bezier(0.12, 0.8, 0.32, 1),
        useNativeDriver: true,
      });

      anim1.start();
      anim2.start();
      anim3.start();

      // 6. Complete spin cleanly with zero visual jump
      spinTimeoutRef.current = setTimeout(() => {
        setGrid(mappedGrid);
        setStrips(mappedGrid);

        reel1Anim.setValue(0);
        reel2Anim.setValue(0);
        reel3Anim.setValue(0);

        setIsSpinning(false);

        // Update balances and payout results from server
        setBalance(serverResponse.newBalance);
        setTodaysWin(serverResponse.todaysWin);
        setLastWin(serverResponse.totalPayout);
        setActiveWinningLines(serverResponse.winningLines);

        const userState = getServerUserState(userId);
        setHistory([...userState.history]);

        if (serverResponse.totalPayout > 0) {
          const mult = Math.round(serverResponse.totalPayout / currentBet);
          if (mult >= 10) {
            setWinCelebration({
              visible: true,
              amount: serverResponse.totalPayout,
              title: mult >= 100 ? '🔥 MEGA JACKPOT! 🔥' : '🎉 BIG WIN! 🎉',
              multiplier: mult,
              spinId: serverResponse.spinId,
            });
          }
        }

        if (isAutoSpinActive.current) {
          autoSpinTimer.current = setTimeout(() => {
            if (isAutoSpinActive.current) {
              handleSpinPress();
            }
          }, 1200);
        }
      }, 1950);

    } catch (err) {
      console.error('Spin Execution Error:', err);
      setIsSpinning(false);
      isAutoSpinActive.current = false;
      setAutoSpin(false);
    }
  };

  const handleClose = () => {
    isAutoSpinActive.current = false;
    setAutoSpin(false);
    if (spinTimeoutRef.current) clearTimeout(spinTimeoutRef.current);
    if (autoSpinTimer.current) clearTimeout(autoSpinTimer.current);
    onClose();
  };

  if (!visible) return null;

  // Responsive sizing maintaining exact 418x696 aspect ratio
  const containerWidth = Math.min(screenWidth, 418);
  const containerHeight = Math.min(containerWidth * (696 / 418), screenHeight * 0.88);

  return (
    <View style={styles.modalOverlay}>
      {/* Tap backdrop to dismiss */}
      <TouchableOpacity
        style={styles.backdropTouch}
        activeOpacity={1}
        onPress={handleClose}
      />

      <View
        style={[
          styles.appContainer,
          { width: containerWidth, height: containerHeight },
        ]}
      >
        {/* ================= 1. REELS DRUM LAYER (Behind cabinet frame) ================= */}
        <View
          style={styles.drumWindow}
          onLayout={(e) => {
            const h = e.nativeEvent.layout.height;
            if (h > 0 && Math.abs(h - drumHeight) > 1) {
              setDrumHeight(h);
            }
          }}
        >
          {/* REEL 1 LANE */}
          <View style={styles.lane1}>
            <Animated.View
              style={[
                styles.reelScroller,
                { transform: [{ translateY: reel1Anim }] },
              ]}
            >
              {strips[0].map((sym, idx) => (
                <View key={`r0-${idx}`} style={[styles.symbolCell, { height: cellHeight }]}>
                  <Image source={sym.image} style={styles.symbolImg} resizeMode="contain" />
                </View>
              ))}
            </Animated.View>
          </View>

          {/* REEL 2 LANE */}
          <View style={styles.lane2}>
            <Animated.View
              style={[
                styles.reelScroller,
                { transform: [{ translateY: reel2Anim }] },
              ]}
            >
              {strips[1].map((sym, idx) => (
                <View key={`r1-${idx}`} style={[styles.symbolCell, { height: cellHeight }]}>
                  <Image source={sym.image} style={styles.symbolImg} resizeMode="contain" />
                </View>
              ))}
            </Animated.View>
          </View>

          {/* REEL 3 LANE */}
          <View style={styles.lane3}>
            <Animated.View
              style={[
                styles.reelScroller,
                { transform: [{ translateY: reel3Anim }] },
              ]}
            >
              {strips[2].map((sym, idx) => (
                <View key={`r2-${idx}`} style={[styles.symbolCell, { height: cellHeight }]}>
                  <Image source={sym.image} style={styles.symbolImg} resizeMode="contain" />
                </View>
              ))}
            </Animated.View>
          </View>
        </View>

        {/* ================= 2. MASTER CABINET FRAME (On TOP of reels) ================= */}
        <Image
          source={require('../assets/lucky777/clean/cabinet_master_frame.png')}
          style={styles.masterCabinetFrame}
          resizeMode="stretch"
          pointerEvents="none"
        />

        {/* ================= 3. SEAMLESS DYNAMIC NUMBER DISPLAYS ================= */}
        <View style={styles.balanceBox} pointerEvents="none">
          <Text style={styles.balanceText}>
            {balance >= 1000000 ? `${(balance / 1000000).toFixed(3)}M` : balance.toLocaleString()}
          </Text>
        </View>

        <View style={styles.betBox} pointerEvents="none">
          <Text style={styles.odometerText} numberOfLines={1} adjustsFontSizeToFit>
            {formatBetCounter(currentBet)}
          </Text>
        </View>

        <View style={styles.todayWinBox} pointerEvents="none">
          <Text style={styles.goldCounterText}>{todaysWin.toLocaleString()}</Text>
        </View>

        <View style={styles.winBox} pointerEvents="none">
          <Text style={styles.goldCounterText}>{lastWin.toLocaleString()}</Text>
        </View>

        {/* ================= 4. TOUCHABLE HIT TARGETS OVER ORIGINAL BUTTONS ================= */}
        {/* Top 4 Game Tabs */}
        <View style={styles.topTabsHitArea}>
          <TouchableOpacity
            style={styles.flexHit}
            onPress={() => Alert.alert('Jackpot', 'Jackpot room opening soon!')}
          />
          <TouchableOpacity
            style={styles.flexHit}
            onPress={() => Alert.alert('Sphinx', 'Sphinx room opening soon!')}
          />
          <TouchableOpacity
            style={styles.flexHit}
            onPress={() => Alert.alert('Greedy Baby', 'Greedy Baby room opening soon!')}
          />
          <TouchableOpacity
            style={styles.flexHit}
            onPress={() => {}}
          />
        </View>

        {/* Plus Button inside Balance Pill */}
        <TouchableOpacity
          style={styles.plusHitArea}
          onPress={() => setBalance((prev) => prev + 100000)}
        />

        {/* 4 Status Bar Buttons: Clock, Speaker, Question, Exit */}
        <TouchableOpacity
          style={styles.clockHitArea}
          onPress={() => setShowHistoryModal(true)}
        />
        <TouchableOpacity
          style={styles.soundHitArea}
          onPress={() => setSoundEnabled(!soundEnabled)}
        />
        <TouchableOpacity
          style={styles.rulesHitArea}
          onPress={() => setShowRulesModal(true)}
        />
        <TouchableOpacity
          style={styles.closeHitArea}
          onPress={handleClose}
        />

        {/* Ranking Trophy Hit Area */}
        <TouchableOpacity
          style={styles.rankingHitArea}
          onPress={() => setShowRankModal(true)}
        />

        {/* Bottom 4 Buttons Hit Areas */}
        {/* 1. BET - */}
        <TouchableOpacity
          style={styles.btnBetMinusHitArea}
          activeOpacity={0.4}
          onPress={handleBetMinus}
          disabled={isSpinning}
        />

        {/* 2. BET + */}
        <TouchableOpacity
          style={styles.btnBetPlusHitArea}
          activeOpacity={0.4}
          onPress={handleBetPlus}
          disabled={isSpinning}
        />

        {/* 3. AUTO */}
        <TouchableOpacity
          style={[styles.btnAutoHitArea, autoSpin && styles.btnAutoActive]}
          activeOpacity={0.6}
          onPress={toggleAutoSpin}
        />

        {/* 4. SPIN BUTTON (Overlays baked FREE X1 with 3D embossed golden SPIN button) */}
        <TouchableOpacity
          style={styles.btnSpinHitArea}
          activeOpacity={0.7}
          onPress={handleSpinPress}
          disabled={isSpinning}
        >
          <LinearGradient
            colors={isSpinning ? ['#8E7422', '#6B5412'] : ['#FFE268', '#FFB703', '#E68900', '#A34F00']}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={styles.spinButtonGradient}
          >
            <View style={styles.spinButtonInner}>
              <Text style={styles.spinButtonText}>
                {isSpinning ? 'SPIN...' : 'SPIN'}
              </Text>
            </View>
          </LinearGradient>
        </TouchableOpacity>

      </View>

      {/* ===================== SUB-MODALS ===================== */}

      {/* 1. WIN CELEBRATION MODAL */}
      <Modal
        visible={winCelebration.visible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setWinCelebration((prev) => ({ ...prev, visible: false }))}
      >
        <View style={styles.celebrationOverlay}>
          <View style={styles.celebrationCard}>
            <Text style={styles.celebrationTitle}>{winCelebration.title}</Text>
            <View style={styles.celebrationBadge}>
              <Text style={styles.celebrationBadgeText}>
                {winCelebration.multiplier}X MULTIPLIER!
              </Text>
            </View>
            <Text style={styles.celebrationAmount}>
              +{winCelebration.amount.toLocaleString()}
            </Text>
            <Text style={styles.celebrationCoinsText}>GOLD COINS WON</Text>
            {winCelebration.spinId ? (
              <Text style={styles.celebrationSpinIdText}>
                Spin ID: {winCelebration.spinId}
              </Text>
            ) : null}
            <TouchableOpacity
              style={styles.claimWinBtn}
              onPress={() => setWinCelebration((prev) => ({ ...prev, visible: false }))}
            >
              <Text style={styles.claimWinBtnText}>COLLECT</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* 2. RULES MODAL (Theme: Royal Obsidian Black & Gold) */}
      <Modal
        visible={showRulesModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowRulesModal(false)}
      >
        <View style={styles.rulesModalOverlay}>
          <TouchableOpacity
            style={styles.backdropTouch}
            activeOpacity={1}
            onPress={() => setShowRulesModal(false)}
          />
          <LinearGradient
            colors={['#1A1712', '#12100C', '#0B0B0B']}
            style={styles.rulesCard}
          >
            {/* Top Drag Handle */}
            <View style={styles.modalDragHandle} />

            {/* Top Header Row with 5-lines Diagram & Title */}
            <View style={styles.rulesTopRow}>
              {/* 5-Lines Diagram Container */}
              <View style={styles.diagramContainer}>
                <Svg width={94} height={58} viewBox="0 0 100 64">
                  {/* 3 Horizontal Lines */}
                  <Line x1="16" y1="14" x2="84" y2="14" stroke="#FFFFFF" strokeWidth="2" />
                  <Line x1="16" y1="32" x2="84" y2="32" stroke="#FFFFFF" strokeWidth="2" />
                  <Line x1="16" y1="50" x2="84" y2="50" stroke="#FFFFFF" strokeWidth="2" />
                  {/* 2 Diagonal Lines */}
                  <Line x1="16" y1="14" x2="84" y2="50" stroke="#FFD700" strokeWidth="2" />
                  <Line x1="16" y1="50" x2="84" y2="14" stroke="#FFD700" strokeWidth="2" />

                  {/* 3x3 Dots */}
                  <Circle cx="16" cy="14" r="3.8" fill="#FFFFFF" />
                  <Circle cx="50" cy="14" r="3.8" fill="#FFFFFF" />
                  <Circle cx="84" cy="14" r="3.8" fill="#FFFFFF" />

                  <Circle cx="16" cy="32" r="3.8" fill="#FFD700" />
                  <Circle cx="50" cy="32" r="3.8" fill="#FFD700" />
                  <Circle cx="84" cy="32" r="3.8" fill="#FFD700" />

                  <Circle cx="16" cy="50" r="3.8" fill="#FFFFFF" />
                  <Circle cx="50" cy="50" r="3.8" fill="#FFFFFF" />
                  <Circle cx="84" cy="50" r="3.8" fill="#FFFFFF" />
                </Svg>
              </View>

              {/* Title & Subtitle */}
              <View style={styles.rulesTitleCol}>
                <Text style={styles.rulesTitleText}>Classic Slots</Text>
                <Text style={styles.rulesSublinesText}>5 lines</Text>
              </View>

              {/* Close Button */}
              <TouchableOpacity
                style={styles.modalCircleBtn}
                onPress={() => setShowRulesModal(false)}
              >
                <X size={16} color="#FFD700" />
              </TouchableOpacity>
            </View>

            {/* 8 Paytable Cards in 2 Columns */}
            <View style={styles.paytableGrid}>
              {/* Column 1 (Left) */}
              <View style={styles.paytableColumn}>
                {/* 1. 7-7-7 x 200 */}
                <View style={styles.payCard}>
                  <View style={styles.paySymbolsGroup}>
                    <Image source={SYMBOL_ASSETS.seven.image} style={styles.paySymbolMini} resizeMode="contain" />
                    <Image source={SYMBOL_ASSETS.seven.image} style={styles.paySymbolMini} resizeMode="contain" />
                    <Image source={SYMBOL_ASSETS.seven.image} style={styles.paySymbolMini} resizeMode="contain" />
                  </View>
                  <Text style={styles.payMultText}>× 200</Text>
                </View>

                {/* 2. Diamonds x 20 */}
                <View style={styles.payCard}>
                  <View style={styles.paySymbolsGroup}>
                    <Image source={SYMBOL_ASSETS.diamond.image} style={styles.paySymbolMini} resizeMode="contain" />
                    <Image source={SYMBOL_ASSETS.diamond.image} style={styles.paySymbolMini} resizeMode="contain" />
                    <Image source={SYMBOL_ASSETS.diamond.image} style={styles.paySymbolMini} resizeMode="contain" />
                  </View>
                  <Text style={styles.payMultText}>× 20</Text>
                </View>

                {/* 3. Grapes x 6 */}
                <View style={styles.payCard}>
                  <View style={styles.paySymbolsGroup}>
                    <Image source={SYMBOL_ASSETS.grapes.image} style={styles.paySymbolMini} resizeMode="contain" />
                    <Image source={SYMBOL_ASSETS.grapes.image} style={styles.paySymbolMini} resizeMode="contain" />
                    <Image source={SYMBOL_ASSETS.grapes.image} style={styles.paySymbolMini} resizeMode="contain" />
                  </View>
                  <Text style={styles.payMultText}>× 6</Text>
                </View>

                {/* 4. Cherry x 1 */}
                <View style={styles.payCard}>
                  <View style={styles.paySymbolsGroup}>
                    <Image source={SYMBOL_ASSETS.cherry.image} style={styles.paySymbolMini} resizeMode="contain" />
                    <Image source={SYMBOL_ASSETS.cherry.image} style={styles.paySymbolMini} resizeMode="contain" />
                    <Image source={SYMBOL_ASSETS.cherry.image} style={styles.paySymbolMini} resizeMode="contain" />
                  </View>
                  <Text style={styles.payMultText}>× 1</Text>
                </View>
              </View>

              {/* Column 2 (Right) */}
              <View style={styles.paytableColumn}>
                {/* 5. Bell x 60 */}
                <View style={styles.payCard}>
                  <View style={styles.paySymbolsGroup}>
                    <Image source={SYMBOL_ASSETS.bell.image} style={styles.paySymbolMini} resizeMode="contain" />
                    <Image source={SYMBOL_ASSETS.bell.image} style={styles.paySymbolMini} resizeMode="contain" />
                    <Image source={SYMBOL_ASSETS.bell.image} style={styles.paySymbolMini} resizeMode="contain" />
                  </View>
                  <Text style={styles.payMultText}>× 60</Text>
                </View>

                {/* 6. Watermelon x 10 */}
                <View style={styles.payCard}>
                  <View style={styles.paySymbolsGroup}>
                    <Image source={SYMBOL_ASSETS.watermelon.image} style={styles.paySymbolMini} resizeMode="contain" />
                    <Image source={SYMBOL_ASSETS.watermelon.image} style={styles.paySymbolMini} resizeMode="contain" />
                    <Image source={SYMBOL_ASSETS.watermelon.image} style={styles.paySymbolMini} resizeMode="contain" />
                  </View>
                  <Text style={styles.payMultText}>× 10</Text>
                </View>

                {/* 7. Mango x 3 */}
                <View style={styles.payCard}>
                  <View style={styles.paySymbolsGroup}>
                    <Image source={SYMBOL_ASSETS.mango.image} style={styles.paySymbolMini} resizeMode="contain" />
                    <Image source={SYMBOL_ASSETS.mango.image} style={styles.paySymbolMini} resizeMode="contain" />
                    <Image source={SYMBOL_ASSETS.mango.image} style={styles.paySymbolMini} resizeMode="contain" />
                  </View>
                  <Text style={styles.payMultText}>× 3</Text>
                </View>

                {/* 8. 2x Cherry + ANY x 0.6 */}
                <View style={styles.payCard}>
                  <View style={styles.paySymbolsGroup}>
                    <Image source={SYMBOL_ASSETS.cherry.image} style={styles.paySymbolMini} resizeMode="contain" />
                    <Image source={SYMBOL_ASSETS.cherry.image} style={styles.paySymbolMini} resizeMode="contain" />
                    <View style={styles.anyBadge}>
                      <Text style={styles.anyBadgeText}>ANY</Text>
                    </View>
                  </View>
                  <Text style={styles.payMultText}>× 0.6</Text>
                </View>
              </View>
            </View>
          </LinearGradient>
        </View>
      </Modal>

      {/* 3. HISTORY / RECORD MODAL WITH SPIN ID */}
      <Modal
        visible={showHistoryModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowHistoryModal(false)}
      >
        <View style={styles.infoModalOverlay}>
          <View style={styles.infoModalCard}>
            <View style={styles.infoModalHeader}>
              <Text style={styles.infoModalTitle}>Spin Records & History</Text>
              <TouchableOpacity onPress={() => setShowHistoryModal(false)}>
                <X size={20} color="#FFD700" />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.infoModalBody} showsVerticalScrollIndicator={false}>
              {history.map((item, idx) => (
                <View key={idx} style={styles.historyItemRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.historySpinId}>{item.spinId}</Text>
                    <View style={styles.historySymbolsMini}>
                      {item.symbols.map((symId, i) => (
                        <Text key={i} style={styles.historySymEmoji}>
                          {SYMBOL_ASSETS[symId]?.emoji || '🍒'}
                        </Text>
                      ))}
                    </View>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text
                      style={[
                        styles.historyWinText,
                        (item.totalPayout ?? item.win) > 0 ? styles.historyWinGreen : styles.historyWinGrey,
                      ]}
                    >
                      {(item.totalPayout ?? item.win) > 0 ? `+${(item.totalPayout ?? item.win).toLocaleString()}` : '0'}
                    </Text>
                    <Text style={styles.historyTimeText}>{item.timeFormatted || item.time || 'Just now'}</Text>
                  </View>
                </View>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* 4. RANKING MODAL (Theme: Royal Obsidian Black & Gold) */}
      <Modal
        visible={showRankModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowRankModal(false)}
      >
        <View style={styles.rankModalOverlay}>
          <TouchableOpacity
            style={styles.backdropTouch}
            activeOpacity={1}
            onPress={() => setShowRankModal(false)}
          />
          <LinearGradient
            colors={['#1A1712', '#12100C', '#0B0B0B']}
            style={styles.rankCard}
          >
            {/* Top Navigation Row: Logo in Center, ? and X on Right */}
            <View style={styles.rankTopNavRow}>
              <View style={{ width: 64 }} />
              <Image
                source={require('../assets/lucky777/slices/logo_banner.png')}
                style={styles.rankLogoMini}
                resizeMode="contain"
              />
              <View style={styles.rankHeaderRightBtns}>
                <TouchableOpacity
                  style={styles.modalCircleBtn}
                  onPress={() => Alert.alert('Jackpot Rules', 'The top 15 players on the ranking can receive a large number of coins based on the game cumulative bet coins.')}
                >
                  <Text style={styles.helpQuestionMark}>?</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.modalCircleBtn}
                  onPress={() => setShowRankModal(false)}
                >
                  <X size={16} color="#FFD700" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Glowing Golden Title: Ranking Jackpot */}
            <View style={styles.rankJackpotTitleBox}>
              <Text style={styles.rankJackpotSparkleLeft}>✦</Text>
              <Text style={styles.rankJackpotTitleText}>Ranking Jackpot</Text>
              <Text style={styles.rankJackpotSparkleRight}>✦</Text>
            </View>

            {/* 10-Cell Odometer Jackpot Counter: 🪙 0 2 1 8 3 5 8 4 1 4 */}
            <View style={styles.jackpotOdometerFrame}>
              <Text style={styles.jackpotCoinEmoji}>🪙</Text>
              {['0', '2', '1', '8', '3', '5', '8', '4', '1', '4'].map((digit, idx) => (
                <View key={idx} style={styles.odometerDigitCell}>
                  <Text style={styles.odometerDigitVal}>{digit}</Text>
                </View>
              ))}
            </View>

            {/* Subtitle Pill Badge */}
            <View style={styles.rankingPillBadge}>
              <Text style={styles.rankingPillText}>
                {rankingTab === 'today' ? 'Today Ranking' : 'Yesterday Ranking'}
              </Text>
            </View>

            {/* Subtitle Description */}
            <Text style={styles.rankingDescText}>
              The top 15 players on the ranking can receive a large number of coins based on the game cumulative bet coins
            </Text>

            {/* Table Column Headers */}
            <View style={styles.rankTableHeaderRow}>
              <Text style={styles.colRankHeader}>ranking</Text>
              <Text style={styles.colNameHeader}>Name</Text>
              <Text style={styles.colBetHeader}>bet</Text>
            </View>

            {/* Top 3 Player Cards */}
            <ScrollView style={styles.rankListScroll} showsVerticalScrollIndicator={false}>
              {rankingTab === 'yesterday' ? (
                <>
                  {/* Rank 1: CK™CID */}
                  <LinearGradient
                    colors={['#FFF1CE', '#FAD381']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.playerCardRank1}
                  >
                    <View style={styles.rankBadgeCol}>
                      <View style={styles.medal1Circle}>
                        <Text style={styles.medal1Text}>1</Text>
                      </View>
                    </View>
                    <Image source={require('../assets/1.jpeg')} style={styles.rankPlayerAvatar} />
                    <Text style={styles.rank1PlayerName} numberOfLines={1}>CK™CID</Text>
                    <View style={styles.rankCardDivider1} />
                    <View style={styles.rankBetCol}>
                      <Text style={styles.rankBetText1}>🪙 ******</Text>
                    </View>
                  </LinearGradient>

                  {/* Rank 2: *|===... */}
                  <LinearGradient
                    colors={['#D2F0FF', '#9ED9FF']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.playerCardRank2}
                  >
                    <View style={styles.rankBadgeCol}>
                      <View style={styles.medal2Circle}>
                        <Text style={styles.medal2Text}>2</Text>
                      </View>
                    </View>
                    <Image source={require('../assets/2.jpeg')} style={styles.rankPlayerAvatar} />
                    <Text style={styles.rank2PlayerName} numberOfLines={1}>*|===...</Text>
                    <View style={styles.rankCardDivider2} />
                    <View style={styles.rankBetCol}>
                      <Text style={styles.rankBetText2}>🪙 ******</Text>
                    </View>
                  </LinearGradient>

                  {/* Rank 3: KANXA */}
                  <LinearGradient
                    colors={['#FEE2D1', '#F7BC9E']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.playerCardRank3}
                  >
                    <View style={styles.rankBadgeCol}>
                      <View style={styles.medal3Circle}>
                        <Text style={styles.medal3Text}>3</Text>
                      </View>
                    </View>
                    <Image source={require('../assets/3.jpeg')} style={styles.rankPlayerAvatar} />
                    <Text style={styles.rank3PlayerName} numberOfLines={1}>KANXA</Text>
                    <View style={styles.rankCardDivider3} />
                    <View style={styles.rankBetCol}>
                      <Text style={styles.rankBetText3}>🪙 ******</Text>
                    </View>
                  </LinearGradient>
                </>
              ) : (
                <>
                  {/* Today Rank 1 */}
                  <LinearGradient
                    colors={['#FFF1CE', '#FAD381']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.playerCardRank1}
                  >
                    <View style={styles.rankBadgeCol}>
                      <View style={styles.medal1Circle}>
                        <Text style={styles.medal1Text}>1</Text>
                      </View>
                    </View>
                    <Image source={require('../assets/2.jpeg')} style={styles.rankPlayerAvatar} />
                    <Text style={styles.rank1PlayerName} numberOfLines={1}>BADHSHAH_99</Text>
                    <View style={styles.rankCardDivider1} />
                    <View style={styles.rankBetCol}>
                      <Text style={styles.rankBetText1}>🪙 ******</Text>
                    </View>
                  </LinearGradient>

                  {/* Today Rank 2 */}
                  <LinearGradient
                    colors={['#D2F0FF', '#9ED9FF']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.playerCardRank2}
                  >
                    <View style={styles.rankBadgeCol}>
                      <View style={styles.medal2Circle}>
                        <Text style={styles.medal2Text}>2</Text>
                      </View>
                    </View>
                    <Image source={require('../assets/1.jpeg')} style={styles.rankPlayerAvatar} />
                    <Text style={styles.rank2PlayerName} numberOfLines={1}>Mysterious_Queen</Text>
                    <View style={styles.rankCardDivider2} />
                    <View style={styles.rankBetCol}>
                      <Text style={styles.rankBetText2}>🪙 ******</Text>
                    </View>
                  </LinearGradient>

                  {/* Today Rank 3 */}
                  <LinearGradient
                    colors={['#FEE2D1', '#F7BC9E']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.playerCardRank3}
                  >
                    <View style={styles.rankBadgeCol}>
                      <View style={styles.medal3Circle}>
                        <Text style={styles.medal3Text}>3</Text>
                      </View>
                    </View>
                    <Image source={require('../assets/3.jpeg')} style={styles.rankPlayerAvatar} />
                    <Text style={styles.rank3PlayerName} numberOfLines={1}>RA_Sultan</Text>
                    <View style={styles.rankCardDivider3} />
                    <View style={styles.rankBetCol}>
                      <Text style={styles.rankBetText3}>🪙 ******</Text>
                    </View>
                  </LinearGradient>
                </>
              )}
            </ScrollView>

            {/* Sticky User Row: Rox (Mint green border) */}
            <View style={styles.stickyUserCard}>
              <View style={styles.userRankSquare}>
                <Text style={styles.userRankDash}>-</Text>
              </View>
              <Image source={require('../assets/1.jpeg')} style={styles.userAvatarMini} />
              <Text style={styles.userNameSticky}>Rox</Text>
              <View style={styles.stickyCardDivider} />
              <View style={styles.stickyBetCol}>
                <Text style={styles.stickyBetVal}>🪙 0</Text>
              </View>
            </View>

            {/* Bottom Toggle Tabs: today & Yesterday */}
            <View style={styles.rankBottomToggleRow}>
              {/* Today Tab */}
              <TouchableOpacity
                style={[
                  styles.rankTabBtn,
                  rankingTab === 'today' && styles.rankTabBtnActive,
                ]}
                onPress={() => setRankingTab('today')}
              >
                <Text
                  style={[
                    styles.rankTabText,
                    rankingTab === 'today' && styles.rankTabTextActive,
                  ]}
                >
                  today
                </Text>
              </TouchableOpacity>

              {/* Yesterday Tab */}
              <TouchableOpacity
                style={[
                  styles.rankTabBtn,
                  rankingTab === 'yesterday' && styles.rankTabBtnActive,
                ]}
                onPress={() => setRankingTab('yesterday')}
              >
                <Text
                  style={[
                    styles.rankTabText,
                    rankingTab === 'yesterday' && styles.rankTabTextActive,
                  ]}
                >
                  Yesterday
                </Text>
              </TouchableOpacity>
            </View>
          </LinearGradient>
        </View>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 60,
    justifyContent: 'flex-end',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    zIndex: 1000,
  },
  backdropTouch: {
    ...StyleSheet.absoluteFillObject,
  },
  appContainer: {
    alignSelf: 'center',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 2,
    borderColor: '#D4AF37',
    borderBottomWidth: 0,
    backgroundColor: '#000000',
    overflow: 'hidden',
    position: 'relative',
  },

  // 1. REELS DRUM WINDOW (Behind frame, from X=74 to 345, Y=298 to 507)
  drumWindow: {
    position: 'absolute',
    top: '42.82%',    // 298 / 696
    height: '30.17%', // 210 / 696
    left: '17.70%',   // 74 / 418
    width: '64.83%',  // 271 / 418
    backgroundColor: '#0D0512',
    overflow: 'hidden',
  },
  lane1: {
    position: 'absolute',
    left: 0,
    width: '27.31%', // 74 / 271
    height: '100%',
    alignItems: 'center',
    overflow: 'hidden',
  },
  lane2: {
    position: 'absolute',
    left: '34.32%',  // (167 - 74) / 271
    width: '31.37%', // 85 / 271
    height: '100%',
    alignItems: 'center',
    overflow: 'hidden',
  },
  lane3: {
    position: 'absolute',
    left: '73.06%',  // (272 - 74) / 271
    width: '26.94%', // 73 / 271
    height: '100%',
    alignItems: 'center',
    overflow: 'hidden',
  },
  reelScroller: {
    width: '100%',
    alignItems: 'center',
  },
  symbolCell: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  symbolImg: {
    width: '88%',
    height: '88%',
  },

  // 2. MASTER CABINET FRAME (On TOP of drum window)
  masterCabinetFrame: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },

  // 3. SEAMLESS DYNAMIC COUNTERS
  balanceBox: {
    position: 'absolute',
    top: '24.57%',   // 171 / 696
    left: '12.44%',  // 52 / 418
    width: '22.73%', // 95 / 418
    height: '3.30%', // 23 / 696
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  balanceText: {
    color: '#FFD700',
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 0.2,
  },

  betBox: {
    position: 'absolute',
    top: '77.44%',   // 539 / 696
    left: '5.50%',   // 23 / 418
    width: '22.49%', // 94 / 418
    height: '4.17%', // 29 / 696
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  odometerText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 0.5,
    fontVariant: ['tabular-nums'],
  },

  todayWinBox: {
    position: 'absolute',
    top: '77.44%',   // 539 / 696
    left: '34.93%',  // 146 / 418
    width: '24.64%', // 103 / 418
    height: '4.17%', // 29 / 696
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },

  winBox: {
    position: 'absolute',
    top: '77.44%',   // 539 / 696
    left: '66.03%',  // 276 / 418
    width: '25.60%', // 107 / 418
    height: '4.17%', // 29 / 696
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },

  goldCounterText: {
    color: '#FFD700',
    fontSize: 15,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
  },

  // 4. TOUCHABLE HIT TARGETS
  topTabsHitArea: {
    position: 'absolute',
    top: 0,
    left: '3.6%',
    right: '3.6%',
    height: '9.3%',
    flexDirection: 'row',
  },
  flexHit: {
    flex: 1,
    height: '100%',
  },
  plusHitArea: {
    position: 'absolute',
    top: '24.5%',
    left: '30.5%',
    width: '5.5%',
    height: '3.8%',
  },
  clockHitArea: {
    position: 'absolute',
    top: '24.5%',
    left: '56.5%',
    width: '7.5%',
    height: '4.0%',
  },
  soundHitArea: {
    position: 'absolute',
    top: '24.5%',
    left: '66.5%',
    width: '7.5%',
    height: '4.0%',
  },
  rulesHitArea: {
    position: 'absolute',
    top: '24.5%',
    left: '76.0%',
    width: '7.5%',
    height: '4.0%',
  },
  closeHitArea: {
    position: 'absolute',
    top: '24.5%',
    left: '85.5%',
    width: '8.0%',
    height: '4.0%',
  },
  rankingHitArea: {
    position: 'absolute',
    top: '30.0%',
    left: '6.5%',
    width: '18.0%',
    height: '9.0%',
  },

  // Bottom 4 Buttons Hit Areas
  btnBetMinusHitArea: {
    position: 'absolute',
    top: '83.33%',
    left: '6.70%',
    width: '18.0%',
    height: '9.77%',
  },
  btnBetPlusHitArea: {
    position: 'absolute',
    top: '83.33%',
    left: '27.51%',
    width: '18.0%',
    height: '9.77%',
  },
  btnAutoHitArea: {
    position: 'absolute',
    top: '83.33%',
    left: '48.33%',
    width: '18.0%',
    height: '9.77%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  btnAutoActive: {
    backgroundColor: 'rgba(255, 215, 0, 0.18)',
    borderRadius: 14,
  },

  // SPIN BUTTON (Overlays baked FREE X1 with 3D embossed golden SPIN button)
  btnSpinHitArea: {
    position: 'absolute',
    top: '83.33%',
    left: '68.90%',
    width: '25.5%',
    height: '9.77%',
  },
  spinButtonGradient: {
    width: '100%',
    height: '100%',
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#FFE875',
    padding: 2,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.9,
    shadowRadius: 5,
    elevation: 8,
  },
  spinButtonInner: {
    width: '100%',
    height: '100%',
    borderRadius: 11,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(230, 137, 0, 0.25)',
  },
  spinButtonText: {
    color: '#301800',
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 2,
    textShadowColor: 'rgba(255, 255, 255, 0.7)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1,
  },

  // 1. WIN CELEBRATION MODAL
  celebrationOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  celebrationCard: {
    width: screenWidth * 0.84,
    backgroundColor: '#141416',
    borderRadius: 24,
    borderWidth: 3,
    borderColor: '#D4AF37',
    padding: 24,
    alignItems: 'center',
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 20,
    elevation: 20,
  },
  celebrationTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#FFD700',
    textAlign: 'center',
    marginBottom: 10,
    textShadowColor: '#FFA500',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
  celebrationBadge: {
    backgroundColor: '#E65100',
    paddingHorizontal: 16,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#FFD700',
  },
  celebrationBadgeText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '900',
  },
  celebrationAmount: {
    fontSize: 42,
    fontWeight: '900',
    color: '#FFD700',
    marginBottom: 4,
    fontVariant: ['tabular-nums'],
  },
  celebrationCoinsText: {
    color: '#DDD',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1.5,
    marginBottom: 8,
  },
  celebrationSpinIdText: {
    color: '#888',
    fontSize: 10,
    fontFamily: 'monospace',
    marginBottom: 16,
  },
  claimWinBtn: {
    backgroundColor: '#FFD700',
    paddingHorizontal: 40,
    paddingVertical: 12,
    borderRadius: 20,
  },
  claimWinBtnText: {
    color: '#422400',
    fontSize: 16,
    fontWeight: '900',
  },

  // 2. RULES MODAL (Theme: Royal Obsidian Black & Gold)
  rulesModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  rulesCard: {
    width: '100%',
    maxWidth: 390,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: '#D4AF37',
    paddingTop: 8,
    paddingBottom: 22,
    paddingHorizontal: 14,
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 14,
    elevation: 16,
  },
  modalDragHandle: {
    width: 44,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(212, 175, 55, 0.4)',
    alignSelf: 'center',
    marginBottom: 12,
  },
  rulesTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  diagramContainer: {
    width: 98,
    height: 62,
    backgroundColor: '#121214',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.35)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  rulesTitleCol: {
    flex: 1,
    paddingLeft: 14,
    justifyContent: 'center',
  },
  rulesTitleText: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: 'bold',
    letterSpacing: 0.3,
  },
  rulesSublinesText: {
    color: '#FFD700',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 4,
  },
  modalCircleBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#1A1A1E',
    borderWidth: 1.5,
    borderColor: 'rgba(212, 175, 55, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // 8 Paytable Cards in 2 Columns
  paytableGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  paytableColumn: {
    flex: 1,
    gap: 8,
  },
  payCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#141416',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.25)',
    paddingHorizontal: 8,
    paddingVertical: 7,
    height: 46,
  },
  paySymbolsGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  paySymbolMini: {
    width: 21,
    height: 21,
  },
  anyBadge: {
    backgroundColor: '#26262B',
    borderRadius: 4,
    paddingHorizontal: 4,
    paddingVertical: 2,
    marginLeft: 3,
  },
  anyBadgeText: {
    color: '#FFD700',
    fontSize: 9,
    fontWeight: 'bold',
  },
  payMultText: {
    color: '#FFD700',
    fontSize: 15,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
    letterSpacing: 0.5,
  },

  // 3. HISTORY MODAL (Theme: Royal Obsidian Black & Gold)
  infoModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoModalCard: {
    width: screenWidth * 0.88,
    maxHeight: screenHeight * 0.75,
    backgroundColor: '#141416',
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#D4AF37',
    padding: 16,
  },
  infoModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(212, 175, 55, 0.3)',
    paddingBottom: 10,
    marginBottom: 12,
  },
  infoModalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFD700',
  },
  infoModalBody: {
    flexGrow: 0,
  },
  historyItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  historySpinId: {
    fontSize: 9,
    color: '#888',
    fontFamily: 'monospace',
    marginBottom: 2,
  },
  historySymbolsMini: {
    flexDirection: 'row',
    gap: 4,
  },
  historySymEmoji: {
    fontSize: 16,
  },
  historyWinText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  historyWinGreen: {
    color: '#00FF66',
  },
  historyWinGrey: {
    color: '#888',
  },
  historyTimeText: {
    fontSize: 10,
    color: '#AAA',
  },

  // 4. RANKING MODAL (Theme: Royal Obsidian Black & Gold)
  rankModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.78)',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 65,
    paddingHorizontal: 12,
  },
  rankCard: {
    width: '100%',
    maxWidth: 395,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: '#D4AF37',
    paddingTop: 12,
    paddingBottom: 18,
    paddingHorizontal: 14,
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 14,
    elevation: 16,
  },
  rankTopNavRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  rankLogoMini: {
    width: 130,
    height: 38,
  },
  rankHeaderRightBtns: {
    flexDirection: 'row',
    gap: 8,
  },
  helpQuestionMark: {
    color: '#FFD700',
    fontSize: 15,
    fontWeight: 'bold',
  },

  // Glowing Golden Title: Ranking Jackpot
  rankJackpotTitleBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 4,
  },
  rankJackpotSparkleLeft: {
    color: '#FFDE6A',
    fontSize: 16,
    marginRight: 6,
  },
  rankJackpotTitleText: {
    color: '#FFE26A',
    fontSize: 25,
    fontWeight: '900',
    letterSpacing: 0.5,
    textShadowColor: '#B26E00',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  rankJackpotSparkleRight: {
    color: '#FFDE6A',
    fontSize: 16,
    marginLeft: 6,
  },

  // 10-Cell Odometer Jackpot Counter
  jackpotOdometerFrame: {
    backgroundColor: '#100E0A',
    borderRadius: 18,
    borderWidth: 2.5,
    borderColor: '#E6A838',
    paddingVertical: 5,
    paddingHorizontal: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 6,
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.7,
    shadowRadius: 8,
    elevation: 8,
  },
  jackpotCoinEmoji: {
    fontSize: 18,
    marginRight: 5,
  },
  odometerDigitCell: {
    width: 22,
    height: 32,
    backgroundColor: '#1A1712',
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.35)',
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 1.5,
  },
  odometerDigitVal: {
    color: '#FFE566',
    fontSize: 18,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
  },

  // Pill & Description
  rankingPillBadge: {
    alignSelf: 'center',
    backgroundColor: '#1A160F',
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.4)',
    borderRadius: 14,
    paddingHorizontal: 22,
    paddingVertical: 4,
    marginTop: 6,
    marginBottom: 6,
  },
  rankingPillText: {
    color: '#FFD700',
    fontSize: 12,
    fontWeight: '700',
  },
  rankingDescText: {
    color: '#B8B8B8',
    fontSize: 11,
    textAlign: 'center',
    lineHeight: 16,
    marginHorizontal: 10,
    marginBottom: 10,
  },

  // Table Column Headers
  rankTableHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    marginBottom: 6,
  },
  colRankHeader: {
    width: 60,
    textAlign: 'center',
    color: '#D4AF37',
    fontSize: 12,
    fontWeight: 'bold',
  },
  colNameHeader: {
    flex: 1,
    paddingLeft: 10,
    color: '#D4AF37',
    fontSize: 12,
    fontWeight: 'bold',
  },
  colBetHeader: {
    width: 90,
    textAlign: 'center',
    color: '#D4AF37',
    fontSize: 12,
    fontWeight: 'bold',
  },

  // Rank List Scroll
  rankListScroll: {
    maxHeight: 175,
  },

  // Rank 1: Gold Card
  playerCardRank1: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
    paddingVertical: 7,
    paddingHorizontal: 8,
    marginBottom: 6,
  },
  rankBadgeCol: {
    width: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  medal1Circle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#FFE37A',
    borderWidth: 2,
    borderColor: '#E6A700',
    justifyContent: 'center',
    alignItems: 'center',
  },
  medal1Text: {
    color: '#C62828',
    fontSize: 15,
    fontWeight: '900',
  },
  rankPlayerAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginRight: 8,
  },
  rank1PlayerName: {
    flex: 1,
    color: '#281A02',
    fontSize: 13,
    fontWeight: 'bold',
  },
  rankCardDivider1: {
    width: 1,
    height: 22,
    backgroundColor: '#DDB264',
    marginHorizontal: 8,
  },
  rankBetCol: {
    width: 90,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankBetText1: {
    color: '#281A02',
    fontSize: 13,
    fontWeight: 'bold',
  },

  // Rank 2: Sky Blue Card
  playerCardRank2: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
    paddingVertical: 7,
    paddingHorizontal: 8,
    marginBottom: 6,
  },
  medal2Circle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#E0F4FE',
    borderWidth: 2,
    borderColor: '#38BDF8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  medal2Text: {
    color: '#0284C7',
    fontSize: 15,
    fontWeight: '900',
  },
  rank2PlayerName: {
    flex: 1,
    color: '#062539',
    fontSize: 13,
    fontWeight: 'bold',
  },
  rankCardDivider2: {
    width: 1,
    height: 22,
    backgroundColor: '#86BCE2',
    marginHorizontal: 8,
  },
  rankBetText2: {
    color: '#062539',
    fontSize: 13,
    fontWeight: 'bold',
  },

  // Rank 3: Bronze Card
  playerCardRank3: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
    paddingVertical: 7,
    paddingHorizontal: 8,
    marginBottom: 6,
  },
  medal3Circle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#FFEDD5',
    borderWidth: 2,
    borderColor: '#FB923C',
    justifyContent: 'center',
    alignItems: 'center',
  },
  medal3Text: {
    color: '#EA580C',
    fontSize: 15,
    fontWeight: '900',
  },
  rank3PlayerName: {
    flex: 1,
    color: '#381604',
    fontSize: 13,
    fontWeight: 'bold',
  },
  rankCardDivider3: {
    width: 1,
    height: 22,
    backgroundColor: '#D99B78',
    marginHorizontal: 8,
  },
  rankBetText3: {
    color: '#381604',
    fontSize: 13,
    fontWeight: 'bold',
  },

  // Sticky User Row: Rox (Obsidian Black & Royal Gold theme)
  stickyUserCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1C1C1E',
    borderWidth: 1.5,
    borderColor: '#D4AF37',
    borderRadius: 12,
    paddingVertical: 6,
    paddingHorizontal: 8,
    marginTop: 6,
    marginBottom: 12,
  },
  userRankSquare: {
    width: 32,
    height: 30,
    borderRadius: 6,
    backgroundColor: '#2A2416',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  userRankDash: {
    color: '#FFD700',
    fontSize: 18,
    fontWeight: 'bold',
  },
  userAvatarMini: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 8,
  },
  userNameSticky: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  stickyCardDivider: {
    width: 1,
    height: 20,
    backgroundColor: 'rgba(212, 175, 55, 0.3)',
    marginHorizontal: 8,
  },
  stickyBetCol: {
    width: 80,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stickyBetVal: {
    color: '#FFD700',
    fontSize: 13,
    fontWeight: 'bold',
  },

  // Bottom Toggle Tabs: today & Yesterday (Obsidian Black & Royal Gold theme)
  rankBottomToggleRow: {
    flexDirection: 'row',
    gap: 12,
  },
  rankTabBtn: {
    flex: 1,
    height: 42,
    borderRadius: 8,
    backgroundColor: '#141416',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  rankTabBtnActive: {
    backgroundColor: '#261F12',
    borderColor: '#FFD700',
    borderWidth: 2,
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 6,
    elevation: 4,
  },
  rankTabText: {
    color: '#B8B8B8',
    fontSize: 14,
    fontWeight: 'bold',
  },
  rankTabTextActive: {
    color: '#FFD700',
  },
});
