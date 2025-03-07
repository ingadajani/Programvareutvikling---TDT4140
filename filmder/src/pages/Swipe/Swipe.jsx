import React, { useState, useEffect } from 'react';
import { collection, query, limit, getDocs } from 'firebase/firestore';
import { firestore } from '../../firebase/firebase'; // Adjust import as needed
import SwipeCardContainer from './SwipeCardContainer';
import { useNavigate } from 'react-router'; 
import styles from './Swipe.module.css';

const Swipe = () => {
  const [movies, setMovies] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const resetSwipes = () => {
    setCurrentIndex(0); 
  };
  const navigate = useNavigate(); 
  

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        setLoading(true);
        const moviesCollection = collection(firestore, 'movies');
        const moviesQuery = query(moviesCollection, limit(10));
        const querySnapshot = await getDocs(moviesQuery);
        const moviesData = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setMovies(moviesData);
      } catch (error) {
        console.error('Error fetching movies:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, []);

  if (loading) {
    return <div className={styles.loading}>Loading movies...</div>;
  }

  if (movies.length === 0) {
    return <div className={styles.emptyState}>No movies found</div>;
  }

  if (currentIndex >= movies.length) {
    return (
      <div className={styles.emptyState}>
        <p className={styles.swipeMessage}>No more movies to swipe</p>
        <p className={styles.swipeContainer}></p>
        <button onClick={resetSwipes} className={styles.resetButton}>
          Reset Swipes
        </button>
        <button onClick={() => navigate("/")} className={styles.backButton}>
        ← Tilbake til start
        </button>
      </div>
    );
  }
  

  return (
    <div className={styles.swipeContainer}>
      <button onClick={() => navigate("/")} className={styles.backButton}>
        ← Tilbake til start
      </button>

      <SwipeCardContainer
        movies={movies}
        currentIndex={currentIndex}
        setCurrentIndex={setCurrentIndex}
      />
    </div>
  );
};

export default Swipe;