import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  TextInput,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
  Modal,
  StatusBar,
  TouchableWithoutFeedback,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import LinearGradient from "react-native-linear-gradient";
import { SvgXml } from "react-native-svg";
import { launchImageLibrary } from "react-native-image-picker";
import { useDispatch, useSelector } from "react-redux";
import { createRoom, fetchRoomList } from "../store/slices/roomSlice";
import apiService from "../services/apiService";
import { colors } from "../styles/globalStyles";
import {
  BACK_BUTTON_SVG,
  CAMERA_ICON_SVG,
  USER_INPUT_ICON_SVG,
  CHEVRON_DROPDOWN_SVG,
  BG_GLOW_SVG,
} from "../assets/create_room/svgIcons";

const { width } = Dimensions.get("window");

const DEFAULT_ROOM_TYPES = [
  { roomTypeId: 1, roomTypeName: "Chat" },
  { roomTypeId: 2, roomTypeName: "Singing" },
  { roomTypeId: 3, roomTypeName: "Party" },
  { roomTypeId: 4, roomTypeName: "Devotional" },
];

export default function CreateRoomScreen({ navigation }) {
  const dispatch = useDispatch();
  const { loading } = useSelector((state) => state.room);
  const { userId, user, profile } = useSelector((state) => state.auth);

  const [roomName, setRoomName] = useState("");
  const [roomBio, setRoomBio] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [roomTypes, setRoomTypes] = useState(DEFAULT_ROOM_TYPES);
  const [selectedRoomType, setSelectedRoomType] = useState(DEFAULT_ROOM_TYPES[0]);
  const [isTypeModalVisible, setIsTypeModalVisible] = useState(false);

  // Fetch dynamic room types if available
  useEffect(() => {
    const fetchRoomTypes = async () => {
      try {
        const response = await apiService.get("/api/Master/GetMasterDropdown?typeId=8");
        const list = response?.data?.roomTypeMaster;
        if (Array.isArray(list) && list.length > 0) {
          setRoomTypes(list);
          const defaultChat = list.find((t) => t.roomTypeName?.toLowerCase() === "chat") || list[0];
          setSelectedRoomType(defaultChat);
        }
      } catch (e) {
        console.log("Could not load master room types, using defaults", e);
      }
    };
    fetchRoomTypes();
  }, []);

  const handleImagePick = async () => {
    try {
      const result = await launchImageLibrary({
        mediaType: "photo",
        quality: 0.7,
        includeBase64: true,
        selectionLimit: 1,
      });

      if (result.didCancel) return;
      if (result.errorCode) {
        Alert.alert("Error", result.errorMessage || "Failed to pick image");
        return;
      }

      const asset = result.assets?.[0];
      if (asset) {
        setSelectedImage(asset);
      }
    } catch (error) {
      console.error("Image Picker Error:", error);
      Alert.alert("Error", "Failed to select image");
    }
  };

  const handleCreate = async () => {
    if (!roomName.trim()) {
      Alert.alert("Missing Information", "Please enter a Room Name.");
      return;
    }

    const currentUserId = parseInt(userId || user?.id || profile?.userId || profile?.id || 1006, 10);

    const roomData = {
      title: roomName.trim(),
      entryMessage: roomBio.trim() || "",
      roomTypeId: selectedRoomType?.roomTypeId ? parseInt(selectedRoomType.roomTypeId, 10) : 1,
      image: selectedImage?.base64
        ? {
            base64Contents: selectedImage.base64.startsWith("data:")
              ? selectedImage.base64
              : `data:${selectedImage.type || "image/jpeg"};base64,${selectedImage.base64}`,
            fileName: selectedImage.fileName || `room_cover_${Date.now()}.jpg`,
          }
        : null,
      createdBy: currentUserId,
    };

    try {
      console.log("🚀 Calling /api/Room/create with payload:", {
        ...roomData,
        image: roomData.image ? { ...roomData.image, base64Contents: `${roomData.image.base64Contents.substring(0, 30)}...` } : null,
      });

      const resultAction = await dispatch(createRoom(roomData));
      console.log("📥 createRoom resultAction:", JSON.stringify(resultAction));

      if (createRoom.fulfilled.match(resultAction)) {
        const payload = resultAction.payload;
        const roomId =
          payload?.data?.roomId ||
          payload?.roomId ||
          payload?.data?.id ||
          payload?.id;

        // Refresh room list
        dispatch(fetchRoomList({ page: 1, pageSize: 20, isRanked: true }));

        if (payload?.status === true) {
          Alert.alert("Success", payload?.message || "Room Created Successfully!", [
            {
              text: "Enter Room",
              onPress: () => {
                if (roomId) {
                  navigation.navigate("ChatScreen", {
                    roomData: { id: roomId, title: roomName.trim() },
                  });
                } else {
                  navigation.navigate("MainTabs");
                }
              },
            },
          ]);
        } else if (payload?.status === false && roomId) {
          // User already has a room
          Alert.alert(
            "Room Already Exists",
            payload?.message || "You already have an active room.",
            [
              {
                text: "Enter Existing Room",
                onPress: () => {
                  navigation.navigate("ChatScreen", {
                    roomData: { id: roomId, title: roomName.trim() },
                  });
                },
              },
              { text: "Cancel", style: "cancel" },
            ]
          );
        } else {
          Alert.alert("Notice", payload?.message || "Room request processed.");
        }
      } else {
        const errorMsg =
          typeof resultAction.payload === "string"
            ? resultAction.payload
            : resultAction.payload?.message ||
              JSON.stringify(resultAction.payload) ||
              "Failed to create room";
        Alert.alert("Error", errorMsg);
      }
    } catch (err) {
      console.error("Create Room Error:", err);
      Alert.alert("Error", err.message || "Something went wrong");
    }
  };

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" backgroundColor="#120B0B" />

      {/* Decorative ambient background glows from Figma */}
      <View style={styles.topGlow} pointerEvents="none">
        <SvgXml xml={BG_GLOW_SVG} width={343} height={343} />
      </View>
      <View style={styles.bottomGlow} pointerEvents="none">
        <SvgXml xml={BG_GLOW_SVG} width={343} height={343} />
      </View>

      <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
        {/* HEADER */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <SvgXml xml={BACK_BUTTON_SVG} width={40} height={40} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Create Room</Text>
        </View>

        {/* Divider Line */}
        <View style={styles.headerDivider} />

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* COVER PHOTO / FRAME */}
          <View style={styles.coverSection}>
            <TouchableOpacity
              style={styles.coverFrameContainer}
              onPress={handleImagePick}
              activeOpacity={0.85}
            >
              {selectedImage ? (
                <View style={styles.imageWrapper}>
                  <Image
                    source={{ uri: selectedImage.uri }}
                    style={styles.coverImage}
                  />
                  <View style={styles.cameraIconContainer}>
                    <SvgXml xml={CAMERA_ICON_SVG} width={26} height={26} />
                  </View>
                </View>
              ) : (
                <LinearGradient
                  colors={["#F6625F", "#8952D3"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.gradientCover}
                >
                  <View style={styles.cameraIconContainer}>
                    <SvgXml xml={CAMERA_ICON_SVG} width={26} height={26} />
                  </View>
                </LinearGradient>
              )}
            </TouchableOpacity>
          </View>

          {/* FORM FIELDS */}
          <View style={styles.formContainer}>
            {/* Field 1: Room Name */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Room Name</Text>
              <View style={styles.inputContainer}>
                <View style={styles.iconSlot}>
                  <SvgXml xml={USER_INPUT_ICON_SVG} width={16} height={16} />
                </View>
                <TextInput
                  style={styles.textInput}
                  placeholder="Enter your Full name"
                  placeholderTextColor="#9CA3AF"
                  value={roomName}
                  onChangeText={setRoomName}
                  autoCapitalize="words"
                />
              </View>
            </View>

            {/* Field 2: Room Bio */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Room Bio</Text>
              <View style={styles.inputContainer}>
                <View style={styles.iconSlot}>
                  <SvgXml xml={USER_INPUT_ICON_SVG} width={16} height={16} />
                </View>
                <TextInput
                  style={styles.textInput}
                  placeholder="I Love Music"
                  placeholderTextColor="#9CA3AF"
                  value={roomBio}
                  onChangeText={setRoomBio}
                />
              </View>
            </View>

            {/* Field 3: Room Type */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Room Type</Text>
              <TouchableOpacity
                style={styles.dropdownContainer}
                onPress={() => setIsTypeModalVisible(true)}
                activeOpacity={0.7}
              >
                <Text style={styles.dropdownText}>
                  {selectedRoomType?.roomTypeName || "Chat"}
                </Text>
                <SvgXml xml={CHEVRON_DROPDOWN_SVG} width={24} height={24} />
              </TouchableOpacity>
            </View>
          </View>

          {/* CREATE ROOM BUTTON */}
          <TouchableOpacity
            style={styles.createButtonWrapper}
            onPress={handleCreate}
            disabled={loading}
            activeOpacity={0.85}
          >
            <LinearGradient
              colors={["#F6625F", "#8952D3"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.createButtonGradient}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Text style={styles.createButtonText}>Create Room</Text>
              )}
            </LinearGradient>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>

      {/* ROOM TYPE DROPDOWN MODAL */}
      <Modal
        visible={isTypeModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setIsTypeModalVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setIsTypeModalVisible(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={styles.modalCard}>
                <Text style={styles.modalTitle}>Select Room Type</Text>
                {roomTypes.map((type) => {
                  const isSelected =
                    selectedRoomType?.roomTypeId === type.roomTypeId;
                  return (
                    <TouchableOpacity
                      key={type.roomTypeId}
                      style={[
                        styles.modalOption,
                        isSelected && styles.modalOptionSelected,
                      ]}
                      onPress={() => {
                        setSelectedRoomType(type);
                        setIsTypeModalVisible(false);
                      }}
                    >
                      <Text
                        style={[
                          styles.modalOptionText,
                          isSelected && styles.modalOptionTextSelected,
                        ]}
                      >
                        {type.roomTypeName}
                      </Text>
                      {isSelected && (
                        <View style={styles.selectedCheckmark}>
                          <Text style={{ color: "#FFFFFF", fontSize: 13, fontWeight: "bold" }}>
                            ✓
                          </Text>
                        </View>
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#120B0B",
  },
  safeArea: {
    flex: 1,
  },
  topGlow: {
    position: "absolute",
    top: -100,
    right: -70,
    opacity: 0.85,
  },
  bottomGlow: {
    position: "absolute",
    bottom: 50,
    left: -90,
    opacity: 0.85,
  },

  /* HEADER */
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 10,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#FFFFFF",
    marginLeft: 16,
    fontFamily: "Inter-SemiBold",
  },
  headerDivider: {
    height: 1,
    backgroundColor: "rgba(217, 217, 217, 0.1)",
    width: "100%",
  },

  /* SCROLL VIEW */
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 30,
    paddingBottom: 50,
    alignItems: "center",
  },

  /* COVER SECTION */
  coverSection: {
    alignItems: "center",
    marginBottom: 28,
  },
  coverFrameContainer: {
    width: 170.6,
    height: 162.9,
    borderRadius: 26.3,
    borderWidth: 1.65,
    borderColor: "#FFFFFF",
    backgroundColor: "#120B0B",
    shadowColor: "rgba(255, 255, 255, 0.25)",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 3.3,
    elevation: 6,
    overflow: "hidden",
  },
  gradientCover: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  imageWrapper: {
    flex: 1,
    position: "relative",
    justifyContent: "center",
    alignItems: "center",
  },
  coverImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  cameraIconContainer: {
    position: "absolute",
    width: 39,
    height: 39,
    borderRadius: 13.2,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 4,
  },

  /* FORM FIELDS */
  formContainer: {
    width: "100%",
    gap: 16,
  },
  fieldGroup: {
    width: "100%",
  },
  fieldLabel: {
    fontSize: 15,
    color: "#FFFFFF",
    fontWeight: "400",
    marginBottom: 6,
    fontFamily: "Poppins-Regular",
    letterSpacing: 0.17,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    height: 56,
    backgroundColor: "#2A2323",
    borderRadius: 8,
    paddingHorizontal: 16,
  },
  iconSlot: {
    width: 20,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  textInput: {
    flex: 1,
    fontSize: 14,
    color: "#FFFFFF",
    fontFamily: "Inter-Regular",
    paddingVertical: 0,
  },
  dropdownContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    height: 56,
    backgroundColor: "#2A2323",
    borderRadius: 13,
    paddingHorizontal: 16,
  },
  dropdownText: {
    fontSize: 14,
    color: "#FFFFFF",
    fontFamily: "Inter-Regular",
  },

  /* BUTTON */
  createButtonWrapper: {
    width: "100%",
    marginTop: 30,
  },
  createButtonGradient: {
    height: 54,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  createButtonText: {
    fontSize: 15,
    fontWeight: "500",
    color: "#FFFFFF",
    fontFamily: "Poppins-Medium",
  },

  /* MODAL */
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  modalCard: {
    width: "100%",
    backgroundColor: "#1F1A1A",
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#FFFFFF",
    marginBottom: 16,
    textAlign: "center",
  },
  modalOption: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 10,
    marginBottom: 8,
    backgroundColor: "#2A2323",
  },
  modalOptionSelected: {
    backgroundColor: "#3A2E35",
    borderWidth: 1,
    borderColor: "#F6625F",
  },
  modalOptionText: {
    fontSize: 15,
    color: "rgba(255, 255, 255, 0.7)",
    fontWeight: "500",
  },
  modalOptionTextSelected: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },
  selectedCheckmark: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#F6625F",
    justifyContent: "center",
    alignItems: "center",
  },
});
