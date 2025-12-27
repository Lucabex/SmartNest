
import { getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCGuiH4YN_y2p-nXjYGRQq4Kq3e-lvjJ0s",
  authDomain: "test-edc5a.firebaseapp.com",
  databaseURL: "https://test-edc5a-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "test-edc5a",
  storageBucket: "test-edc5a.appspot.com",
  messagingSenderId: "168293314933",
  appId: "1:168293314933:web:75e930e7e5a1f4eba7e33c",
  measurementId: "G-VGDVBM9Z2N"
};


let app;

if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApps()[0];
}


export const db = getFirestore(app);


export const auth = getAuth(app);
