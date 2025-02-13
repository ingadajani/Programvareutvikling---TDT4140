import React from 'react';
import styles from './Banner.module.css';
import { useLocation, useNavigate } from 'react-router-dom';
import { doSignOut } from "../../firebase/auth";
import search_icon from "../../assets/search.png"

const Banner = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const pageTitles = {
        "/home": "Home",
        "/search": "Search",
    }

    const pageTitle = pageTitles[location.pathname] || "Filmder";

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
                <div className={styles.text}>{pageTitle}</div>
            </div>
            <div className={styles.submit} onClick={() => navigate("/search")}>
                                <img src={search_icon} alt="search" />
                                Search
            </div>
            <div className={styles.submit} onClick={() => navigate("/Home")}>
                                Home
            </div>
            <div className={styles.submit} onClick={onSubmit}>
                    
                    Sign out
            </div>
            

        </div>
    );
};

export default Banner;