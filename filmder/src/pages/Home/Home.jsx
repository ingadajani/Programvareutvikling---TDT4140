// Home.js
import React, { useEffect, useState } from 'react';
import { auth } from '../../firebase/firebase';
import styles from './Home.module.css';
import Banner from '../../components/Banner/Banner';
import Filmcard from '../../components/Filmcard/Filmcard';
import { useNavigate } from 'react-router';
import useUserGenres from '../../hooks/useUserGenres';
import useMovies from '../../hooks/useMovies';

const Home = () => {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  const userGenres = useUserGenres(user);
  const { movies, loading, refreshMovies } = useMovies(userGenres);

  const handleMovieClick = (movieId) => {
    navigate(`/movie/${movieId}`);
  };

  if (!user) {
    return <div>Please log in to see your movie recommendations.</div>;
  }

  return (
    <div className={styles.container}>
      <Banner />
      <h1 className={styles.title}>Your Movie Recommendations</h1>
      <button onClick={refreshMovies} className={styles.refreshButton}>
        Refresh Movies
      </button>
      <div className={styles.moviesList}>
        {loading && movies.length === 0 ? (
          <p>Loading movies...</p>
        ) : movies.length > 0 ? (
          movies.map((movie, index) => (
            <div key={`${movie.id}-${index}`} onClick={() => handleMovieClick(movie.id)}>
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

export default Home;