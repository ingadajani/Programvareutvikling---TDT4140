import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { firestore, collection, query, where, getDocs } from '../../firebase/firebase';
import styles from './Search.module.css';
import Banner from '../../components/Banner/Banner';
import Filmcard from '../../components/Filmcard/Filmcard';

const Search = () => {
  const [selectedGenres, setSelectedGenres] = useState([]);
  const [movies, setMovies] = useState([]);
  const [hasSearched, setHasSearched] = useState(false); // Track if a search has been performed
  const navigate = useNavigate();

  const genres = [
    'Action',
    'Adventure',
    'Animation',
    'Comedy',
    'Crime',
    'Documentary',
    'Drama',
    'Family',
    'Fantasy',
    'History',
    'Horror',
    'Music',
    'Mystery',
    'Romance',
    'Science Fiction',
    'Thriller',
    'TV Movie',
    'War',
    'Western',
  ];

  // Toggle genre selection
  const handleGenreClick = (genre) => {
    setSelectedGenres((prevGenres) =>
      prevGenres.includes(genre)
        ? prevGenres.filter((g) => g !== genre)
        : [...prevGenres, genre]
    );
  };

  // Fetch movies based on selected genres
  const handleSearchByGenre = async () => {
    setHasSearched(true); // Mark that a search has been attempted
    setMovies([]); // Reset movie list

    if (selectedGenres.length === 0) return;

    const moviesRef = collection(firestore, 'movies');
    const q = query(moviesRef, where('genres', 'array-contains-any', selectedGenres));
    const querySnapshot = await getDocs(q);

    const results = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    // Filter to ensure movies include ALL selected genres
    const filteredResults = results.filter(
      (movie) => movie.visible !== false && selectedGenres.every((genre) => movie.genres.includes(genre))
    );

    setMovies(filteredResults);
  };

  // Navigate to movie details page
  const handleMovieClick = (movieId) => {
    navigate(`/movie/${movieId}`);
  };

  return (
    <div className={styles.container}>
      <Banner />

      {/* Explanatory Text */}
      <div className={styles.explanation}>
        <h2>Discover Movies by Genre</h2>
        <p>
          Select one or more genres below and click the "Search by Genre" button to find movies that match your interests.
          Only movies that include <strong>all</strong> selected genres will be displayed.
        </p>
      </div>

      {/* Genre Buttons Container */}
      <div className={styles.genreContainer}>
        <div className={styles.genreButtons}>
          {genres.map((genre) => (
            <button
              key={genre}
              onClick={() => handleGenreClick(genre)}
              className={selectedGenres.includes(genre) ? styles.active : ''}
            >
              {genre}
            </button>
          ))}
        </div>
      </div>

      <button onClick={handleSearchByGenre} className={styles.searchButton}>
        Search by Genre
      </button>

      {/* Movie Grid */}
      <div className={styles.movieGrid}>
        {movies.length > 0 ? (
          movies.map((movie) => (
            <div
              key={movie.id}
              onClick={() => handleMovieClick(movie.id)}
              className={styles.movieCard}
            >
              <Filmcard
                poster={movie.poster}
                title={movie.title}
                genres={movie.genres}
                release_date={movie.release_date}
                rating={movie.rating}
                overview={movie.overview}
              />
            </div>
          ))
        ) : (
          // Only show "No movies found" if a search has been executed
          hasSearched && <p className={styles.noMovies}>No movies found</p>
        )}
      </div>
    </div>
  );
};

export default Search;
