import { useEffect, useState } from "react";
import { View, Text, ActivityIndicator } from "react-native";
import { Redirect } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function Index() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const userData = await AsyncStorage.getItem("user");
      if (userData) {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
      }
    } catch (error) {
      console.error("Auth check error:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#F8FAFF",
        }}
      >
        <ActivityIndicator size="large" color="#2E39C9" />
        <Text
          style={{
            marginTop: 16,
            fontSize: 16,
            color: "#7B8198",
            fontWeight: "500",
          }}
        >
          Loading...
        </Text>
      </View>
    );
  }

  if (!user) {
    return <Redirect href="/login" />;
  }

  // Redirect based on user role
  switch (user.role) {
    case "patient":
      return <Redirect href="/(patient)/dashboard" />;
    case "doctor":
      return <Redirect href="/(doctor)/dashboard" />;
    case "nurse":
      return <Redirect href="/(nurse)/dashboard" />;
    case "admin":
      return <Redirect href="/(admin)/dashboard" />;
    default:
      return <Redirect href="/login" />;
  }
}
