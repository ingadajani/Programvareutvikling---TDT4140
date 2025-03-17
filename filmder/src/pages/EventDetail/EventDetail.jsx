import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router';
import { auth, firestore, getDoc, doc, deleteDoc, updateDoc, collection, query, where, getDocs } from '../../firebase/firebase';
import styles from './EventDetail.module.css';
import Banner from '../../components/Banner/Banner';

const EventDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showInvitePopup, setShowInvitePopup] = useState(false);
  const [friends, setFriends] = useState([]);
  const [selectedFriends, setSelectedFriends] = useState([]);

  useEffect(() => {
    const fetchEventAndFriends = async () => {
      try {
        const currentUserId = auth.currentUser?.uid;
        if (!currentUserId) throw new Error('No authenticated user');

        const eventDoc = await getDoc(doc(firestore, 'events', id));
        if (eventDoc.exists()) {
          const eventData = eventDoc.data();
          const participantIds = eventData.participants || [];
          const participantDocs = await Promise.all(participantIds.map((id) => getDoc(doc(firestore, 'users', id))));
          const participants = participantDocs.map((docSnap) => ({
            id: docSnap.id,
            ...docSnap.data(),
          }));
          setEvent({ id: eventDoc.id, ...eventData, participants });
          setSelectedFriends(participantIds);
        } else {
          setEvent(null);
        }

        const friendsQuery1 = query(
          collection(firestore, 'friends'),
          where('user1', '==', currentUserId),
          where('status', '==', 'accepted')
        );
        const friendsQuery2 = query(
          collection(firestore, 'friends'),
          where('user2', '==', currentUserId),
          where('status', '==', 'accepted')
        );

        const [friendsSnap1, friendsSnap2] = await Promise.all([
          getDocs(friendsQuery1),
          getDocs(friendsQuery2),
        ]);

        const friendIdsSet = new Set([
          ...friendsSnap1.docs.map((doc) => doc.data().user2),
          ...friendsSnap2.docs.map((doc) => doc.data().user1),
        ].filter((id) => id !== currentUserId));

        const friendIds = Array.from(friendIdsSet);

        const friendDocs = await Promise.all(friendIds.map((friendId) => getDoc(doc(firestore, 'users', friendId))));
        const friendsList = friendDocs
          .filter((docSnap) => docSnap.exists())
          .map((docSnap) => ({
            id: docSnap.id,
            ...docSnap.data(),
          }));

        setFriends(friendsList);
      } catch (error) {
        console.error('Error fetching data:', error);
        setEvent(null);
      } finally {
        setLoading(false);
      }
    };
    fetchEventAndFriends();
  }, [id]);

  const handleFriendToggle = (friendId) => {
    setSelectedFriends((prev) =>
      prev.includes(friendId)
        ? prev.filter((id) => id !== friendId)
        : [...prev, friendId]
    );
  };

  const handleInviteSubmit = async () => {
    try {
      const eventRef = doc(firestore, 'events', id);
      await updateDoc(eventRef, { participants: selectedFriends });
      const updatedParticipants = await Promise.all(selectedFriends.map((id) => getDoc(doc(firestore, 'users', id))));
      setEvent((prev) => ({
        ...prev,
        participants: updatedParticipants.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        })),
      }));
      setShowInvitePopup(false);
      alert('Friends invited successfully!');
    } catch (error) {
      console.error('Error inviting friends:', error);
      alert('Failed to invite friends.');
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this event?')) {
      try {
        await deleteDoc(doc(firestore, 'events', id));
        navigate('/event');
      } catch (error) {
        console.error('Error deleting event:', error);
        alert('Failed to delete event.');
      }
    }
  };

  const handleLeave = async () => {
    if (window.confirm('Are you sure you want to leave this event?')) {
      try {
        const newParticipants = event.participants.filter((p) => p.id !== auth.currentUser?.uid);
        setEvent((prev) => ({ ...prev, participants: newParticipants }));
        const eventRef = doc(firestore, 'events', id);
        await updateDoc(eventRef, { participants: newParticipants.map((p) => p.id) });
        navigate('/event');
      } catch (error) {
        console.error('Error leaving event:', error);
        alert('Failed to leave event.');
      }
    }
  };

  const handleReturn = () => {
    navigate('/event');
  };

  if (loading) return <div className={styles.loading}>Loading...</div>;
  if (!event) return <div className={styles.error}>Event not found</div>;

  const currentUserId = auth.currentUser?.uid;
  const isCreator = currentUserId === event.createdBy;
  const isParticipant = event.participants.some((p) => p.id === currentUserId);
  const creator = event.participants.find((p) => p.id === event.createdBy);

  return (
    <div className={styles.container}>
      <Banner />
      <div className={styles.header}>
        <h1 className={styles.title}>{event.name}</h1>
        <div>
          {isCreator && (
            <>
              <button className={`${styles.button} ${styles.inviteButton}`} onClick={() => setShowInvitePopup(true)}>
                Invite Friends
              </button>
              <button className={`${styles.button} ${styles.deleteButton}`} onClick={handleDelete}>
                Delete Event
              </button>
            </>
          )}
          <button className={`${styles.button} ${styles.returnButton}`} onClick={handleReturn}>
            Return
          </button>
        </div>
      </div>
      <div className={styles.details}>
        <p><strong>Date:</strong> {event.date.toDate().toLocaleDateString()}</p>
        <p><strong>Details:</strong> {event.detail}</p>
        <p><strong>Creator:</strong> {creator?.name || creator?.email || 'Unknown'}</p>
      </div>
      <div className={styles.participants}>
        <h2>Participants ({event.participants.length})</h2>
        <ul className={styles.participantList}>
          {event.participants.map((p) => (
            <li key={p.id} className={styles.participantItem}>
              {p.name || p.email || p.id}
            </li>
          ))}
        </ul>
      </div>
      {!isCreator && isParticipant && (
        <button className={`${styles.button} ${styles.leaveButton}`} onClick={handleLeave}>
          Leave Event
        </button>
      )}

      {showInvitePopup && (
        <div className={styles.popupOverlay}>
          <div className={styles.popup}>
            <h2>Invite Friends</h2>
            {friends.length === 0 ? (
              <p>No friends to invite.</p>
            ) : (
              <div className={styles.friendList}>
                {friends.map((friend) => (
                  <button
                    key={friend.id}
                    className={`${styles.friendButton} ${
                      selectedFriends.includes(friend.id) ? styles.selected : ''
                    }`}
                    onClick={() => handleFriendToggle(friend.id)}
                  >
                    {friend.name || friend.email || friend.id}
                  </button>
                ))}
              </div>
            )}
            <div className={styles.popupActions}>
              <button className={styles.inviteSelectedButton} onClick={handleInviteSubmit} disabled={friends.length === 0}>
                Invite Selected
              </button>
              <button className={styles.cancelButton} onClick={() => setShowInvitePopup(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EventDetails;