import DateTimePicker from "@react-native-community/datetimepicker";

import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { useContext, useEffect, useState } from "react";
import {
  FlatList,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Context } from "../../context/AppContext";
import { db } from "../../firebaseConfig";

type ChoreType = {
  id: string;
  title: string;
  description?: string;
  assignedTo?: string;
  points?: number;
  status?: string;
  dueDate?: any;
};

export default function SetChores() {
  const [newChore, setNewChore] = useState("");

  const [chores, setChores] = useState<ChoreType[]>([]);
  const { familyId, memberId, userRole } = useContext(Context);

  const homeIcon = require("../../assets/home.png");
  const textIcon = require("../../assets/chat.png");
  const helpIcon = require("../../assets/help.png");
  const listIcon = require("../../assets/files.png");

  // Helper normalise names 
  const formatName = (raw: string): string => {
    const trimmed = raw.trim();
    if (!trimmed) return "";
    return trimmed.charAt(0).toUpperCase() + trimmed.slice(1).toLowerCase();
  };

  // Modal for creating chore 
  const [modalVisible, setModalVisible] = useState(false);
  const [formTitle, setFormTitle] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formAssignedTo, setFormAssignedTo] = useState("");
  const [formPoints, setFormPoints] = useState("");
  const [dueDate, setDueDate] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);

  // LISTENER FOR CHORES
  useEffect(() => {
    if (!familyId) {
      setChores([]);
      return;
    }

    const q = query(
      collection(db, "chores"),
      where("familyId", "==", familyId)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const fetched: ChoreType[] = snapshot.docs.map((d) => {
          const data = d.data() as any;
          return {
            id: d.id,
            title: data.title,
            description: data.description,
            assignedTo: data.assignedTo,
            points: data.points,
            status: data.status,
            dueDate: data.dueDate,
          };
        });

        setChores(fetched);
      },
      (err) => {
        console.log("Error listening to chores:", err);
        setChores([]);
      }
    );

    // cleanup
    return () => unsubscribe();
  }, [familyId]);

  // Delete chore
  const deleteChore = async (id: string) => {
    try {
      await deleteDoc(doc(db, "chores", id));
     
    } catch (err) {
      console.log("Delete chore error:", err);
    }
  };

  // Approve completed chore
  const approveChore = async (chore: ChoreType) => {
    try {
      if (!familyId) return;

      const assignee = (chore.assignedTo || "").trim();
      const chorePoints = chore.points ?? 0;

      if (assignee && chorePoints > 0) {
        const membersRef = collection(db, `families/${familyId}/members`);

        // Try AKA first, then firstName
        let snap = await getDocs(
          query(membersRef, where("aka", "==", assignee))
        );

        if (snap.empty) {
          snap = await getDocs(
            query(membersRef, where("firstName", "==", assignee))
          );
        }

        if (!snap.empty) {
          const childDoc = snap.docs[0];
          const data = childDoc.data() as any;
          const currentPoints = data.points || 0;

          await updateDoc(childDoc.ref, {
            points: currentPoints + chorePoints,
          });
          alert(chore.assignedTo+" Completed the chore and points has been assigned")
        } else {
          console.log("No member found for assignee:", assignee);
        }
      }

      // Remove chore after approving
      await deleteDoc(doc(db, "chores", chore.id));
     
    } catch (err) {
      console.log("Approve chore error:", err);
    }
  };

  //  Open modal from + button 
  const openCreateModal = () => {
    if (!newChore.trim()) {
      alert("Please enter a chore name first.");
      return;
    }

    setFormTitle(newChore.trim());
    setFormDescription("");
    setFormAssignedTo("");
    setFormPoints("");
    setDueDate(null);
    setModalVisible(true);
  };

  // Save chore from modal
  const handleSaveChore = async () => {
    if (!formTitle.trim()) {
      alert("Chore needs a title.");
      return;
    }
    if (!familyId || !memberId) {
      alert("Missing family or member information.");
      return;
    }
    if (!dueDate) {
      alert("Please set a due date & time.");
      return;
    }

    const pointsNum = formPoints ? Number(formPoints) || 0 : 0;
    const formattedAssignee = formatName(formAssignedTo); 

    try {
      await addDoc(collection(db, "chores"), {
        familyId,
        title: formTitle.trim(),
        description: formDescription.trim(),
        assignedTo: formattedAssignee, 
        points: pointsNum,
        status: "pending", 
        dueDate,
        createdAt: serverTimestamp(),
        createdBy: memberId,
        completedAt: null,
        approvedBy: "",
      });

      setModalVisible(false);
      setNewChore("");
     
    } catch (err) {
      console.log("Error creating chore:", err);
      alert("There was a problem saving the chore.");
    }
  };

  return (
    <View style={styles.body}>
      {/* TOP CARD */}
      <View style={styles.topContainer}>
        <LinearGradient
          colors={["#4facfe", "#00f2fe"]}
          style={styles.topCard}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          {/* TOP 70% */}
          <View style={styles.topSection}>
            {/* ICON GRID (LEFT) */}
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
              <Text style={styles.title}>Set Chores</Text>
              <Text style={styles.subtitle}>Create chores for your kids</Text>
            </View>
          </View>

          {/* BOTTOM 30% - INPUT */}
          <View style={styles.bottomSection}>
            <View style={styles.bottomInputArea}>
              <TextInput
                style={styles.bottomInput}
                placeholder="Enter new chore name..."
                value={newChore}
                onChangeText={setNewChore}
                placeholderTextColor="white"
              />
              <Pressable style={styles.bottomPlusBtn} onPress={openCreateModal}>
                <Text style={styles.bottomPlusTxt}>+</Text>
              </Pressable>
            </View>
          </View>
        </LinearGradient>
      </View>

      {/* LIST OF CHORES */}
      <FlatList
        data={chores}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          const due =
            item.dueDate && item.dueDate.toDate
              ? item.dueDate
                  .toDate()
                  .toLocaleString([], {
                    day: "2-digit",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  })
              : "No due date";

          const isCompleted = item.status === "completed";

          return (
            <View style={styles.choreBox}>
              <View style={styles.choreLeft}>
                <Text style={styles.choreTitle}>{item.title}</Text>
                {item.description ? (
                  <Text style={styles.choreDesc}>{item.description}</Text>
                ) : null}
                <Text style={styles.choreMeta}>
                  Assigned to: {item.assignedTo || "—"}
                </Text>
                <Text style={styles.choreMeta}>Due: {due}</Text>
                <Text style={styles.choreMeta}>
                  Status: {item.status || "pending"}
                </Text>
                {typeof item.points === "number" && (
                  <Text style={styles.choreMeta}>Points: {item.points}</Text>
                )}
              </View>

              <View style={styles.choreRight}>
                {isCompleted ? (
                  <>
                    <Pressable
                      style={styles.completeBtn}
                      onPress={() => approveChore(item)}
                    >
                      <Text style={styles.btnTxt}>Done</Text>
                    </Pressable>

                    <Pressable
                      style={styles.cancelBtn}
                      onPress={() => deleteChore(item.id)}
                    >
                      <Text style={styles.btnTxt}>Cancel</Text>
                    </Pressable>
                  </>
                ) : (
                  <>
                    <Text style={styles.pendingLabel}>Waiting</Text>
                    <Pressable
                      style={styles.cancelBtn}
                      onPress={() => deleteChore(item.id)}
                    >
                      <Text style={styles.btnTxt}>Cancel</Text>
                    </Pressable>
                  </>
                )}
              </View>
            </View>
          );
        }}
        ListEmptyComponent={
          <Text style={{ marginTop: 20, color: "#777",paddingLeft:0,textAlign:'center',height:40,borderWidth:1,borderColor:'black',paddingTop:10 }}>
            No chores added yet.
          </Text>
        }
      />

      {/* BACK */}
      <View style={styles.footer}>
        <Pressable
          style={styles.backButton}
          onPress={() => router.push("/dashBoard")}
        >
          <Text style={styles.backButtonText}>Back</Text>
        </Pressable>
      </View>

      {/* CREATE CHORE MODAL */}
      <Modal
        transparent
        visible={modalVisible}
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Create Chore</Text>

            <TextInput
              style={styles.modalInput}
              placeholder="Title"
              value={formTitle}
              onChangeText={setFormTitle}
            />

            <TextInput
              style={styles.modalInput}
              placeholder="Description"
              value={formDescription}
              onChangeText={setFormDescription}
              placeholderTextColor="#d1d1d1ff"
            />

            <TextInput
              style={styles.modalInput}
              placeholder="Assign to (name)"
              value={formAssignedTo}
              onChangeText={setFormAssignedTo}
              placeholderTextColor="#d1d1d1ff"
              autoCapitalize="words"
            />

            <TextInput
              style={styles.modalInput}
              placeholder="Points (optional)"
              keyboardType="numeric"
              value={formPoints}
              onChangeText={setFormPoints}
              placeholderTextColor="#d1d1d1ff"
            />

            <Pressable
              style={styles.dateBtn}
              onPress={() => setShowDatePicker(true)}
            >
              <Text style={styles.dateBtnTxt}>
                {dueDate
                  ? dueDate.toLocaleString([], {
                      day: "2-digit",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : "Set due date & time"}
              </Text>
            </Pressable>

            {showDatePicker && (
              <DateTimePicker
                value={dueDate || new Date()}
                mode="datetime"
                onChange={(e, v) => {
                  setShowDatePicker(false);
                  if (v) setDueDate(v);
                }}
              />
            )}

            <View style={styles.modalButtonsRow}>
              <Pressable
                style={[styles.modalBtn, { backgroundColor: "#4caf50" }]}
                onPress={handleSaveChore}
              >
                <Text style={styles.modalBtnTxt}>Save</Text>
              </Pressable>

              <Pressable
                style={[styles.modalBtn, { backgroundColor: "#ccc" }]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.modalBtnTxt}>Cancel</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  body: {
    flex: 1,
    backgroundColor: "white",
    paddingHorizontal: 16,
    paddingTop: 55,
  },

  /* TOP CARD */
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

  title: {
    fontSize: 20,
    color: "white",
    fontWeight: "bold",
  },

  subtitle: {
    fontSize: 15,
    color: "white",
    textAlign: "center",
  },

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

  /* CHORE LIST */
  choreBox: {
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
    alignItems: "flex-start",
  },

  choreLeft: {
    width: "65%",
  },

  choreRight: {
    width: "35%",
    alignItems: "flex-end",
    gap: 8,
  },

  choreTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 2,
  },

  choreDesc: {
    fontSize: 14,
    color: "#555",
    marginBottom: 4,
  },

  choreMeta: {
    fontSize: 12,
    color: "#777",
  },

  pendingLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#ffb300",
    paddingRight: 10,
    width: "100%",
    textAlign: "center",
  },

  completeBtn: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#2e7d32",
    borderRadius: 10,
    backgroundColor: "#66bb6a",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 6,
  },

  cancelBtn: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#b00020",
    borderRadius: 10,
    backgroundColor: "#ef5350",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 6,
  },

  btnTxt: {
    color: "white",
    fontWeight: "600",
  },

  /* FOOTER */
  footer: {
    paddingVertical: 20,
    alignItems: "center",
  },

  backButton: {
    paddingHorizontal: 25,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "black",
    marginBottom:50,
  },

  backButtonText: {
    fontSize: 16,
    fontWeight: "600",
  },

  /* MODAL */
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },

  modalContainer: {
    width: "85%",
    backgroundColor: "white",
    borderRadius: 15,
    padding: 20,
  },

  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 12,
  },

  modalInput: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 8,
    marginBottom: 8,
  },

  dateBtn: {
    borderWidth: 1,
    borderColor: "#000000ff",
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 8,
    marginBottom: 10,
  },

  dateBtnTxt: {
    fontSize: 14,
    color: "#333",
  },

  modalButtonsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },

  modalBtn: {
    flex: 1,
    marginHorizontal: 4,
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: "center",
  },

  modalBtnTxt: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
});
