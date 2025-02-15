import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { firestore, collection, query, getDocs, where } from '../../firebase/firebase';
import styles from './MovieDetail.module.css'; // Import the CSS Module
import Banner from '../../components/Banner/Banner';

const MovieDetail = () => {
  const { id } = useParams();
  const [movie, setMovie] = useState(null);

  useEffect(() => {
    const fetchMovie = async () => {
      const moviesRef = collection(firestore, 'movies');
      const q = query(moviesRef, where('id', '==', parseInt(id)));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        const movieDoc = querySnapshot.docs[0];
        setMovie(movieDoc.data());
      } else {
        console.log('No movie found!');
      }
    };

    fetchMovie();
  }, [id]);

  if (!movie) return <div>Loading...</div>;

  return (
    <div className={styles.container}>
      <Banner></Banner>
      <div className={styles.movieHeader}>
        <h1>{movie.title}</h1>
      </div>
      <div className={styles.moviePoster}>
        <img src={movie.poster} alt={movie.title} />
      </div>
      <div className={styles.movieInfo}>
        <p className={styles.movieOverview}>{movie.overview}</p>
        <p className={styles.releaseDate}>Release Date: {movie.release_date}</p>
        <p className={styles.rating}>Rating: {movie.rating}</p>
        <p className={styles.genres}>Genres: {movie.genres.join(', ')}</p>
        <a
          className={styles.movieButton}
          href={`https://www.themoviedb.org/movie/${id}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          View on TMDB
        </a>
      </div>
    </div>
  );
};

export default MovieDetail;
