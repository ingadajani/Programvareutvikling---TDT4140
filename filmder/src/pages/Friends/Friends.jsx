import React, { useEffect, useState } from "react";
import { getUsers, getUserFriends, getPendingRequests, sendFriendRequestByEmail, acceptFriendRequest, declineFriendRequest, removeFriend } from "../../firebase/firebase";
import SearchBar from "./FriendsComponents/SearchBar";
import FriendRequestCard from "./FriendsComponents/FriendRequestCard";
import PendingFriendCard from "./FriendsComponents/PendingFriendCard";
import ExistingFriendCard from "./FriendsComponents/ExistingFriendCard";
import { getAuth } from "firebase/auth";
import styles from "./Friends.module.css";
import Banner from "../../components/Banner/Banner"

const Friends = () => {
  const [users, setUsers] = useState([]);
  const [friends, setFriends] = useState([]);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);

  const fetchAllData = async (uid) => {
    const allUsers = await getUsers();
    setUsers(allUsers);
    const userFriends = await getUserFriends(uid);
    setFriends(userFriends);
    const requests = await getPendingRequests(uid);
    setPendingRequests(requests);
  };

  useEffect(() => {
    const auth = getAuth();
    const user = auth.currentUser;
    if (user) {
      setCurrentUser(user.uid);
      fetchAllData(user.uid);
    }
  }, []);

  const handleSearch = (query) => {
    setSearchQuery(query);
  };

  const handleConfirmSearch = () => {
    const result = users.filter(user =>
      user.email.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredUsers(result);
  };

  const handleSendFriendRequest = async (receiverEmail) => {
    try {
      await sendFriendRequestByEmail(receiverEmail);
      alert("Friend request sent successfully!");
      if (currentUser) {
        fetchAllData(currentUser);
      }
    } catch (error) {
      alert(error.message);
    }
  };

  const handleAcceptFriendRequest = async (requestId) => {
    try {
      await acceptFriendRequest(requestId);
      if (currentUser) {
        fetchAllData(currentUser);
      }
    } catch (error) {
      alert(error.message);
    }
  };

  const handleDeclineFriendRequest = async (requestId) => {
    try {
      await declineFriendRequest(requestId);
      if (currentUser) {
        fetchAllData(currentUser);
      }
    } catch (error) {
      alert(error.message);
    }
  };

  const handleRemoveFriend = async (friendId) => {
    try {
      await removeFriend(currentUser, friendId);
      alert("Friend removed successfully!");
      fetchAllData(currentUser);
    } catch (error) {
      alert(error.message);
    }
  };

  const getUserById = (id) => {
    return users.find((user) => user.id === id);
  };

  const fetchPendingRequestData = async () => {
    const updatedRequests = [];
    for (const request of pendingRequests) {
      const userData = await getUserById(request.sender);
      updatedRequests.push({
        ...request,
        senderName: userData ? userData.name : "Unknown",
        profilePicture: userData ? userData.profilePic : "",
      });
    }
    setPendingRequests(updatedRequests);
  };

  useEffect(() => {
    if (pendingRequests.length > 0) {
      fetchPendingRequestData();
    }
  }, [pendingRequests]);

  if (!currentUser) {
    return <div>Please log in to see your friends.</div>;
  }

  return (
    <div className={styles.container}>
      <Banner />
      <div className = {styles.pageContent}>
      <h1>Friends</h1>
      <SearchBar onSearch={handleSearch} />
      <button className={styles.confirmSearchButton} onClick={handleConfirmSearch}>
        Confirm Search
      </button>

      <div className={styles.section}>
        <div>
          {filteredUsers.map((user) => (
            <FriendRequestCard
              key={user.id}
              username={user.name}
              email={user.email}
              profilePicture={user.profilePic}
              onSendRequest={() => handleSendFriendRequest(user.email)}
            />
          ))}
        </div>
      </div>

      <div className={styles.section}>
        <h2>Pending Friend Requests</h2>
        <div>
          {pendingRequests.length > 0 ? (
            pendingRequests.map((request) => (
              <PendingFriendCard
                key={request.id}
                username={request.senderName}
                profilePicture={request.profilePicture}
                onAccept={() => handleAcceptFriendRequest(request.id)}
                onDecline={() => handleDeclineFriendRequest(request.id)}
              />
            ))
          ) : (
            <p>No current pending requests</p>
          )}
        </div>
      </div>


      <div className={styles.section}>
        <h2>Your Friends</h2>
        <div>
          {friends.map((friendId) => {
            const friend = getUserById(friendId);
            return (
              friend && (
                <ExistingFriendCard
                  key={friendId}
                  username={friend.name}
                  profilePicture={friend.profilePic}
                  onRemove={() => handleRemoveFriend(friendId)}
                />
              )
            );
          })}
        </div>
      </div>
      </div>
    </div>
  );
};

export default Friends;