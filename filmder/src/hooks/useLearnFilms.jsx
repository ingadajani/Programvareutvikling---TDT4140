import { useUserFilms } from "./useUserFilms";
import { useCallback, useEffect, useState } from 'react';
const LogisticRegression = require('ml-logistic-regression');
import { Matrix } from 'ml-matrix';
import { collection, query, limit, getDocs } from 'firebase/firestore';
import { firestore, auth } from '../firebase/firebase'; // Ensure auth is imported

const useLearnFilms = () => {
  const [recommendedMovies, setRecommendedMovies] = useState([]);
  const [pendingMovies, setPendingMovies] = useState(null);
  const [loading, setLoading] = useState(false);

  const [likedFilms, dislikedFilms] = useUserFilms(auth.currentUser?.uid || ""); // Fallback for no user
  const likes = likedFilms(); // Array of liked movie objects
  const dislikes = dislikedFilms(); // Array of disliked movie objects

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

    const zeros = Matrix.zeros(no_dislikes, 1);
    const ones = Matrix.ones(no_likes, 1);
    const Y = Matrix.concat(zeros, ones, 0);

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

  return { recommendedMovies, loading };
};

export default useLearnFilms;


// import { useUserFilms } from "./useUserFilms";
// import { useCallback, useEffect, useState } from 'react';
// import { LogisticRegression } from 'ml-logistic-regression';
// import { Matrix } from 'ml-matrix';
// import { collection, query, limit, getDocs } from 'firebase/firestore';
// import { firestore } from './firebase';

// const useLearnFilms = () => {
//     const [Movies, setMovies] = useState([]);
//     const [pendingMovies, setPendingMovies] = useState(null);
//     const [loading, setLoading] = useState(false);

//     const [likedFilms, dislikedFilms] = useUserFilms(auth.currentUser.uid);

//     const likedIds = likedFilms();
//     const dislikedIds = dislikedFilms();

//     useEffect(() => {
//         let isMounted = true;
//         const fetchMovies = async () => {
//             try {
//                 setLoading(true);
//                 const moviesCollection = collection(firestore, 'movies');
//                 const moviesQuery = query(moviesCollection, limit(200));
//                 const querySnapshot = await getDocs(moviesQuery);
//                 if (isMounted) {
//                     handleMovieData(querySnapshot);
//                 }
//             } catch (error) {
//                 console.error('Error fetching movies:', error);
//             } finally {
//                 if (isMounted) setLoading(false);
//             }
//         };

//         fetchMovies();
//         return () => {
//             isMounted = false;
//         };
//     }, [handleMovieData]);

//     const seenMovies = likes.concat(dislikes);

//     const handleMovieData = useCallback(
//         (snapshot) => {
//             const movieList = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
//             const visibleMovies = movieList.filter((movie) => movie.visible !== false);

//             const liked = visibleMovies.filter((filmObject) => {return(likedIds.includes(filmObject.id))})
//             const disliked = visibleMovies.filter((filmObject) => {return(dislikedIds.includes(filmObject.id))})
//             const unseen = visibleMovies.filter((filmObject) => {return(!(dislikedIds.includes(filmObject.id) && likedIds.includes(filmObject.id)))})


//             setPendingMovies(visibleMovies);
//         },
//         [seenMovies]
//     );

//     const no_likes = likedIds.length;
//     const no_dislikes = dislikedIds.length;

//     const Dictionaries = {
//         "Action": 3,
//         "Adventure": 4,
//         "Romance": 5,
//         "Fantasy": 6,
//         "Animation": 7,
//         "Comedy": 8,
//         "Crime": 9,
//         "Documentary": 10,
//         "Drama": 11,
//         "Family": 12,
//         "History": 13,
//         "Horror": 14,
//         "Science Fiction": 15,
//         "Thriller": 16,
//         "TV Movie": 17,
//         "War": 18,
//         "Western": 19
//     };

//     const zeros = Matrix.zeros(no_dislikes, 1);
//     const ones = Matrix.ones(no_likes, 1);
//     const Y = Matrix.concat(zeros, ones, 0);

//     const sample_size = no_dislikes + no_likes;
//     const no_covariates = 20;

//     const X_data_matrix = Matrix.zeros(sample_size, no_covariates);
//     const Xtest = Matrix.zeros(unseen ? unseen.length : 0, no_covariates);



//     if (unseen && unseen.length > 0) {
//         for (let i = 0; i < unseen.length; i++) {
//             Xtest.set(i, 0, unseen[i].rating || 0); // Default to 0 if undefined
//             Xtest.set(i, 1, unseen[i].popularity || 0);
//             Xtest.set(i, 2, new Date(unseen[i].release_date || '1970-01-01').getFullYear());

//             const genres = unseen[i].genres || [];
//             genres.forEach((genre) => {
//                 const col = Dictionaries[genre];
//                 if (col !== undefined) {
//                     Xtest.set(i, col, 1);
//                 }
//             });
//         }
//     }

//     for (let i = 0; i < no_dislikes; i++) {
//         X_data_matrix.set(i, 0, disliked[i].rating || 0);
//         X_data_matrix.set(i, 1, disliked[i].popularity || 0);
//         X_data_matrix.set(i, 2, new Date(disliked[i].release_date || '1970-01-01').getFullYear());

//         const genres = disliked[i].genres || [];
//         genres.forEach((genre) => {
//             const col = Dictionaries[genre];
//             if (col !== undefined) {
//                 X_data_matrix.set(i, col, 1);
//             }
//         });
//     }

//     for (let i = 0; i < no_likes; i++) {
//         const rowIndex = i + no_dislikes;
//         X_data_matrix.set(rowIndex, 0, liked[i].rating || 0);
//         X_data_matrix.set(rowIndex, 1, liked[i].popularity || 0);
//         X_data_matrix.set(rowIndex, 2, new Date(liked[i].release_date || '1970-01-01').getFullYear());

//         const genres = liked[i].genres || [];
//         genres.forEach((genre) => {
//             const col = Dictionaries[genre];
//             if (col !== undefined) {
//                 X_data_matrix.set(rowIndex, col, 1);
//             }
//         });
//     }

//     const logreg = new LogisticRegression({ numSteps: 1000, learningRate: 5e-3 });
//     logreg.train(X_data_matrix, Y);

//     const finalResults = logreg.predict(Xtest);

//     // Filter movies with a "good score" (e.g., probability >= 0.5)
//     const recommendedMovies = (pendingMovies || [])
//         .map((movie, index) => ({
//             ...movie,
//             score: finalResults[index] // Assuming finalResults is an array of probabilities
//         }))
//         .filter((movie) => movie.score >= 0.5) // Adjust threshold as needed
//         .sort((a, b) => b.score - a.score); // Sort by score in descending order

//     return recommendedMovies;
// };

// export default useLearnFilms;





// import { useUserFilms } from "./useUserFilms";
// import { useCallback, useState } from 'react';
// import { LogisticRegression } from 'ml-logistic-regression';
// import { Matrix } from 'ml-logistic-regression';
// import { useEffect } from 'react';
// import { collection, query, limit, getDocs } from 'firebase/firestore';
// import { firestore } from './firebase';



// const useLearnFilms = () => {

//     const[Movies, setMovies] = useState([]);
//     const[pendingMovies, setPendingMovies] = useState(null);
//     const [loading, setLoading] = useState(false);

//     const [likedFilms, dislikedFilms, updateLikedFilms, addNewLike, updateDislikedFilms, addNewDislike] = useUserFilms(auth.currentUser.uid);

//     const likes = likedFilms();
//     const dislikes = dislikedFilms();

//     useEffect(() => {
//       let isMounted = true;
//         const fetchMovies = async () => {
//             try {
//             setLoading(true);
//             const moviesCollection = collection(firestore, 'movies');
//             const moviesQuery = query(moviesCollection, limit(200));
//             const querySnapshot = await getDocs(moviesQuery);
//             handleMovieData(querySnapshot);
//             setMovies(moviesData);
//             } catch (error) {
//             console.error('Error fetching movies:', error);
//             } finally {
//             if (isMounted) setLoading(false);
//             }
//         }

//         fetchMovies();
//         return() => {
//           isMounted = false;
//         };
      
//     }, [handleMovieData]);


//     const seenMovies = likes.concat(dislikes);

//     const handleMovieData = useCallback(
//         (snapshot) => {
//           const movieList = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
//           const visibleMovies = movieList.filter((movie) => movie.visible !== false);
//           const filteredMovies = shuffledMovies.filter((movie) => !previousMovieIds.includes(movie.id));
//           // If there are at least 8 new movies, use them; otherwise fall back to the full shuffled list.
//           const finalMovies = filteredMovies.length >= 8 ? filteredMovies.slice(0, 8) : shuffledMovies.slice(0, 8);
    
//           // Save the new batch in localStorage.
//           setPendingMovies(finalMovies);
//         },
//         [seenMovies]
//       );
      
      

//       no_likes = likes.length
//       no_dislikes = dislikes.length
  
//       var zeros = Matrix.zeros(dislinkes.length, 1);
//       var ones = Matrix.ones(likes.length, 1);
      
//       const Y = Matrix.concat(zeros, ones, 0);

//       const sample_size = no_dislikes + no_likes
//       const no_covariates = 20

//       const X_data_matrix = Matrix.zeros(sample_size, no_covariates);

//       const Dictionaries = new Object();
//       Dictionaries["Action"] = 3
//       Dictionaries["Adventure"] = 4
//       Dictionaries["Romance"] = 5
//       Dictionaries["Fantasy"] = 6
//       Dictionaries["Animation"] = 7
//       Dictionaries["Comedy"] = 8
//       Dictionaries["Crime"] = 9
//       Dictionaries["Documentary"] = 10
//       Dictionaries["Drama"] = 11
//       Dictionaries["Family"] = 12
//       Dictionaries["History"] = 13
//       Dictionaries["Horror"] = 14
//       Dictionaries["Science Fiction"] = 15
//       Dictionaries["Thriller"] = 16
//       Dictionaries["TV Movie"] = 17
//       Dictionaries["War"] = 18
//       Dictionaries["Western"] = 19

      

//       const Xtest = new Matrix ([
        
//       ])

//       for(let i = 0; i < pendingMovies.length; i++){
//         Xtest[i, 0] = pendingMovies[i].rating() 
//         Xtest[i, 1] = pendingMovies[i].popularity() 
//         Xtest[i, 2] = pendingMovies[i].release_date()

//         const genres = pendingMovies[i].genres;

//         for (gerne in genres){
//           const col = Dictionaries[genre]
//           X_data_matrix[i, col] = 1;
//         }


//       for(let i = 0; i < no_dislikes; i++){
//         X_data_matrix[i, 0] = DislikedMovies[i].rating() 
//         X_data_matrix[i, 1] = DislikedMovies[i].popularity() 
//         X_data_matrix[i, 2] = DislikedMovies[i].release_date()

//         const genres = DislikedMovies[i].genres;

//         for (gerne in genres){
//           const col = Dictionaries[genre]
//           X_data_matrix[i, col] = 1;
//         }
//       }

      
//       for(let i = 0; i < no_likes; i++){
//         X_data_matrix[i + no_dislikes, 0] = LikedMovies[i].rating() 
//         X_data_matrix[i + no_dislikes, 1] = LikedMovies[i].popularity() 
//         X_data_matrix[i + no_dislikes, 2] = LikedMovies[i].release_date()

//         const genres = LikedMovies[i].genres;

//         for (gerne in genres){
//           const col = Dictionaries[genre]
//           X_data_matrix[i + no_dislikes, col] = 1;
//         }  
//       }
      
//       const logreg = new LogisticRegression({numSteps: 1000, learningRate: 5e-3});

//       logreg.train(X_data_matrix, Y);

//       const finalResults = logreg.predict(Xtest);

      




      
//     }
// }





      
      // X_data_matrix = [[rating, popularity, release_date, is_action, is_adventure, ...]]
    

      
    
        
    

    









