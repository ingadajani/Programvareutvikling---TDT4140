import styles from './Event.module.css';
import Banner from '../../components/Banner/Banner';
import EventCard from './EventComponents/EventCard';
import useNavigate from 'react-router';
const Event = () => {
  const navigate = useNavigate();
  const handleClick = () => {
    navigate('/createEvent');
  };
  return (
    <div className={styles.eventContainer}>
      <Banner />
      <div className={styles.header}>
        <h1>Events</h1>
      </div>
      <div className={styles.createEvent}>
        <button className={styles.createEventButton} onClick={handleClick}>
          Create Event
        </button>
      </div>

      <div className={styles.eventList}></div>
      <div className={styles.upcomingEvents}>
        <h2>Upcoming Events:</h2>
      </div>
      <EventCard eventName="test" />
      <EventCard eventName="test2" />
    </div>
  );
};

export default Event;
