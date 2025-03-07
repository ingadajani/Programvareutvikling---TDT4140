import React from 'react';
import { motion } from 'framer-motion';
import './Swipecard.module.css';

const Swipecard = ({ movie, drag = true }) => {
  // Extract the needed information from the movie object
  const { title, poster, id } = movie;

  return (
    <motion.div
      className="swipe-card"
      drag={drag}
      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      dragElastic={0.7}
      whileTap={{ scale: 1.05 }}
      whileHover={{ scale: 1.02 }}
    >
      <div className="swipe-card-content">
        <div className="poster-container">
          {poster ? (
            <img
              src={poster}
              alt={`${title} poster`}
              className="film-poster"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = 'https://via.placeholder.com/300x450?text=No+Poster';
              }}
            />
          ) : (
            <div className="no-poster">No Poster Available</div>
          )}
        </div>
        <div className="film-title">{title}</div>
      </div>
    </motion.div>
  );
};

export default Swipecard;
