
import styles from './EventCard.module.css';

const EventCard = ({eventName}) => {
    return (
        <div className={styles.eventCardContainer}>
            <h1>{eventName}</h1>
        </div>
    )
}

export default EventCard;