import useUserFilms from "./useUserFilms";
import { useCallback, useEffect, useState } from 'react';
import LogisticRegression from 'ml-logistic-regression';
import { Matrix } from 'ml-matrix';
import { collection, query, limit, getDocs } from 'firebase/firestore';
import { firestore, auth } from '../firebase/firebase'; 

const useLearnFilms = () => {
  const [isLoading, setIsLoading] = useState(false);

  const [recommendedMovies, setRecommendedMovies] = useState([]);
  const [unseenMovies, setUnseenMovies] = useState([]);
  const { likedFilmIds, dislikedFilmIds } = useUserFilms(auth.currentUser?.uid || "");
  const [likedMovies, setLikedMovies] = useState([]);
  const [dislikedMovies, setDislikedMovies] = useState([]);

  const handleMovieData = useCallback((snapshot) => {
    const movieList = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    const visibleMovies = movieList.filter((movie) => movie.visible !== false);

    const unseenMovies = visibleMovies.filter((movie) => 
      !(likedFilmIds.includes(movie.id) || dislikedFilmIds.includes(movie.id))
    );
    setUnseenMovies(unseenMovies);
    const likedMovies = visibleMovies.filter((movie) => likedFilmIds.includes(movie.id));
    setLikedMovies(likedMovies);
    const dislikedMovies = visibleMovies.filter((movie) => dislikedFilmIds.includes(movie.id));
    setDislikedMovies(dislikedMovies);
  }, [likedFilmIds, dislikedFilmIds]);

  useEffect(() => {
    const fetchMovies = async () => {
      setIsLoading(true);
      try {
        const moviesCollection = collection(firestore, 'movies');
        const moviesQuery = query(moviesCollection, limit(200));
        const querySnapshot = await getDocs(moviesQuery);
        handleMovieData(querySnapshot);
      } catch (error) {
        console.error('Error fetching movies:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchMovies();
  }, [handleMovieData]);

  const Dictionaries = {
    "Action": 3, "Adventure": 4, "Romance": 5, "Fantasy": 6, "Animation": 7,
    "Comedy": 8, "Crime": 9, "Documentary": 10, "Drama": 11, "Family": 12,
    "History": 13, "Horror": 14, "Science Fiction": 15, "Thriller": 16,
    "TV Movie": 17, "War": 18, "Western": 19
  };

  const computeRecommendations = useCallback(() => {
    if (!unseenMovies || unseenMovies.length === 0) return;

    if (!likedMovies?.length && !dislikedMovies?.length) {
      setRecommendedMovies(unseenMovies);
      return;
    }

    const no_likes = likedFilmIds.length;
    const no_dislikes = dislikedFilmIds.length;
    const sample_size = no_dislikes + no_likes;
    const no_covariates = 20;

    const zeros = Array(no_dislikes).fill(0);
    const ones = Array(no_likes).fill(1);
    const Y_arr = zeros.concat(ones);
    const Y = Matrix.columnVector(Y_arr);

    const X_data_matrix = Matrix.zeros(sample_size, no_covariates);
    const Xtest = Matrix.zeros(unseenMovies.length, no_covariates);

    // Populate Xtest with unseen movies
    for (let i = 0; i < unseenMovies.length; i++) {
      Xtest.set(i, 0, unseenMovies[i].rating || 0);
      Xtest.set(i, 1, unseenMovies[i].popularity || 0);
      Xtest.set(i, 2, new Date(unseenMovies[i].release_date || '1970-01-01').getFullYear());
      const genres = unseenMovies[i].genres || [];
      genres.forEach((genre) => {
        const col = Dictionaries[genre];
        if (col !== undefined) Xtest.set(i, col, 1);
      });
    }

    // Populate X_data_matrix with training data
    for (let i = 0; i < no_dislikes; i++) {
      X_data_matrix.set(i, 0, dislikedMovies[i]?.rating || 0);
      X_data_matrix.set(i, 1, dislikedMovies[i]?.popularity || 0);
      X_data_matrix.set(i, 2, new Date(dislikedMovies[i]?.release_date || '1970-01-01').getFullYear());
      const genres = dislikedMovies[i]?.genres || [];
      genres.forEach((genre) => {
        const col = Dictionaries[genre];
        if (col !== undefined) X_data_matrix.set(i, col, 1);
      });
    }
    for (let i = 0; i < no_likes; i++) {
      const rowIndex = i + no_dislikes;
      X_data_matrix.set(rowIndex, 0, likedMovies[i]?.rating || 0);
      X_data_matrix.set(rowIndex, 1, likedMovies[i]?.popularity || 0);
      X_data_matrix.set(rowIndex, 2, new Date(likedMovies[i]?.release_date || '1970-01-01').getFullYear());
      const genres = likedMovies[i]?.genres || [];
      genres.forEach((genre) => {
        const col = Dictionaries[genre];
        if (col !== undefined) X_data_matrix.set(rowIndex, col, 1);
      });
    }

    const logreg = new LogisticRegression({ numSteps: 1000, learningRate: 5e-2 });


    if (sample_size > 0) {
      logreg.train(X_data_matrix, Y);
      const finalResults = logreg.predict(Xtest);

      console.log(logreg.classifiers[0].weights);

      const recommended = unseenMovies
        .map((movie, index) => ({
          ...movie,
          score: finalResults[index],
        }))
        .filter((movie) => movie.score >= 0)
        .sort((a, b) => b.score - a.score);
      console.log(finalResults);

      setRecommendedMovies(recommended);
    } else {
      setRecommendedMovies(unseenMovies);
    }
  }, [unseenMovies, likedMovies, dislikedMovies]);

  useEffect(() => {
    computeRecommendations();
  }, [computeRecommendations]);

  return { recommendedMovies, isLoading };
};

export default useLearnFilms;