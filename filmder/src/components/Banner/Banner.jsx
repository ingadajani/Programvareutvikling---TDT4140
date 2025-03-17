import React from 'react';
import styles from './Banner.module.css';
import { useLocation, useNavigate } from 'react-router';
import { doSignOut } from '../../firebase/auth';
import search_icon from '../../assets/search.png';
import home_icon from '../../assets/home.png';
import user_icon from '../../assets/user.png';
import swipe_icon from '../../assets/swipe.png';
import lock_icon from '../../assets/lock.png';
import friends_icon from '../../assets/friends.png';
import event_icon from '../../assets/events.png';
import { getAuth } from 'firebase/auth';
import { useEffect, useState } from 'react';

const Banner = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [admin, setAdmin] = useState(false);

  useEffect(() => {
    const user = getAuth().currentUser;
    if (user) {
      if (user.uid === 'woBSDD4xVcW67KfT5Zrlq7fLeP82') {
        setAdmin(true);
      }
    }
  }, []);

  const pageTitles = {
    '/swipe': 'Swipe',
    '/home': 'Home',
    '/event': 'Event',
    '/friends ': 'Friends',
    '/search': 'Search',
    '/user': 'User',
    '/admin': 'Admin',
  };

  const pageTitle = pageTitles[location.pathname] || 'Filmder';

  // Handle sign out
  const handleSignOut = async () => {
    try {
      await doSignOut();
      navigate('/login');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  return (
    <div className={styles.banner}>
      <div className={styles.header}>
        <div className={styles.text}>{pageTitle}</div>
      </div>
      <div className={styles.navigate} onClick={() => navigate('/search')}>
        <img src={search_icon} alt="search" />
        Search
      </div>
      <div className={styles.navigate} onClick={() => navigate('/home')}>
        <img src={home_icon} alt="home" />
        Home
      </div>
      <div className={styles.navigate} onClick={() => navigate('/swipe')}>
        <img src={swipe_icon} alt="swipe" /> 
          Swipe
        </div>
      <div className={styles.navigate} onClick={() => navigate('/friends')}>
        <img src={friends_icon} alt="friends" />
        Friends
      </div>
      <div className={styles.navigate} onClick={() => navigate('/event')}>
        <img src={event_icon} alt="event" />
        Event
      </div>
      <div className={styles.navigate} onClick={() => navigate('/user')}>
        <img src={user_icon} alt="user" />
        User
      </div>
      {admin && (
        <div className={styles.navigate} onClick={() => navigate('/admin')}>
          <img src={lock_icon} alt="lock" />
          Admin
        </div>
      )}
      <button className={styles.submit} onClick={handleSignOut}>
        Sign out
      </button>
    </div>
  );
};

export default Banner;
