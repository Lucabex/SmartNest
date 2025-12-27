import DateTimePicker from "@react-native-community/datetimepicker";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useContext, useEffect, useState } from "react";

import {
  addDoc,
  collection,
  getCountFromServer,
  query,
  serverTimestamp, Timestamp, where
} from "firebase/firestore";

import {
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import { Context } from "../../context/AppContext";
import { db } from "../../firebaseConfig";


export default function WeeklyView() {
  const [modalView, setModalView] = useState(false);
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDesc, setTaskDesc] = useState("");

  const { familyId, memberId, userRole } = useContext(Context);

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  const [weekDays, setWeekDays] = useState(getUpcomingDays());
  const [taskCounts, setTaskCounts] = useState<Record<string, number>>({});
  const [todayTask, setTodayTask] = useState<number>(0);

  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<Date | null>(null);

  const router = useRouter();

  // Icons
  const helpIcon = require("../../assets/help.png");
  const textIcon = require("../../assets/chat.png");
  const listIcon = require("../../assets/files.png");
  const homeIcon = require("../../assets/home.png");

  // Returns an array of upcoming days =
  function getUpcomingDays() {
    const today = new Date();
    const days = [];

    for (let i = 0; i < 7; i++) {
      const date = new Date();
      date.setDate(today.getDate() + i);
      const iso = date.toISOString().split("T")[0];
      const dayName = date.toLocaleDateString("en-GB", { weekday: "short" });
      const dayNum = date.getDate();
      const month = date.toLocaleDateString("en-GB", { month: "short" });
      days.push({ dayName, dayNum, month, iso });
    }
    return days;
  }

 const loadCounts = async (isoDate: string) => {
  if (!familyId) return 0;

  try {
    const start = Timestamp.fromDate(new Date(`${isoDate}T00:00:00`));
    const end   = Timestamp.fromDate(new Date(`${isoDate}T23:59:59`));

    const q = query(
      collection(db, "tasks"),
      where("familyId", "==", familyId),
      where("date", ">=", start),
      where("date", "<=", end),
       where("assignedTo", "==", memberId), 
    );

    const snap = await getCountFromServer(q);
    return snap.data().count;

  } catch (error) {
    console.log("Count error", error);
    return 0;
  }
};


  const loadToday = async () => {
  if (!familyId) return;

  try {
    const todayISO = new Date().toISOString().split("T")[0];

    const start = Timestamp.fromDate(new Date(`${todayISO}T00:00:00`));
    const end   = Timestamp.fromDate(new Date(`${todayISO}T23:59:59`));

    const q = query(
      collection(db, "tasks"),
      where("familyId", "==", familyId),
      where("date", ">=", start),
      where("date", "<=", end),
      where("assignedTo", "==", memberId), 
    );

    const snap = await getCountFromServer(q);
    setTodayTask(snap.data().count);

  } catch (error) {
    console.log("Today error:", error);
  }
};


  const refresCount = async () => {
    if (!familyId) return; 

    const days = getUpcomingDays();
    const results = await Promise.all(days.map((d) => loadCounts(d.iso)));
    const newCounts: Record<string, number> = {};
    days.forEach((d, i) => (newCounts[d.iso] = results[i]));
    setTaskCounts(newCounts);
  };

  
  useEffect(() => {
    if (familyId) {
      refresCount();
      loadToday();
    }
  }, [familyId]); 
  useFocusEffect(
  useCallback(() => {
    if (familyId) {
      refresCount();
      loadToday();
    }
  }, [familyId])
);


  const handleSave = async () => {
    if (!taskTitle.trim() || !taskDesc.trim()) {
      alert("Please enter a task name and description.");
      return;
    }
    if (!selectedDate || !selectedTime) {
      alert("Please choose both date and time.");
      return;
    }
    if (!familyId || !memberId) {
      alert("Error: Missing family or user information.");
      return;
    }

    try {
      const finalDate = new Date(selectedDate);
      finalDate.setHours(selectedTime.getHours());
      finalDate.setMinutes(selectedTime.getMinutes());
      finalDate.setSeconds(0);
      finalDate.setMilliseconds(0);

      await addDoc(collection(db, "tasks"), {
        taskName: taskTitle.trim(),
        taskDesc: taskDesc.trim(),
        date: finalDate,
        familyId, 
        memberId,
        createdAt: serverTimestamp(),
        assignedTo: memberId,
      });

      setTaskTitle("");
      setTaskDesc("");
      setSelectedDate(null);
      setSelectedTime(null);
      setModalView(false);
      console.log('task created')
      await new Promise(res => setTimeout(res, 300));
      refresCount();
      loadToday();
    } catch (err) {
      console.error("Error saving task:", err);
      alert("There was a problem saving the task.");
    }
  };
  

  return (
    <View style={styles.body}>
      <View style={styles.topContainer}>
        <LinearGradient
          colors={["#FF9966", "#FF5E62"]}
          style={styles.topCard}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          
          {/* LEFT: 4 Icons Grid */}
          <View style={styles.leftIconsContainer}>
            <View style={styles.iconRow}>
              {/* Home */}
              <Pressable 
                style={styles.iconBtn} 
                onPress={() => {
                  if (userRole === "father" || userRole === 'mother') {
                   router.push("/dashBoard");
                 } else {
                   router.push("/ChildDash");
                 }}}
              >
                <Image source={homeIcon} style={styles.iconImg} />
              </Pressable>

              {/* Chat */}
              <Pressable style={styles.iconBtn} onPress={() => router.push("/Messages")}>
                <Image source={textIcon} style={styles.iconImg} />
              </Pressable>
            </View>

            <View style={styles.iconRow}>
              {/* Help */}
              <Pressable style={styles.iconBtn} onPress={() => router.push("/helpTasks")}>
                <Image source={helpIcon} style={styles.iconImg} />
              </Pressable>

              {/* Lists */}
              <Pressable style={styles.iconBtn} onPress={() => router.push("/lists")}>
                <Image source={listIcon} style={styles.iconImg} />
              </Pressable>
            </View>
          </View>

          {/* RIGHT: Date & Count Info */}
          <View style={styles.rightInfoContainer}>
            <Text style={styles.textToday}>Today</Text>
            
            <View style={styles.dateBox}>
              <Text style={styles.day}>{weekDays[0].dayName}</Text>
              <Text style={styles.dayN}> {weekDays[0].dayNum}</Text>
              <Text style={styles.month}> {weekDays[0].month}</Text>
            </View>

           <TouchableOpacity
  onPress={() => {
    const todayISO = new Date().toISOString().split("T")[0];
    router.push({ pathname: "/tasksPage", params: { date: todayISO } });
  }}
>
  <Text style={styles.textTodayCount}>
    Tasks today: {todayTask}
  </Text>
</TouchableOpacity>
          </View>

        </LinearGradient>
      </View>

      <View style={styles.bottomContainer}>
        {weekDays.slice(1).map((d, index) => (
          <View key={index} style={styles.cardDay}>
            <View style={styles.insideDay}>
              <View style={styles.dateInside}>
                <Text style={styles.dayInside}>{d.dayName}</Text>
                <Text style={styles.dayNInside}> {d.dayNum}</Text>
                <Text style={styles.monthInside}> {d.month}</Text>
              </View>
            </View>

            <Pressable
              style={styles.insideMiddle}
              onPress={() =>
                router.push({
                  pathname: "/tasksPage",
                  params: { date: d.iso },
                })
              }
            >
              <View style={styles.textMidleBox}>
                    <Text style={styles.textMidle}>Tasks for the day</Text>
                    <Text style={styles.zero}>{taskCounts[d.iso] ?? 0}</Text>
              </View>

            </Pressable>

            <Pressable style={styles.insideAddBox}>

              <View style={styles.leftInsideAdd}>

                  <Text style={styles.plus}>+</Text>

              </View>

              <View style={styles.rightInsideAdd}>

                   <Text style={styles.textAdd}>Add</Text>

              </View>

            </Pressable>
          </View>
        ))}

        <View style={styles.cardDay}>
          <Pressable style={styles.backButton} onPress={() => router.push("/dashBoard")}>
            <Text style={styles.backButtonText}>Back</Text>
          </Pressable>

          <Pressable style={styles.createTask} onPress={() => setModalView(true)}>
            <Text style={styles.createTaskText}>Create Task</Text>
          </Pressable>
        </View>
      </View>

      {/* MODAL */}
      <Modal
        transparent
        visible={modalView}
        animationType="slide"
        onRequestClose={() => setModalView(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Create New Task</Text>

            <TextInput
              style={styles.input}
              placeholder="Task Name"
              value={taskTitle}
              onChangeText={setTaskTitle}
            />

            <TextInput
              style={styles.input}
              placeholder="Description"
              value={taskDesc}
              onChangeText={setTaskDesc}
            />

            <Pressable style={styles.pickerBox} onPress={() => setShowDatePicker(true)}>
              <Text>{selectedDate ? selectedDate.toDateString() : "Select Date"}</Text>
            </Pressable>
            <View style={styles.timeDisplay}>
              {showDatePicker && (
                <DateTimePicker
                
                  value={selectedDate || new Date()}
                  mode="date"
                  onChange={(e, v) => {
                    setShowDatePicker(false);
                    if (v) setSelectedDate(v);
                  }}
                />
              )}
            </View>

            <Pressable style={styles.pickerBox} onPress={() => setShowTimePicker(true)}>
              <Text>
                {selectedTime
                  ? selectedTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
                  : "Select Time"}
              </Text>
            </Pressable>
          <View style={styles.timeDisplay}>
            {showTimePicker && (
              <DateTimePicker  style={styles.timeDisplay}
                value={selectedTime || new Date()}
                mode="time"
                onChange={(e, v) => {
                  setShowTimePicker(false);
                  if (v) setSelectedTime(v);
                }}
              />
            )}
            </View>

            <View style={styles.modalButtons}>
              <Pressable
                style={[styles.modalButton, { backgroundColor: "#ff2b41" }]}
                onPress={handleSave}
              >
                <Text style={{ color: "white", fontSize: 18 }}>Save</Text>
              </Pressable>

              <Pressable
                style={[styles.modalButton, { backgroundColor: "#ccc" }]}
                onPress={() => setModalView(false)}
              >
                <Text style={{ fontSize: 18 }}>Cancel</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  textMidleBox:{
    
    justifyContent:'center',
  
    width:'100%',
    height:'100%',

  },
  body: { 
   flex: 1,
   backgroundColor: "white" ,
   marginTop:55,
  },

  topContainer: { 
    width: "100%", 
    height: "25%", 
    justifyContent: "center" 
  },
  
  // UPDATED TOP CARD STYLES
  topCard: {
    width: "96%",
    height: "90%",
    alignSelf: "center",
    borderRadius: 15,
    shadowOffset: { width: 0, height: 3 },
    shadowColor: "#ed775f",
    shadowOpacity: 0.5,
    shadowRadius: 5,
    elevation: 8,
    flexDirection: 'row', 
    padding: 10,
    borderWidth:1,
    borderColor:"black",
  },

  // Left Side 
  leftIconsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderRightWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)', 
    paddingRight: 10
  },
  iconRow: {
    flexDirection: 'row',
    gap: 15,
    marginBottom: 10,
  },
  iconBtn: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    padding: 8,
    borderRadius: 10,
  },
  iconImg: {
    width: 24,
    height: 24,
    tintColor: 'white', 
  },

  // Right Side 
  rightInfoContainer: {
    flex: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textToday: { 
    fontSize: 22, 
    color: "white", 
    fontWeight: 'bold',
    marginBottom: 5,
  },
  dateBox: { 
    flexDirection: "row", 
    alignItems: "center",
    marginBottom: 5,
  },
  day: { fontSize: 26, color: "white" },
  dayN: { fontSize: 26, color: "white" },
  month: { fontSize: 26, color: "white" },
  textTodayCount: { 
    fontSize: 16, 
    color: "#FFE66D", 
    fontWeight: '600'
  },

  // Bottom List Styles 
  bottomContainer: {
    width: "100%",
    height: "65%",
    justifyContent: "space-between",
    alignItems: "center",
    gap:10,
  },
  cardDay: {
    flexDirection: "row",
    width: "95%",
    height: "14%",
    borderColor: "black",
    borderRadius: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  insideDay: {
    width: "28%",
    height: "100%",
    borderTopLeftRadius: 15,
    borderBottomLeftRadius: 15,
    borderWidth: 1,
    borderColor: "black",
    justifyContent: "center",

  },
  dateInside: {
    height: "30%",
    flexDirection: "row",
    alignItems: "flex-start",
    paddingLeft: 13,
  },
  dayInside: { fontSize: 13 },
  dayNInside: { fontSize: 13 },
  monthInside: { fontSize: 13 },
  insideMiddle: {
    width: "45%",
    height: "100%",
    borderWidth: 1,
    borderColor: "black",
    alignItems: "center",
    justifyContent: "center",
    borderLeftWidth: 0,
    paddingTop: 8,
  },
  textMidle: {  fontSize: 13,textAlign:'center' },
  zero: { fontSize: 16,textAlign:'center' },
  insideAddBox: {
    flex: 1,
    width: "15%",
    height: "100%",
    borderTopRightRadius: 15,
    borderBottomRightRadius: 15,
    borderWidth: 1,
    borderColor: "black",
    flexDirection: "row",
    borderLeftWidth: 0,
  },
  leftInsideAdd: {
    width: "30%",
    justifyContent: "center",
    alignItems: "center",
  },
  rightInsideAdd: {
    width: "60%",
    justifyContent: "center",
    alignItems: "center",
  },
  plus: { fontSize: 20 },
  textAdd: { fontSize: 22 },
  backButton: {
    width: "33%",
    borderTopLeftRadius: 15,
    borderBottomLeftRadius: 15,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  createTask: {
    width: "67%",
    borderWidth: 1,
    borderTopRightRadius: 15,
    borderBottomRightRadius: 15,
    backgroundColor: "#ff2b41",
    justifyContent: "center",
    alignItems: "center",
  },
  backButtonText: { fontSize: 22 },
  createTaskText: { fontSize: 26, color: "white" },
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
    alignSelf:"center",
  },
  modalTitle: { fontSize: 22, fontWeight: "bold", marginBottom: 15 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  modalButton: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 10,
    borderRadius: 8,
    marginHorizontal: 5,
  },
  pickerBox: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f8f8f8",
    borderRadius: 10,
    marginBottom: 10,
    paddingVertical: 5,
    
  },
  timeDisplay:{
  alignSelf:'center',
  marginTop:5,
  marginBottom:15,
  },

  
});