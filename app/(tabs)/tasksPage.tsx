import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { collection, deleteDoc, doc, getDocs, query, Timestamp, where } from "firebase/firestore";
import { useContext, useEffect, useState } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { Context } from "../../context/AppContext";
import { db } from "../../firebaseConfig";


export default function TasksPage() {
  const { date } = useLocalSearchParams<{ date?: string }>();
  const [tasks, setTasks] = useState<any[]>([]);
  const router = useRouter();
  
  // Icons
  const helpIcon = require("../../assets/help.png");
  const textIcon = require("../../assets/chat.png");
  const listIcon = require("../../assets/files.png");
  const homeIcon = require("../../assets/home.png");
  
  // Get Context
  const { userRole, familyId,memberId } = useContext(Context);

  useEffect(() => {
  if (!familyId) return;       
  if (!date) return;           
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return;

  loadTasksForDay(date);
}, [date, familyId]);


  const loadTasksForDay = async (isoDate: string) => {
  const start = Timestamp.fromDate(new Date(`${isoDate}T00:00:00`));
  const end   = Timestamp.fromDate(new Date(`${isoDate}T23:59:59`));

  const q = query(
    collection(db, "tasks"),
    where("familyId", "==", familyId),   // optional but recommended
    where("date", ">=", start),
    where("date", "<=", end),
    where("assignedTo","==",memberId)
  );

  const snap = await getDocs(q);
  const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
  setTasks(data);
};

 
  return (
    <View style={styles.body}>
      
     {/* TOP CARD */}
<View style={styles.topContainer}>
  <LinearGradient
    colors={["#FF9966", "#FF5E62"]}
    style={styles.topCard}
    start={{ x: 0, y: 0 }}
    end={{ x: 1, y: 1 }}
  >

    {/* 70% SECTION — Icons + Title */}
    <View style={styles.topSection}>

      {/* LEFT HALF — Icons */}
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

      {/* RIGHT HALF — Title */}
      <View style={styles.titleHalf}>
        <Text style={styles.textToday}>Tasks for:</Text>
        <Text style={styles.day}>{date}</Text>
      </View>

    </View>

    {/* 30% SECTION — Info Bar */}
    <View style={styles.bottomSection}>
      <View style={styles.infoBar}>
        <Text style={styles.infoBarText}>
          {tasks.length} Tasks For Today
        </Text>
      </View>
    </View>

  </LinearGradient>
</View>


      {/* Tasks List */}
      <View style={styles.listContainer}>
        {tasks.length ? (
          tasks.map(t => (
            <View key={t.id} style={styles.taskCard}>
              <View style={styles.left}>
                <Text style={styles.taskTitle}>📝 {t.taskName}</Text>
                <Text style={styles.taskDesc}>{t.taskDesc}</Text>
                <Text style={styles.taskTime}>
                  {t.date?.toDate ? t.date.toDate().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : ""}
                </Text>
              </View>

              <View style={styles.right}>
                 <Pressable
                    style={styles.completeBtn}
                    onPress={async () => {
                      try {
                        await deleteDoc(doc(db, "tasks", t.id));
                        loadTasksForDay(date as string);
                        alert('Task completed.')
                      } catch (error) {
                        console.log("Error deleting task:", error);
                      }
                    }}
                  >
                    <Text style={styles.doneTxt}>Done</Text>
                  </Pressable>
                  
                 <Pressable style={styles.completeBtn2}>
                    <Text style={styles.doneTxt}>Help</Text>
                 </Pressable>
              </View>
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>No tasks for your family this day.</Text>
        )}
      </View>

      {/* Back Button */}
      <View style={styles.footer}>
        <Pressable style={styles.backButton} onPress={() => router.push("/weekly")}>
          <Text style={styles.backButtonText}>Back</Text>
        </Pressable>
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  body: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 50,
    backgroundColor: "white",
  },
  header: {
    paddingVertical: 14,
    marginBottom: 10,
    borderRadius: 10,
    backgroundColor: "#f3f3f3",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ddd",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
  },
  listContainer: {
    flex: 1,
    gap: 15,
    marginTop: 5,
  },
  taskCard: {
    padding: 14,
    borderRadius: 10,
    backgroundColor: "#fafafa",
    borderWidth: 1,
    borderColor: "#ddd",
    flexDirection:'row',
  },
  left:{
    width:'65%',
  },
  right:{
    width:'35%',
    flexDirection:'row',
    gap:5,
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },
  taskDesc: {
    fontSize: 14,
    color: "#555",
    marginBottom: 6,
  },
  taskTime: {
    fontSize: 12,
    color: "#777",
  },
  emptyText: {
    marginTop: 20,
    color: "#777",
  
    textAlign:'center',height:40,borderWidth:1,borderColor:'black',paddingTop:10 
  },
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
    marginBottom:55,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: "600",
  },
  completeBtn:{
    width:'50%',
    borderWidth:1,
    borderColor:'black',
    borderRadius:15,
    backgroundColor:'coral',
    justifyContent:'center',
  },
  completeBtn2:{
     width:'50%',
    borderWidth:1,
    borderColor:'black',
    borderRadius:15,
    backgroundColor:'#34cf79',
    justifyContent:'center',
  },
  doneTxt:{
    textAlign:'center',
    color:'#1e2120',
  },
  iconBar: {
    width: "95%",
    height: 35,
    flexDirection: "row",
    borderWidth:1,
    borderColor:'black',
    borderRadius:15,
    alignSelf:'center',
    gap:20,
    marginBottom: 15,
  },
  iconButton: {
    width: "18%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  helpIconImage:{
    width: 30,
    height: 30,
    resizeMode: "contain",
  },
  /*  TOP CARD  */
topContainer: {
  width: "100%",
  height: "28%",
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

/*  BOTTOM 30%  */
bottomSection: {
  height: "30%",
  justifyContent: "center",
  paddingHorizontal: 10,
  paddingBottom:10,
},

infoBar: {
  width: "100%",
  height: 45,
  borderRadius: 10,
  borderWidth: 1,
  borderColor: "rgba(255,255,255,0.4)",
  backgroundColor: "rgba(255,255,255,0.15)",
  justifyContent: "center",
  alignItems: "center",
},

infoBarText: {
  color: "white",
  fontSize: 18,
  fontWeight: "600",
},

});