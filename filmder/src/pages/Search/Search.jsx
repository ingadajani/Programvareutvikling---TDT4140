import React, { useState } from 'react';
import styles from './Search.module.css';
import Banner from '../../components/Banner/Banner';
import Filmcard from '../../components/Filmcard/Filmcard';
import { firestore, collection, query, where, getDocs } from '../../firebase/firebase';
import { useNavigate } from 'react-router-dom'; // Import useNavigate

const Search = () => {
  const [selectedGenres, setSelectedGenres] = useState([]);
  const [movies, setMovies] = useState([]);
  const navigate = useNavigate(); // Initialize navigate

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

  const handleGenreClick = (genre) => {
    setSelectedGenres((prevSelectedGenres) =>
      prevSelectedGenres.includes(genre)
        ? prevSelectedGenres.filter((g) => g !== genre)
        : [...prevSelectedGenres, genre]
    );
  };

  const handleSearchByGenre = async () => {
    setMovies([]);

    if (selectedGenres.length === 0) return;

    const moviesRef = collection(firestore, 'movies');
    const q = query(moviesRef, where('genres', 'array-contains-any', selectedGenres));
    const querySnapshot = await getDocs(q);

    const results = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    const filteredResults = results.filter((movie) => selectedGenres.every((genre) => movie.genres.includes(genre)));

    setMovies(filteredResults);
  };

  // Handle filmcard click to navigate to the movie details page
  const handleMovieClick = (movieId) => {
    navigate(`/movie/${movieId}`); // Navigate to the movie details page
  };

  return (
    <div className={styles.container}>
      <Banner />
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

      <button onClick={handleSearchByGenre} className={styles.searchButton}>
        Search by Genre
      </button>

      <div className={styles.movieGrid}>
        {movies.length > 0 ? (
          movies.map((movie) => (
            <div key={movie.id} onClick={() => handleMovieClick(movie.id)}>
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
          <p>No movies found</p>
        )}
      </div>
    </div>
  );
};

export default Search;
