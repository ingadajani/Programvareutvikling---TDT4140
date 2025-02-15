import { firestore } from "../firebase/firebase"; // Import Firestore from firebase.js
import { collection, addDoc } from "firebase/firestore";

const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const TMDB_API_KEY = process.env.REACT_APP_TMDB_API_KEY;

// Fetch popular movies from TMDB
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

// Fetch movie details including genres
async function fetchMovieDetails(movieId) {
  const url = `${TMDB_BASE_URL}/movie/${movieId}?api_key=${TMDB_API_KEY}&language=en-US`;

  try {
    const response = await fetch(url);
    const data = await response.json();
    return data;
  } catch (error) {
    console.error(`Error fetching movie details for ID ${movieId}:`, error);
    return null;
  }
}

// Add movie to Firestore with genre information
async function addMovieToFirestore(movie) {
  try {
    // Fetch movie details to get genre information
    const movieDetails = await fetchMovieDetails(movie.id);

    if (!movieDetails) {
      console.error(`Could not fetch details for movie: ${movie.title}`);
      return;
    }

    const movieDoc = {
      id: movie.id, // TMDB movie ID
      title: movie.title,
      overview: movie.overview,
      poster: `https://image.tmdb.org/t/p/w500${movie.poster_path}`,
      release_date: movie.release_date,
      rating: movie.vote_average,
      popularity: movie.popularity,
      genres: movieDetails.genres.map((genre) => genre.name), // Extract genre names
    };

    await addDoc(collection(firestore, "movies"), movieDoc);
    console.log(`Added movie: ${movie.title}`);
  } catch (error) {
    console.error("Error adding movie to Firestore:", error);
  }
}

// Function to import movies to Firestore
async function importMoviesToFirestore() {
  const totalPages = 10; // Number of pages to fetch

  for (let page = 1; page <= totalPages; page++) {
    console.log(`Fetching movies from page ${page}...`);

    // Fetch movies for the current page
    const movies = await fetchPopularMovies(page);

    // If no movies are returned, stop the import process
    if (movies.length === 0) {
      console.log(`No movies found on page ${page}. Stopping import.`);
      break;
    }

    // Add each movie to Firestore
    for (const movie of movies) {
      await addMovieToFirestore(movie);
    }

    console.log(`Finished importing movies from page ${page}.`);
  }

  console.log("Finished importing all movies.");
}

export { fetchPopularMovies, addMovieToFirestore, importMoviesToFirestore };