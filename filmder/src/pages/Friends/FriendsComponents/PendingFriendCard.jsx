import React from 'react';
import styles from './PendingFriendCard.module.css';

const PendingFriendCard = ({ username, profilePicture, onAccept, onDecline }) => {
  return (
    <div className={styles.card}>
      <div className={styles.cardContent}>
        <img src={profilePicture} alt="Profile" className={styles.profilePicture} />
        <div className={styles.textContent}>
          <h3>{username}</h3>
        </div>
        <div className={styles.buttons}>
          <button className={styles.acceptButton} onClick={onAccept}>Accept</button>
          <button className={styles.declineButton} onClick={onDecline}>Decline</button>
        </div>
      </div>
    </div>
  );
};

export default PendingFriendCard;
