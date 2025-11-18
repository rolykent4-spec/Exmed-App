import { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  RefreshControl,
  Image,
  Alert,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Bell,
  Calendar,
  FileText,
  Pill,
  Activity,
  MapPin,
  MessageCircle,
  Download,
  User,
  LogOut,
} from "lucide-react-native";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function PatientDashboard() {
  const [user, setUser] = useState(null);
  const [patientData, setPatientData] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [upcomingAppointments, setUpcomingAppointments] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const loadUserData = async () => {
    try {
      const userData = await AsyncStorage.getItem("user");
      if (userData) {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);

        // Load patient-specific data
        const response = await fetch(
          `/api/patients/${parsedUser.patient_id}?userId=${parsedUser.id}`,
        );
        if (response.ok) {
          const data = await response.json();
          setPatientData(data.patient);
        }

        // Load notifications
        const notifResponse = await fetch(
          `/api/notifications?userId=${parsedUser.id}`,
        );
        if (notifResponse.ok) {
          const notifData = await notifResponse.json();
          setNotifications(notifData.notifications?.slice(0, 3) || []);
        }

        // Load upcoming appointments
        const apptResponse = await fetch(
          `/api/appointments?patientId=${parsedUser.patient_id}&status=upcoming`,
        );
        if (apptResponse.ok) {
          const apptData = await apptResponse.json();
          setUpcomingAppointments(apptData.appointments?.slice(0, 2) || []);
        }
      }
    } catch (error) {
      console.error("Error loading user data:", error);
    }
  };

  const handleLogout = async () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          await AsyncStorage.removeItem("user");
          router.replace("/login");
        },
      },
    ]);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadUserData();
    setRefreshing(false);
  };

  useEffect(() => {
    loadUserData();
  }, []);

  if (!user) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#F8FAFF",
        }}
      >
        <Text style={{ fontSize: 18, color: "#7B8198" }}>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#F8FAFF" }}>
      <StatusBar style="dark" />

      {/* Header */}
      <View
        style={{
          backgroundColor: "white",
          paddingTop: insets.top + 16,
          paddingHorizontal: 20,
          paddingBottom: 16,
          borderBottomWidth: 1,
          borderBottomColor: "#ECEFF9",
        }}
      >
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Image
              source={{
                uri: user.profile_picture || "https://via.placeholder.com/40",
              }}
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                marginRight: 12,
              }}
            />
            <View>
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: "600",
                  color: "#1E2559",
                }}
              >
                Hello, {user.first_name}
              </Text>
              <Text style={{ fontSize: 14, color: "#7B8198" }}>
                How are you feeling today?
              </Text>
            </View>
          </View>

          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Pressable
              onPress={() => router.push("/(patient)/notifications")}
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: "#EEF1FF",
                alignItems: "center",
                justifyContent: "center",
                marginRight: 8,
              }}
            >
              <Bell size={20} color="#2E39C9" />
              {notifications.length > 0 && (
                <View
                  style={{
                    position: "absolute",
                    top: 8,
                    right: 8,
                    width: 8,
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: "#FF2D2D",
                  }}
                />
              )}
            </Pressable>

            <Pressable
              onPress={handleLogout}
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: "#FEF2F2",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <LogOut size={18} color="#DC2626" />
            </Pressable>
          </View>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
      >
        {/* Quick Actions */}
        <View style={{ paddingHorizontal: 20, paddingVertical: 20 }}>
          <Text
            style={{
              fontSize: 18,
              fontWeight: "600",
              color: "#1E2559",
              marginBottom: 16,
            }}
          >
            Quick Actions
          </Text>

          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              gap: 12,
            }}
          >
            <QuickActionCard
              icon={Calendar}
              title="Book Appointment"
              subtitle="Schedule new visit"
              onPress={() => router.push("/(patient)/appointments")}
            />
            <QuickActionCard
              icon={FileText}
              title="Medical Records"
              subtitle="View your history"
              onPress={() => router.push("/(patient)/records")}
            />
            <QuickActionCard
              icon={Pill}
              title="Prescriptions"
              subtitle="Request refills"
              onPress={() => router.push("/(patient)/records")}
            />
            <QuickActionCard
              icon={MessageCircle}
              title="Chat Support"
              subtitle="Ask questions"
              onPress={() => router.push("/(patient)/chat")}
            />
          </View>
        </View>

        {/* Upcoming Appointments */}
        <View style={{ paddingHorizontal: 20, marginBottom: 20 }}>
          <Text
            style={{
              fontSize: 18,
              fontWeight: "600",
              color: "#1E2559",
              marginBottom: 16,
            }}
          >
            Upcoming Appointments
          </Text>

          {upcomingAppointments.length === 0 ? (
            <View
              style={{
                backgroundColor: "white",
                borderRadius: 16,
                padding: 20,
                alignItems: "center",
              }}
            >
              <Calendar size={40} color="#7B8198" style={{ marginBottom: 8 }} />
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "500",
                  color: "#1E2559",
                  marginBottom: 4,
                }}
              >
                No upcoming appointments
              </Text>
              <Text
                style={{ fontSize: 14, color: "#7B8198", textAlign: "center" }}
              >
                Schedule your next visit with your healthcare provider
              </Text>
            </View>
          ) : (
            upcomingAppointments.map((appointment, index) => (
              <AppointmentCard key={index} appointment={appointment} />
            ))
          )}
        </View>

        {/* Health Summary */}
        <View style={{ paddingHorizontal: 20, marginBottom: 20 }}>
          <Text
            style={{
              fontSize: 18,
              fontWeight: "600",
              color: "#1E2559",
              marginBottom: 16,
            }}
          >
            Health Summary
          </Text>

          <View
            style={{
              backgroundColor: "white",
              borderRadius: 16,
              padding: 20,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                marginBottom: 16,
              }}
            >
              <View style={{ alignItems: "center" }}>
                <Text
                  style={{ fontSize: 14, color: "#7B8198", marginBottom: 4 }}
                >
                  Blood Group
                </Text>
                <Text
                  style={{ fontSize: 18, fontWeight: "600", color: "#1E2559" }}
                >
                  {patientData?.blood_group || "N/A"}
                </Text>
              </View>
              <View style={{ alignItems: "center" }}>
                <Text
                  style={{ fontSize: 14, color: "#7B8198", marginBottom: 4 }}
                >
                  Weight
                </Text>
                <Text
                  style={{ fontSize: 18, fontWeight: "600", color: "#1E2559" }}
                >
                  {patientData?.weight ? `${patientData.weight} kg` : "N/A"}
                </Text>
              </View>
              <View style={{ alignItems: "center" }}>
                <Text
                  style={{ fontSize: 14, color: "#7B8198", marginBottom: 4 }}
                >
                  Room
                </Text>
                <Text
                  style={{ fontSize: 18, fontWeight: "600", color: "#1E2559" }}
                >
                  {patientData?.room_number || "N/A"}
                </Text>
              </View>
            </View>

            <View
              style={{
                borderTopWidth: 1,
                borderTopColor: "#ECEFF9",
                paddingTop: 16,
              }}
            >
              <Text style={{ fontSize: 14, color: "#7B8198", marginBottom: 4 }}>
                Assigned Doctor
              </Text>
              <Text
                style={{ fontSize: 16, fontWeight: "500", color: "#1E2559" }}
              >
                Dr. {patientData?.doctor_first_name}{" "}
                {patientData?.doctor_last_name}
              </Text>
              <Text style={{ fontSize: 14, color: "#7B8198" }}>
                {patientData?.doctor_specialization}
              </Text>
            </View>
          </View>
        </View>

        {/* Recent Notifications */}
        <View style={{ paddingHorizontal: 20 }}>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 16,
            }}
          >
            <Text
              style={{
                fontSize: 18,
                fontWeight: "600",
                color: "#1E2559",
              }}
            >
              Recent Notifications
            </Text>
            <Pressable onPress={() => router.push("/(patient)/notifications")}>
              <Text
                style={{ fontSize: 14, color: "#2E39C9", fontWeight: "500" }}
              >
                View All
              </Text>
            </Pressable>
          </View>

          {notifications.length === 0 ? (
            <View
              style={{
                backgroundColor: "white",
                borderRadius: 16,
                padding: 20,
                alignItems: "center",
              }}
            >
              <Bell size={40} color="#7B8198" style={{ marginBottom: 8 }} />
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "500",
                  color: "#1E2559",
                  marginBottom: 4,
                }}
              >
                No notifications
              </Text>
              <Text style={{ fontSize: 14, color: "#7B8198" }}>
                You're all caught up!
              </Text>
            </View>
          ) : (
            notifications.map((notification, index) => (
              <NotificationCard key={index} notification={notification} />
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
}

function QuickActionCard({ icon: Icon, title, subtitle, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      style={{
        backgroundColor: "white",
        borderRadius: 16,
        padding: 16,
        width: "48%",
        alignItems: "center",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
      }}
    >
      <View
        style={{
          width: 48,
          height: 48,
          borderRadius: 24,
          backgroundColor: "#EEF1FF",
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 12,
        }}
      >
        <Icon size={24} color="#2E39C9" />
      </View>
      <Text
        style={{
          fontSize: 14,
          fontWeight: "600",
          color: "#1E2559",
          marginBottom: 4,
          textAlign: "center",
        }}
      >
        {title}
      </Text>
      <Text
        style={{
          fontSize: 12,
          color: "#7B8198",
          textAlign: "center",
        }}
      >
        {subtitle}
      </Text>
    </Pressable>
  );
}

function AppointmentCard({ appointment }) {
  return (
    <View
      style={{
        backgroundColor: "white",
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "flex-start",
        }}
      >
        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontSize: 16,
              fontWeight: "600",
              color: "#1E2559",
              marginBottom: 4,
            }}
          >
            {new Date(appointment.appointment_date).toLocaleDateString()}
          </Text>
          <Text style={{ fontSize: 14, color: "#7B8198", marginBottom: 8 }}>
            {appointment.purpose || "General Consultation"}
          </Text>
          <Text style={{ fontSize: 14, color: "#7B8198" }}>
            Dr. {appointment.doctor_first_name} {appointment.doctor_last_name}
          </Text>
        </View>
        <View
          style={{
            backgroundColor: "#D5F7E8",
            borderRadius: 8,
            paddingHorizontal: 8,
            paddingVertical: 4,
          }}
        >
          <Text
            style={{
              fontSize: 12,
              fontWeight: "500",
              color: "#1E9E63",
            }}
          >
            {appointment.status}
          </Text>
        </View>
      </View>
    </View>
  );
}

function NotificationCard({ notification }) {
  return (
    <View
      style={{
        backgroundColor: "white",
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
      }}
    >
      <Text
        style={{
          fontSize: 14,
          fontWeight: "600",
          color: "#1E2559",
          marginBottom: 4,
        }}
      >
        {notification.title}
      </Text>
      <Text style={{ fontSize: 14, color: "#7B8198", marginBottom: 8 }}>
        {notification.message}
      </Text>
      <Text style={{ fontSize: 12, color: "#9095AF" }}>
        {new Date(notification.created_at).toLocaleDateString()}
      </Text>
    </View>
  );
}
