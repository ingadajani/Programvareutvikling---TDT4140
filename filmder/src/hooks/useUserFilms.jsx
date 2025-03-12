import { useEffect, useState } from "react";
import { arrayUnion, doc, getDoc, updateDoc } from "firebase/firestore";
import { firestore } from "../firebase/firebase"; 

export const useUserFilms = (userId) => {
  const [likedFilms, setLikedFilms] = useState([]);
  const [dislikedFilms, setDislikedFilms] = useState([]);

  useEffect(() => {
    const fetchLikedFilms = async () => {
      try{
        const userDocRef = doc(firestore, "users", userId);
        const docSnap = await getDoc(userDocRef);
  
        if (docSnap.exists()) {
          const userData = docSnap.data();
          setLikedFilms(userData.likes || []);
        } else {
          console.log("No such document!");
        }
      } catch (error) {
        console.error('Error:', error);
      }

    };

    const fetchDislikedFilms = async () => {
      try{
        const userDocRef = doc(firestore, "users", userId);
        const docSnap = await getDoc(userDocRef);
  
        if (docSnap.exists()) {
          const userData = docSnap.data();
          setDislikedFilms(userData.dislikes || []);
        } else {
          console.log("No such document!");
        }
      } catch (error) {
        console.error('Error:', error);
      }

    };

    fetchLikedFilms();
    fetchDislikedFilms();
  }, [userId]);

  const updateLikedFilms = async (newLikedFilms) => {
    const docRef = doc(firestore, "users", userId);
    try {
      await updateDoc(docRef, { likes: newLikedFilms });
      setLikedFilms(newLikedFilms);
    } catch (error) {
      console.error("Could not set liked films: ", error);
    }
  };

  const addNewLike = async (likedFilmId) => {
    const docRef = doc(firestore, "users", userId);
    try {
      await updateDoc(docRef, {
        likes: arrayUnion(likedFilmId)
      });
      setLikedFilms((prevLikes) => [...prevLikes, likedFilmId]);
    } catch (error) {
      console.error("Could not add new like: ", error);
    }
  };

  const updateDislikedFilms = async (newDislikedFilms) => {
    const docRef = doc(firestore, "users", userId);
    try {
      await updateDoc(docRef, { dislikes: newDislikedFilms });
      setDislikedFilms(newDislikedFilms);
    } catch (error) {
      console.error("Could not set disliked films: ", error);
    }
  };

  const addNewDislike = async (dislikedFilmId) => {
    const docRef = doc(firestore, "users", userId);
    try {
      await updateDoc(docRef, {
        dislikes: arrayUnion(dislikedFilmId)
      });
      setDislikedFilms((prevDislikes) => [...prevDislikes, dislikedFilmId]);
    } catch (error) {
      console.error("Could not add new dislike: ", error);
    }
  };

  return {
    likedFilms,
    dislikedFilms,
    updateLikedFilms,
    addNewLike,
    updateDislikedFilms,
    addNewDislike
  };
};

export default useUserFilms;