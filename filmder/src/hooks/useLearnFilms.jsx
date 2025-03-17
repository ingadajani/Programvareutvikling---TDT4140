import { useUserFilms } from "./useUserFilms";
import { useCallback, useEffect, useState } from 'react';
import LogisticRegression from 'ml-logistic-regression';
import { Matrix } from 'ml-matrix';
import { collection, query, limit, getDocs } from 'firebase/firestore';
import { firestore, auth } from '../firebase/firebase'; // Ensure auth is imported

const useLearnFilms = () => {
  const [recommendedMovies, setRecommendedMovies] = useState([]);
  const [pendingMovies, setPendingMovies] = useState(null);
  const [loading, setLoading] = useState(false);

  const [likedFilms, dislikedFilms] = useUserFilms(auth.currentUser?.uid || ""); // Fallback for no user
  const likes = likedFilms; // Array of liked movie objects
  const dislikes = dislikedFilms; // Array of disliked movie objects

  // Move handleMovieData above useEffect
  const handleMovieData = useCallback((snapshot) => {
    const movieList = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    const visibleMovies = movieList.filter((movie) => movie.visible !== false);

    // Extract IDs of liked and disliked movies
    const likedIds = likes.map((movie) => movie.id);
    const dislikedIds = dislikes.map((movie) => movie.id);
    const seenIds = [...likedIds, ...dislikedIds];

    // Filter out movies the user has already seen
    const unseenMovies = visibleMovies.filter((movie) => !seenIds.includes(movie.id));
    setPendingMovies(unseenMovies);
  }, [likes, dislikes]);

  useEffect(() => {
    let isMounted = true;
    const fetchMovies = async () => {
      try {
        setLoading(true);
        const moviesCollection = collection(firestore, 'movies');
        const moviesQuery = query(moviesCollection, limit(200));
        const querySnapshot = await getDocs(moviesQuery);
        if (isMounted) {
          handleMovieData(querySnapshot);
        }
      } catch (error) {
        console.error('Error fetching movies:', error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchMovies();
    return () => {
      isMounted = false;
    };
  }, [handleMovieData]);

  const Dictionaries = {
    "Action": 3, "Adventure": 4, "Romance": 5, "Fantasy": 6, "Animation": 7,
    "Comedy": 8, "Crime": 9, "Documentary": 10, "Drama": 11, "Family": 12,
    "History": 13, "Horror": 14, "Science Fiction": 15, "Thriller": 16,
    "TV Movie": 17, "War": 18, "Western": 19
  };

  useEffect(() => {
    if (!pendingMovies || pendingMovies.length === 0) return;

    const no_likes = likes.length;
    const no_dislikes = dislikes.length;
    const sample_size = no_dislikes + no_likes;
    const no_covariates = 20;

    const zeros = Array(no_dislikes).fill(0)
    const ones = Array(no_likes).fill(1)
    const Y_arr = zeros.concat(ones)
    const Y = Matrix.columnVector(Y_arr);

    const X_data_matrix = Matrix.zeros(sample_size, no_covariates);
    const Xtest = Matrix.zeros(pendingMovies.length, no_covariates);

    // Populate Xtest with unseen movies
    for (let i = 0; i < pendingMovies.length; i++) {
      Xtest.set(i, 0, pendingMovies[i].rating || 0);
      Xtest.set(i, 1, pendingMovies[i].popularity || 0);
      Xtest.set(i, 2, new Date(pendingMovies[i].release_date || '1970-01-01').getFullYear());
      const genres = pendingMovies[i].genres || [];
      genres.forEach((genre) => {
        const col = Dictionaries[genre];
        if (col !== undefined) Xtest.set(i, col, 1);
      });
    }

    // Populate X_data_matrix with training data (likes and dislikes)
    for (let i = 0; i < no_dislikes; i++) {
      X_data_matrix.set(i, 0, dislikes[i].rating || 0);
      X_data_matrix.set(i, 1, dislikes[i].popularity || 0);
      X_data_matrix.set(i, 2, new Date(dislikes[i].release_date || '1970-01-01').getFullYear());
      const genres = dislikes[i].genres || [];
      genres.forEach((genre) => {
        const col = Dictionaries[genre];
        if (col !== undefined) X_data_matrix.set(i, col, 1);
      });
    }
    for (let i = 0; i < no_likes; i++) {
      const rowIndex = i + no_dislikes;
      X_data_matrix.set(rowIndex, 0, likes[i].rating || 0);
      X_data_matrix.set(rowIndex, 1, likes[i].popularity || 0);
      X_data_matrix.set(rowIndex, 2, new Date(likes[i].release_date || '1970-01-01').getFullYear());
      const genres = likes[i].genres || [];
      genres.forEach((genre) => {
        const col = Dictionaries[genre];
        if (col !== undefined) X_data_matrix.set(rowIndex, col, 1);
      });
    }

    // Train and predict
    const logreg = new LogisticRegression({ numSteps: 1000, learningRate: 5e-3 });
    if (sample_size > 0) { // Only train if there's data
      logreg.train(X_data_matrix, Y);
      const finalResults = logreg.predict(Xtest);

      // Generate recommendations
      const recommended = pendingMovies
        .map((movie, index) => ({
          ...movie,
          score: finalResults[index],
        }))
        .filter((movie) => movie.score >= 0.5)
        .sort((a, b) => b.score - a.score);

      setRecommendedMovies(recommended);
    } else {
      // If no training data, return unseen movies as fallback
      setRecommendedMovies(pendingMovies);
    }
  }, [pendingMovies, likes, dislikes]);

  return { recommendedMovies };
};

export default useLearnFilms;


    
        
    

    









