import { useState, useEffect, useCallback } from 'react';
import { getFirestore, collection, query, where, getDocs, limit, getDocsFromCache } from 'firebase/firestore';

const shuffleArray = (array) => {
  const shuffledArray = [...array];
  for (let i = shuffledArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffledArray[i], shuffledArray[j]] = [shuffledArray[j], shuffledArray[i]];
  }
  return shuffledArray;
};

const useMovies = (userGenres) => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [previousMovieIds, setPreviousMovieIds] = useState([]);

  const handleMovieData = useCallback((snapshot) => {
    const movieList = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    const shuffledMovies = shuffleArray(movieList);
    const visibleMovies = shuffledMovies.filter((movie) => movie.visible !== false);
    const filteredMovies = visibleMovies.filter((movie) => !previousMovieIds.includes(movie.id));
    const finalMovies = filteredMovies.length >= 8 ? filteredMovies.slice(0, 8) : visibleMovies.slice(0, 8);
    localStorage.setItem('cachedMovies', JSON.stringify(finalMovies));
    setMovies(finalMovies);
    setPreviousMovieIds(finalMovies.map((movie) => movie.id));
  }, [previousMovieIds]);

  const fetchMovies = useCallback(async () => {
    setLoading(true);
    let movieQuery = collection(getFirestore(), 'movies');
    if (userGenres.length > 0) {
      movieQuery = query(movieQuery, where('genres', 'array-contains-any', userGenres));
    }
    movieQuery = query(movieQuery, limit(100));

    try {
      const snapshot = await getDocsFromCache(movieQuery);
      if (snapshot.empty) {
        const freshSnapshot = await getDocs(movieQuery);
        handleMovieData(freshSnapshot);
      } else {
        handleMovieData(snapshot);
      }
    } catch (error) {
      console.error('Error fetching movies:', error);
      const freshSnapshot = await getDocs(movieQuery);
      handleMovieData(freshSnapshot);
    } finally {
      setLoading(false);
    }
  }, [userGenres, handleMovieData]);

  useEffect(() => {
    const cached = localStorage.getItem('cachedMovies');
    if (cached) {
      setMovies(JSON.parse(cached));
    } else {
      fetchMovies();
    }
  }, [fetchMovies]);

  const refreshMovies = async () => {
    localStorage.removeItem('cachedMovies');
    await fetchMovies();
  };

  return { movies, loading, fetchMovies, refreshMovies };
};

export default useMovies;