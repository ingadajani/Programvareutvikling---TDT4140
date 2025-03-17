import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router';
import { auth, firestore, getDoc, doc, deleteDoc, updateDoc } from '../../firebase/firebase';
import styles from './EventDetail.module.css';
import Banner from '../../components/Banner/Banner';

const EventDetails = () => {
  const { id } = useParams();
  console.log('Event ID:', id);
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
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
        } else {
          setEvent(null);
        }
      } catch (error) {
        console.error('Error fetching event:', error);
        setEvent(null);
      } finally {
        setLoading(false);
      }
    };
    fetchEvent();
  }, [id]);

  if (loading) return <div className={styles.loading}>Loading...</div>;
  if (!event) return <div className={styles.error}>Event not found</div>;

  const currentUserId = auth.currentUser?.uid;
  const isCreator = currentUserId === event.createdBy;
  const isParticipant = event.participants.some((p) => p.id === currentUserId);
  const creator = event.participants.find((p) => p.id === event.createdBy);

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
        const newParticipants = event.participants.filter((p) => p.id !== currentUserId);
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

  return (
    <div className={styles.container}>
      <Banner />
      <div className={styles.header}>
        <h1 className={styles.title}>{event.name}</h1>
        {isCreator && (
          <button className={`${styles.button} ${styles.deleteButton}`} onClick={handleDelete}>
            Delete Event
          </button>
        )}
      </div>
      <div className={styles.details}>
        <p>
          <strong>Date:</strong> {event.date.toDate().toLocaleDateString()}
        </p>
        <p>
          <strong>Details:</strong> {event.detail}
        </p>
        <p>
          <strong>Creator:</strong> {creator?.name || creator?.email || 'Unknown'}
        </p>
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
    </div>
  );
};

export default EventDetails;
