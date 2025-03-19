import { useEffect, useState } from "react";
import { arrayUnion, doc, getDoc, updateDoc } from "firebase/firestore";
import { firestore } from "../firebase/firebase";

const useUserFilms = (userId) => {
  const [likedFilmIds, setLikedFilmIds] = useState([]);
  const [dislikedFilmIds, setDislikedFilmIds] = useState([]);

  useEffect(() => {
    let isMounted = true; // Prevent updating state on unmounted component

    const fetchUserFilms = async () => {
      try {
        const userDocRef = doc(firestore, "users", userId);
        const docSnap = await getDoc(userDocRef);

        if (docSnap.exists() && isMounted) {
          const userData = docSnap.data();
          setLikedFilmIds(userData.likes || []);
          setDislikedFilmIds(userData.dislikes || []);
        }
      } catch (error) {
        console.error("Error fetching user films:", error);
      }
    };

    fetchUserFilms();

    return () => {
      isMounted = false;
    };
  }, [userId]);

  const updateFilmIds = async (type, newIds) => {
    const docRef = doc(firestore, "users", userId);
    try {
      await updateDoc(docRef, { [type]: newIds });

      if (type === "likes") setLikedFilmIds(newIds);
      else setDislikedFilmIds(newIds);
    } catch (error) {
      console.error(`Could not update ${type}:`, error);
    }
  };

  const addFilmId = async (type, filmId) => {
    const docRef = doc(firestore, "users", userId);
    try {
      await updateDoc(docRef, {
        [type]: arrayUnion(filmId),
      });

      // No manual state update needed as Firestore ensures uniqueness
      if (type === "likes") setLikedFilmIds((prev) => [...prev, filmId]);
      else setDislikedFilmIds((prev) => [...prev, filmId]);
    } catch (error) {
      console.error(`Could not add new ${type}:`, error);
    }
  };

  return {
    likedFilmIds,
    dislikedFilmIds,
    updateLikedFilmIds: (ids) => updateFilmIds("likes", ids),
    addNewLikeId: (id) => addFilmId("likes", id),
    updateDislikedFilmIds: (ids) => updateFilmIds("dislikes", ids),
    addNewDislikeId: (id) => addFilmId("dislikes", id),
  };
};

export default useUserFilms;
