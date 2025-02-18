import React from 'react';
import styles from './Banner.module.css';
import { useLocation, useNavigate } from 'react-router';
import { doSignOut } from "../../firebase/auth";
import search_icon from "../../assets/search.png";
import home_icon from "../../assets/home.png";
import user_icon from "../../assets/user.png";

const Banner = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const pageTitles = {
        "/home": "Home",
        "/search": "Search",
        "/user": "User"
    };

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
            <div className={styles.navbar}>
                <div className={styles.navigate} onClick={() => navigate("/search")}>
                                    <img src={search_icon} alt="search" />
                                    Search
                </div>
                <div className={styles.navigate} onClick={() => navigate("/Home")}>
                                    <img src={home_icon} alt="home" />
                                    Home
                </div>
                <div className={styles.navigate} onClick={() => navigate("/user")}>
                                    <img src={user_icon} alt="user" />
                                    User
                </div>
            </div>
            <div className={styles.submit} onClick={onSubmit}>
                    Sign out
            </div>
        </div>
    );
};

export default Banner;