import React from 'react';
import styles from './Filmcard.module.css';

const Filmcard = ({ poster, title, genres, release_date, rating, overview }) => {
    const genreList = Array.isArray(genres) ? genres : [genres];

    return (
        <div className={styles.container}>
            <img className={styles.poster} src={poster} alt={title} />
            <div className={styles.cardBody}>
                <h3 className={styles.cardTitle}>{title}</h3>
                <div className={styles.cardText}>
                    <p>
                    <strong>Genres:</strong> {genreList.join(", ")}<br />
                    <strong>Release Date:</strong> {release_date}<br />
                    <strong>Rating:</strong> {rating}<br />
                    {overview}
                    </p>
                </div>
                
                  
            </div>
        </div>
    );
};

export default Filmcard;
