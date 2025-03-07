import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router';
import { firestore, collection, query, getDocs, where } from '../../firebase/firebase';
import styles from './MovieDetail.module.css';
import Banner from '../../components/Banner/Banner';
import axios from 'axios';

const MovieDetail = () => {
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [trailerUrl, setTrailerUrl] = useState('');

  const YOUTUBE_API_KEY = 'AIzaSyA-NRwY1TZgVROirjeNjalDsHH2hW7MTZ4';

  useEffect(() => {
    const fetchMovie = async () => {
      const moviesRef = collection(firestore, 'movies');
      const q = query(moviesRef, where('id', '==', parseInt(id)));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        const movieDoc = querySnapshot.docs[0];
        setMovie(movieDoc.data());
        fetchTrailer(movieDoc.data().title);
      } else {
        console.log('No movie found!');
      }
    };

    const fetchTrailer = async (title) => {
      try {
        const response = await axios.get('https://www.googleapis.com/youtube/v3/search', {
          params: {
            part: 'snippet',
            q: `${title} trailer`,
            key: YOUTUBE_API_KEY,
            maxResults: 1,
            type: 'video'
          }
        });
        const videoId = response.data.items[0].id.videoId;
        setTrailerUrl(`https://www.youtube.com/embed/${videoId}`);
      } catch (error) {
        console.error('Error fetching trailer:', error);
      }
    };

    fetchMovie();
  }, [id]);

  if (!movie) return <div>Loading...</div>;

  const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(movie.title + ' trailer')}`;

  return (
    <div className={styles.container}>
      <Banner></Banner>
      <div className={styles.movieHeader}>
        <h1>{movie.title}</h1>
      </div>
      <div>
      {trailerUrl ? (
          <iframe
            className={styles.movieTrailer}
            src={trailerUrl}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope"
            allowFullScreen
            onError={(e) => console.error('Error loading iframe:', e)}
          ></iframe>
        ) : (
          <p>Loading trailer...</p>
        )}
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
