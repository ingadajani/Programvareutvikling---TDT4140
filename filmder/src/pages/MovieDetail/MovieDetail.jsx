import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { firestore, collection, query, getDocs, where} from "../../firebase/firebase";

const MovieDetail = () => {
  const { id } = useParams(); 
  const [movie, setMovie] = useState(null);

  useEffect(() => {
    const fetchMovie = async () => {
        const moviesRef = collection(firestore, "movies");
        const q = query(moviesRef, where("id", "==", parseInt(id)));
        const querySnapshot = await getDocs(q);

     if (!querySnapshot.empty) {
        const movieDoc = querySnapshot.docs[0]; 
        setMovie(movieDoc.data()); 
      } else {
        console.log("No movie found!");
      }
    };

    fetchMovie();
  }, [id]); 

  if (!movie) return <div>Loading...</div>;

  return (
    <div>
      <h1>{movie.title}</h1>
      <img src={movie.poster} alt={movie.title} />
      <p>{movie.overview}</p>
      <p>Rating: {movie.rating}</p>
      <p>Release Date: {movie.release_date}</p>
      <p>Genres: {movie.genres.join(", ")}</p>
    </div>
  );
};

export default MovieDetail;
