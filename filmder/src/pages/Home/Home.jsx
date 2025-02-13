import styles from "./Home.module.css"
import Banner from '../../components/Banner/Banner';
import PopMovies from "../../components/Banner/PopMovie";

export const Home = () => {


    return (
        <div className={styles.container}>
            <Banner />
        </div>
    )
}

export default Home