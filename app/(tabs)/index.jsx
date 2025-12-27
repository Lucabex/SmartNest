

import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

const myPhoto = require("../../assets/logo.jpg");

const App = () => {
  const router = useRouter(); 

  // Navigate to register or login
  return (
    <View style={styles.main}>
      <LinearGradient 
        colors={['#03d7fc', '#3a7bd5']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.centerBody}
      >
        <View style={styles.topBox}>
          <Text style={styles.title}>
            Smart family {"\n"} organizer
          </Text>
        </View>

        <View style={styles.centerBox}>
          <Image source={myPhoto} style={styles.imagePlaceholder}/>
        </View>

        <View style={styles.buttonContainer}>
          <Pressable 
            style={styles.createButton} 
            onPress={() => router.push('/chooseReg')}
          >
            <Text style={styles.createButtonText}>Register</Text>
          </Pressable>

          <Pressable 
            style={styles.logButton} 
            onPress={() => router.push('/LogIn')}
          >
            <Text style={styles.logButtonText}>Log-in</Text>
          </Pressable>
        </View>

      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  main: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: 'white',
    justifyContent: 'center',
  },

  centerBody: {
    alignItems: 'center',
    width: '100%',
    height: '100%',
  },

  topBox: {
    width: '100%',
    height: '25%',
    justifyContent: 'flex-end',
    paddingTop: 15,
  },

  title: {
    color: 'black',
    fontFamily: 'Arial',
    fontSize: 33,
    textAlign: 'center',
  },

  centerBox: {
    width: '100%',
    height: '55%',
    justifyContent: 'center',
  },

  imagePlaceholder: {
    width: 300,
    height: 300,
    borderRadius: 15,
    alignSelf: 'center',
    borderWidth: 1,
    borderColor: 'black',
  },

  buttonContainer: {
    flexDirection: 'row',
    width: '100%',
    height: '20%',
    justifyContent: 'space-around',
  },

  createButton: {
    backgroundColor: 'white',
    width: '35%',
    height: '40%',
    borderRadius: 10,
    justifyContent: 'center',
  },

  createButtonText: {
    textAlign: 'center',
    color: 'black',
    fontWeight: 'bold',
  },

  logButton: {
    backgroundColor: 'white',
    width: '35%',
    height: '40%',
    borderRadius: 8,
    justifyContent: 'center',
  },

  logButtonText: {
    color: 'black',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});

export default App;
