import { initializeApp } from "firebase/app";
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  getDoc,
  onSnapshot,
  limit,
  persistentLocalCache,
  persistentMultipleTabManager,
  initializeFirestore,
} from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage"; // Import storage

const firebaseConfig = {
  apiKey: "AIzaSyDvhfCoNC8M8-NdWfuvsTxyAJZjO444n-Q",
  authDomain: "filmder-cc924.firebaseapp.com",
  projectId: "filmder-cc924",
  storageBucket: "filmder-cc924.appspot.com", // Fix incorrect domain
  messagingSenderId: "550830138740",
  appId: "1:550830138740:web:32f29ab3deb7dd95f23821",
  measurementId: "G-ETJ3ZQ60X1",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore with persistent cache
const firestore = initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
});

// Initialize Firebase Auth
const auth = getAuth(app);

// Initialize Firebase Storage
const storage = getStorage(app);

export {
  app,
  firestore,
  collection,
  auth,
  query,
  where,
  getDocs,
  onSnapshot,
  doc,
  getDoc,
  limit,
  storage, // Export storage so you can use it in `User.jsx`
};
