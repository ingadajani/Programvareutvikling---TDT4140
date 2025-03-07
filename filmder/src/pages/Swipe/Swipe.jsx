import React, { useState, useEffect } from 'react';
import { motion, useMotionValue, useTransform, AnimatePresence } from 'framer-motion';
import { firestore, collection, getDocs, query, limit } from '../../firebase'; // Updated path
import Swipecard from './Swipecard'; // Updated to match your file naming
import styles from './Swipe.module.css'; // Updated to use CSS modules

const Swipe = () => {
  const [movies, setMovies] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [canSwipe, setCanSwipe] = useState(true);

  // Motion values for the swipe
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-300, 300], [-30, 30]);

  // Fetch movies from Firestore
  useEffect(() => {
    const fetchMovies = async () => {
      try {
        setLoading(true);
        const moviesCollection = collection(firestore, 'movies');
        const moviesQuery = query(moviesCollection, limit(10)); // Limit to 10 movies for better performance
        const querySnapshot = await getDocs(moviesQuery);

        const moviesData = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        setMovies(moviesData);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching movies:', error);
        setLoading(false);
      }
    };

    fetchMovies();
  }, []);

  const handleDragEnd = (_, info) => {
    if (!canSwipe) return;

    const { offset, velocity } = info;

    if (offset.x > 100 || velocity.x > 800) {
      // Swiped right
      handleSwipe('right');
    } else if (offset.x < -100 || velocity.x < -800) {
      // Swiped left
      handleSwipe('left');
    } else {
      // Reset position if not swiped enough
      x.set(0);
    }
  };

  const handleSwipe = (direction) => {
    setCanSwipe(false);

    // Replace with your logic for handling right/left swipes
    console.log(`Swiped ${direction} on movie:`, movies[currentIndex]);

    // Set the card's position based on swipe direction for visual feedback
    const swipeDirection = direction === 'right' ? 400 : -400;
    x.set(swipeDirection);

    // Move to the next card after animation completes
    setTimeout(() => {
      setCurrentIndex((prev) => prev + 1);
      x.set(0);
      setCanSwipe(true);
    }, 300);
  };

  // Manually trigger swipe (for buttons)
  const swipe = (direction) => {
    if (!canSwipe) return;
    handleSwipe(direction);
  };

  if (loading) {
    return <div className={styles.loading}>Loading movies...</div>;
  }

  if (movies.length === 0) {
    return <div className={styles.emptyState}>No movies found</div>;
  }

  if (currentIndex >= movies.length) {
    return <div className={styles.emptyState}>No more movies to swipe</div>;
  }

  const currentMovie = movies[currentIndex];

  return (
    <div className={styles.swipe}>
      <div className={styles.swipeContainer}>
        <AnimatePresence mode="wait">
          <motion.div
            key={currentMovie.id}
            style={{
              x,
              rotate,
              position: 'absolute',
              width: '100%',
              height: '100%',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
            }}
            drag={canSwipe ? 'x' : false}
            dragConstraints={{ left: 0, right: 0 }}
            onDragEnd={handleDragEnd}
            initial={{ x: 0, opacity: 1 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{
              x: x.get(),
              opacity: 0,
              transition: { duration: 0.3 },
            }}
          >
            <Swipecard movie={currentMovie} drag={false} />
          </motion.div>
        </AnimatePresence>

        {/* Preview of the next card (if available) */}
        {currentIndex + 1 < movies.length && (
          <div className={styles.nextCard}>
            <Swipecard movie={movies[currentIndex + 1]} drag={false} />
          </div>
        )}
      </div>

      <div className={styles.swipeButtons}>
        <button
          className={`${styles.swipeButton} ${styles.dislike}`}
          onClick={() => swipe('left')}
          disabled={!canSwipe}
        >
          ✕
        </button>
        <button className={`${styles.swipeButton} ${styles.like}`} onClick={() => swipe('right')} disabled={!canSwipe}>
          ♥
        </button>
      </div>
    </div>
  );
};

export default Swipe;
