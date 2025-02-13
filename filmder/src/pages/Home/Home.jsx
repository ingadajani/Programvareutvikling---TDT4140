import styles from "./Home.module.css"
import Banner from '../../components/Banner/Banner';
import Filmcard from "../../components/Filmcard/Filmcard";


export const Home = () => {


    return (
        <div className={styles.container}>
            <Banner />
            <h1> Hei</h1>
            <Filmcard filmId="0E1PKd54lyVaTqwTtS4C" />
        </div>
    )
}

export default Home
