// src/components/FriendsComponents/FriendRequestCard.jsx
import React from "react";
import styles from "./FriendRequestCard.module.css";

const FriendRequestCard = ({ username, email, profilePicture, onSendRequest }) => {
  return (
    <div className={styles.friendRequestCard}>
      <img 
        className={styles.profilePicture} 
        src={profilePicture || "default-profile.png"} 
        alt={username} 
      />
      <div className={styles.userInfo}>
        <span className={styles.username}>{username}</span>
        <span>   </span>
        <span className={styles.email}>{email}</span>
      </div>
      <div className={styles.buttons}>
        <button className={styles.sendRequestButton} onClick={onSendRequest}>
          Send Request
        </button>
      </div>
    </div>
  );
};

export default FriendRequestCard;
