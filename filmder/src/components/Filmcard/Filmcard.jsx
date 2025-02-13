import React, { useState, useEffect } from 'react';
import styles from './Filmcard.module.css';
import { Card } from 'react-bootstrap';

//This function gets the film parameters from the function input and returns a Filmcard component
const Filmcard = ({poster, title, genres, release_date, rating, overview}) => {
    const genreList = Array.isArray(genres) ? genres : [genres];

    return(
        <Card className={styles.filmcard}>
            <Card.Img variant="top" src={poster} alt={title}/>
            <Card.Body>
                <Card.Title className={styles.cardTitle}>{title}</Card.Title>
                <Card.Text className={styles.cardText}>
                    Genres: {genreList.join(", ")}<br/>
                    Release Date: {release_date}<br/>
                    Rating: {rating}<br/>
                    {overview}
                </Card.Text>
            </Card.Body>
        </Card>
    )
}


export default Filmcard;
//For å bruke et Filmcard: <Filmcard filmId="filmId" />