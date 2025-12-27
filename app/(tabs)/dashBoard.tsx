import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { collection, getDocs, query, where } from "firebase/firestore";
import { useCallback, useContext, useState } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Context } from '../../context/AppContext';
import { db } from "../../firebaseConfig";

export default function Dashboard() {
  const { userName, userRole, userEmail, useraka, familyCode, familyId, memberId } =
    useContext(Context);

  const [weeklyCount, setWeeklyCount] = useState(0);
  const [listCount, setListCount] = useState(0);
  const [todayCount, setTodayCount] = useState(0);

  const router = useRouter();

  const [profilePic, setProfilePic] = useState('https://placekitten.com/100/100');

  async function loadListCount() {
    try {
      if (!familyId) return;

      const q = query(
        collection(db, "lists"),
        where("familyId", "==", familyId)
      );

      const snap = await getDocs(q);
      return snap.docs.length;
    } catch (err) {
      console.log("List count error:", err);
      return 0;
    }
  }
  


  function getWeekRange() {
    const start = new Date();
    start.setHours(0, 0, 0, 0);

    const end = new Date(start);
    end.setDate(end.getDate() + 6);
    end.setHours(23, 59, 59, 999);

    return { start, end };
  }

  async function loadWeeklyCount() {
    try {
      if (!familyId) return;

      const { start, end } = getWeekRange();

      const q = query(
        collection(db, "tasks"),
        where("familyId", "==", familyId),
        where("date", ">=", start),
        where("date", "<=", end),
        where("assignedTo", "==", memberId),
      );

      const snap = await getDocs(q);
      setWeeklyCount(snap.docs.length);
    } catch (err) {
      console.log("Weekly count error:", err);
    }
  }

  function getTodayRange() {
    const start = new Date();
    start.setHours(0, 0, 0, 0);

    const end = new Date();
    end.setHours(23, 59, 59, 999);
    return { start, end };
  }

  async function loadTodayCount() {
    try {
      if (!familyId) return;

      const { start, end } = getTodayRange();
   

      const q = query(
        collection(db, "tasks"),
        where("familyId", "==", familyId),
        where("assignedTo", "==", memberId),
        where("date", ">=", start),
        where("date", "<=", end)
      );

      const snap = await getDocs(q);
      setTodayCount(snap.docs.length);
    } catch (err) {
      console.log("Today count error:", err);
    }
  }

  useFocusEffect(
    useCallback(() => {
      if (!familyId) return;

      loadWeeklyCount();
      loadTodayCount();
      loadListCount().then((count) => setListCount(count ?? 0));
    }, [familyId])
  );

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      alert('Permission to access gallery is required!');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled) {
      setProfilePic(result.assets[0].uri);
    }
  };

  return (
    <View style={style.body}>
      {/* TOP CARD*/}
      <View style={style.topContainer}>
        <LinearGradient
          colors={['#4f46e5', '#3b82f6']}
          style={style.topCard}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={style.topSection}>
            {/* LEFT: profile circle */}
            <View style={style.photoSection}>
              <TouchableOpacity onPress={pickImage}>
                <View style={style.profileWrapper}>
                  <Image source={{ uri: profilePic }} style={style.profilePic} />
                </View>
              </TouchableOpacity>
            </View>

            {/* MIDDLE: user info + stats */}
            <View style={style.userInfo}>
              <Text style={style.userName}>{userName}</Text>
              <Text style={style.userRole}>{userRole}</Text>
              <Text style={style.userRole}>Family Code: {familyCode}</Text>

              <Text style={style.userStats}>
                {todayCount ?? 0} tasks today · {listCount ?? 0} lists
              </Text>
            </View>

            {/* RIGHT: icon column (messages, settings, account, logout) */}
            <View style={style.iconsColumn}>
              <TouchableOpacity
                style={style.iconSingle}
                onPress={() => router.push('/Messages')}
              >
                <Ionicons
                  name="chatbubble-ellipses-outline"
                  size={28}
                  color="white"
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={style.iconSingle}
                onPress={() => router.push('/Settings')}
              >
                <Ionicons name="settings-outline" size={26} color="white" />
              </TouchableOpacity>

              <TouchableOpacity
                style={style.iconSingle}
                onPress={() => router.push('/Account')}
              >
                <Ionicons name="person-circle-outline" size={28} color="white" />
              </TouchableOpacity>

              <TouchableOpacity
                style={style.iconSingle}
                onPress={() => router.replace('/')}
              >
                <Ionicons name="log-out-outline" size={26} color="white" />
              </TouchableOpacity>
            </View>
          </View>
        </LinearGradient>
      </View>

      {/* GRADIENT CARDS */}
      <View style={style.cardBox}>
        {/* Weekly */}
        <TouchableOpacity onPress={() => router.push('/weekly')} style={style.cardClick}>
          <LinearGradient
            colors={['#FF5E62', '#FF9966']}
            style={style.card}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={style.cardContent}>
              <Ionicons name="calendar-number-sharp" size={36} color="white" />
              <View>
                <Text style={style.cardTitle}>Weekly</Text>
                <Text style={style.cardSubtitle}>{weeklyCount} this week</Text>
              </View>
            </View>
          </LinearGradient>
        </TouchableOpacity>

        {/* Daily tasks */}
        <TouchableOpacity
          style={style.cardClick}
          onPress={() => {
            const todayISO = new Date().toISOString().split("T")[0];
            router.push({ pathname: "/tasksPage", params: { date: todayISO } });
          }}
        >
          <LinearGradient
            colors={['#3396ecff', '#12d6e0ff']}
            style={style.card}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={style.cardContent}>
              <Ionicons name="alarm-outline" size={36} color="white" />
              <View>
                <Text style={style.cardTitle}>Daily Tasks</Text>
                <Text style={style.cardSubtitle}>{todayCount} today</Text>
              </View>
            </View>
          </LinearGradient>
        </TouchableOpacity>

        {/* Chores */}
        <TouchableOpacity
          style={style.cardClick}
          onPress={() => router.push('/SetChores')}
        >
          <LinearGradient
            colors={['#47d275ff', '#31d1b4ff']}
            style={style.card}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={style.cardContent}>
              <Ionicons name="stats-chart-outline" size={36} color="white" />
              <View>
                <Text style={style.cardTitle}>Chores</Text>
                
              </View>
            </View>
          </LinearGradient>
        </TouchableOpacity>

        {/* Lists */}
        <TouchableOpacity
          style={style.cardClick}
          onPress={() => router.push('/lists')}
        >
          <LinearGradient
            colors={['#9581c4ff', '#d680bdff']}
            style={style.card}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={style.cardContent}>
              <Ionicons name="clipboard-outline" size={36} color="white" />
              <View>
                <Text style={style.cardTitle}>Lists</Text>
                 <Text style={style.cardSubtitle}>
          {listCount ?? 0} lists</Text>
              </View>
            </View>
          </LinearGradient>
        </TouchableOpacity>
      </View>
      <View style={style.blackBottom}></View>
    </View>
  );
}

const style = StyleSheet.create({
  body: {
    flex: 1,
    backgroundColor: '#e0e9ffff',
    marginTop:55,
  },

  /*TOP CARD LIKE OTHER PAGES*/
  topContainer: {
    width: '100%',
    height: '28%',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
  },

  topCard: {
    width: '100%',
    height: '100%',
    borderRadius: 15,
    borderWidth: 1,
   borderColor: 'rgba(0, 0, 0, 0.2)',
    shadowOffset: { width: 0, height: 3 },
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 8,
    overflow: 'hidden',
  },

  topSection: {
    flex: 1,
    flexDirection: 'row',
    paddingHorizontal: 14,
    paddingVertical: 10,
    alignItems: 'center',
  },

  photoSection: {
    width: '26%',
    alignItems: 'center',
    justifyContent: 'center',
  },

  profileWrapper: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.8)',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },

  profilePic: {
    width: '100%',
    height: '100%',
  },

  userInfo: {
    flex: 1,
    paddingHorizontal: 10,
    paddingLeft:25,
  },

  userName: {
    fontSize: 22,
    fontWeight: '700',
    color: 'black',
  },

  userRole: {
    color: '#E5E7EB',
    fontSize: 15,
    marginTop: 2,
  },

  userStats: {
    fontSize: 14,
    color: '#c0f500ff',
    marginTop: 8,
  },

  iconsColumn: {
    width: '18%',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },

  iconSingle: {
    padding: 4,
  },

  /*CARDS*/
  cardClick: {
    width: '100%',
    height: '20%',
    alignItems: 'center',
  },

  cardBox: {
    
    justifyContent: 'space-around',
    width: '100%',
    height: '65%',
  
  },

  card: {
    width: '90%',
    height: 110,
    borderRadius: 18,
    padding: 18,
    justifyContent: 'center',


    backgroundColor: 'rgba(255,255,255,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.2)',

    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
  },

  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },

  cardTitle: {
    fontSize: 22,
    color: 'black',
    fontWeight: '600',
  },

  cardSubtitle: {
    fontSize: 16,
    color: 'black',
  },
  blackBottom:{
    width:'100%',
    height:0,
    backgroundColor:'black'
  }
});
