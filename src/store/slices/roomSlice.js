import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import apiService from '../../services/apiService';

// Async Thunk for Creating a Room
export const createRoom = createAsyncThunk(
    'room/create',
    async (roomData, { rejectWithValue }) => {
        try {
            // Using the reusable API service
            const response = await apiService.post('/api/Room/create', roomData);
            return response;
        } catch (error) {
            // Return error message or full error object
            return rejectWithValue(error.response?.data || error.message);
        }
    }
);

// Async Thunk for Fetching Room List
export const fetchRoomList = createAsyncThunk(
    'room/fetchList',
    async (params = {}, { rejectWithValue }) => {
        try {
            const queryParams = {
                page: 1,
                pageSize: 20,
                isRanked: true,
                ...params,
            };
            const response = await apiService.get('/api/Room/list', queryParams);

            // Handle new backend response format: { status: true, message: "...", data: { data: [...], pagination: {...} } }
            let roomList = [];
            let pagination = null;

            if (Array.isArray(response)) {
                roomList = response;
            } else if (response?.data && Array.isArray(response.data.data)) {
                roomList = response.data.data;
                pagination = response.data.pagination || null;
            } else if (Array.isArray(response?.data)) {
                roomList = response.data;
                pagination = response.pagination || null;
            } else if (Array.isArray(response?.rooms)) {
                roomList = response.rooms;
            }

            // Sort rooms rank-wise:
            // 1. Ranked rooms (rank 1, 2, 3...) first
            // 2. Then most people (totalGathering or participantCount)
            // 3. Then newest (createdAt)
            const sortedList = [...roomList].sort((a, b) => {
                const isRankedA = (a.isRanked || (a.rank !== null && a.rank !== undefined)) && a.rank > 0;
                const isRankedB = (b.isRanked || (b.rank !== null && b.rank !== undefined)) && b.rank > 0;

                if (isRankedA && isRankedB) {
                    return a.rank - b.rank; // 1, 2, 3...
                }
                if (isRankedA && !isRankedB) return -1;
                if (!isRankedA && isRankedB) return 1;

                // For unranked rooms: most people first
                const countA = a.totalGathering ?? a.participantCount ?? a.seatedCount ?? 0;
                const countB = b.totalGathering ?? b.participantCount ?? b.seatedCount ?? 0;
                if (countB !== countA) {
                    return countB - countA;
                }

                // Then newest
                return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
            });

            return {
                rooms: sortedList,
                data: sortedList,
                pagination: pagination,
                page: queryParams.page,
            };
        } catch (error) {
            return rejectWithValue(error.response?.data || error.message);
        }
    }
);

// Async Thunk for Fetching Single Room by ID
export const fetchRoomById = createAsyncThunk(
    'room/fetchById',
    async (roomId, { rejectWithValue }) => {
        try {
            const response = await apiService.get(`/api/Room/${roomId}`);
            // Backend returns: { status: true, message: "Room fetched successfully", data: { id: 1065, title: ... } }
            const roomData = response?.data || response;
            return roomData;
        } catch (error) {
            return rejectWithValue(error.response?.data || error.message);
        }
    }
);

// Async Thunk for Joining a Room
export const joinRoom = createAsyncThunk(
    'room/join',
    async ({ roomId, userId, connectionId }, { rejectWithValue }) => {
        try {
            const response = await apiService.post(`/api/Room/${roomId}/join`, {
                userId,
                connectionId // Pass Connection ID to server
            });
            return response;
        } catch (error) {
            return rejectWithValue(error.response?.data || error.message);
        }
    }
);

// Async Thunk for Leaving a Room
export const leaveRoom = createAsyncThunk(
    'room/leave',
    async ({ roomId, userId, connectionId }, { rejectWithValue }) => {
        try {
            const response = await apiService.post(`/api/Room/${roomId}/leave`, {
                userId: userId,
                connectionId: connectionId
            });
            return response;
        } catch (error) {
            return rejectWithValue(error.response?.data || error.message);
        }
    }
);

const roomSlice = createSlice({
    name: 'room',
    initialState: {
        rooms: [],
        pagination: null,
        currentRoom: null,
        loading: false,
        loadingMore: false,
        error: null,
        success: false,
        messages: {}, // Store messages by roomId: { [roomId]: [msg1, msg2] }
        minimizedRoom: null, // Stores the room data when minimized
        recentRooms: [], // Store recently visited rooms
    },
    reducers: {
        clearRoomState: (state) => {
            state.loading = false;
            state.error = null;
            state.success = false;
        },

        addMessage: (state, action) => {
            const { roomId, message } = action.payload;
            if (!state.messages[roomId]) {
                state.messages[roomId] = [];
            }
            // Add message to the list
            state.messages[roomId].push(message);
        },
        setMessages: (state, action) => {
            const { roomId, messages } = action.payload;
            state.messages[roomId] = messages;
        },
        minimizeRoom: (state, action) => {
            state.minimizedRoom = action.payload;
        },
        closeMinimizedRoom: (state) => {
            state.minimizedRoom = null;
        },
        addToRecentRooms: (state, action) => {
            const room = action.payload;
            if (!room || !room.id) return;

            // Remove if already exists (to move it to top)
            const filtered = state.recentRooms.filter(r => r.id !== room.id);

            // Add to the beginning and keep only top 20
            state.recentRooms = [room, ...filtered].slice(0, 20);
        }
    },
    extraReducers: (builder) => {
        builder
            // Create Room Cases
            .addCase(createRoom.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.success = false;
            })
            .addCase(createRoom.fulfilled, (state, action) => {
                state.loading = false;
                state.success = true;
                state.currentRoom = action.payload;
            })
            .addCase(createRoom.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
                state.success = false;
            })
            // Fetch Room List Cases
            .addCase(fetchRoomList.pending, (state, action) => {
                const page = action.meta?.arg?.page ?? 1;
                const isLoadMore = page > 1;
                if (isLoadMore) {
                    state.loadingMore = true;
                } else {
                    state.loading = true;
                }
                state.error = null;
            })
            .addCase(fetchRoomList.fulfilled, (state, action) => {
                const page = action.payload?.page ?? action.meta?.arg?.page ?? 1;
                const isLoadMore = page > 1;
                state.loading = false;
                state.loadingMore = false;

                const payload = action.payload;
                const newRooms = Array.isArray(payload)
                    ? payload
                    : (payload?.rooms || payload?.data || []);
                const pagination = payload?.pagination || null;

                state.pagination = pagination;

                if (isLoadMore) {
                    // Append new rooms, preventing duplicates by id
                    const existingIds = new Set(state.rooms.map((r) => r.id));
                    const uniqueNewRooms = newRooms.filter((r) => !existingIds.has(r.id));
                    state.rooms = [...state.rooms, ...uniqueNewRooms];
                } else {
                    state.rooms = newRooms;
                }
            })
            .addCase(fetchRoomList.rejected, (state, action) => {
                state.loading = false;
                state.loadingMore = false;
                state.error = action.payload;
            })
            // Fetch Room By ID Cases
            .addCase(fetchRoomById.fulfilled, (state, action) => {
                const room = action.payload?.data || action.payload;
                if (room?.id) {
                    state.currentRoom = room;
                    if (Array.isArray(state.rooms)) {
                        const idx = state.rooms.findIndex((r) => r.id === room.id);
                        if (idx !== -1) {
                            state.rooms[idx] = { ...state.rooms[idx], ...room };
                        }
                    }
                }
            })
            // Join Room Cases
            .addCase(joinRoom.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(joinRoom.fulfilled, (state, action) => {
                state.loading = false;
                state.currentRoom = action.payload;
            })
            .addCase(joinRoom.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // Leave Room Cases
            .addCase(leaveRoom.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(leaveRoom.fulfilled, (state, action) => {
                state.loading = false;
                state.currentRoom = null; // Clear current room after leaving
            })
            .addCase(leaveRoom.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export const { clearRoomState, addMessage, setMessages, minimizeRoom, closeMinimizedRoom, addToRecentRooms } = roomSlice.actions;
export default roomSlice.reducer;
