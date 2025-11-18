import { useState } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Stethoscope } from "lucide-react-native";
import { useAuth } from "@/utils/auth/useAuth";

export default function LoginScreen() {
  const [loading, setLoading] = useState(false);
  const insets = useSafeAreaInsets();
  const { signIn, signUp } = useAuth();

  const handleSignIn = async () => {
    setLoading(true);
    try {
      await signIn();
    } catch (error) {
      console.error("Sign in error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async () => {
    setLoading(true);
    try {
      await signUp();
    } catch (error) {
      console.error("Sign up error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#F8FAFF" }}>
      <StatusBar style="dark" />

      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          paddingTop: insets.top + 40,
          paddingBottom: insets.bottom + 20,
          paddingHorizontal: 24,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Logo and Header */}
        <View style={{ alignItems: "center", marginBottom: 48 }}>
          <View
            style={{
              width: 80,
              height: 80,
              backgroundColor: "#2E39C9",
              borderRadius: 40,
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 24,
            }}
          >
            <Stethoscope size={40} color="white" />
          </View>

          <Text
            style={{
              fontFamily: "System",
              fontWeight: "bold",
              fontSize: 32,
              color: "#1E2559",
              marginBottom: 8,
            }}
          >
            ExMed
          </Text>

          <Text
            style={{
              fontFamily: "System",
              fontSize: 16,
              color: "#7B8198",
              textAlign: "center",
            }}
          >
            Smart Health Programs
          </Text>
        </View>

        {/* Welcome Message */}
        <View style={{ marginBottom: 32 }}>
          <Text
            style={{
              fontFamily: "System",
              fontWeight: "600",
              fontSize: 24,
              color: "#1E2559",
              marginBottom: 8,
              textAlign: "center",
            }}
          >
            Welcome to ExMed
          </Text>

          <Text
            style={{
              fontFamily: "System",
              fontSize: 16,
              color: "#7B8198",
              marginBottom: 32,
              textAlign: "center",
              lineHeight: 22,
            }}
          >
            Your comprehensive healthcare management platform. Sign in to access
            your medical records, appointments, and more.
          </Text>

          {/* Sign In Button */}
          <Pressable
            onPress={handleSignIn}
            disabled={loading}
            style={{
              backgroundColor: loading ? "#9CA3AF" : "#2E39C9",
              borderRadius: 12,
              paddingVertical: 16,
              alignItems: "center",
              justifyContent: "center",
              flexDirection: "row",
              marginBottom: 16,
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
                fontFamily: "System",
                fontWeight: "600",
                fontSize: 16,
                color: "white",
              }}
            >
              {loading ? "Signing In..." : "Sign In"}
            </Text>
          </Pressable>

          {/* Sign Up Button */}
          <Pressable
            onPress={handleSignUp}
            disabled={loading}
            style={{
              backgroundColor: "white",
              borderWidth: 1,
              borderColor: "#2E39C9",
              borderRadius: 12,
              paddingVertical: 16,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text
              style={{
                fontFamily: "System",
                fontWeight: "600",
                fontSize: 16,
                color: "#2E39C9",
              }}
            >
              Create New Account
            </Text>
          </Pressable>
        </View>

        {/* Footer */}
        <View style={{ marginTop: "auto", alignItems: "center" }}>
          <Text
            style={{
              fontFamily: "System",
              fontSize: 14,
              color: "#7B8198",
              textAlign: "center",
            }}
          >
            © 2025 ExMed Smart Health Programs
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
