import styles from './EventCard.module.css';

const EventCard = ({ eventName, eventDate, onClick }) => {
  return (
    <div 
      className={styles.eventCardContainer}
      onClick={onClick}
    >
      <h1>{eventName}</h1>
      <p>{eventDate}</p>
    </div>
  );
};

export default EventCard;