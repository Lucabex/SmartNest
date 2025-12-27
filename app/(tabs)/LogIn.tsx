

import { useRouter } from "expo-router";
import { collectionGroup, getDoc, getDocs, query, where } from "firebase/firestore";
import { useContext, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Context } from '../../context/AppContext';
import { db } from "../../firebaseConfig";

export default function LogInScreen() {
  const router = useRouter();
  const { setUserName,setUserRole,setUserEmail,setUserAka,setFamilyCode,setFamilyId,setMemberId } = useContext(Context);
  const [email, setEmail] = useState("");
  const [accountPassword, setAccountPassword] = useState("");

 const handleLogIn = async () => {
  if (!email || !accountPassword) {
    alert("All fields are mandatory");
    return;
  }

  try {
  

    const q = query(
      collectionGroup(db, "members"),
      where("email", "==", email.trim())
    );

    const result = await getDocs(q);
   

    if (result.empty) {
      console.log("LOGIN: account not found for", email.trim());
      alert("Account not found");
      return;
    }

    const docSnap = result.docs[0];
    const userData = docSnap.data();
   

    if (userData.userPassword !== accountPassword.trim()) {
      console.log(
        "LOGIN: password mismatch",
        "stored:", userData.userPassword,
        "typed:", accountPassword.trim()
      );
      alert("Invalid password");
      return;
    }

    const memberId = docSnap.id;
    const familyRef = docSnap.ref.parent?.parent;

    if (!familyRef) {
      console.log("LOGIN: familyRef missing");
      alert("Error: Family not found.");
      return;
    }

    const familyId = familyRef.id;
    

    const familyDoc = await getDoc(familyRef);
    const familyData = familyDoc.data();
  
    // Save into context
    setMemberId(memberId);
    setFamilyId(familyId);
    setFamilyCode(familyData?.familyCode ?? "");

    setUserName(userData.firstName);
    setUserRole(userData.role);
    setUserEmail(userData.email);
    setUserAka(userData.aka);
    setEmail('');
    setAccountPassword('');

 

    if (userData.roleType === "adult") {
      router.push("/dashBoard");
    } else {
      router.push("/ChildDash");
    }
  } catch (err: any) {
  

  
}
};


  return (
    <View style={styles.whole}>

      <View style={styles.registerBox}>
        <Text style={styles.register}>Log In</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.entryBox}>

          <TextInput
            style={styles.inputBox}
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            placeholderTextColor={"#DCDCDC"}
            autoCorrect={false}
            autoCapitalize="none"
            autoComplete="off"
          />

          <TextInput
            style={styles.inputBox}
            placeholder="Password"
            secureTextEntry
            value={accountPassword}
            onChangeText={setAccountPassword}
            placeholderTextColor={"#DCDCDC"}
            autoCorrect={false}
            autoCapitalize="none"
            autoComplete="off"
          />

        </View>

        <View style={styles.bottomBtn}>
          <Pressable style={styles.button} onPress={() => router.push('/')}>
            <Text style={styles.buttonText}>Back</Text>
          </Pressable>

          <Pressable style={styles.button} onPress={handleLogIn}>
            <Text style={styles.buttonText}>Log In</Text>
          </Pressable>
        </View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    alignItems: "center",
    paddingTop: 20,
    paddingBottom: 40,
  },

  whole: { flex: 1, backgroundColor: "white" },

  registerBox: {
    width: "100%",
    height: "15%",
    justifyContent: "flex-end",
    paddingBottom: 25,
    backgroundColor: "#007BFF",
  },

  register: {
    color: "black",
    fontSize: 25,
    textAlign: "center",
  },

  entryBox: {
    width: "100%",
    flexGrow: 1,
    alignItems: "center",
    paddingTop: 20,
    gap: 18,
  },

  inputBox: {
    width: "80%",
    height: 45,
    borderColor: "#ccc",
    borderWidth: 1,
    backgroundColor: "white",
    borderRadius: 5,
    textAlign: "center",
    fontSize: 16,
  },

  bottomBtn: {
    flexDirection: "row",
    justifyContent: "space-around",
    width: "100%",
    height: "15%",
    alignItems: "center",
  },

  button: {
    justifyContent: "center",
    alignItems: "center",
    borderColor: "black",
    borderWidth: 1,
    height: 40,
    width: 120,
    borderRadius: 5,
  },

  buttonText: {
    textAlign: "center",
    fontSize: 16,
  },
});
