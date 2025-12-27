import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
} from "firebase/firestore";
import { useCallback, useContext, useEffect, useState } from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Context } from "../../context/AppContext";
import { db } from "../../firebaseConfig";

export default function ChildDashboard() {
  const router = useRouter();
  const { userName,userRole,familyCode,useraka,familyId,memberId} = useContext(Context);
  const [todoCount, setTodoCount] = useState(0);
  const [starPoints, setStarPoints] = useState(0);

  //load chores count 
  const loadChoreCount = useCallback(async () => {
    //if no family id
    if (!familyId) {
      setTodoCount(0);
      return;
    }

    try {
      //prepare name and aka to be saved in the db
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

      const snap = await getDocs(qBase);

      let count = 0;
      snap.forEach((d) => {
        const data = d.data();
        if (data.status !== "completed") count++;
      });

      setTodoCount(count);
    } catch (err) {
      console.log("Error loading chore count:", err);
      setTodoCount(0);
    }
  }, [familyId, userName, useraka]);

  //Load star points
  const loadStars = useCallback(async () => {
    if (!familyId || !memberId) {
      setStarPoints(0);
      return;
    }

    try {
      const memberRef = doc(db, `families/${familyId}/members/${memberId}`);
      const snap = await getDoc(memberRef);

      const data = snap.data();
      const current = (data?.points as number) ?? 0;
      setStarPoints(current);
    } catch (err) {
      console.log("Error loading star points:", err);
      setStarPoints(0);
    }
  }, [familyId, memberId]);

  useEffect(() => {
    loadChoreCount();
    loadStars();
  }, [loadChoreCount, loadStars]);

  useFocusEffect(
    useCallback(() => {
      loadChoreCount();
      loadStars();
    }, [loadChoreCount, loadStars])
  );

  return (
    <View style={style.body}>
      {/*TOP CARD*/}
      <View style={style.topContainer}>
        <LinearGradient
          colors={["#38BDF8", "#A855F7"]} 
          style={style.topCard}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={style.topRow}>
            {/* LEFT: picture*/}
            <TouchableOpacity
              style={style.photoSection}
              onPress={() => router.push("/Account")} 
            >
              <Image
                source={{ uri: "https://placekitten.com/120/120" }}
                style={style.profilePic}
                
              />
           
            </TouchableOpacity>

            {/* MIDDLE: user info */}
            <View style={style.infoSection}>
              <Text style={style.userName}>{userName}</Text>
              <Text style={style.userRole}>{userRole}</Text>
              <Text style={style.userRole}>Family Code: {familyCode}</Text>

              <View style={style.infoBadgesRow}>
                <Text style={style.infoBadge}>
                  🧹 {todoCount} chores to do
                </Text>
                <Text style={style.infoBadge}>
                  ⭐ {starPoints} stars
                </Text>
              </View>
            </View>

            {/* RIGHT: icons column (messages / settings / account / logout) */}
            <View style={style.iconsColumn}>
              <TouchableOpacity
                style={style.iconSingle}
                onPress={() => router.push("/Messages")}
              >
                <Ionicons
                  name="chatbubble-ellipses-outline"
                  size={28}
                  color="white"
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={style.iconSingle}
                onPress={() => router.push("/Settings")}
              >
                <Ionicons name="settings-outline" size={26} color="white" />
              </TouchableOpacity>

              <TouchableOpacity
                style={style.iconSingle}
                onPress={() => router.push("/Account")}
              >
                <Ionicons
                  name="person-circle-outline"
                  size={28}
                  color="white"
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={style.iconSingle}
                onPress={() => router.replace("/")}
              >
                <Ionicons name="log-out-outline" size={26} color="white" />
              </TouchableOpacity>
            </View>
          </View>
        </LinearGradient>
      </View>

      {/*CARDS AREA*/}
      <View style={style.cardBox}>
        {/* My Chores */}
        <TouchableOpacity
          style={style.cardClick}
          onPress={() => router.push("/Chores")}
        >
          <LinearGradient
            colors={["#34D399", "#10B981"]}
            style={style.card}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={style.cardContent}>
              <Ionicons
                name="checkmark-done-circle"
                size={40}
                color="white"
              />
              <View>
                <Text style={style.cardTitle}>My Chores</Text>
                <Text style={style.cardSubtitle}>{todoCount} to do</Text>
              </View>
            </View>
          </LinearGradient>
        </TouchableOpacity>

        {/* Shop */}
        <TouchableOpacity style={style.cardClick}>
          <LinearGradient
            colors={["#FACC15", "#FB923C"]}
            style={style.card}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={style.cardContent}>
              <Ionicons name="star" size={40} color="white" />
              <View>
                <Text style={style.cardTitle}>Stars Shop</Text>
                <Text style={style.cardSubtitle}>{starPoints} earned</Text>
              </View>
            </View>
          </LinearGradient>
        </TouchableOpacity>

        {/* My Day */}
        <TouchableOpacity style={style.cardClick}>
          <LinearGradient
            colors={["#38BDF8", "#A855F7"]}
            style={style.card}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={style.cardContent}>
              <Ionicons name="sunny-outline" size={40} color="white" />
              <View>
                <Text style={style.cardTitle}>My Day</Text>
                <Text style={style.cardSubtitle}>1 event today</Text>
              </View>
            </View>
          </LinearGradient>
        </TouchableOpacity>

        {/* Avatar */}
        <TouchableOpacity style={style.cardClick}>
          <LinearGradient
            colors={["#FB7185", "#F97316"]}
            style={style.card}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={style.cardContent}>
              <Ionicons
                name="color-palette-outline"
                size={40}
                color="white"
              />
              <View>
                <Text style={style.cardTitle}>My Avatar</Text>
                <Text style={style.cardSubtitle}>Edit & stickers</Text>
              </View>
            </View>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const style = StyleSheet.create({
  body: {
    flex: 1,
    backgroundColor: "#F3F4FF",
    paddingHorizontal: 16,
    paddingTop: 20,
    marginTop:35,
  },

  /*TOP CARD CONTAINER*/
  topContainer: {
    width: "100%",
    height: "28%",
    justifyContent: "center",
  },

  topCard: {
    width: "99%",
    height: "100%",
    alignSelf: "center",
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "black",
    shadowOffset: { width: 0, height: 3 },
    shadowColor: "#3b82f6",
    shadowOpacity: 0.4,
    shadowRadius: 5,
    elevation: 8,
    overflow: "hidden",
  },

  topRow: {
    flex: 1,
    flexDirection: "row",
    padding: 10,
    alignItems: "center",
  },

  /* LEFT: photo section */
  photoSection: {
    width: "28%",
    alignItems: "center",
    justifyContent: "center",
  },

  profilePic: {
    width: 86,
    height: 86,
    borderRadius: 43,
    borderWidth: 3,
    borderColor: "rgba(255,255,255,0.9)",
    marginBottom: 6,
  },

  addPhotoText: {
    fontSize: 12,
    color: "white",
    fontWeight: "500",
  },

  /* MIDDLE: info section */
  infoSection: {
    width: "47%",
    justifyContent: "center",
    paddingHorizontal: 6,
    paddingLeft:20
  },

  userName: {
    fontSize: 20,
    fontWeight: "700",
    color: "white",
  },

  userRole: {
    fontSize: 14,
    color: "#E5E7EB",
  },

  infoBadgesRow: {
    marginTop: 8,
  },

  infoBadge: {
    fontSize: 12,
    color: "white",
  },

  /* RIGHT: icons column */
  iconsColumn: {
    width: "25%",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },

  iconSingle: {
    paddingVertical: 2,
  },

  /*CARDS AREA */
  cardBox: {
    marginTop: 25,
    width: "100%",
    height: "60%",
    justifyContent: "space-around",
    gap: 20,
  },

  cardClick: {
    width: "100%",
    alignItems: "center",
  },

  card: {
    width: "90%",
    height: 110,
    borderRadius: 18,
    padding: 18,
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.7)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
  },

  cardContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },

  cardTitle: {
    fontSize: 22,
    color: "white",
    fontWeight: "700",
  },

  cardSubtitle: {
    fontSize: 16,
    color: "white",
  },
});
