import { useRouter } from "expo-router";
import { useContext } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Context } from "../../context/AppContext";

export default function FamilyCreated() {
  const router = useRouter();
  const { familyCode } = useContext(Context);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Family Created Successfully!</Text>

      <Text style={styles.label}>Your Family Code:</Text>
      <Text style={styles.code}>{familyCode}</Text>

      <Text style={styles.info}>
        Share this code with your family members so they can join.
      </Text>

      <Pressable style={styles.button} onPress={() => router.push("/LogIn")}>
        <Text style={styles.buttonText}>Go to Log In</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "white",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 30,
  },
  title: {
    fontSize: 28,
    marginBottom: 20,
    textAlign: "center",
  },
  label: {
    fontSize: 20,
    marginTop: 10,
  },
  code: {
    fontSize: 36,
    fontWeight: "bold",
    marginTop: 5,
    marginBottom: 20,
    color: "#007BFF",
  },
  info: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 40,
    color: "#555",
  },
  button: {
    backgroundColor: "#007BFF",
    paddingVertical: 10,
    paddingHorizontal: 30,
    borderRadius: 8,
  },
  buttonText: {
    color: "white",
    fontSize: 18,
  },
});
