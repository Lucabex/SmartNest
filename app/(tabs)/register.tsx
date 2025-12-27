import { useRouter } from "expo-router";
import { addDoc, collection, collectionGroup, getDocs, query, serverTimestamp, where } from "firebase/firestore";
import { useContext, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Context } from "../../context/AppContext";
import { db } from "../../firebaseConfig";

export default function CreateFamilyScreen() {
  const router = useRouter();

  const { setUserName,setUserRole,setFamilyId,setMemberId,setFamilyCode,setUserEmail,setUserAka } = useContext(Context);

  const goBack = ()=>{
    setFamilyName("");
    setFirstName("");
    setAka("");
    setEmail("");
    setFamilySize(null);
    setRole(null);
    setUserPassword("");
  router.push('/chooseReg')

  };
  // Helper function to normalise names: from "soFIA" to "Sofia"
  function formatName(raw: string): string {
    const trimmed = raw.trim();
    if (!trimmed) return "";
    return trimmed.charAt(0).toUpperCase() + trimmed.slice(1).toLowerCase();
  }

  // Generates a random family code
  function generateFamilyCode() {
    return (
      Math.random().toString(36).substring(2, 5).toUpperCase() +
      Math.random().toString(36).substring(2, 5).toUpperCase()
    );
  }

  // Form fields
  const [familyName, setFamilyName] = useState("");
  const [firstName, setFirstName] = useState("");
  const [aka, setAka] = useState("");
  const [email, setEmail] = useState("");
  const [familySize, setFamilySize] = useState<string | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const [userPassword, setUserPassword] = useState("");

  const handleNext = async () => {
  // validate fields
  if (!familyName || !firstName || !email || !aka || !familySize || !role || !userPassword) {
    alert("Please fill all fields.");
    return;
  }

  //Normalise names for caspital letter issue
  const formattedFamilyName = formatName(familyName);
  const formattedFirstName = formatName(firstName);
  const formattedAka = formatName(aka);
  const cleanedEmail = email.trim().toLowerCase();

  try {
    //Check if email is already used 
    const emailQuery = query(
      collectionGroup(db, "members"),
      where("email", "==", cleanedEmail)
    );

    const existingSnap = await getDocs(emailQuery);

    if (!existingSnap.empty) {
      alert("An account with this email already exists. Please log in or use a different email.");
      return; 
    }

    //Generate a code for the family
    const familyCode = generateFamilyCode();

    //Create new family in Firestore
    const familyRef = await addDoc(collection(db, "families"), {
      familyName: formattedFamilyName,
      familySize,
      familyCode,
      createdAt: serverTimestamp(),
    });

    //Decide if the user is an adult or a child
    const roleType = role === "father" || role === "mother" ? "adult" : "child";

    //Create first member for the family
    const memberRef = await addDoc(
      collection(db, `families/${familyRef.id}/members`),
      {
        firstName: formattedFirstName,
        aka: formattedAka,
        email: cleanedEmail,
        role,
        roleType,
        userPassword: userPassword.trim(),
        createdAt: serverTimestamp(),
      }
    );

    //Save values to context
    setFamilyId(familyRef.id);
    setFamilyCode(familyCode);
    setMemberId(memberRef.id);
    setUserName(formattedFirstName);
    setUserRole(role);
    setUserEmail(cleanedEmail);
    setUserAka(formattedAka);

    //Clear form
    setFamilyName("");
    setFirstName("");
    setAka("");
    setEmail("");
    setFamilySize(null);
    setRole(null);
    setUserPassword("");

    //Redirect
    router.push("/familyCreated");
  } catch (err) {
    console.error(err);
    alert("There was an error creating the account. Please try again.");
  }
};


  return (
    <View style={styles.whole}>
      <View style={styles.registerBox}>
        <Text style={styles.register}>Register your Family</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        <View style={styles.entryBox}>
          <TextInput
            style={styles.inputBox}
            placeholder="Family Last Name"
            value={familyName}
            onChangeText={setFamilyName}
            placeholderTextColor="#DCDCDC"
          />

          <Text style={styles.sectionTitle}>Select Family Size</Text>

          <View style={styles.selectRow}>
            <Pressable
              style={[styles.selectBox, familySize === "2" && styles.selectActive]}
              onPress={() => setFamilySize("2")}
            >
              <Text style={styles.selectText}>2 Members</Text>
            </Pressable>

            <Pressable
              style={[styles.selectBox, familySize === "3" && styles.selectActive]}
              onPress={() => setFamilySize("3")}
            >
              <Text style={styles.selectText}>3 Members</Text>
            </Pressable>
          </View>

          <View style={styles.selectRow}>
            <Pressable
              style={[styles.selectBox, familySize === "4" && styles.selectActive]}
              onPress={() => setFamilySize("4")}
            >
              <Text style={styles.selectText}>4 Members</Text>
            </Pressable>

            <Pressable
              style={[styles.selectBox, familySize === "5+" && styles.selectActive]}
              onPress={() => setFamilySize("5+")}
            >
              <Text style={styles.selectText}>5+ Members</Text>
            </Pressable>
          </View>

          <TextInput
            style={styles.inputBox}
            placeholder="Your first name"
            value={firstName}
            onChangeText={setFirstName}
            placeholderTextColor="#DCDCDC"
            autoCorrect={false}
            autoComplete="off"
          />

          <Text style={styles.sectionTitle}>Your Role</Text>

          <View style={styles.selectRow}>
            <Pressable
              style={[styles.selectBox, role === "father" && styles.selectActive]}
              onPress={() => setRole("father")}
            >
              <Text style={styles.selectText}>Father</Text>
            </Pressable>

            <Pressable
              style={[styles.selectBox, role === "mother" && styles.selectActive]}
              onPress={() => setRole("mother")}
            >
              <Text style={styles.selectText}>Mother</Text>
            </Pressable>
          </View>

          <View style={styles.selectRow}>
            <Pressable
              style={[styles.selectBox, role === "son" && styles.selectActive]}
              onPress={() => setRole("son")}
            >
              <Text style={styles.selectText}>Son</Text>
            </Pressable>

            <Pressable
              style={[styles.selectBox, role === "daughter" && styles.selectActive]}
              onPress={() => setRole("daughter")}
            >
              <Text style={styles.selectText}>Daughter</Text>
            </Pressable>
          </View>

          <TextInput
            style={styles.inputBox}
            placeholder="Nickname / AKA"
            value={aka}
            onChangeText={setAka}
            placeholderTextColor="#DCDCDC"
            autoCorrect={false}
            autoComplete="off"
          />

          <TextInput
            style={styles.inputBox}
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            placeholderTextColor="#DCDCDC"
            autoCorrect={false}
            autoCapitalize="none"
            autoComplete="off"
            keyboardType="email-address"
          />

          <TextInput
            style={styles.inputBox}
            placeholder="Password"
            value={userPassword}
            onChangeText={setUserPassword}
            placeholderTextColor="#DCDCDC"
            autoCorrect={false}
            autoCapitalize="none"
            autoComplete="off"
            secureTextEntry
          />
        </View>

        <View style={styles.bottomBtn}>
          <Pressable style={styles.button} onPress={goBack}>
            <Text style={styles.buttonText}>Back</Text>
          </Pressable>

          <Pressable style={styles.button} onPress={handleNext}>
            <Text style={styles.buttonText}>Next</Text>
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
  sectionTitle: {
    marginTop: 10,
    fontSize: 16,
    fontWeight: "600",
  },
  selectRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "80%",
  },
  selectBox: {
    width: "48%",
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: "#007BFF",
    borderRadius: 8,
    alignItems: "center",
    backgroundColor: "white",
  },
  selectActive: {
    backgroundColor: "#007BFF",
    borderColor: "#005FCC",
  },
  selectText: {
    fontSize: 16,
    color: "black",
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
