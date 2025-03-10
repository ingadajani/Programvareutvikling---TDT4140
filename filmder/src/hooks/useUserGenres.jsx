import { useState, useEffect } from 'react';
import { firestore, doc, getDoc } from '../firebase/firebase';

const useUserGenres = (user) => {
  const [userGenres, setUserGenres] = useState([]);

  useEffect(() => {
    const fetchGenres = async () => {
      if (user) {
        try {
          const userDocRef = doc(firestore, 'users', user.uid);
          const userDoc = await getDoc(userDocRef);
          if (userDoc.exists()) {
            setUserGenres(userDoc.data().genres || []);
          }
        } catch (error) {
          console.error('Error fetching genres:', error);
        }
      }
    };
    fetchGenres();
  }, [user]);

  return userGenres;
};

export default useUserGenres;
