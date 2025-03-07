import React, { useEffect, useState, useCallback } from 'react';
import { firestore, auth, collection, query, where, getDocs, doc, getDoc, limit } from '../../firebase/firebase';
import { getDocsFromCache } from 'firebase/firestore';
import styles from './Home.module.css';
import Banner from '../../components/Banner/Banner';
import Filmcard from '../../components/Filmcard/Filmcard';
import { useNavigate } from 'react-router';

const Home = () => {
  const [user, setUser] = useState(null);
  const [userGenres, setUserGenres] = useState([]);
  const [movies, setMovies] = useState([]); // Movies to display
  const [pendingMovies, setPendingMovies] = useState(null); // Newly fetched movies (not yet shown)
  const [loading, setLoading] = useState(false);
  const [previousMovieIds, setPreviousMovieIds] = useState([]); // IDs of previously shown movies

  const navigate = useNavigate();

  // Listen for auth changes.
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  // Navigate to movie details when a movie is clicked.
  const handleMovieClick = (movieId) => {
    navigate(`/movie/${movieId}`);
  };

  // Fetch the user's preferred genres.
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

  // Helper function to shuffle an array.
  const shuffleArray = (array) => {
    const shuffledArray = [...array];
    for (let i = shuffledArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffledArray[i], shuffledArray[j]] = [shuffledArray[j], shuffledArray[i]];
    }
    return shuffledArray;
  };

  // Process the fetched movies, filtering out movies that were shown previously.
  const handleMovieData = useCallback(
    (snapshot) => {
      const movieList = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      const shuffledMovies = shuffleArray(movieList);
      const filteredMovies = shuffledMovies.filter((movie) => !previousMovieIds.includes(movie.id));
      // If there are at least 8 new movies, use them; otherwise fall back to the full shuffled list.
      const finalMovies = filteredMovies.length >= 8 ? filteredMovies.slice(0, 8) : shuffledMovies.slice(0, 8);

      // Save the new batch in localStorage.
      localStorage.setItem('cachedMovies', JSON.stringify(finalMovies));
      setPendingMovies(finalMovies);
    },
    [previousMovieIds]
  );

  // Fetch movies from Firestore using the cache first, then network.
  const fetchMovies = useCallback(async () => {
    setLoading(true);

    let movieQuery = collection(firestore, 'movies');
    if (userGenres.length > 0) {
      movieQuery = query(movieQuery, where('genres', 'array-contains-any', userGenres));
    }
    movieQuery = query(movieQuery, limit(100));

    try {
      const snapshot = await getDocsFromCache(movieQuery);
      if (snapshot.empty) {
        console.log('No cached data, fetching from Firestore...');
        const freshSnapshot = await getDocs(movieQuery);
        handleMovieData(freshSnapshot);
      } else {
        console.log('Loaded from cache!');
        handleMovieData(snapshot);
      }
    } catch (error) {
      console.error('Error fetching movies:', error);
      try {
        const freshSnapshot = await getDocs(movieQuery);
        handleMovieData(freshSnapshot);
      } catch (networkError) {
        console.error('Network error fetching movies:', networkError);
      }
    } finally {
      setLoading(false);
    }
  }, [userGenres, handleMovieData]);

  // When new movies are fully fetched, update the display and track their IDs.
  useEffect(() => {
    if (pendingMovies !== null) {
      setMovies(pendingMovies);
      setPreviousMovieIds(pendingMovies.map((movie) => movie.id));
      setPendingMovies(null);
    }
  }, [pendingMovies]);

  // On component mount, load cached movies if available; otherwise, fetch movies.
  useEffect(() => {
    const cached = localStorage.getItem('cachedMovies');
    if (cached) {
      setMovies(JSON.parse(cached));
    } else {
      fetchMovies();
    }
  }, [fetchMovies]);

  // Refresh movies by clearing the cache and fetching a new batch.
  const refreshMovies = async () => {
    localStorage.removeItem('cachedMovies');
    await fetchMovies();
  };

  if (!user) {
    return <div>Please log in to see your movie recommendations.</div>;
  }

  return (
    <div className={styles.container}>
      <Banner />
      <h1 className={styles.title}>Your Movie Recommendations</h1>
      <button onClick={() => navigate("/swipe")} className={styles.swipeButton}>
        Start Swiping 
      </button>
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
