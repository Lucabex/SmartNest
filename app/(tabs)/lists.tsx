import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { addDoc, collection, deleteDoc, doc, getDocs, query, where } from "firebase/firestore";

import { useContext, useEffect, useState } from "react";
import { FlatList, Image, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Context } from "../../context/AppContext";
import { db } from "../../firebaseConfig";

export default function ListPage() {
  const [newList, setNewList] = useState("");

  type ListType = {
    id: string;
    title: string;
    createdAt?: any;
  };

  const [lists, setLists] = useState<ListType[]>([]);
  const { familyId, memberId, userRole } = useContext(Context);

  const homeIcon = require("../../assets/home.png");
  const textIcon = require("../../assets/chat.png");
  const helpIcon = require("../../assets/help.png");
  const listIcon = require("../../assets/files.png");

  const loadLists = async () => {
    if (!familyId) return;

    const q = query(
      collection(db, "lists"),
      where("familyId", "==", familyId)
    );

    const snapshot = await getDocs(q);

    const fetched: ListType[] = snapshot.docs.map((doc) => ({
      id: doc.id,
      title: doc.data().title,
      createdAt: doc.data().createdAt
    }));

    setLists(fetched);
  };
  const deleteList = async (listId: string) => {
  try {
    await deleteDoc(doc(db, "lists", listId));
    loadLists();
  } catch (e) {
    console.log("Error deleting list:", e);
  }
};


  const addList = async () => {
    if (!newList.trim()) return;

    await addDoc(collection(db, "lists"), {
      title: newList,
      createdBy: memberId,
      familyId: familyId,
      createdAt: new Date(),
      
    });

    setNewList("");
    loadLists();
  };

  useEffect(() => {
    loadLists();
  }, [familyId]);

  return (
    <View style={styles.body}>

      {/* TOP CARD */}
      <View style={styles.topContainer}>
        <LinearGradient
          colors={["#e43f3fff", "#ac08b5ff"]}
          style={styles.topCard}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >

          {/* 70% section */}
          <View style={styles.topSection}>

            {/* LEFT ICONS */}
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

                <Pressable
                  style={styles.iconBtn}
                  onPress={() => router.push("/Messages")}
                >
                  <Image source={textIcon} style={styles.iconImg} />
                </Pressable>
              </View>

              <View style={styles.iconRow}>
                <Pressable
                  style={styles.iconBtn}
                  onPress={() => router.push("/helpTasks")}
                >
                  <Image source={helpIcon} style={styles.iconImg} />
                </Pressable>

                <Pressable
                  style={styles.iconBtn}
                  onPress={() => router.push("/lists")}
                >
                  <Image source={listIcon} style={styles.iconImg} />
                </Pressable>
              </View>
            </View>

            {/* RIGHT TITLE */}
            <View style={styles.titleHalf}>
              <Text style={styles.textToday}>Your Lists</Text>
              <Text style={styles.day}>Create and Manage</Text>
            </View>

          </View>

          {/* 30% new list input */}
          <View style={styles.bottomSection}>
            <View style={styles.bottomInputArea}>
              <TextInput
                style={styles.bottomInput}
                placeholder="Enter list name..."
                value={newList}
                onChangeText={setNewList}
                placeholderTextColor="white"
              />
              <Pressable style={styles.bottomPlusBtn} onPress={addList}>
                <Text style={styles.bottomPlusTxt}>+</Text>
              </Pressable>
            </View>
          </View>

        </LinearGradient>
      </View>

    <FlatList
  data={lists}
  keyExtractor={(item) => item.id}
  renderItem={({ item }) => (
    <View style={styles.listBox}>
      {/* Left side: List title */}
      <Pressable
        style={{ flex: 1 }}
        onPress={() =>
          router.push({
            pathname: "/(tabs)/oneList",
            params: { id: item.id, title: item.title }
          })
        }
      >
        <Text style={styles.listTitle}>{item.title}</Text>
      </Pressable>

      {/* Right side: Delete button */}
      <Pressable
        onPress={() => deleteList(item.id)}
        style={styles.deleteBtn}
      >
        <Text style={styles.deleteTxt}>Cancel</Text>
      </Pressable>
    </View>
  )}
  ListEmptyComponent={
    
    <Text style={{ marginTop: 20, color: "#777",textAlign:'center',height:40,borderWidth:1,borderColor:'black',paddingTop:10 }}>
      No lists found for this family.
    </Text>
  }
/>



      {/* BACK BUTTON */}
      <View style={styles.footer}>
        <Pressable
          style={styles.backButton}
          onPress={() => router.push("/dashBoard")}
        >
          <Text style={styles.backButtonText}>Back</Text>
        </Pressable>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({

  /* GLOBAL LAYOUT */
  body: {
    flex: 1,
    backgroundColor: "white",
    paddingHorizontal: 16,
    paddingTop: 55,
  },

  /* TOP CARD CONTAINER */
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

  /* TOP SECTION (70%)*/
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
    textAlign: "center",
  },

  /*BOTTOM SECTION (30%)*/
  bottomSection: {
    height: "30%",
    justifyContent: "center",
    paddingHorizontal: 10,
    paddingBottom: 15,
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

  /*LIST DISPLAY*/
  listBox: {
  padding: 15,
  marginBottom: 10,
  borderRadius: 10,
  backgroundColor: "#fafafa",
  borderWidth: 1,
  borderColor: "#ddd",
  width: "99%",
  alignSelf: "center",
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
},


  listTitle: {
    fontSize: 18,
    fontWeight: "600",
  },

  /*FOOTER (BACK BUTTON)*/
  footer: {
    paddingVertical: 20,
    alignItems: "center",
    paddingBottom:75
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


  deleteBtn: {
  width: 70,
  height: 40,
  borderWidth: 1,
  borderColor: "#b00020",
  borderRadius: 20,
  backgroundColor: "coral",
  justifyContent: "center",
  alignItems: "center",
  
 
},

deleteTxt: {
color:'white',


},


});
