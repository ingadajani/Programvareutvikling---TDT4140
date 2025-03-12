import React, { useState } from 'react';
import { motion, useMotionValue, useTransform, AnimatePresence } from 'framer-motion';
import Swipecard from './Swipecard'; // Adjust import as needed
import styles from './Swipe.module.css';
import useUserFilms from '../../hooks/useUserFilms';
import { auth } from '../../firebase/firebase';

const SwipeCardContainer = ({ movies, currentIndex, setCurrentIndex }) => {
  const [canSwipe, setCanSwipe] = useState(true);
  const [swipeDirection, setSwipeDirection] = useState(null); // Track swipe direction

  const [likedFilms, dislikedFilms, updateLikedFilms, addNewLike, updateDislikedFilms, addNewDislike] = useUserFilms(auth.currentUser.uid);

  const x = useMotionValue(0);
  const rotate = useTransform(x, [-300, 300], [-30, 30]);
  const opacity = useTransform(x, [-400, 0, 400], [0, 1, 0]); // Fade as x moves away from 0

  const handleDragEnd = (event, info) => {
    if (!canSwipe) return;
    const { offset, velocity } = info;
    if (offset.x > 100 || velocity.x > 800) {
      handleSwipe('right');
    } else if (offset.x < -100 || velocity.x < -800) {
      handleSwipe('left');
    } else {
      x.set(0); // Reset position if swipe isn’t completed
    }
  };

  const handleSwipe = (direction) => {
    setCanSwipe(false);
    console.log(`Swiped ${direction} on movie:`, movies[currentIndex]);
    const swipeValue = direction === 'right' ? 400 : -400;
    setSwipeDirection(swipeValue); // Trigger animation via state

    // Wait for the animation to complete, then move to next card
    setTimeout(() => {
      setCurrentIndex((prev) => prev + 1);
      setSwipeDirection(null); // Clear swipe direction for next card
      x.set(0); // Reset position for the next card
      setCanSwipe(true);
    }, 300); // Matches the animation duration
  };

  const swipe = (direction) => {
    if (canSwipe) handleSwipe(direction);
      if (direction === 'right') {
        addNewLike(movies[currentIndex].id);
      }
      if (direction === 'left') {
        addNewDislike(movies[currentIndex].id);
      }
  };

  const currentMovie = movies[currentIndex];

  return (
    <div className={styles.swipe}>
      <div className={styles.swipeContainer}>
        <AnimatePresence mode="wait">
          <motion.div
            key={currentMovie.id}
            style={{ x, rotate, opacity }} // Opacity updates dynamically with x
            initial={{ x: 0, scale: 0.95 }} // Start centered, no opacity here since it’s in style
            animate={
              swipeDirection !== null
                ? { x: swipeDirection, scale: 1 } // Animate x only
                : { x: 0, scale: 1 } // Default centered
            }
            exit={{ transition: { duration: 0.1 } }} // Quick exit after animation
            drag={canSwipe ? 'x' : false}
            dragConstraints={{ left: 0, right: 0 }}
            onDragEnd={handleDragEnd}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
          >
            <Swipecard movie={currentMovie} drag={false} />
          </motion.div>
        </AnimatePresence>
        {currentIndex + 1 < movies.length && (
          <motion.div
            className={styles.nextCard}
            initial={{ opacity: 0.8, scale: 0.9 }}
            animate={{ opacity: 0.8, scale: 0.9 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
          >
            <Swipecard movie={movies[currentIndex + 1]} drag={false} />
          </motion.div>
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

export default SwipeCardContainer;
