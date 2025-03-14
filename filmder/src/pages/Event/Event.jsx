import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { auth, firestore, collection, getDocs, query, where } from '../../firebase/firebase';
import styles from './Event.module.css';
import Banner from '../../components/Banner/Banner';
import EventCard from './EventComponents/EventCard';

const Event = () => {
  const navigate = useNavigate();
  const [upcomingEvents, setUpcomingEvents] = useState([]);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const userId = auth.currentUser.uid;
        const q = query(
          collection(firestore, 'events'),
          where('participants', 'array-contains', userId)
        );
        const querySnapshot = await getDocs(q);
        const allEvents = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        const now = new Date();
        const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const upcoming = allEvents.filter((event) => event.date.toDate() >= startOfToday);
        upcoming.sort((a, b) => a.date.toDate() - b.date.toDate());
        setUpcomingEvents(upcoming);
      } catch (error) {
        console.error('Error fetching events:', error);
      }
    };
    if (auth.currentUser) {
      fetchEvents();
    }
  }, []);

  const handleCreateClick = () => {
    navigate('/createEvent');
  };

  const handleEventClick = (eventId) => {
    navigate(`/event/${eventId}`);
  };

  return (
    <div className={styles.eventContainer}>
      <Banner />
      <div className={styles.header}>
        <h1>Events</h1>
      </div>
      <div className={styles.createEvent}>
        <button className={styles.createEventButton} onClick={handleCreateClick}>
          Create Event
        </button>
      </div>
      <div className={styles.upcomingEvents}>
        <h2>Upcoming Events:</h2>
        {upcomingEvents.length > 0 ? (
          <div className={styles.eventList}>
            {upcomingEvents.map((event) => (
              <EventCard
                key={event.id}
                eventName={event.name}
                eventDate={event.date.toDate().toLocaleDateString()}
                onClick={() => handleEventClick(event.id)}
              />
            ))}
          </div>
        ) : (
          <p>No upcoming events.</p>
        )}
      </div>
    </div>
  );
};

export default Event;