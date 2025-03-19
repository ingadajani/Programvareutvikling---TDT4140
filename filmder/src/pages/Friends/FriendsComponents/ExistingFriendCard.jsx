// src/components/FriendsComponents/ExistingFriendCard.jsx
import React from "react";
import styles from "./ExistingFriendCard.module.css";

const ExistingFriendCard = ({ username, profilePicture, onRemove }) => {
  return (
    <div className={styles.existingFriendCard}>
      <img 
        className={styles.profilePicture} 
        src={profilePicture || "default-profile.png"} 
        alt={username} 
      />
      <span className={styles.username}>{username}</span>
      <div className={styles.buttons}>
        <button className={styles.removeButton} onClick={onRemove}>
          Remove Friend
        </button>
      </div>
    </div>
  );
};

export default ExistingFriendCard;
