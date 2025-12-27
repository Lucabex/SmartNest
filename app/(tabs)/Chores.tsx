import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { collection, doc, onSnapshot, query, serverTimestamp, updateDoc, where } from "firebase/firestore";
import { useContext, useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Image, Pressable, StyleSheet, Text, View, } from "react-native";
import { Context } from "../../context/AppContext";
import { db } from "../../firebaseConfig";


//create a chore type
type ChoreType = {
  id: string;
  title: string;
  description?: string;
  assignedTo?: string;
  points?: number;
  status?: string;
  dueDate?: any; 
};

export default function ChildChores() {
  const [chores, setChores] = useState<ChoreType[]>([]);
  const [loading, setLoading] = useState(true);
  const { familyId, userRole, userName, useraka, memberId } = useContext(Context);
  const [starPoints, setStarPoints] = useState(0);

  // icons 
  const homeIcon = require("../../assets/home.png");
  const textIcon = require("../../assets/chat.png");
  const helpIcon = require("../../assets/help.png");
  const listIcon = require("../../assets/files.png");

  //CHORES LISTENER FOR REAL TIME UPDATE
  useEffect(() => {
    if (!familyId) {
      setChores([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    const cleanName = (userName || "").trim();
    const cleanAka = (useraka || "").trim();

    let qBase;

    if (cleanName && cleanAka && cleanName !== cleanAka) {
     
      qBase = query(
        collection(db, "chores"),
        where("familyId", "==", familyId),
        where("assignedTo", "in", [cleanName, cleanAka])
      );
    } else {
  
      qBase = query(
        collection(db, "chores"),
        where("familyId", "==", familyId),
        where("assignedTo", "==", cleanName || cleanAka)
      );
    }

    const unsubscribe = onSnapshot(
      qBase,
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
        setLoading(false);
      },
      (error) => {
        console.log("Error loading child chores:", error);
        setChores([]);
        setLoading(false);
      }
    );

    // stop listening 
    return () => unsubscribe();
  }, [familyId, userName, useraka]);

  //  REAL-TIME STARS LISTENER 
  useEffect(() => {
    if (!familyId || !memberId) {
      setStarPoints(0);
      return;
    }

    const memberRef = doc(db, `families/${familyId}/members/${memberId}`);

    const unsubscribe = onSnapshot(
      memberRef,
      (snap) => {
        const data = snap.data() as any | undefined;
        const current = (data?.points as number) ?? 0;
        setStarPoints(current);
      },
      (err) => {
        console.log("Error loading star points:", err);
        setStarPoints(0);
      }
    );

    return () => unsubscribe();
  }, [familyId, memberId]);

  const totalChores = chores.length;


  const childMarkDone = async (id: string) => {
    try {
      await updateDoc(doc(db, "chores", id), {
        status: "completed",
        childCompletedAt: serverTimestamp(),
      });

    } catch (err) {
      console.log("Child mark done error:", err);
    }
  };

  const renderChore = ({ item }: { item: ChoreType }) => {
    const isCompleted = item.status === "completed";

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

    return (
      <View style={[styles.choreBox, isCompleted && styles.choreBoxDone]}>
        <View style={styles.choreLeft}>
          <Text
            style={[
              styles.choreTitle,
              isCompleted && styles.choreTitleDone,
            ]}
          >
            {item.title}
          </Text>
          {item.description ? (
            <Text style={styles.choreDesc}>{item.description}</Text>
          ) : null}
          <Text style={styles.choreMeta}>Due: {due}</Text>
          {typeof item.points === "number" && (
            <Text style={styles.choreMeta}>Points: {item.points}</Text>
          )}
        </View>

        <View style={styles.choreRight}>
          {isCompleted ? (
            <Text style={styles.statusLabel}>Waiting for points</Text>
          ) : (
            <Pressable
              style={styles.childDoneBtn}
              onPress={() => childMarkDone(item.id)}
            >
              <Text style={styles.childDoneText}>Done</Text>
            </Pressable>
          )}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.body}>
      {/* TOP CARD  */}
      <View style={styles.topContainer}>
        <LinearGradient
          colors={["#47d275ff", "#31d1b4ff"]} 
          style={styles.topCard}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
        
          <View style={styles.topSection}>
            {/* ICON GRID */}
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
                  onPress={() => router.push("/ChildChores")}
                >
                  <Image source={listIcon} style={styles.iconImg} />
                </Pressable>
              </View>
            </View>

            {/* TEXT SIDE */}
            <View style={styles.titleHalf}>
              <Text style={styles.title}>Your Chores</Text>
              <Text style={styles.subtitle}>
                Hi {userName || useraka || "there"}
              </Text>

              {loading ? (
                <View style={{ marginTop: 8 }}>
                  <ActivityIndicator color="white" />
                  <Text style={styles.smallText}>Loading your chores…</Text>
                </View>
              ) : (
                <Text style={styles.smallText}>
                  We found {totalChores} chore
                  {totalChores === 1 ? "" : "s"} assigned to you.
                </Text>
              )}
            </View>
          </View>

          {/* 30%: summary text with stars */}
          <View style={styles.bottomSection}>
            {loading ? (
              <Text style={styles.bottomText}>Checking your chores…</Text>
            ) : (
              <Text style={styles.bottomText}>
                You have{" "}
                <Text style={styles.bottomNumber}>{totalChores}</Text> chores{"  "}
                <Text style={styles.bottomStars}>★ {starPoints}</Text>
              </Text>
            )}
          </View>
        </LinearGradient>
      </View>

      {/* FLATLIST OF CHORES FOR THIS CHILD */}
      <View style={styles.listContainer}>
        {loading ? (
          <ActivityIndicator size="large" />
        ) : totalChores === 0 ? (
          <Text style={styles.emptyText}>
            No chores assigned yet. Enjoy this moment 😄
          </Text>
        ) : (
          <FlatList
            data={chores}
            keyExtractor={(item) => item.id}
            renderItem={renderChore}
            contentContainerStyle={{ paddingBottom: 20 }}
          />
        )}
      </View>

      {/* BACK BUTTON */}
      <View style={styles.footer}>
        <Pressable
          style={styles.backButton}
          onPress={() =>
            userRole === "father" || userRole === "mother"
              ? router.push("/dashBoard")
              : router.push("/ChildDash")
          }
        >
          <Text style={styles.backButtonText}>Back</Text>
        </Pressable>
      </View>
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
    shadowColor: "#3fbf90",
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
    marginTop: 4,
  },

  smallText: {
    fontSize: 14,
    color: "rgba(255,255,255,0.9)",
    marginTop: 6,
    textAlign: "center",
  },

  bottomSection: {
    height: "30%",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingBottom: 15,
  },

  bottomText: {
    fontSize: 18,
    color: "white",
    fontWeight: "bold",
    textAlign: "center",
  },

  bottomNumber: {
    color: "#003f2f",
    fontWeight: "900",
  },

  bottomStars: {
    color: "#ffd700", 
    fontWeight: "900",
  },

  /* LIST AREA */
  listContainer: {
    flex: 1,
    marginTop: 16,
  },

  emptyText: {
    marginTop: 20,
    textAlign: "center",
    color: "#777",
    fontSize: 16,
  },

  choreBox: {
    padding: 15,
    marginBottom: 10,
    borderRadius: 10,
    backgroundColor: "#fafafa",
    borderWidth: 1,
    borderColor: "#ddd",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    width: "99%",
    alignSelf: "center",
  },

  choreBoxDone: {
    opacity: 0.6,
  },

  choreLeft: {
    width: "70%",
  },

  choreRight: {
    width: "30%",
    alignItems: "flex-end",
    justifyContent: "center",
  },

  choreTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 2,
  },

  choreTitleDone: {
    textDecorationLine: "line-through",
    color: "#999",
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

  statusLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: "#47d275ff",
  },

  childDoneBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#2e7d32",
    backgroundColor: "#66bb6a",
  },

  childDoneText: {
    color: "white",
    fontWeight: "700",
  },

  /* FOOTER */
  footer: {
    paddingVertical: 12,
    alignItems: "center",
  },

  backButton: {
    paddingHorizontal: 25,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "black",
    marginBottom: 30,
  },

  backButtonText: {
    fontSize: 16,
    fontWeight: "600",
  },
});
