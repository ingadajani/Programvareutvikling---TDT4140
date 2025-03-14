import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { auth, firestore, collection, getDocs, doc, getDoc, addDoc, getUserFriends } from '../../firebase/firebase';
import styles from './CreateEvent.module.css';

const CreateEvent = () => {
  const [friends, setFriends] = useState([]); 
  const [selectedFriends, setSelectedFriends] = useState([]); 
  const [eventName, setEventName] = useState(''); 
  const [eventDate, setEventDate] = useState(''); 
  const navigate = useNavigate();


  useEffect(() => {
    const fetchFriends = async () => {
      try {
        const userId = auth.currentUser.uid; 
        const friendIds = await getUserFriends(userId); 
        const friendDocs = await Promise.all(friendIds.map((id) => getDoc(doc(firestore, 'users', id))));
        const friendsData = friendDocs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }));
        setFriends(friendsData);
      } catch (error) {
        console.error('Error fetching friends:', error);
      }
    };
    fetchFriends();
  }, []);

  const toggleFriendSelection = (friendId) => {
    setSelectedFriends((prev) =>
      prev.includes(friendId) ? prev.filter((id) => id !== friendId) : [...prev, friendId]
    );
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    if (!eventName || !eventDate) {
      alert('Please enter an event name and date.');
      return;
    }

    try {
      const userId = auth.currentUser.uid;
      const eventData = {
        name: eventName,
        date: new Date(eventDate), 
        participants: [userId, ...selectedFriends], 
        createdBy: userId,
        createdAt: new Date(),
      };
      const docRef = await addDoc(collection(firestore, 'events'), eventData);
      navigate(`/event/${docRef.id}`);
    } catch (error) {
      console.error('Error creating event:', error);
      alert('Failed to create event. Please try again.');
    }
  };

  return (
    <div className={styles.container}>
      <h1>Create Event</h1>
      <form onSubmit={handleCreateEvent}>
        {/* Event Name Input */}
        <div className={styles.inputGroup}>
          <label>Event Name</label>
          <input type="text" value={eventName} onChange={(e) => setEventName(e.target.value)} required />
        </div>

        {/* Event Date Input */}
        <div className={styles.inputGroup}>
          <label>Event Date</label>
          <input type="date" value={eventDate} onChange={(e) => setEventDate(e.target.value)} required />
        </div>

        {/* Friends Selection */}
        <div>
          <h2>Select Friends</h2>
          <div className={styles.friendList}>
            {friends.length > 0 ? (
              friends.map((friend) => (
                <button
                  key={friend.id}
                  type="button"
                  className={`${styles.friendButton} ${selectedFriends.includes(friend.id) ? styles.selected : ''}`}
                  onClick={() => toggleFriendSelection(friend.id)}
                >
                  {friend.name || friend.email || friend.id}
                </button>
              ))
            ) : (
              <p>No friends to invite.</p>
            )}
          </div>
        </div>

        {/* Create Event Button */}
        <button type="submit" className={styles.createButton}>
          Create Event
        </button>
      </form>
    </div>
  );
};

export default CreateEvent;
