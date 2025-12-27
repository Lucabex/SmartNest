import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  where
} from "firebase/firestore";
import { useContext, useEffect, useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";
import { Context } from "../../context/AppContext";
import { db } from "../../firebaseConfig";

export default function OneListPage() {
  // Retrieve list ID and Title
  const { id, title } = useLocalSearchParams<{ id: string; title: string }>();
  
  const [items, setItems] = useState<any[]>([]);
  const [newItemText, setNewItemText] = useState("");
  const router = useRouter();
  
  // Icons 
  const helpIcon = require("../../assets/help.png");
  const textIcon = require("../../assets/chat.png");
  const listIcon = require("../../assets/files.png");
  const homeIcon = require("../../assets/home.png");
  
  const { userRole } = useContext(Context);

  //Load items when the page opens
  useEffect(() => {
    if (id) {
      loadItems();
    }
  }, [id]);

  const loadItems = async () => {
     try{
      // Query the 'listItems' collection 
      const q = query(collection(db, "listItems"), where("listId", "==", id));
      const snap = await getDocs(q);
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setItems(data);
    } catch (e) {
      console.log("Error loading items:", e);
    }
  };

  //Add Item Logic
  const handleAddItem = async () => {
    if (!newItemText.trim()) return;

    try {
      await addDoc(collection(db, "listItems"), {
        text: newItemText,
        listId: id, 
        createdAt: new Date(),
        isCompleted: false
      });
      setNewItemText(""); 
      loadItems(); 
    } catch (e) {
      console.error("Error adding item:", e);
    }
  };

  // Remove Item Logic
  const handleDeleteItem = async (itemId: string) => {
    try {
      await deleteDoc(doc(db, "listItems", itemId));
      loadItems(); 
    } catch (e) {
      console.error("Error deleting item:", e);
    }
  };

  return (
    <View style={styles.body}>
      
  <View style={styles.topContainer}>
  <LinearGradient
    colors={["#ff7700ff", "#ff0000ff"]}
    style={styles.topCard}
    start={{ x: 0, y: 0 }}
    end={{ x: 1, y: 1 }}
  >

    {/* 70% TOP SECTION */}
    <View style={styles.topSection}>

      {/* LEFT 50% — ICONS */}
      <View style={styles.iconsHalf}>
        <View style={styles.iconRow}>
          <Pressable 
            style={styles.iconBtn}
            onPress={() =>
              userRole === "father" || userRole === "mother"
                ? router.push("/dashBoard")
                : router.push("/ChildDash")
            }
          >
            <Image source={homeIcon} style={styles.iconImg} />
          </Pressable>

          <Pressable style={styles.iconBtn} onPress={() => router.push("/Messages")}>
            <Image source={textIcon} style={styles.iconImg} />
          </Pressable>
        </View>

        <View style={styles.iconRow}>
          <Pressable style={styles.iconBtn} onPress={() => router.push("/helpTasks")}>
            <Image source={helpIcon} style={styles.iconImg} />
          </Pressable>

          <Pressable style={styles.iconBtn} onPress={() => router.push("/lists")}>
            <Image source={listIcon} style={styles.iconImg} />
          </Pressable>
        </View>
      </View>

      {/* RIGHT 50% — TITLE */}
      <View style={styles.titleHalf}>
        <Text style={styles.textToday}>Add Items</Text>
                <Text style={styles.day}>{`List:\n${title}`}</Text>
      </View>

    </View>


    {/* 30% BOTTOM SECTION */}
    <View style={styles.bottomSection}>
      <View style={styles.bottomInputArea}>
        
        <TextInput
          style={styles.bottomInput}
          placeholder="Add item..."
          placeholderTextColor="white"
          value={newItemText}
          onChangeText={setNewItemText}
        />

        <Pressable style={styles.bottomPlusBtn} onPress={handleAddItem}>
          <Text style={styles.bottomPlusTxt}>+</Text>
        </Pressable>

      </View>
    </View>

  </LinearGradient>
</View>



      {/* List Items */}
      <ScrollView style={styles.listContainer}>
        {items.length ? (
          items.map(item => (
            <View key={item.id} style={styles.taskCard}>
              <View style={styles.left}>
                <Text style={styles.taskTitle}>• {item.text}</Text>
              </View>

              <View style={styles.right}>
                 {/* ➖ Delete Button */}
                 <Pressable
                    style={styles.deleteBtn}
                    onPress={() => handleDeleteItem(item.id)}
                  >
                    <Text style={styles.deleteTxt}>-</Text>
                  </Pressable>
              </View>
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>No items in this list yet.</Text>
        )}
      </ScrollView>

      {/* Back Button */}
      <View style={styles.footer}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>Back</Text>
        </Pressable>
      </View>

    </View>
  );
}

const styles = StyleSheet.create({

  /*GLOBAL LAYOUT */
  body: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 50,
    backgroundColor: "white",
  },

  /*TOP CARD WRAPPER*/
  topContainer: {
    width: "100%",
    height: "30%",
    justifyContent: "center",
  },

  topCard: {
    width: "99%",
    height: "90%",
    alignSelf: "center",
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "black",
    shadowOffset: { width: 0, height: 3 },
    shadowColor: "#ed775f",
    shadowOpacity: 0.5,
    shadowRadius: 5,
    elevation: 8,
    overflow: "hidden",
  },

  /*TOP SECTION (70%)*/
  topSection: {
    height: "70%",
    flexDirection: "row",
    padding: 10,
  },

  iconsHalf: {
    width: "50%",
    justifyContent: "center",
    alignItems: "center",
    borderRightWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
  },

  iconRow: {
    flexDirection: "row",
    gap: 15,
    marginBottom: 12,
  },

  iconBtn: {
    backgroundColor: "rgba(255,255,255,0.2)",
    padding: 8,
    borderRadius: 10,
  },

  iconImg: {
    width: 24,
    height: 24,
    tintColor: "white",
  },

  titleHalf: {
    width: "50%",
    justifyContent: "center",
    alignItems: "center",
  },

  textToday: {
    fontSize: 18,
    color: "white",
    fontWeight: "bold",
  },

  day: {
    fontSize: 18,
    color: "white",
    fontWeight: "bold",
  },

  /*BOTTOM SECTION (30%) */
  bottomSection: {
    height: "30%",
    justifyContent: "center",
    paddingHorizontal: 10,
    paddingBottom:15,
  },

  bottomInputArea: {
    flexDirection: "row",
    width: "100%",
    height: 50,
    alignItems: "center",
    justifyContent: "space-between",
  },

  bottomInput: {
    flex: 1,
    height: "90%",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.5)",
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.18)",
    paddingHorizontal: 12,
    color: "white",
    fontSize: 17,
  },

  bottomPlusBtn: {
    width: 55,
    height: "90%",
    marginLeft: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "white",
    backgroundColor: "rgba(255,255,255,0.25)",
    justifyContent: "center",
    alignItems: "center",
  },

  bottomPlusTxt: {
    fontSize: 30,
    color: "white",
    fontWeight: "bold",
    marginTop: -2,
  },

  /*LIST ITEMS SECTION */
  listContainer: {
    flex: 1,
    marginTop: 5,
    alignSelf: "center",
  },

  taskCard: {
    padding: 14,
    marginBottom: 10,
    borderRadius: 10,
    backgroundColor: "#fafafa",
    borderWidth: 1,
    borderColor: "#ddd",
    flexDirection: "row",
    alignItems: "center",
    width: "99%",
  },

  left: {
    width: "80%",
  },

  right: {
    width: "20%",
    alignItems: "flex-end",
  },

  taskTitle: {
    fontSize: 16,
    fontWeight: "600",
  },

  emptyText: {
    marginTop: 20,
    textAlign: "center",
    color: "#777",
    fontSize: 16,
  },

  /*DELETE BUTTON */
  deleteBtn: {
    width: 40,
    height: 40,
    borderWidth: 1,
    borderColor: "#b00020",
    borderRadius: 20,
    backgroundColor: "coral",
    justifyContent: "center",
    alignItems: "center",
  },

  deleteTxt: {
    fontSize: 20,
    color: "white",
    fontWeight: "bold",
    lineHeight: 22,
  },

  /* FOOTER  */
  footer: {
    paddingVertical: 20,
    alignItems: "center",
    paddingBottom:60,
  },

  backButton: {
    paddingHorizontal: 25,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "black",
  },

  backButtonText: {
    fontSize: 16,
    fontWeight: "600",
  },
});
