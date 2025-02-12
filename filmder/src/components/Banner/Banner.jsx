import React from 'react';
import styles from './Banner.module.css';
import { useNavigate } from 'react-router-dom';
import { doSignOut } from "../../firebase/auth";

const Banner = () => {
    const navigate = useNavigate();

    const onSubmit = async (e) => {
            e.preventDefault();
            try {
                await doSignOut()
                navigate("/login");
            } catch (error) {
                console.log(error)
            } 
        }
    return (
        <div className={styles.banner}>
            <div className={styles.header}>
                <div className={styles.text}>Home page</div>
            </div>
            <div className={styles.submit} onClick={onSubmit}>
                    Sign out
            </div>
        </div>
    );
};

export default Banner;