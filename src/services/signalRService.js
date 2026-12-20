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

    // Helper to extract message + optional media URL from SignalR payloads
    _emitSignalRMessage(primary, secondary, eventLabel) {
        console.log(`⚡ SignalR Received (${eventLabel}):`, primary, secondary);
        const pObj = primary && typeof primary === 'object' ? primary : null;
        const sObj = secondary && typeof secondary === 'object' ? secondary : null;
        const text =
            typeof secondary === 'string'
                ? secondary
                : (sObj?.text ?? sObj?.Text ?? sObj?.message ?? sObj?.Message ?? pObj?.text ?? pObj?.Text ?? pObj?.message ?? pObj?.Message ?? '');
        const userId =
            pObj?.userId ?? pObj?.UserId ?? pObj?.senderId ?? pObj?.SenderId ?? pObj?.id ?? (typeof primary === 'number' ? primary : null);
        const username =
            pObj?.username ?? pObj?.userName ?? pObj?.UserName ?? pObj?.senderName ?? pObj?.SenderName ?? pObj?.name ?? 'User';
        const mediaUrl =
            sObj?.mediaUrl ?? sObj?.MediaUrl ?? sObj?.imageUrl ?? sObj?.ImageUrl ?? sObj?.imageUri ?? sObj?.ImageUri ??
            pObj?.mediaUrl ?? pObj?.MediaUrl ?? pObj?.imageUrl ?? pObj?.ImageUrl ?? pObj?.imageUri ?? pObj?.ImageUri ??
            null;

        const msgId =
            pObj?.id ?? pObj?.Id ?? pObj?.messageId ?? pObj?.MessageId ??
            sObj?.id ?? sObj?.Id ?? sObj?.messageId ?? sObj?.MessageId ?? null;

        DeviceEventEmitter.emit('onSignalRMessage', {
            id: msgId,
            userId,
            username,
            text,
            mediaUrl,
            imageUri: mediaUrl,
        });
    }

    // Helper to keep code clean
    _registerListeners(conn) {
        conn.on("ReceiveMessage", (userObj, msgText) => {
            this._emitSignalRMessage(userObj, msgText, "ReceiveMessage");
        });

        conn.on("ReceiveRoomMessage", (data, msgText) => {
            this._emitSignalRMessage(data, msgText, "ReceiveRoomMessage");
        });

        conn.on("SeatUpdated", (data) => {
            console.log("⚡ SignalR Received (SeatUpdated):", data);
            DeviceEventEmitter.emit('onSignalRSeatUpdated', data);
        });

        conn.on("SeatInviteReceived", (data) => {
            console.log("⚡ SignalR Received (SeatInviteReceived):", data);
            DeviceEventEmitter.emit('onSignalRSeatInviteReceived', data);
        });

        conn.on("GiftReceived", (data) => {
            console.log("🎁 SignalR Received (GiftReceived):", data);
            DeviceEventEmitter.emit('onSignalRGiftReceived', data);
        });

        conn.on("SeatEmojiReceived", (data) => {
            console.log("😀 SignalR Received (SeatEmojiReceived):", data);
            DeviceEventEmitter.emit('onSignalRSeatEmojiReceived', data);
        });

        conn.on("RoomSettingsUpdated", (data) => {
            console.log("⚙️ SignalR Received (RoomSettingsUpdated):", data);
            DeviceEventEmitter.emit('onSignalRRoomSettingsUpdated', data);
        });

        conn.on("RoomMessagesDeleted", (data) => {
            console.log("🗑️ SignalR Received (RoomMessagesDeleted):", data);
            DeviceEventEmitter.emit('onSignalRRoomMessagesDeleted', data);
        });

        conn.on("ReceivePrivateMessage", (data) => {
            console.log("💬 SignalR Received (ReceivePrivateMessage):", data);
            if (!data || typeof data !== 'object') return;
            DeviceEventEmitter.emit('onSignalRPrivateMessage', {
                id: data.id ?? data.Id ?? data.messageId ?? data.MessageId ?? null,
                senderId: data.senderId ?? data.SenderId ?? null,
                receiverId: data.receiverId ?? data.ReceiverId ?? null,
                messageType: Number(data.messageType ?? data.MessageType ?? 1),
                messageTypeName: data.messageTypeName ?? data.MessageTypeName ?? null,
                text: data.text ?? data.Text ?? data.message ?? data.Message ?? '',
                mediaUrl: data.mediaUrl ?? data.MediaUrl ?? null,
                referenceId: data.referenceId ?? data.ReferenceId ?? null,
                isRead: Boolean(data.isRead ?? data.IsRead ?? false),
                sentAt: data.sentAt ?? data.SentAt ?? new Date().toISOString(),
                raw: data,
            });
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

    // SEND SEAT EMOJI
    async sendSeatEmoji(roomId, userId, seatNumber, emojiId) {
        if (!this.isConnected()) {
            console.log("❌ SignalR not connected (SendSeatEmoji)");
            return null;
        }
        try {
            const result = await this.connection.invoke(
                "SendSeatEmoji",
                Number(roomId),
                Number(userId),
                Number(seatNumber),
                String(emojiId)
            );
            console.log("😀 Hub.SendSeatEmoji Result:", result);
            return result;
        } catch (err) {
            console.log("❌ Hub.SendSeatEmoji Failed:", err);
            throw err;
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
