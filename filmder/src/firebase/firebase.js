import { initializeApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  query,
  where,
  getDocs,
  doc,
  getDoc,
  onSnapshot,
  enableIndexedDbPersistence,
  limit,
} from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: 'AIzaSyDvhfCoNC8M8-NdWfuvsTxyAJZjO444n-Q',
  authDomain: 'filmder-cc924.firebaseapp.com',
  projectId: 'filmder-cc924',
  storageBucket: 'filmder-cc924.firebasestorage.app',
  messagingSenderId: '550830138740',
  appId: '1:550830138740:web:32f29ab3deb7dd95f23821',
  measurementId: 'G-ETJ3ZQ60X1',
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Get Firestore instance
const firestore = getFirestore(app);

// Enable IndexedDB persistence (for offline caching)
enableIndexedDbPersistence(firestore).catch((err) => {
  if (err.code === 'failed-precondition') {
    // Multiple tabs open; persistence can only be enabled in one tab
    console.log('Persistence failed due to multiple open tabs');
  } else if (err.code === 'unimplemented') {
    // Browser does not support persistence
    console.log('Persistence is not available in this browser');
  }
});

// Function to fetch movies from cache or network

// Initialize Firebase Auth
const auth = getAuth(app);

export { app, firestore, collection, auth, query, where, getDocs, onSnapshot, doc, getDoc , limit};
