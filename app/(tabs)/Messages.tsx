

import { useRouter } from "expo-router";
import { useContext, useEffect, useRef, useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Context } from "../../context/AppContext";
import { ChatMessage, sendMessage, subscribeToMessages } from "../../services/chatService";


export default function MessagesScreen() {
  const { familyId, memberId, userName,userRole } = useContext(Context);
  console.log(familyId)
  console.log(memberId)
  console.log(userName)

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const flatListRef = useRef<FlatList<ChatMessage> | null>(null);
  const router = useRouter();


  // Subscribe to family messages
  useEffect(() => {
    if (!familyId) return;

    const unsubscribe = subscribeToMessages(familyId, (msgs) => {
      setMessages(msgs);

      // Auto-scroll to bottom when new messages come
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 50);
    });

    return () => unsubscribe();
  }, [familyId]);

  const handleSend = async () => {
    if (!input.trim()) return;
    if (!familyId || !memberId) {
      alert("Missing family or user info in context");
      return;
    }

    await sendMessage(familyId, memberId, userName || "Unknown", input);
    setInput("");
  };

  const renderItem = ({ item }: { item: ChatMessage }) => {
  const isMe = item.senderId === memberId;


  return (
    
    <View

      style={[
        styles.messageRow,
        isMe ? styles.messageRowMe : styles.messageRowOther,
      ]}
    >
      <View style={[styles.bubble, isMe ? styles.bubbleMe : styles.bubbleOther]}>
        
        {/*Sender always visible*/}
        <Text style={styles.senderNameInside}>
          {isMe ? "You" : item.senderName}
        </Text>

        {/*Message text*/}
     <Text
  style={[
    styles.messageText,
    isMe ? styles.textMe : styles.textOther
  ]}
>
  {item.text}
</Text>

      </View>
    </View>
  );
};

  return (
    
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={80}
    >
        <View style={styles.headerRow}>
  <Pressable style={styles.backButton}  onPress={() => {
    console.log(`${userRole} this should be adult`)
    if (userRole === "father" || userRole === 'mother') {
      router.push("/dashBoard");
    } else {
      router.push("/ChildDash");
    }
  }}>
    <Text style={styles.backArrow}>◀</Text>
  </Pressable>

  <Text style={styles.headerTitle}>Family Chat</Text>
</View>
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.messageId}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
      />

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={input}
          onChangeText={setInput}
          placeholder="Type a message..."
        />
        <Pressable style={styles.sendButton} onPress={handleSend}>
          <Text style={styles.sendButtonText}>Send</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f2f2f2",
    paddingTop:55,
  },
  listContent: {
    padding: 12,
    paddingBottom: 80,
  },
  messageRow: {
    marginVertical: 4,
    maxWidth: "80%",
  },
  messageRowMe: {
    alignSelf: "flex-end",
    alignItems: "flex-end",
  },
  messageRowOther: {
    alignSelf: "flex-start",
    alignItems: "flex-start",
  },
  senderName: {
    fontSize: 11,
    color: "#555",
    marginBottom: 2,
  },
  bubble: {
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  bubbleMe: {
    backgroundColor: "#007AFF",
  },
  bubbleOther: {
    backgroundColor: "#e0e0e0",
  },
  messageText: {
    color: "white",
    fontSize:25,
  },
  inputRow: {
    flexDirection: "row",
    padding: 8,
    borderTopWidth: 1,
    borderColor: "#ddd",
    backgroundColor: "white",
    marginBottom:15,
  },
  input: {
    flex: 1,
    height: 40,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 20,
    backgroundColor: "white",
  },
  sendButton: {
    marginLeft: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#007AFF",
  },
  sendButtonText: {
    color: "white",
    fontWeight: "600",
  },
  senderNameInside: {
  fontSize: 10,
  fontWeight: "600",
  marginBottom: 3,
  color: "black",
  opacity: 0.8,
},
textMe: {
  color: "white",
},

textOther: {
  color: "#333",
},

headerRow: {
  flexDirection: "row",
  alignItems: "center",
  paddingVertical: 10,
  paddingHorizontal: 10,
  borderBottomWidth: 1,
  borderColor: "#ddd",
  backgroundColor: "white",
},

backButton: {
  padding: 6,
  marginRight: 10,
},

backArrow: {
  fontSize: 22,
  fontWeight: "bold",
  color: "#007AFF",
},

headerTitle: {
  fontSize: 20,
  fontWeight: "600",
  color: "#333",
},

});
