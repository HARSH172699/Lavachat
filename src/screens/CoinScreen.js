import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image, SafeAreaView, StatusBar, Dimensions, Platform, Modal, ActivityIndicator, Alert } from 'react-native';
import { ChevronLeft, HelpCircle, ChevronRight, FileText, UserCircle, CreditCard, ChevronDown, X } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import LinearGradient from 'react-native-linear-gradient';
import apiService from '../services/apiService';

const { width } = Dimensions.get('window');

export default function CoinScreen() {
    const navigation = useNavigation();
    const userId = useSelector((state) => state.auth.userId);
    const [activeTab, setActiveTab] = useState('Coin');
    const [coinBalance, setCoinBalance] = useState(0);
    const [currencies, setCurrencies] = useState([]);
    const [selectedCurrencyId, setSelectedCurrencyId] = useState(1);
    const [packages, setPackages] = useState([]);
    const [loadingPackages, setLoadingPackages] = useState(false);
    const [purchasingId, setPurchasingId] = useState(null);
    const [showHistoryModal, setShowHistoryModal] = useState(false);
    const [historyTab, setHistoryTab] = useState('transactions'); // 'transactions' | 'purchases'
    const [transactions, setTransactions] = useState([]);
    const [purchases, setPurchases] = useState([]);
    const [loadingHistory, setLoadingHistory] = useState(false);

    const fetchWalletData = useCallback(async () => {
        if (!userId) return;
        try {
            const [balRes, curRes] = await Promise.all([
                apiService.get(`api/Wallet/${userId}/balance`).catch(() => null),
                apiService.get('api/CoinPackage/currencies').catch(() => null),
            ]);
            const bal = balRes?.data?.coinBalance ?? balRes?.coinBalance;
            if (bal !== undefined && bal !== null && !Number.isNaN(Number(bal))) {
                setCoinBalance(Number(bal));
            }
            const curList = Array.isArray(curRes?.data) ? curRes.data : [];
            if (curList.length > 0) {
                setCurrencies(curList);
            }
        } catch (err) {
            console.log('Wallet load error:', err?.message || err);
        }
    }, [userId]);

    const fetchPackages = useCallback(async (curId) => {
        setLoadingPackages(true);
        try {
            const res = await apiService.get('api/CoinPackage/packages', curId ? { currencyId: curId } : {});
            const list = Array.isArray(res?.data) ? res.data : [];
            setPackages(list);
        } catch (err) {
            console.log('Packages load error:', err?.message || err);
        } finally {
            setLoadingPackages(false);
        }
    }, []);

    useEffect(() => {
        fetchWalletData();
    }, [fetchWalletData]);

    useEffect(() => {
        fetchPackages(selectedCurrencyId);
    }, [selectedCurrencyId, fetchPackages]);

    const handlePurchasePackage = (pkg) => {
        if (!userId || purchasingId) return;
        const priceObj = (pkg.prices || []).find((p) => Number(p.currencyId) === Number(selectedCurrencyId)) || (pkg.prices || [])[0];
        const priceLabel = priceObj ? `${priceObj.currencyCode} ${priceObj.price}` : '';
        Alert.alert(
            `Recharge ${pkg.packageName}`,
            `Purchase ${Number(pkg.onlineCoins || pkg.offlineCoins || 0).toLocaleString()} coins${priceLabel ? ` (${priceLabel})` : ''}?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Confirm',
                    onPress: async () => {
                        setPurchasingId(pkg.packageId);
                        try {
                            const res = await apiService.post('api/CoinPackage/purchase', {
                                merchantUserId: 0,
                                userId: Number(userId),
                                packageId: Number(pkg.packageId),
                                currencyId: Number(selectedCurrencyId || priceObj?.currencyId || 1),
                                referenceId: `app-${userId}-${Date.now()}`,
                                note: `In-app purchase: ${pkg.packageName}`,
                            });
                            await fetchWalletData();
                            Alert.alert('Success', res?.message || 'Coins credited to your wallet!');
                        } catch (err) {
                            Alert.alert('Purchase Failed', err?.response?.data?.message || 'Could not complete purchase.');
                        } finally {
                            setPurchasingId(null);
                        }
                    },
                },
            ]
        );
    };

    const openHistoryModal = async () => {
        setShowHistoryModal(true);
        if (!userId) return;
        setLoadingHistory(true);
        try {
            const [txRes, purRes] = await Promise.all([
                apiService.get(`api/Wallet/${userId}/transactions`, { page: 1, pageSize: 20 }).catch(() => null),
                apiService.get(`api/CoinPackage/purchase-history/${userId}`, { page: 1, pageSize: 20 }).catch(() => null),
            ]);
            const txList = Array.isArray(txRes?.data?.data) ? txRes.data.data : [];
            const purList = Array.isArray(purRes?.data?.records) ? purRes.data.records : [];
            setTransactions(txList);
            setPurchases(purList);
        } finally {
            setLoadingHistory(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#fff" />
            
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconBtn}>
                    <ChevronLeft color="#111827" size={24} />
                </TouchableOpacity>

                <Text style={styles.headerTitle}>Wallet</Text>

                <TouchableOpacity style={styles.iconBtn} onPress={openHistoryModal}>
                    <FileText color="#111827" size={24} />
                </TouchableOpacity>
            </View>

            {/* Sub Tabs */}
            <View style={styles.tabsContainer}>
                <TouchableOpacity onPress={() => setActiveTab('Coin')} style={styles.tabBtn}>
                    <Text style={[styles.tabText, activeTab === 'Coin' && styles.activeTabText]}>Coin</Text>
                    {activeTab === 'Coin' && <View style={styles.activeIndicator} />}
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setActiveTab('Game Coins')} style={styles.tabBtn}>
                    <Text style={[styles.tabText, activeTab === 'Game Coins' && styles.activeTabText]}>Coins</Text>
                    {activeTab === 'Game Coins' && <View style={styles.activeIndicator} />}
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setActiveTab('Diamond')} style={styles.tabBtn}>
                    <Text style={[styles.tabText, activeTab === 'Diamond' && styles.activeTabText]}>JADE</Text>
                    {activeTab === 'Diamond' && <View style={styles.activeIndicator} />}
                </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {/* Balance Card */}
                <LinearGradient colors={['#FFF8E7', '#FFF3D4']} style={styles.balanceCard}>
                    <TouchableOpacity style={styles.faqRow}>
                        <Text style={styles.faqText}>FAQ</Text>
                        <HelpCircle color="#D9A05B" size={14} style={{ marginLeft: 4 }} />
                    </TouchableOpacity>

                    <View style={styles.mainBalanceRow}>
                        <Image source={{ uri: 'https://img.icons8.com/fluency/96/coins.png' }} style={styles.bigCoinIcon} />
                        <Text style={styles.mainBalanceText}>{coinBalance.toLocaleString()}</Text>
                    </View>

                    <View style={styles.subBalanceRow}>
                        <View style={styles.subBalanceCol}>
                            <Text style={styles.subBalanceNum}>{coinBalance.toLocaleString()}</Text>
                            <Text style={styles.subBalanceLabel}>Entertainment Coins</Text>
                        </View>
                        <View style={styles.subBalanceColRight}>
                            <Text style={styles.subBalanceNum}>{coinBalance.toLocaleString()}</Text>
                            <Text style={styles.subBalanceLabel}>Merchant Coins</Text>
                            <TouchableOpacity 
                                style={styles.transferBtn}
                                onPress={() => navigation.navigate('TransferCoinsScreen')}
                            >
                                <Text style={styles.transferBtnText}>Transfer coins</Text>
                                <ChevronRight color="#fff" size={12} />
                            </TouchableOpacity>
                        </View>
                    </View>
                </LinearGradient>

                <Text style={styles.sectionTitle}>Recharge by</Text>

                {/* Recharge Options */}
                <View style={styles.rechargeList}>
                    
                    <TouchableOpacity style={styles.rechargeItem}>
                        <View style={styles.rechargeItemLeft}>
                            <View style={styles.iconWrapper}>
                                <UserCircle color="#000" size={32} />
                                <Image source={{ uri: 'https://img.icons8.com/fluency/48/coins.png' }} style={styles.tinyCoin} />
                            </View>
                            <Text style={styles.rechargeItemText}>Merchant ship</Text>
                        </View>
                        <View style={styles.rechargeItemRight}>
                            <View style={styles.badge}>
                                <Text style={styles.badgeText}>More cheap</Text>
                            </View>
                            <ChevronRight color="#9CA3AF" size={20} />
                        </View>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.rechargeItem}>
                        <View style={styles.rechargeItemLeft}>
                            <View style={styles.cardsWrapper}>
                                <Image source={{ uri: 'https://img.icons8.com/color/48/visa.png' }} style={styles.cardLogo} />
                                <Image source={{ uri: 'https://img.icons8.com/color/48/mastercard.png' }} style={styles.cardLogo} />
                                <Image source={{ uri: 'https://img.icons8.com/color/48/amex.png' }} style={styles.cardLogo} />
                                <Image source={{ uri: 'https://img.icons8.com/color/48/jcb.png' }} style={styles.cardLogo} />
                            </View>
                            <Text style={styles.rechargeItemText}>Visa/Master Card</Text>
                        </View>
                        <ChevronDown color="#9CA3AF" size={20} />
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.rechargeItem}>
                        <View style={styles.rechargeItemLeft}>
                            <View style={styles.gpayWrapper}>
                                <Image source={{ uri: 'https://img.icons8.com/color/48/google-logo.png' }} style={styles.gLogo} />
                                <Text style={styles.gPayText}>Pay</Text>
                            </View>
                            <Text style={styles.rechargeItemText}>Google Pay</Text>
                        </View>
                        <ChevronDown color="#9CA3AF" size={20} />
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.rechargeItem}>
                        <View style={styles.rechargeItemLeft}>
                            <Image source={{ uri: 'https://img.icons8.com/color/96/upi.png' }} style={styles.upiLogoBig} resizeMode="contain" />
                            <Text style={styles.rechargeItemText}>UPI</Text>
                        </View>
                        <ChevronDown color="#9CA3AF" size={20} />
                    </TouchableOpacity>

                </View>

                {/* Dynamic Coin Packages (GET /api/CoinPackage/currencies & /packages) */}
                {currencies.length > 0 && (
                    <View style={{ flexDirection: 'row', gap: 8, marginTop: 18, marginBottom: 10 }}>
                        {currencies.map((cur) => {
                            const active = Number(selectedCurrencyId) === Number(cur.currencyId);
                            return (
                                <TouchableOpacity
                                    key={cur.currencyId}
                                    onPress={() => setSelectedCurrencyId(cur.currencyId)}
                                    style={{
                                        paddingHorizontal: 12,
                                        paddingVertical: 6,
                                        borderRadius: 16,
                                        backgroundColor: active ? '#F59E0B' : '#fff',
                                        borderWidth: 1,
                                        borderColor: active ? '#F59E0B' : '#E5E7EB',
                                    }}
                                >
                                    <Text style={{ fontSize: 12, fontWeight: '700', color: active ? '#fff' : '#374151' }}>
                                        {cur.currencyCode}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                )}

                {loadingPackages ? (
                    <ActivityIndicator size="small" color="#F59E0B" style={{ marginVertical: 16 }} />
                ) : packages.length > 0 && (
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: 6, marginBottom: 24 }}>
                        {packages.map((pkg) => {
                            const priceObj = (pkg.prices || []).find((p) => Number(p.currencyId) === Number(selectedCurrencyId)) || (pkg.prices || [])[0];
                            return (
                                <TouchableOpacity
                                    key={pkg.packageId}
                                    onPress={() => handlePurchasePackage(pkg)}
                                    disabled={purchasingId === pkg.packageId}
                                    style={{
                                        width: '48%',
                                        backgroundColor: '#fff',
                                        borderRadius: 14,
                                        padding: 14,
                                        marginBottom: 12,
                                        borderWidth: 1,
                                        borderColor: '#FDE68A',
                                        alignItems: 'center',
                                    }}
                                >
                                    <Text style={{ fontSize: 13, fontWeight: '700', color: '#92400E', marginBottom: 4 }}>
                                        {pkg.packageName}
                                    </Text>
                                    <Text style={{ fontSize: 15, fontWeight: '800', color: '#111827' }}>
                                        🪙 {Number(pkg.onlineCoins || pkg.offlineCoins || 0).toLocaleString()}
                                    </Text>
                                    <View style={{ marginTop: 8, backgroundColor: '#F59E0B', paddingHorizontal: 14, paddingVertical: 5, borderRadius: 14 }}>
                                        <Text style={{ color: '#fff', fontSize: 12, fontWeight: '700' }}>
                                            {purchasingId === pkg.packageId ? '...' : priceObj ? `${priceObj.currencyCode} ${priceObj.price}` : 'Buy'}
                                        </Text>
                                    </View>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                )}

            </ScrollView>

            {/* Transactions & Purchase History Modal */}
            <Modal visible={showHistoryModal} transparent animationType="slide" onRequestClose={() => setShowHistoryModal(false)}>
                <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' }}>
                    <View style={{ backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, height: '72%', padding: 16 }}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                            <Text style={{ fontSize: 17, fontWeight: '700', color: '#111827' }}>Wallet History</Text>
                            <TouchableOpacity onPress={() => setShowHistoryModal(false)}>
                                <X color="#374151" size={22} />
                            </TouchableOpacity>
                        </View>
                        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 12 }}>
                            <TouchableOpacity
                                onPress={() => setHistoryTab('transactions')}
                                style={{ paddingVertical: 6, paddingHorizontal: 14, borderRadius: 16, backgroundColor: historyTab === 'transactions' ? '#111827' : '#F3F4F6' }}
                            >
                                <Text style={{ color: historyTab === 'transactions' ? '#fff' : '#374151', fontWeight: '600', fontSize: 12 }}>Transactions</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={() => setHistoryTab('purchases')}
                                style={{ paddingVertical: 6, paddingHorizontal: 14, borderRadius: 16, backgroundColor: historyTab === 'purchases' ? '#111827' : '#F3F4F6' }}
                            >
                                <Text style={{ color: historyTab === 'purchases' ? '#fff' : '#374151', fontWeight: '600', fontSize: 12 }}>Purchases</Text>
                            </TouchableOpacity>
                        </View>
                        {loadingHistory ? (
                            <ActivityIndicator size="small" color="#F59E0B" style={{ marginTop: 30 }} />
                        ) : (
                            <ScrollView showsVerticalScrollIndicator={false}>
                                {historyTab === 'transactions' ? (
                                    transactions.length === 0 ? (
                                        <Text style={{ textAlign: 'center', color: '#6B7280', marginTop: 30 }}>No wallet transactions yet.</Text>
                                    ) : (
                                        transactions.map((tx) => (
                                            <View key={tx.id} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderColor: '#F3F4F6' }}>
                                                <View style={{ flex: 1, paddingRight: 10 }}>
                                                    <Text style={{ fontSize: 13, fontWeight: '600', color: '#111827' }}>{tx.description || tx.type}</Text>
                                                    <Text style={{ fontSize: 11, color: '#9CA3AF', marginTop: 2 }}>
                                                        {tx.createdDate ? new Date(tx.createdDate).toLocaleString() : ''}
                                                    </Text>
                                                </View>
                                                <Text style={{ fontSize: 13, fontWeight: '700', color: tx.type === 'credit' ? '#10B981' : '#EF4444' }}>
                                                    {tx.type === 'credit' ? '+' : '-'}{Number(tx.amount || 0).toLocaleString()}
                                                </Text>
                                            </View>
                                        ))
                                    )
                                ) : (
                                    purchases.length === 0 ? (
                                        <Text style={{ textAlign: 'center', color: '#6B7280', marginTop: 30 }}>No package purchases yet.</Text>
                                    ) : (
                                        purchases.map((p, idx) => (
                                            <View key={p.id || idx} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderColor: '#F3F4F6' }}>
                                                <Text style={{ fontSize: 13, fontWeight: '600', color: '#111827' }}>{p.packageName || 'Coin Package'}</Text>
                                                <Text style={{ fontSize: 13, fontWeight: '700', color: '#10B981' }}>+{Number(p.coinsCredited || p.coins || 0).toLocaleString()}</Text>
                                            </View>
                                        ))
                                    )
                                )}
                            </ScrollView>
                        )}
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F9FAFB',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight + 12 : 12,
        paddingBottom: 12,
        backgroundColor: '#fff',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#111827',
    },
    iconBtn: {
        padding: 4,
    },
    tabsContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#F3F4F6',
        paddingBottom: 4,
    },
    tabBtn: {
        marginHorizontal: 12,
        paddingVertical: 8,
        alignItems: 'center',
    },
    tabText: {
        fontSize: 15,
        color: '#9CA3AF',
        fontWeight: '600',
    },
    activeTabText: {
        color: '#111827',
        fontWeight: '700',
    },
    activeIndicator: {
        position: 'absolute',
        bottom: 0,
        width: 16,
        height: 3,
        backgroundColor: '#06B6D4',
        borderRadius: 2,
    },
    scrollContent: {
        padding: 16,
        paddingBottom: 40,
    },
    balanceCard: {
        borderRadius: 16,
        padding: 16,
        marginBottom: 24,
    },
    faqRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    faqText: {
        color: '#D9A05B',
        fontSize: 12,
        fontWeight: '600',
    },
    mainBalanceRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginVertical: 16,
    },
    bigCoinIcon: {
        width: 28,
        height: 28,
        marginRight: 8,
    },
    mainBalanceText: {
        fontSize: 32,
        fontWeight: '800',
        color: '#111827',
    },
    subBalanceRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 8,
    },
    subBalanceCol: {
        alignItems: 'center',
        flex: 1,
    },
    subBalanceColRight: {
        alignItems: 'center',
        flex: 1,
    },
    subBalanceNum: {
        fontSize: 16,
        fontWeight: '700',
        color: '#D9A05B',
    },
    subBalanceLabel: {
        fontSize: 11,
        color: '#D9A05B',
        opacity: 0.8,
        marginTop: 2,
    },
    transferBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F97316',
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 12,
        marginTop: 8,
    },
    transferBtnText: {
        color: '#fff',
        fontSize: 11,
        fontWeight: '600',
        marginRight: 2,
    },
    sectionTitle: {
        fontSize: 15,
        fontWeight: '600',
        color: '#374151',
        marginBottom: 12,
        marginLeft: 4,
    },
    rechargeList: {
        gap: 12,
    },
    rechargeItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#fff',
        padding: 16,
        borderRadius: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 2,
    },
    rechargeItemLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    rechargeItemRight: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconWrapper: {
        marginRight: 16,
        justifyContent: 'center',
        alignItems: 'center',
        width: 40,
    },
    tinyCoin: {
        width: 12,
        height: 12,
        position: 'absolute',
        bottom: -2,
        right: 0,
    },
    rechargeItemText: {
        fontSize: 15,
        color: '#1F2937',
        fontWeight: '500',
    },
    badge: {
        backgroundColor: '#E11D48',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 10,
        marginRight: 8,
        borderTopRightRadius: 0,
    },
    badgeText: {
        color: '#fff',
        fontSize: 10,
        fontWeight: '600',
    },
    cardsWrapper: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        width: 48,
        height: 32,
        marginRight: 12,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
    },
    cardLogo: {
        width: 18,
        height: 12,
        resizeMode: 'contain',
    },
    gpayWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 20,
        paddingHorizontal: 8,
        paddingVertical: 4,
        marginRight: 12,
        width: 58,
    },
    gLogo: {
        width: 14,
        height: 14,
        marginRight: 2,
    },
    gPayText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#374151',
    },
    upiLogoBig: {
        width: 50,
        height: 24,
        marginRight: 12,
    },
    upiLogoSmall: {
        width: 32,
        height: 16,
        marginRight: 12,
    }
});
