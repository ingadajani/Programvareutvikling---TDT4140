import { initializeApp } from 'firebase/app';
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  getDoc,
  addDoc,
  deleteDoc,
  persistentLocalCache,
  persistentMultipleTabManager,
  initializeFirestore,
  limit,
  orderBy,
  updateDoc,
} from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: 'AIzaSyDvhfCoNC8M8-NdWfuvsTxyAJZjO444n-Q',
  authDomain: 'filmder-cc924.firebaseapp.com',
  projectId: 'filmder-cc924',
  storageBucket: 'filmder-cc924.appspot.com',
  messagingSenderId: '550830138740',
  appId: '1:550830138740:web:32f29ab3deb7dd95f23821',
  measurementId: 'G-ETJ3ZQ60X1',
};

const app = initializeApp(firebaseConfig);
const firestore = initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
});
const auth = getAuth(app);
const storage = getStorage(app);

export const getUsers = async () => {
  const usersRef = collection(firestore, 'users');
  const snapshot = await getDocs(usersRef);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
};

export const getUserFriends = async (userId) => {
  const friendsRef = collection(firestore, 'friends');
  const q = query(friendsRef, where('user1', '==', userId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => doc.data().user2);
};

export const getPendingRequests = async (userId) => {
  const pendingRef = collection(firestore, 'pendingRequests');
  const q = query(pendingRef, where('receiver', '==', userId), where('status', '==', 'pending'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
};

export const sendFriendRequestByEmail = async (receiverEmail) => {
  const auth = getAuth();
  const user = auth.currentUser;
  if (!user) {
    throw new Error('You must be logged in to send a friend request.');
  }

  const senderId = user.uid;
  const usersRef = collection(firestore, 'users');
  const trimmedEmail = receiverEmail.trim().toLowerCase();

  const q = query(usersRef, where('email', '==', trimmedEmail));
  const snapshot = await getDocs(q);
  if (snapshot.empty) {
    throw new Error('User with that email does not exist');
  }

  const receiverDoc = snapshot.docs[0];
  const receiverId = receiverDoc.id;

  if (senderId === receiverId) {
    throw new Error('You cannot send a friend request to yourself.');
  }

  const friendsRef = collection(firestore, 'friends');
  const friendQ = query(friendsRef, where('user1', '==', senderId), where('user2', '==', receiverId));
  const friendSnapshot = await getDocs(friendQ);

  if (!friendSnapshot.empty) {
    throw new Error('You are already friends with this user.');
  }

  const pendingRef = collection(firestore, 'pendingRequests');
  const pendingOutgoingQ = query(
    pendingRef,
    where('sender', '==', senderId),
    where('receiver', '==', receiverId),
    where('status', '==', 'pending')
  );
  const pendingOutgoingSnapshot = await getDocs(pendingOutgoingQ);

  if (!pendingOutgoingSnapshot.empty) {
    throw new Error('You have already sent a friend request to this user.');
  }

  const pendingIncomingQ = query(
    pendingRef,
    where('sender', '==', receiverId),
    where('receiver', '==', senderId),
    where('status', '==', 'pending')
  );
  const pendingIncomingSnapshot = await getDocs(pendingIncomingQ);

  if (!pendingIncomingSnapshot.empty) {
    throw new Error('This user has already sent you a friend request. Check your pending requests.');
  }

  await addDoc(pendingRef, {
    sender: senderId,
    receiver: receiverId,
    status: 'pending',
    createdAt: new Date(),
  });
};

export const acceptFriendRequest = async (requestId) => {
  const pendingRef = collection(firestore, 'pendingRequests');
  const requestDoc = await getDoc(doc(pendingRef, requestId));

  if (!requestDoc.exists()) {
    throw new Error('Friend request not found.');
  }

  const { sender, receiver } = requestDoc.data();

  const friendsRef = collection(firestore, 'friends');
  const existingFriendQ = query(friendsRef, where('user1', '==', receiver), where('user2', '==', sender));
  const existingFriendSnapshot = await getDocs(existingFriendQ);

  if (!existingFriendSnapshot.empty) {
    await deleteDoc(doc(pendingRef, requestId));
    throw new Error('You are already friends with this user.');
  }

  await addDoc(friendsRef, {
    user1: sender,
    user2: receiver,
    status: 'accepted',
    createdAt: new Date(),
  });

  await addDoc(friendsRef, {
    user1: receiver,
    user2: sender,
    status: 'accepted',
    createdAt: new Date(),
  });

  await deleteDoc(doc(pendingRef, requestId));
};

export const declineFriendRequest = async (requestId) => {
  const pendingRef = collection(firestore, 'pendingRequests');
  const requestDoc = await getDoc(doc(pendingRef, requestId));

  if (!requestDoc.exists()) {
    throw new Error('Friend request not found.');
  }

  await deleteDoc(doc(pendingRef, requestId));
};

export const removeFriend = async (userId, friendId) => {
  const friendsRef = collection(firestore, 'friends');
  const q1 = query(friendsRef, where('user1', '==', userId), where('user2', '==', friendId));
  const snapshot1 = await getDocs(q1);
  snapshot1.forEach(async (docSnap) => {
    await deleteDoc(doc(friendsRef, docSnap.id));
  });
  const q2 = query(friendsRef, where('user1', '==', friendId), where('user2', '==', userId));
  const snapshot2 = await getDocs(q2);
  snapshot2.forEach(async (docSnap) => {
    await deleteDoc(doc(friendsRef, docSnap.id));
  });
};

export const createEvent = async (eventData) => {
  const userId = auth.currentUser.uid;
  const newEvent = {
    name: eventData.name,
    date: new Date(eventData.date),
    detail: eventData.detail || '',
    participants:
      Array.isArray(eventData.participants) && eventData.participants.length > 0 ? eventData.participants : [userId],
    createdBy: userId,
    createdAt: new Date(),
  };
  return await addDoc(collection(firestore, 'events'), newEvent);
};

export const leaveEvent = async (eventId, userId) => {
  const eventRef = doc(firestore, 'events', eventId);
  const docSnap = await getDoc(eventRef);
  if (!docSnap.exists()) {
    throw new Error('Event does not exist.');
  }
  const data = docSnap.data();
  const participants = Array.isArray(data.participants) ? data.participants : [];
  const updatedParticipants = participants.filter((id) => id !== userId);
  await updateDoc(eventRef, { participants: updatedParticipants });
};

export {
  app,
  deleteDoc,
  updateDoc,
  firestore,
  collection,
  orderBy,
  auth,
  query,
  where,
  getDocs,
  addDoc,
  doc,
  getDoc,
  storage,
  limit,
};
