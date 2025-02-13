import React from 'react';
import styles from './Banner.module.css';
import { importMoviesToFirestore } from '../../utils/MovieAdder.js'; // Adjust the import path

const PopMovies = () => {
  const handleImportMovies = async () => {
    try {
      console.log("Starting movie import...");
      await importMoviesToFirestore();
      console.log("Movie import completed.");
    } catch (error) {
      console.error("Error during movie import:", error);
    }
  };

  return (
    <div className={styles.banner}>
      <h1>Import Popular Movies</h1>
      <button onClick={handleImportMovies} className={styles.importButton}>
        Import Movies
      </button>
    </div>
  );
};

export default PopMovies;