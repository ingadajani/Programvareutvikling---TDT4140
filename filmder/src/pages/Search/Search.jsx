import styles from "./Search.module.css";
import Banner from '../../components/Banner/Banner';
import { useState } from "react";
import { firestore, collection, query, where, getDocs } from "../../firebase/firebase";

const Search = () => {
  const [selectedGenres, setSelectedGenres] = useState([]);
  const [movies, setMovies] = useState([]);

  const genres = ["Western", "Fantasy", "Sci-Fi", "Horror", "Comedy", "Drama"]; 

  const handleGenreClick = (genre) => {
    setSelectedGenres((prevSelectedGenres) => {
      if (prevSelectedGenres.includes(genre)) {
        return prevSelectedGenres.filter((g) => g !== genre);
      } else {
        return [...prevSelectedGenres, genre];
      }
    });
  };

  const handleSearchByGenre = async () => {
    if (selectedGenres.length === 0) {
      setMovies([]);
      return;
    }

    const moviesRef = collection(firestore, "movies");
    const q = query(moviesRef, where("genres", "array-contains-any", selectedGenres));
    const querySnapshot = await getDocs(q);

    const results = querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

    // Filter movies to include only those that match ALL selected genres
    const filteredResults = results.filter((movie) =>
      selectedGenres.every((genre) => movie.genres.includes(genre))
    );

    setMovies(filteredResults);
  };

  return (
    <div className="searchContainer">
      
      <div className={styles.genreButtons}>
        {genres.map((genre) => (
          <button
            key={genre}
            onClick={() => handleGenreClick(genre)}
            className={selectedGenres.includes(genre) ? styles.active : ""}
          >
            {genre}
          </button>
        ))}
      </div>
      <button onClick={handleSearchByGenre}>Search by Genre</button>

      <ul className={styles.movieList}>
        {movies.length > 0 ? (
          movies.map((movie) => (
            <li key={movie.id} className={styles.movieItem}>
              <img
                src={movie.poster} // Assuming the image URL is stored in the `imageUrl` field
                alt={movie.title}
                className={styles.movieImage}
              />
              <p>{movie.title}</p>
            </li>
          ))
        ) : (
          <p>No movies found</p>
        )}
      </ul>
    </div>
  );
};

export default Search;