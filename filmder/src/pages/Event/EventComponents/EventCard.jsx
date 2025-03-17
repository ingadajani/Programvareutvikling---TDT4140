import styles from './EventCard.module.css';

const EventCard = ({ eventName, onClick }) => {
  return (
    <div 
      className={styles.eventCardContainer}
      onClick={onClick}
    >
      <h1>{eventName}</h1>
    </div>
  );
};

export default EventCard;