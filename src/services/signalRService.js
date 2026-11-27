import 'react-native-url-polyfill/auto';
import * as signalR from "@microsoft/signalr";
import { DeviceEventEmitter } from 'react-native';
import { BASE_URL } from '../config';

class SignalRService {
    constructor() {
        this.connection = null;
        this.heartbeatInterval = null;
        this.isConnecting = false;
    }

    // CONNECT
    async startConnection(userId) {
        if (this.isConnecting) return;
        this.isConnecting = true;

        const cleanBaseUrl = (BASE_URL || 'https://landing.hostingsky.in/').replace(/\/$/, '');
        const hubUrl = `${cleanBaseUrl}/chatHub?userId=${userId}`;

        try {
            // 🛑 1. FORCE STOP OLD CONNECTION (Prevents Duplicates)
            if (this.connection) {
                console.log("♻️ Stopping existing connection...");
                try {
                    await this.connection.stop();
                } catch (e) {
                    console.log("⚠️ Stop warning:", e);
                }
                this.connection = null; // Clear reference
            }

            console.log("🔌 Initializing New SignalR Connection to:", hubUrl);

            // 🔄 STRATEGY: Try Standard First, Then Fallback to LongPolling
            try {
                // 🚀 Attempt 1: Standard (WebSockets prioritized)
                this.connection = new signalR.HubConnectionBuilder()
                    .withUrl(hubUrl, {
                        headers: { "User-Agent": "Lavachat-Android-App" } // Fixes some WAF blocks
                    })
                    .withAutomaticReconnect()
                    .configureLogging(signalR.LogLevel.Information)
                    .build();

                this._registerListeners(this.connection);
                await this.connection.start();
                console.log("🔥 SignalR Connected (Standard)!");
                return true;

            } catch (stdError) {
                console.warn("⚠️ Standard Connect Failed. Switching to Compatibility Mode...", stdError);

                // 🐢 Attempt 2: LongPolling (For Android 10 / Strict Firewalls / SSL Issues)
                try {
                    this.connection = new signalR.HubConnectionBuilder()
                        .withUrl(hubUrl, {
                            transport: signalR.HttpTransportType.LongPolling,
                            headers: { "User-Agent": "Lavachat-Android-App" }
                        })
                        .withAutomaticReconnect()
                        .configureLogging(signalR.LogLevel.Information)
                        .build();

                    this._registerListeners(this.connection);
                    await this.connection.start();
                    console.log("🔥 SignalR Connected (Compatibility Mode)!");
                    return true;
                } catch (fallbackError) {
                    console.error("❌ Ultimate Failure:", fallbackError);
                    return fallbackError;
                }
            }
        } catch (error) {
            console.error("❌ Critical SignalR Error:", error);
            return error;
        } finally {
            this.isConnecting = false;
        }
    }

    // Helper to keep code clean
    _registerListeners(conn) {
        conn.on("ReceiveMessage", (userObj, msgText) => {
            console.log("⚡ SignalR Received (ReceiveMessage):", userObj, msgText);
            const text = typeof msgText === 'string' ? msgText : (msgText?.text || userObj?.text || '');
            const userId = userObj?.userId || userObj?.id || (typeof userObj === 'number' ? userObj : null);
            const username = userObj?.username || userObj?.userName || userObj?.name || "User";
            DeviceEventEmitter.emit('onSignalRMessage', {
                userId,
                username,
                text
            });
        });

        conn.on("ReceiveRoomMessage", (data, msgText) => {
            console.log("⚡ SignalR Received (ReceiveRoomMessage):", data, msgText);
            const text = typeof msgText === 'string' ? msgText : (data?.text || data?.message || '');
            const userId = data?.userId || data?.id;
            const username = data?.username || data?.userName || data?.name || "User";
            DeviceEventEmitter.emit('onSignalRMessage', {
                userId,
                username,
                text
            });
        });

        conn.on("SeatUpdated", (data) => {
            console.log("⚡ SignalR Received (SeatUpdated):", data);
            DeviceEventEmitter.emit('onSignalRSeatUpdated', data);
        });

        conn.on("SeatInviteReceived", (data) => {
            console.log("⚡ SignalR Received (SeatInviteReceived):", data);
            DeviceEventEmitter.emit('onSignalRSeatInviteReceived', data);
        });
    }

    // JOIN ROOM DIRECTLY
    async joinRoomHub(roomId, userId) {
        if (!this.isConnected()) return;
        const rId = Number(roomId);
        const uId = Number(userId);
        try {
            console.log("Trying Hub.JoinRoomById...", rId, uId);
            if (uId) {
                await this.connection.invoke("JoinRoomById", rId, uId);
            } else {
                await this.connection.invoke("JoinRoomById", rId);
            }
            console.log("✅ Hub.JoinRoomById Success!");
        } catch (e) {
            console.log("⚠️ Hub.JoinRoomById Failed, trying fallback JoinRoom / JoinGroup:", e);
            try {
                await this.connection.invoke("JoinRoom", rId);
                console.log("✅ Hub.JoinRoom Success!");
            } catch (e2) {
                try {
                    await this.connection.invoke("JoinGroup", String(roomId));
                    console.log("✅ Hub.JoinGroup Success!");
                } catch (e3) {
                    console.log("⚠️ Hub.JoinGroup Failed:", e3);
                }
            }
        }
    }

    // SEND
    async sendMessage(userId, text) {
        if (!this.isConnected()) {
            console.log("❌ SignalR not connected");
            return false;
        }
        try {
            await this.connection.invoke(
                "SendMessageByUserId",
                Number(userId),
                text
            );
            return true;
        } catch (err) {
            console.log("SendMessageByUserId failed, trying SendMessage fallback:", err);
            try {
                await this.connection.invoke("SendMessage", Number(userId), text);
                return true;
            } catch (err2) {
                console.log("SendMessage fallback also failed:", err2);
                return false;
            }
        }
    }

    getConnectionId() {
        return this.connection ? this.connection.connectionId : null;
    }

    isConnected() {
        return this.connection && this.connection.state === signalR.HubConnectionState.Connected;
    }

    async stopConnection() {
        if (this.heartbeatInterval) clearInterval(this.heartbeatInterval);
        if (this.connection) {
            await this.connection.stop();
        }
    }

    // Legacy stub to prevent crashes if called
    onMessageReceived(callback) {
        console.warn("Use DeviceEventEmitter instead of onMessageReceived");
    }
}

export default new SignalRService();
