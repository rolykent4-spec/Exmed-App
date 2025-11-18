import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TextInput,
  Pressable,
  Alert,
  ActivityIndicator,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  UserPlus,
  User,
  Phone,
  Mail,
  Calendar,
  Droplet,
  Weight,
  Ruler,
  MapPin,
  Copy,
  Eye,
  EyeOff,
  Activity,
} from "lucide-react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Picker } from "@react-native-picker/picker";

export default function RegisterPatient() {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    dateOfBirth: "",
    gender: "male",
    bloodGroup: "",
    weight: "",
    height: "",
    emergencyContactName: "",
    emergencyContactPhone: "",
    address: "",
    allergies: "",
    medicalConditions: "",
    insuranceNumber: "",
    assignedDoctorId: "",
    roomType: "ordinary",
  });

  const [doctors, setDoctors] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [registrationResult, setRegistrationResult] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const insets = useSafeAreaInsets();

  const loadData = async () => {
    try {
      const userData = await AsyncStorage.getItem("user");
      if (userData) {
        const user = JSON.parse(userData);
        setCurrentUser(user);

        // Load doctors
        const response = await fetch("/api/staff/list?role=doctor");
        if (response.ok) {
          const data = await response.json();
          setDoctors(data.staff || []);
        }
      }
    } catch (error) {
      console.error("Error loading data:", error);
    }
  };

  useState(() => {
    loadData();
  }, []);

  const handleRegister = async () => {
    if (
      !formData.firstName ||
      !formData.lastName ||
      !formData.email ||
      !formData.phone
    ) {
      Alert.alert("Error", "Please fill in all required fields");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/patients/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          assignedNurseId: currentUser?.staff_id,
          registeredBy: currentUser?.staff_id,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Registration failed");
      }

      setRegistrationResult(data.data);
      Alert.alert(
        "Registration Successful",
        `Patient registered successfully!\nTemporary password: ${data.data.temporaryPassword}`,
        [{ text: "OK" }],
      );
    } catch (error) {
      Alert.alert("Registration Failed", error.message);
    } finally {
      setLoading(false);
    }
  };

  const copyPassword = () => {
    if (registrationResult?.temporaryPassword) {
      Alert.alert(
        "Password Copied",
        `Temporary password: ${registrationResult.temporaryPassword}\n\nPlease share this with the patient securely.`,
      );
    }
  };

  const resetForm = () => {
    setFormData({
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      dateOfBirth: "",
      gender: "male",
      bloodGroup: "",
      weight: "",
      height: "",
      emergencyContactName: "",
      emergencyContactPhone: "",
      address: "",
      allergies: "",
      medicalConditions: "",
      insuranceNumber: "",
      assignedDoctorId: "",
      roomType: "ordinary",
    });
    setRegistrationResult(null);
  };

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
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: "#EEF1FF",
              alignItems: "center",
              justifyContent: "center",
              marginRight: 12,
            }}
          >
            <UserPlus size={20} color="#2E39C9" />
          </View>
          <Text
            style={{
              fontSize: 20,
              fontWeight: "600",
              color: "#1E2559",
            }}
          >
            Register New Patient
          </Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingVertical: 20,
          paddingBottom: insets.bottom + 20,
        }}
      >
        {registrationResult && (
          <View
            style={{
              backgroundColor: "#D5F7E8",
              borderRadius: 16,
              padding: 16,
              marginBottom: 20,
              borderWidth: 1,
              borderColor: "#A7F3D0",
            }}
          >
            <Text
              style={{
                fontSize: 16,
                fontWeight: "600",
                color: "#059669",
                marginBottom: 8,
              }}
            >
              Patient Registered Successfully!
            </Text>
            <Text style={{ fontSize: 14, color: "#047857", marginBottom: 12 }}>
              Email: {registrationResult.email}
            </Text>

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                backgroundColor: "white",
                borderRadius: 8,
                padding: 12,
              }}
            >
              <View style={{ flex: 1 }}>
                <Text
                  style={{ fontSize: 14, color: "#047857", marginBottom: 4 }}
                >
                  Temporary Password:
                </Text>
                <Text
                  style={{
                    fontSize: 18,
                    fontWeight: "700",
                    color: "#059669",
                    fontFamily: "monospace",
                  }}
                >
                  {showPassword
                    ? registrationResult.temporaryPassword
                    : "••••••••"}
                </Text>
              </View>
              <Pressable
                onPress={() => setShowPassword(!showPassword)}
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 20,
                  backgroundColor: "#F0FDF4",
                  alignItems: "center",
                  justifyContent: "center",
                  marginRight: 8,
                }}
              >
                {showPassword ? (
                  <EyeOff size={18} color="#047857" />
                ) : (
                  <Eye size={18} color="#047857" />
                )}
              </Pressable>
              <Pressable
                onPress={copyPassword}
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 20,
                  backgroundColor: "#F0FDF4",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Copy size={18} color="#047857" />
              </Pressable>
            </View>

            <Pressable
              onPress={resetForm}
              style={{
                marginTop: 12,
                backgroundColor: "#059669",
                borderRadius: 8,
                paddingVertical: 8,
                alignItems: "center",
              }}
            >
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "500",
                  color: "white",
                }}
              >
                Register Another Patient
              </Text>
            </Pressable>
          </View>
        )}

        {/* Personal Information */}
        <FormSection title="Personal Information" icon={User}>
          <FormInput
            label="First Name *"
            value={formData.firstName}
            onChangeText={(text) =>
              setFormData({ ...formData, firstName: text })
            }
            placeholder="Enter first name"
          />
          <FormInput
            label="Last Name *"
            value={formData.lastName}
            onChangeText={(text) =>
              setFormData({ ...formData, lastName: text })
            }
            placeholder="Enter last name"
          />
          <FormInput
            label="Email *"
            value={formData.email}
            onChangeText={(text) => setFormData({ ...formData, email: text })}
            placeholder="Enter email address"
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <FormInput
            label="Phone *"
            value={formData.phone}
            onChangeText={(text) => setFormData({ ...formData, phone: text })}
            placeholder="Enter phone number"
            keyboardType="phone-pad"
          />

          <Text
            style={{
              fontSize: 14,
              fontWeight: "500",
              color: "#1E2559",
              marginBottom: 8,
              marginTop: 16,
            }}
          >
            Gender
          </Text>
          <View
            style={{
              backgroundColor: "white",
              borderWidth: 1,
              borderColor: "#ECEFF9",
              borderRadius: 12,
              marginBottom: 16,
            }}
          >
            <Picker
              selectedValue={formData.gender}
              onValueChange={(value) =>
                setFormData({ ...formData, gender: value })
              }
              style={{ height: 50 }}
            >
              <Picker.Item label="Male" value="male" />
              <Picker.Item label="Female" value="female" />
              <Picker.Item label="Other" value="other" />
            </Picker>
          </View>
        </FormSection>

        {/* Medical Information */}
        <FormSection title="Medical Information" icon={Activity}>
          <FormInput
            label="Date of Birth"
            value={formData.dateOfBirth}
            onChangeText={(text) =>
              setFormData({ ...formData, dateOfBirth: text })
            }
            placeholder="YYYY-MM-DD"
          />
          <FormInput
            label="Blood Group"
            value={formData.bloodGroup}
            onChangeText={(text) =>
              setFormData({ ...formData, bloodGroup: text })
            }
            placeholder="e.g., O+, A-, B+"
          />
          <FormInput
            label="Weight (kg)"
            value={formData.weight}
            onChangeText={(text) => setFormData({ ...formData, weight: text })}
            placeholder="Enter weight in kg"
            keyboardType="numeric"
          />
          <FormInput
            label="Height (cm)"
            value={formData.height}
            onChangeText={(text) => setFormData({ ...formData, height: text })}
            placeholder="Enter height in cm"
            keyboardType="numeric"
          />
          <FormInput
            label="Allergies"
            value={formData.allergies}
            onChangeText={(text) =>
              setFormData({ ...formData, allergies: text })
            }
            placeholder="List any allergies"
            multiline
          />
          <FormInput
            label="Medical Conditions"
            value={formData.medicalConditions}
            onChangeText={(text) =>
              setFormData({ ...formData, medicalConditions: text })
            }
            placeholder="List any existing medical conditions"
            multiline
          />
          <FormInput
            label="Insurance Number"
            value={formData.insuranceNumber}
            onChangeText={(text) =>
              setFormData({ ...formData, insuranceNumber: text })
            }
            placeholder="Enter insurance number"
          />
        </FormSection>

        {/* Contact & Assignment */}
        <FormSection title="Contact & Assignment" icon={MapPin}>
          <FormInput
            label="Emergency Contact Name"
            value={formData.emergencyContactName}
            onChangeText={(text) =>
              setFormData({ ...formData, emergencyContactName: text })
            }
            placeholder="Enter emergency contact name"
          />
          <FormInput
            label="Emergency Contact Phone"
            value={formData.emergencyContactPhone}
            onChangeText={(text) =>
              setFormData({ ...formData, emergencyContactPhone: text })
            }
            placeholder="Enter emergency contact phone"
            keyboardType="phone-pad"
          />
          <FormInput
            label="Address"
            value={formData.address}
            onChangeText={(text) => setFormData({ ...formData, address: text })}
            placeholder="Enter full address"
            multiline
          />

          <Text
            style={{
              fontSize: 14,
              fontWeight: "500",
              color: "#1E2559",
              marginBottom: 8,
              marginTop: 16,
            }}
          >
            Assigned Doctor *
          </Text>
          <View
            style={{
              backgroundColor: "white",
              borderWidth: 1,
              borderColor: "#ECEFF9",
              borderRadius: 12,
              marginBottom: 16,
            }}
          >
            <Picker
              selectedValue={formData.assignedDoctorId}
              onValueChange={(value) =>
                setFormData({ ...formData, assignedDoctorId: value })
              }
              style={{ height: 50 }}
            >
              <Picker.Item label="Select a doctor" value="" />
              {doctors.map((doctor) => (
                <Picker.Item
                  key={doctor.id}
                  label={`Dr. ${doctor.first_name} ${doctor.last_name} - ${doctor.specialization}`}
                  value={doctor.id}
                />
              ))}
            </Picker>
          </View>

          <Text
            style={{
              fontSize: 14,
              fontWeight: "500",
              color: "#1E2559",
              marginBottom: 8,
            }}
          >
            Room Type
          </Text>
          <View
            style={{
              backgroundColor: "white",
              borderWidth: 1,
              borderColor: "#ECEFF9",
              borderRadius: 12,
              marginBottom: 16,
            }}
          >
            <Picker
              selectedValue={formData.roomType}
              onValueChange={(value) =>
                setFormData({ ...formData, roomType: value })
              }
              style={{ height: 50 }}
            >
              <Picker.Item label="Ordinary Room" value="ordinary" />
              <Picker.Item label="Private Room" value="private" />
            </Picker>
          </View>
        </FormSection>

        {/* Register Button */}
        <Pressable
          onPress={handleRegister}
          disabled={loading}
          style={{
            backgroundColor: loading ? "#9CA3AF" : "#2E39C9",
            borderRadius: 12,
            paddingVertical: 16,
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "row",
            marginTop: 20,
          }}
        >
          {loading && (
            <ActivityIndicator
              size="small"
              color="white"
              style={{ marginRight: 8 }}
            />
          )}
          <Text
            style={{
              fontSize: 16,
              fontWeight: "600",
              color: "white",
            }}
          >
            {loading ? "Registering..." : "Register Patient"}
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

function FormSection({ title, icon: Icon, children }) {
  return (
    <View
      style={{
        backgroundColor: "white",
        borderRadius: 16,
        padding: 20,
        marginBottom: 20,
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
          alignItems: "center",
          marginBottom: 16,
        }}
      >
        <Icon size={20} color="#2E39C9" style={{ marginRight: 8 }} />
        <Text
          style={{
            fontSize: 18,
            fontWeight: "600",
            color: "#1E2559",
          }}
        >
          {title}
        </Text>
      </View>
      {children}
    </View>
  );
}

function FormInput({ label, multiline, ...props }) {
  return (
    <View style={{ marginBottom: 16 }}>
      <Text
        style={{
          fontSize: 14,
          fontWeight: "500",
          color: "#1E2559",
          marginBottom: 8,
        }}
      >
        {label}
      </Text>
      <TextInput
        style={{
          backgroundColor: "#FAFAFF",
          borderWidth: 1,
          borderColor: "#ECEFF9",
          borderRadius: 12,
          paddingHorizontal: 16,
          paddingVertical: multiline ? 12 : 16,
          fontSize: 16,
          color: "#1E2559",
          fontFamily: "System",
          textAlignVertical: multiline ? "top" : "center",
          height: multiline ? 80 : 50,
        }}
        placeholderTextColor="#9095AF"
        multiline={multiline}
        numberOfLines={multiline ? 3 : 1}
        {...props}
      />
    </View>
  );
}
