import React, { useState, useEffect } from 'react';
import styles from './Filmcard.module.css';
import { Card } from 'react-bootstrap';
import { firestore, doc, getDoc } from "../../firebase/firebase.js"; // Importert Firebase-config


//Get film from database
const fetchFilmById = async (filmId) => { //filmId = Firestore document ID
    try{
        console.log('Fetching film by ID:', filmId);
        const filmRef = doc(firestore, "films", filmId);
        const filmSnap = await getDoc(filmRef);
        
        if(!filmSnap.exists()){
            console.log('Film not found');
            throw new Error('Film not found');
        }
        return filmSnap.data();
    } catch (error) {
        console.error('Error fetching film:', error);
        throw error;
    }
}

export default function Filmcard ({ filmId }) {
    const [film, setFilm] = useState(null);
    const [error, setError] = useState(null);
    
    useEffect(() =>{ //gets film by filmId - synchronizes component with external system (Firestore)
        const getFilm = async () => {
            try{
                const filmData = await fetchFilmById(filmId);
                setFilm(filmData);
            } catch (error) {
                setError(error);
            }
        };
        getFilm();
    }, [filmId]);

    if(error) return <div className={styles.error}>Error: {error.message}</div>;
    if(!film) return <div className={styles.loading}>Loading film...</div>;

    return(
        <div>
            <h1>Filmcard</h1>
            <Card className={styles.filmcard}>
                <Card.Img variant="top" src={film.poster} alt={film.title}/>
                <Card.Body>
                    <Card.Title>{film.title}</Card.Title>
                    <Card.Text>
                        Release Date: {film.release_date}<br/>
                        Rating: {film.rating}<br/>
                        {film.overview}
                    </Card.Text>
                </Card.Body>
            </Card>
        </div>
    )
}



//For å bruke et Filmcard: <Filmcard filmId="filmId" />