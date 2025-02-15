import React, { useEffect, useState } from 'react';
import { firestore, auth, collection, query, where, getDocs, doc, getDoc, limit } from '../../firebase/firebase';
import styles from './Home.module.css';
import Banner from '../../components/Banner/Banner';
import Filmcard from '../../components/Filmcard/Filmcard';
import { useNavigate } from 'react-router';

const Home = () => {
  const [user, setUser] = useState(null);
  const [userGenres, setUserGenres] = useState([]);
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true); // To handle loading state
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((currentUser) => {
      setUser(currentUser); // Set user when logged in
    });

    return () => unsubscribe();
  }, []);

  const handleMovieClick = (movieId) => {
    navigate(`/movie/${movieId}`); // Navigate to the movie details page
  };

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

  const fetchMovies = async () => {
    setLoading(true);

    // Check if movies are cached in localStorage
    const cachedMovies = localStorage.getItem('cachedMovies');
    if (cachedMovies) {
      setMovies(JSON.parse(cachedMovies));
      setLoading(false);
      return;
    }

    let movieQuery = collection(firestore, 'movies');
    if (userGenres.length > 0) {
      movieQuery = query(movieQuery, where('genres', 'array-contains-any', userGenres));
    }
    movieQuery = query(movieQuery, limit(100));

    try {
      const snapshot = await getDocs(movieQuery);
      const movieList = snapshot.docs.map((doc) => doc.data());
      const shuffledMovies = shuffleArray(movieList).slice(0, 16);

      // Cache the movies in localStorage
      localStorage.setItem('cachedMovies', JSON.stringify(shuffledMovies));

      setMovies(shuffledMovies);
    } catch (error) {
      console.error('Error fetching movies:', error);
    } finally {
      setLoading(false);
    }
  };

  // Helper function to shuffle an array
  const shuffleArray = (array) => {
    const shuffledArray = [...array];
    for (let i = shuffledArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffledArray[i], shuffledArray[j]] = [shuffledArray[j], shuffledArray[i]]; // Swap elements
    }
    return shuffledArray;
  };

  // Clear cache when refreshing movies
  const refreshMovies = async () => {
    localStorage.removeItem('cachedMovies');
    setMovies([]);
    await fetchMovies();
  };

  useEffect(() => {
    if (userGenres.length > 0) {
      fetchMovies(); // Fetch movies when genres are loaded
    } else {
      fetchMovies(); // Fetch random movies if no genres
    }
  }, [userGenres]);

  if (!user) {
    return <div>Please log in to see your movie recommendations.</div>;
  }

  return (
    <div className={styles.container}>
      <Banner />
      <button onClick={refreshMovies} className={styles.refreshButton}>
        Refresh Movies
      </button>
      <div className={styles.moviesList}>
        {loading ? (
          <p>Loading movies...</p>
        ) : movies.length > 0 ? (
          movies.map((movie) => (
            <div key={movie.id} onClick={() => handleMovieClick(movie.id)}>
              <Filmcard
                key={movie.id}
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
