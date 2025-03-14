import { useUserFilms } from "./useUserFilms";
import { useCallback, useState } from 'react';


const useLearnFilms = () => {

    const[Movies, setMovies] = useState([]);
    const[pendingMovies, setPendingMovies] = useState(null);

    const [likedFilms, dislikedFilms, updateLikedFilms, addNewLike, updateDislikedFilms, addNewDislike] = useUserFilms(auth.currentUser.uid);

    const likes = likedFilms();
    const dislikes = dislikedFilms();

    useEffect(() => {
        const fetchMovies = async () => {
            try {
            setLoading(true);
            const moviesCollection = collection(firestore, 'movies');
            const moviesQuery = query(moviesCollection, limit(200));
            const querySnapshot = await getDocs(moviesQuery);
            handleMovieData(querySnapshot);
            setMovies(moviesData);
            } catch (error) {
            console.error('Error fetching movies:', error);
            } finally {
            setLoading(false);
            }
        }
    });


    const seenMovies = likes.concat(dislikes);

    const handleMovieData = useCallback(
        (snapshot) => {
          const movieList = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
          const visibleMovies = movieList.filter((movie) => movie.visible !== false);
          const filteredMovies = shuffledMovies.filter((movie) => !previousMovieIds.includes(movie.id));
          // If there are at least 8 new movies, use them; otherwise fall back to the full shuffled list.
          const finalMovies = filteredMovies.length >= 8 ? filteredMovies.slice(0, 8) : shuffledMovies.slice(0, 8);
    
          // Save the new batch in localStorage.
          setPendingMovies(finalMovies);
        },
        [seenMovies]
      );

      


    
        
    

    








}
