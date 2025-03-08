
import { useEffect } from "react";
import { arrayUnion, doc, getDoc, updateDoc } from "firebase/firestore";
import { firestore } from "../firebase/firebase"; // Import Firestore instance

function getLikedFilms(userId) {

  useEffect(() => {
    const fetchData = async () => {
      const userDocRef = doc(firestore, "users", userId ); 
      const docSnap = await getDoc(userDocRef);

      if (docSnap.exists()) {
        likedFilmsArray = docSnap.data().likes; 
      } else {
        console.log("No such document!");
      }
    };

    fetchData();
  }, []);

  return likedFilmsArray;
}

function setLikedFilms(userId, likedFilmsArray){
  
  useEffect(() => {

    const docRef = doc(firestore, "users", userId);

    const setNew = async () => {
      try{
        await updateDoc(docRef, {likes: likedFilmsArray})
      } catch (error) {
        console.error("Could not set liked films: ", error)
      }
    }
    setNew();  
  })
}

function addNewLike(userId, likedFilmId){

  useEffect(() => {
    const docRef = doc(firestore, "users", userId);

    const addNew = async () => {
      await updateDoc(docRef, {
        likes: arrayUnion(likedFilmId)
      });
    }
  }
  )
}

function getDislikedFilms(userId) {

  useEffect(() => {
    const fetchData = async () => {
      const userDocRef = doc(firestore, "users", userId ); 
      const docSnap = await getDoc(userDocRef);

      if (docSnap.exists()) {
        likedFilmsArray = docSnap.data().dislikes; 
      } else {
        console.log("No such document!");
      }
    };

    fetchData();
  }, []);

  return likedFilmsArray;
}

function setDislikedFilms(userId, dislikedFilmsArray){
  
  useEffect(() => {

    const docRef = doc(firestore, "users", userId);

    const setNew = async () => {
      try{
        await updateDoc(docRef, {dislikes: dislikedFilmsArray})
      } catch (error) {
        console.error("Could not set liked films: ", error)
      }
    }
    setNew();  
  })
}

function addNewDislike(userId, dislikedFilmId){

  useEffect(() => {
    const docRef = doc(firestore, "users", userId);

    const addNew = async () => {
      await updateDoc(docRef, {
        dislikes: arrayUnion(dislikedFilmId)
      });
    }
  }
  )
}

export default { getLikedFilms, setLikedFilms, addNewLike, getDislikedFilms, setDislikedFilms, addNewDislike};

