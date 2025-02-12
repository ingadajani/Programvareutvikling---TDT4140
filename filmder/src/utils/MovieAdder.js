import { firestore } from "../firebase/firebase"; // Import Firestore from firebase.js
import { collection, addDoc } from "firebase/firestore";

//util for adding movies to firestore from tmdb

const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const TMDB_API_KEY = process.env.REACT_APP_TMDB_API_KEY;


async function fetchPopularMovies(page = 1) {
    const url = `${TMDB_BASE_URL}/movie/popular?api_key=${TMDB_API_KEY}&language=en-US&page=${page}`;
  
    try {
      const response = await fetch(url);
      const data = await response.json();
      return data.results || []; // Return movies array or empty array
    } catch (error) {
      console.error(`Error fetching page ${page}:`, error);
      return [];
    }
  }

async function addMovieToFirestore(movie) {
    try {
      const movieDoc = {
        id: movie.id, // TMDB movie ID
        title: movie.title,
        overview: movie.overview,
        poster: `https://image.tmdb.org/t/p/w500${movie.poster_path}`,
        release_date: movie.release_date,
        rating: movie.vote_average,
        popularity: movie.popularity,
      };
  
      await addDoc(collection(firestore, "movies"), movieDoc);
      console.log(`Added movie: ${movie.title}`);
    } catch (error) {
      console.error("Error adding movie to Firestore:", error);
    }
  }




  export { fetchPopularMovies, addMovieToFirestore, importMoviesToFirestore };
