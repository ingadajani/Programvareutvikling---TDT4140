import { createUserWithEmailAndPassword, updatePassword, signInWithEmailAndPassword, signOut, sendPasswordResetEmail } from 'firebase/auth';
import { auth } from './firebase';

export const doCreateUserWithEmailAndPassword = async (email, password) => {
  return createUserWithEmailAndPassword(auth, email, password);
};

export const doSignInWithEmailAndPassword = (email, password) => {
  return signInWithEmailAndPassword(auth, email, password);
};

// Updated sign-out function using the modular signOut() function
export const doSignOut = async () => {
  try {
    await signOut(auth);
  } catch (error) {
    console.error('Sign out error: ', error);
  }
};

export const doPasswordChange = (password) => {
  return updatePassword(auth.currentUser, password);
};

// Add this to your existing auth exports
export const doPasswordReset = (email) => {
  return sendPasswordResetEmail(auth, email);
};
