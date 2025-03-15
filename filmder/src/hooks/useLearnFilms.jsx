import { useUserFilms } from "./useUserFilms";
import { useCallback, useEffect, useState } from 'react';
import { LogisticRegression } from 'ml-logistic-regression';
import { Matrix } from 'ml-matrix';
import { collection, query, limit, getDocs } from 'firebase/firestore';
import { firestore } from './firebase';

const useLearnFilms = () => {
    const [Movies, setMovies] = useState([]);
    const [pendingMovies, setPendingMovies] = useState(null);
    const [loading, setLoading] = useState(false);

    const [likedFilms, dislikedFilms] = useUserFilms(auth.currentUser.uid);

    const likes = likedFilms();
    const dislikes = dislikedFilms();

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

    const seenMovies = likes.concat(dislikes);

    const handleMovieData = useCallback(
        (snapshot) => {
            const movieList = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
            const visibleMovies = movieList.filter((movie) => movie.visible !== false);
            const shuffledMovies = visibleMovies.sort(() => Math.random() - 0.5);
            const filteredMovies = shuffledMovies.filter((movie) => !seenMovies.includes(movie.id));
            const finalMovies = filteredMovies.length >= 8 ? filteredMovies.slice(0, 8) : shuffledMovies.slice(0, 8);

            setPendingMovies(finalMovies);
        },
        [seenMovies]
    );

    const no_likes = likes.length;
    const no_dislikes = dislikes.length;

    const Dictionaries = {
        "Action": 3,
        "Adventure": 4,
        "Romance": 5,
        "Fantasy": 6,
        "Animation": 7,
        "Comedy": 8,
        "Crime": 9,
        "Documentary": 10,
        "Drama": 11,
        "Family": 12,
        "History": 13,
        "Horror": 14,
        "Science Fiction": 15,
        "Thriller": 16,
        "TV Movie": 17,
        "War": 18,
        "Western": 19
    };

    const zeros = Matrix.zeros(no_dislikes, 1);
    const ones = Matrix.ones(no_likes, 1);
    const Y = Matrix.concat(zeros, ones, 0);

    const sample_size = no_dislikes + no_likes;
    const no_covariates = 20;

    const X_data_matrix = Matrix.zeros(sample_size, no_covariates);
    const Xtest = Matrix.zeros(pendingMovies ? pendingMovies.length : 0, no_covariates);

    if (pendingMovies && pendingMovies.length > 0) {
        for (let i = 0; i < pendingMovies.length; i++) {
            Xtest.set(i, 0, pendingMovies[i].rating || 0); // Default to 0 if undefined
            Xtest.set(i, 1, pendingMovies[i].popularity || 0);
            Xtest.set(i, 2, new Date(pendingMovies[i].release_date || '1970-01-01').getFullYear());

            const genres = pendingMovies[i].genres || [];
            genres.forEach((genre) => {
                const col = Dictionaries[genre];
                if (col !== undefined) {
                    Xtest.set(i, col, 1);
                }
            });
        }
    }

    for (let i = 0; i < no_dislikes; i++) {
        X_data_matrix.set(i, 0, dislikes[i].rating || 0);
        X_data_matrix.set(i, 1, dislikes[i].popularity || 0);
        X_data_matrix.set(i, 2, new Date(dislikes[i].release_date || '1970-01-01').getFullYear());

        const genres = dislikes[i].genres || [];
        genres.forEach((genre) => {
            const col = Dictionaries[genre];
            if (col !== undefined) {
                X_data_matrix.set(i, col, 1);
            }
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
            if (col !== undefined) {
                X_data_matrix.set(rowIndex, col, 1);
            }
        });
    }

    const logreg = new LogisticRegression({ numSteps: 1000, learningRate: 5e-3 });
    logreg.train(X_data_matrix, Y);

    const finalResults = logreg.predict(Xtest);

    // Filter movies with a "good score" (e.g., probability >= 0.5)
    const recommendedMovies = (pendingMovies || [])
        .map((movie, index) => ({
            ...movie,
            score: finalResults[index] // Assuming finalResults is an array of probabilities
        }))
        .filter((movie) => movie.score >= 0.5) // Adjust threshold as needed
        .sort((a, b) => b.score - a.score); // Sort by score in descending order

    return recommendedMovies;
};

export default useLearnFilms;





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
    

      
    
        
    

    









