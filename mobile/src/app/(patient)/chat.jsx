import { useState, useRef, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TextInput,
  Pressable,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Send, Bot, User, ArrowLeft } from "lucide-react-native";
import { useRouter } from "expo-router";
import useHandleStreamResponse from "@/utils/useHandleStreamResponse";

export default function PatientChat() {
  const [messages, setMessages] = useState([
    {
      id: "1",
      role: "assistant",
      content:
        "Hello! I'm your ExMed health assistant. How can I help you today? I can answer questions about your health, medications, appointments, and provide general medical guidance.",
      timestamp: new Date().toISOString(),
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [streamingMessage, setStreamingMessage] = useState("");

  const scrollViewRef = useRef(null);
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const handleFinish = useCallback((message) => {
    const newMessage = {
      id: Date.now().toString(),
      role: "assistant",
      content: message,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, newMessage]);
    setStreamingMessage("");
    setIsLoading(false);
  }, []);

  const handleStreamResponse = useHandleStreamResponse({
    onChunk: setStreamingMessage,
    onFinish: handleFinish,
  });

  const sendMessage = async () => {
    if (!inputText.trim() || isLoading) return;

    const userMessage = {
      id: Date.now().toString(),
      role: "user",
      content: inputText.trim(),
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText("");
    setIsLoading(true);

    try {
      const chatMessages = [...messages, userMessage].map((msg) => ({
        role: msg.role,
        content: msg.content,
      }));

      // Add system message for medical context
      const systemMessage = {
        role: "system",
        content:
          "You are a helpful medical assistant for ExMed Smart Health Programs in Uganda. Provide accurate, helpful health information while always recommending consulting healthcare providers for serious concerns. Be empathetic, professional, and keep responses concise. Always remind users that you cannot replace professional medical advice.",
      };

      const response = await fetch("/integrations/chat-gpt/conversationgpt4", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [systemMessage, ...chatMessages],
          stream: true,
        }),
      });

      handleStreamResponse(response);
    } catch (error) {
      console.error("Chat error:", error);
      setIsLoading(false);

      const errorMessage = {
        id: Date.now().toString(),
        role: "assistant",
        content:
          "I apologize, but I'm having trouble connecting right now. Please try again in a moment or contact your healthcare provider directly if this is urgent.",
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    }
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
          flexDirection: "row",
          alignItems: "center",
        }}
      >
        <Pressable
          onPress={() => router.back()}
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
          <ArrowLeft size={20} color="#2E39C9" />
        </Pressable>

        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontSize: 18,
              fontWeight: "600",
              color: "#1E2559",
            }}
          >
            Health Assistant
          </Text>
          <Text
            style={{
              fontSize: 14,
              color: "#7B8198",
            }}
          >
            Ask me anything about your health
          </Text>
        </View>

        <View
          style={{
            width: 40,
            height: 40,
            borderRadius: 20,
            backgroundColor: "#2E39C9",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Bot size={20} color="white" />
        </View>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        {/* Messages */}
        <ScrollView
          ref={scrollViewRef}
          style={{ flex: 1 }}
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingVertical: 20,
            paddingBottom: insets.bottom + 100,
          }}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() =>
            scrollViewRef.current?.scrollToEnd({ animated: true })
          }
        >
          {messages.map((message) => (
            <MessageBubble key={message.id} message={message} />
          ))}

          {/* Streaming message */}
          {streamingMessage && (
            <MessageBubble
              message={{
                id: "streaming",
                role: "assistant",
                content: streamingMessage,
                timestamp: new Date().toISOString(),
              }}
              isStreaming={true}
            />
          )}

          {/* Loading indicator */}
          {isLoading && !streamingMessage && (
            <View
              style={{
                flexDirection: "row",
                marginBottom: 16,
              }}
            >
              <View
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 16,
                  backgroundColor: "#2E39C9",
                  alignItems: "center",
                  justifyContent: "center",
                  marginRight: 12,
                }}
              >
                <Bot size={16} color="white" />
              </View>

              <View
                style={{
                  backgroundColor: "white",
                  borderRadius: 16,
                  paddingHorizontal: 16,
                  paddingVertical: 12,
                  maxWidth: "80%",
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 1 },
                  shadowOpacity: 0.1,
                  shadowRadius: 4,
                  elevation: 2,
                }}
              >
                <ActivityIndicator size="small" color="#2E39C9" />
              </View>
            </View>
          )}
        </ScrollView>

        {/* Input Area */}
        <View
          style={{
            backgroundColor: "white",
            paddingHorizontal: 20,
            paddingVertical: 16,
            borderTopWidth: 1,
            borderTopColor: "#ECEFF9",
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: "#F8FAFF",
              borderRadius: 24,
              paddingHorizontal: 16,
              paddingVertical: 8,
            }}
          >
            <TextInput
              value={inputText}
              onChangeText={setInputText}
              placeholder="Type your health question..."
              placeholderTextColor="#9095AF"
              multiline
              style={{
                flex: 1,
                fontSize: 16,
                color: "#1E2559",
                maxHeight: 100,
                paddingVertical: 8,
              }}
              onSubmitEditing={sendMessage}
            />

            <Pressable
              onPress={sendMessage}
              disabled={!inputText.trim() || isLoading}
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor:
                  !inputText.trim() || isLoading ? "#ECEFF9" : "#2E39C9",
                alignItems: "center",
                justifyContent: "center",
                marginLeft: 8,
              }}
            >
              <Send
                size={18}
                color={!inputText.trim() || isLoading ? "#9095AF" : "white"}
              />
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

function MessageBubble({ message, isStreaming = false }) {
  const isAssistant = message.role === "assistant";

  return (
    <View
      style={{
        flexDirection: "row",
        marginBottom: 16,
        alignSelf: isAssistant ? "flex-start" : "flex-end",
      }}
    >
      {isAssistant && (
        <View
          style={{
            width: 32,
            height: 32,
            borderRadius: 16,
            backgroundColor: "#2E39C9",
            alignItems: "center",
            justifyContent: "center",
            marginRight: 12,
            marginTop: 2,
          }}
        >
          <Bot size={16} color="white" />
        </View>
      )}

      <View
        style={{
          backgroundColor: isAssistant ? "white" : "#2E39C9",
          borderRadius: 16,
          paddingHorizontal: 16,
          paddingVertical: 12,
          maxWidth: "80%",
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
          elevation: 2,
        }}
      >
        <Text
          style={{
            fontSize: 16,
            color: isAssistant ? "#1E2559" : "white",
            lineHeight: 22,
          }}
        >
          {message.content}
          {isStreaming && <Text style={{ opacity: 0.6 }}>●</Text>}
        </Text>

        <Text
          style={{
            fontSize: 12,
            color: isAssistant ? "#9095AF" : "rgba(255,255,255,0.7)",
            marginTop: 4,
          }}
        >
          {new Date(message.timestamp).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </Text>
      </View>

      {!isAssistant && (
        <View
          style={{
            width: 32,
            height: 32,
            borderRadius: 16,
            backgroundColor: "#ECEFF9",
            alignItems: "center",
            justifyContent: "center",
            marginLeft: 12,
            marginTop: 2,
          }}
        >
          <User size={16} color="#7B8198" />
        </View>
      )}
    </View>
  );
}
