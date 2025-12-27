import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";

export default function CreateFamilyScreen() {
  const router = useRouter();

  // Image 
  const createIcon = require("../../assets/createFamily.png");
  const joinIcon = require("../../assets/joinFamily.png");

  return (
    <View style={styles.whole}>

      <LinearGradient
        colors={["#03d7fc", "#3a7bd5"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.entryBox}
      >
        <View style={styles.central}>
          <Text style={styles.register}>Register your Family</Text>
        </View>

        <View style={styles.centralBtn}>
          {/* go to create family*/}
          <Pressable style={styles.iconButton} onPress={() => router.push("/register")}>
            <Image source={createIcon} style={styles.iconImage} />
          </Pressable>

          {/* go to join family*/}
          <Pressable style={styles.iconButton} onPress={() => router.push("/JoinFamily")}>
            <Image source={joinIcon} style={styles.iconImage} />
          </Pressable>
        </View>

        <View style={styles.bottomBtn}>
          <Pressable style={styles.button} onPress={() => router.push("/")}>
            <Text style={styles.buttonText}>Back</Text>
          </Pressable>
        </View>

      </LinearGradient>

    </View>
  );
}


const styles = StyleSheet.create({
  whole: {
    flex: 1,
    backgroundColor: "white",
  },

  register: {
    color: "black",
    fontFamily: "Arial",
    fontSize: 33,
    textAlign: "center",
  },

  entryBox: {
    width: "100%",
    flexGrow: 1,
    paddingTop: 30,
    justifyContent: "center",
    gap: 14,
  },

  central: {},

  centralBtn: {
    flexDirection: "row",
    justifyContent: "space-around",
    width: "100%",
    height: "50%",
    alignItems: "center",
  },

  bottomBtn: {
    flexDirection: "row",
    justifyContent: "space-around",
    width: "100%",
    height: "18%",
    alignItems: "center",
  },

  button: {
    backgroundColor: "white",
    height: "40%",
    width: "35%",
    borderRadius: 8,
    justifyContent: "center",
  },

  buttonText: {
    color: "black",
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center",
  },

  iconButton: {
    alignItems: "center",
    width: 150,
  },

  iconImage: {
    width: 170,
    height: 170,
    resizeMode: "contain",
    borderWidth: 1,
    borderColor: "black",
    borderRadius: 15,
  },
});
