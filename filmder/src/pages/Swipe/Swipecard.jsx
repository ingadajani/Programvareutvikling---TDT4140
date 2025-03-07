import React from 'react';
import { motion } from 'framer-motion';
import styles from './Swipecard.module.css';

const Swipecard = ({ movie, drag = true }) => {
  const { title, poster, id } = movie;

  return (
    <motion.div
      className={styles.swipeCard}
      drag={drag}
      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      dragElastic={0.7}
      whileTap={{ scale: 1.05 }}
      whileHover={{ scale: 1.02 }}
    >
      <div className={styles.swipeCardContent}>
        <div className={styles.posterContainer}>
          {poster ? (
            <img
              src={poster}
              alt={`${title} poster`}
              className={styles.filmPoster}
              draggable="false"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = 'https://via.placeholder.com/300x450?text=No+Poster';
              }}
            />
          ) : (
            <div className={styles.noPoster}>No Poster Available</div>
          )}
        </div>
        <div className={styles.filmTitle}>{title}</div>
      </div>
    </motion.div>
  );
};

export default Swipecard;