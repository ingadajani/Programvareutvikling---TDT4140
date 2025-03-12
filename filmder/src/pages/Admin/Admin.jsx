import Banner from '../../components/Banner/Banner';
import styles from './Admin.module.css';
import { getAuth } from 'firebase/auth';
import Filmcard from '../../components/Filmcard/Filmcard';
import { useEffect, useState } from 'react';
import { firestore, collection, query, where, getDocs } from '../../firebase/firebase';
import { updateDoc } from 'firebase/firestore';

const Admin = () => {
    const [admin, setAdmin] = useState(false);
    const [visibleMovies, setVisibleMovies] = useState([]);
    const [hiddenMovies, setHiddenMovies] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const user = getAuth().currentUser;
        if (user) {
            if (user.uid === 'woBSDD4xVcW67KfT5Zrlq7fLeP82') {
                setAdmin(true);
            }
        }
    }, []);

    useEffect(() => {
        const cachedVisibleMovies = localStorage.getItem('visibleMovies');
        const cachedHiddenMovies = localStorage.getItem('hiddenMovies');

        if (cachedVisibleMovies && cachedHiddenMovies) {
            setVisibleMovies(JSON.parse(cachedVisibleMovies));
            setHiddenMovies(JSON.parse(cachedHiddenMovies));
            setLoading(false);
        } else {
            fetchMovies();
        }
    }, []);

    const fetchMovies = async () => {
        setLoading(true);
        const moviesRef = collection(firestore, 'movies');
        const q = query(moviesRef);
        const querySnapshot = await getDocs(q);
        const visible = [];
        const hidden = [];
        querySnapshot.forEach((doc) => {
            const movie = { id: doc.id, ...doc.data() };
            if (movie.visible) {
                visible.push(movie);
            } else {
                hidden.push(movie);
            }
        });
        setVisibleMovies(visible);
        setHiddenMovies(hidden);
        localStorage.setItem('visibleMovies', JSON.stringify(visible));
        localStorage.setItem('hiddenMovies', JSON.stringify(hidden));
        setLoading(false);
    };

    const handleMovieClick = async (movieId) => {
        const moviesRef = collection(firestore, 'movies');
        const q = query(moviesRef, where('id', '==', movieId));
        getDocs(q).then((querySnapshot) => {
            querySnapshot.forEach((doc) => {
                const movieRef = doc.ref;
                updateDoc(movieRef, {
                    visible: !doc.data().visible
                }).catch((error) => {});
            });
        }).catch((error) => {});
        if (visibleMovies.find((movie) => movie.id === movieId)) {
            const updatedVisibleMovies = visibleMovies.filter((movie) => movie.id !== movieId);
            const updatedHiddenMovies = hiddenMovies.concat(visibleMovies.filter((movie) => movie.id === movieId));
            setVisibleMovies(updatedVisibleMovies);
            setHiddenMovies(updatedHiddenMovies);
            localStorage.setItem('visibleMovies', JSON.stringify(updatedVisibleMovies));
            localStorage.setItem('hiddenMovies', JSON.stringify(updatedHiddenMovies));
        }
        else {
            const updatedHiddenMovies = hiddenMovies.filter((movie) => movie.id !== movieId);
            const updatedVisibleMovies = visibleMovies.concat(hiddenMovies.filter((movie) => movie.id === movieId));
            setHiddenMovies(updatedHiddenMovies);
            setVisibleMovies(updatedVisibleMovies);
            localStorage.setItem('visibleMovies', JSON.stringify(updatedVisibleMovies));
            localStorage.setItem('hiddenMovies', JSON.stringify(updatedHiddenMovies));
        }
    };

    const onVisibleAll = () => {
        const moviesRef = collection(firestore, 'movies');
        const q = query(moviesRef);
        getDocs(q).then((querySnapshot) => {
            querySnapshot.forEach((doc) => {
                const movieRef = doc.ref;
                updateDoc(movieRef, {
                    visible: true
                }).catch((error) => {});
            });
        }).catch((error) => {});
        const updatedVisibleMovies = visibleMovies.concat(hiddenMovies);
        setVisibleMovies(updatedVisibleMovies);
        setHiddenMovies([]);
        localStorage.setItem('visibleMovies', JSON.stringify(updatedVisibleMovies));
        localStorage.setItem('hiddenMovies', JSON.stringify([]));
    };

    const onHideAll = () => {
        const moviesRef = collection(firestore, 'movies');
        const q = query(moviesRef);
        getDocs(q).then((querySnapshot) => {
            querySnapshot.forEach((doc) => {
                const movieRef = doc.ref;
                updateDoc(movieRef, {
                    visible: false
                }).catch((error) => {});
            });
        }).catch((error) => {});
        const updatedHiddenMovies = hiddenMovies.concat(visibleMovies);
        setHiddenMovies(updatedHiddenMovies);
        setVisibleMovies([]);
        localStorage.setItem('visibleMovies', JSON.stringify([]));
        localStorage.setItem('hiddenMovies', JSON.stringify(updatedHiddenMovies));
    };

    return (
        <div className={styles.container}>
            <Banner></Banner>
            {admin && (
                <div className={styles.admin}>       
                    <h1 className={styles.title}>Administrator</h1>
                    <button onClick={onVisibleAll}> Show all movies </button>
                    <button onClick={onHideAll}> Hide all movies </button>
                    <div className={styles.moviesContainer}>
                        <div className={styles.moviesList}>
                            <h2 className={styles.subtitle}>Shown movies:</h2>
                            <div>
                                {loading && visibleMovies.length === 0 ? (
                                <p>Loading movies...</p>
                                ) : visibleMovies.length > 0 ? (
                                visibleMovies.map((movie, index) => (
                                    <div key={`${movie.id}-${index}`} onClick={() => handleMovieClick(movie.id)}>
                                    <Filmcard
                                        poster={movie.poster}
                                        title={movie.title}
                                        genres={movie.genres}
                                        release_date={movie.release_date}
                                        rating={movie.rating}
                                        overview={movie.overview}
                                    />
                                    </div>
                                ))
                                ) : (
                                <p className={styles.noMovies}>No movies found</p>
                                )}
                            </div>
                        </div>
                        <div className={styles.moviesList}>
                            <h2 className={styles.subtitle}>Hidden movies:</h2>
                            <div>
                                {loading && hiddenMovies.length === 0 ? (
                                <p>Loading movies...</p>
                                ) : hiddenMovies.length > 0 ? (
                                hiddenMovies.map((movie, index) => (
                                    <div key={`${movie.id}-${index}`} onClick={() => handleMovieClick(movie.id)}>
                                    <Filmcard
                                        poster={movie.poster}
                                        title={movie.title}
                                        genres={movie.genres}
                                        release_date={movie.release_date}
                                        rating={movie.rating}
                                        overview={movie.overview}
                                    />
                                    </div>
                                ))
                                ) : (
                                <p className={styles.noMovies}>No movies found</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
            {!admin && (
                <div className={styles.admin}>       
                    <h1 className={styles.title}>You are not an administrator</h1>
                </div>
            )}
        </div>
    );
};

export default Admin;