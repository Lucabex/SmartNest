
import { useRouter } from "expo-router";
import { addDoc, collection, doc, getDoc, getDocs, query, serverTimestamp, setDoc, where, } from "firebase/firestore";
import { useContext, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Context } from "../../context/AppContext";
import { db } from "../../firebaseConfig";

export default function JoinFamilyScreen() {
  const router = useRouter();

  const { setFamilyId,setMemberId,setFamilyCode,setUserName,setUserRole,setUserEmail,setUserAka} = useContext(Context);

  
  function formatName(raw: string): string {
    const trimmed = raw.trim();
    if (!trimmed) return "";
    return trimmed.charAt(0).toUpperCase() + trimmed.slice(1).toLowerCase();
  }

  // Form fields
  const [familyCodeInput, setFamilyCodeInput] = useState("");
  const [firstName, setFirstName] = useState("");
  const [aka, setAka] = useState("");
  const [email, setEmail] = useState("");
  const [userPassword, setUserPassword] = useState("");
  const [role, setRole] = useState<string | null>(null);

  const goBack = ()=>{
    
      setFirstName("");
      setAka("");
      setEmail("");
      setFamilyCodeInput("");
      setRole(null);
      setUserPassword("");
      router.push('/chooseReg')

  };

  // Function that joins an existing family based on the code entered
  const handleJoin = async () => {
    // Validate required fields
    if (
      !familyCodeInput ||
      !firstName ||
      !aka ||
      !email ||
      !userPassword ||
      !role
    ) {
      alert("Please fill all fields.");
      return;
    }

    // Normalise values
    const formattedFirstName = formatName(firstName);
    const formattedAka = formatName(aka);
    const cleanedEmail = email.trim().toLowerCase();
    const cleanedCode = familyCodeInput.trim().toUpperCase();

    try {
      // Check if this email is already used 
      const emailDocRef = doc(db, "emails", cleanedEmail);
      const existingEmailDoc = await getDoc(emailDocRef);

      if (existingEmailDoc.exists()) {
        alert(
          "An account with this email already exists. Please log in or use a different email."
        );
        return;
      }

      // Find family that matches the code
      const q = query(
        collection(db, "families"),
        where("familyCode", "==", cleanedCode)
      );
      const familyDocs = await getDocs(q);

      if (familyDocs.empty) {
        alert("Family not found. Check the code.");
        return;
      }

      const familyDoc = familyDocs.docs[0];
      const familyId = familyDoc.id;

      //adult or child
      const roleType =
        role === "father" || role === "mother" ? "adult" : "child";

      // Create new member document inside family
      const memberRef = await addDoc(
        collection(db, `families/${familyId}/members`),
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

      //Reserve  email for future check
        await setDoc(emailDocRef, {
        familyId,
        memberId: memberRef.id,
        createdAt: serverTimestamp(),
      });

      // Save info to context 
      setFamilyId(familyId);
      setFamilyCode(cleanedCode);
      setMemberId(memberRef.id);
      setUserName(formattedFirstName);
      setUserRole(role.charAt(0).toUpperCase() + role.slice(1)); 
      setUserEmail(cleanedEmail);
      setUserAka(formattedAka);

      // Clear  inputs
      setFamilyCodeInput("");
      setFirstName("");
      setAka("");
      setEmail("");
      setUserPassword("");
      setRole(null);

      // based on user open correct dashboard
      if (roleType === "adult") {
        router.push("/dashBoard");
      } else {
        router.push("/ChildDash");
      }
    } catch (err) {
      console.error(err);
      alert("Error joining family. Try again.");
    }
  };

  return (
    <View style={styles.whole}>
      <View style={styles.topBox}>
        <Text style={styles.title}>Join a Family</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.entryBox}>
          <TextInput
            style={styles.input}
            placeholder="Family Code"
            value={familyCodeInput}
            onChangeText={setFamilyCodeInput}
            placeholderTextColor="#ccc"
            autoCorrect={false}
            autoCapitalize="characters" 
          />

          <TextInput
            style={styles.input}
            placeholder="Your First Name"
            value={firstName}
            onChangeText={setFirstName}
            placeholderTextColor="#ccc"
            autoCorrect={false}
            autoCapitalize="words"
          />

          <TextInput
            style={styles.input}
            placeholder="Nickname / AKA"
            value={aka}
            onChangeText={setAka}
            placeholderTextColor="#ccc"
            autoCorrect={false}
            autoCapitalize="words"
          />

          <TextInput
            style={styles.input}
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            placeholderTextColor="#ccc"
            autoCorrect={false}
            autoCapitalize="none"
            keyboardType="email-address"
          />

          <TextInput
            style={styles.input}
            placeholder="Password"
            secureTextEntry
            value={userPassword}
            onChangeText={setUserPassword}
            placeholderTextColor="#ccc"
            autoCorrect={false}
            autoCapitalize="none"
          />

          {/* Role selection */}
          <View style={styles.roleRow}>
            <Pressable
              style={[styles.roleBox, role === "father" && styles.active]}
              onPress={() => setRole("father")}
            >
              <Text>Father</Text>
            </Pressable>

            <Pressable
              style={[styles.roleBox, role === "mother" && styles.active]}
              onPress={() => setRole("mother")}
            >
              <Text>Mother</Text>
            </Pressable>
          </View>

          <View style={styles.roleRow}>
            <Pressable
              style={[styles.roleBox, role === "son" && styles.active]}
              onPress={() => setRole("son")}
            >
              <Text>Son</Text>
            </Pressable>

            <Pressable
              style={[styles.roleBox, role === "daughter" && styles.active]}
              onPress={() => setRole("daughter")}
            >
              <Text>Daughter</Text>
            </Pressable>
          </View>
        </View>

        {/* Bottom buttons: Back + Join */}
        <View style={styles.bottomBtn}>
          <Pressable
            style={styles.button}
            onPress={goBack}
          >
            <Text style={styles.buttonText}>Back</Text>
          </Pressable>

          <Pressable style={styles.button} onPress={handleJoin}>
            <Text style={styles.buttonText}>Join</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}


const styles = StyleSheet.create({
  whole: { flex: 1, backgroundColor: "white" },

  topBox: {
    height: "15%",
    justifyContent: "flex-end",
    alignItems: "center",
    paddingBottom: 25,
    backgroundColor: "#007BFF",
  },

  title: { fontSize: 25, color: "black" },

  scrollContainer: {
    alignItems: "center",
    paddingTop: 20,
    paddingBottom: 40,
  },

  entryBox: {
    width: "100%",
    alignItems: "center",
    gap: 18,
  },

  input: {
    width: "80%",
    height: 45,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 5,
    textAlign: "center",
    backgroundColor: "white",
  },

  roleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "80%",
  },

  roleBox: {
    width: "48%",
    padding: 12,
    borderWidth: 1,
    borderColor: "#007BFF",
    borderRadius: 8,
    alignItems: "center",
  },

  active: {
    backgroundColor: "#007BFF",
    borderColor: "#005FCC",
  },

  bottomBtn: {
    width: "100%",
    alignItems: "center",
    marginTop: 20,
    flexDirection: "row",
    justifyContent: "space-around",
  },

  button: {
    width: 140,
    height: 45,
    borderRadius: 7,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
  },

  buttonText: {
    fontSize: 18,
  },
});
  

