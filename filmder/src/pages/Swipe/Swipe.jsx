

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import useLearnFilms from '../../hooks/useLearnFilms'; // Import the updated hook
import SwipeCardContainer from './SwipeCardContainer';
import styles from './Swipe.module.css';

const Swipe = () => {
  const { recommendedMovies, isLoading } = useLearnFilms(); // Get recommendations
  const [currentIndex, setCurrentIndex] = useState(0);

  

  const navigate = useNavigate();

  const resetSwipes = () => {
    setCurrentIndex(0);
  };

  if (isLoading) {
    return <div className={styles.loading}>Loading recommendations...</div>;
  }

  if (recommendedMovies.length === 0) {
    return (
      <div className={styles.emptyState}>
        <button onClick={() => navigate("/")} className={styles.backButton}>
          ← Tilbake til start
        </button>
      No new recommendations found
      </div>);
  }

  if (currentIndex >= recommendedMovies.length) {
    return (
      <div className={styles.emptyState}>
        <p className={styles.swipeMessage}>No more movies to swipe</p>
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
        movies={recommendedMovies}
        currentIndex={currentIndex}
        setCurrentIndex={setCurrentIndex}
      />
    </div>
  );
};

export default Swipe;