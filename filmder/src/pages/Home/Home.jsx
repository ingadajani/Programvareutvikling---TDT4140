import styles from "./Home.module.css"
import Banner from '../../components/Banner/Banner';
import Filmcard from "../../components/Filmcard/Filmcard";



export const Home = () => {


    return (
        <div className={styles.container}>
            <Banner />
            <Filmcard poster="https://image.tmdb.org/t/p/w500/6zbKgwgaaCyyBXE4Sun4oWQfQmi.jpg" title="The Shawshank Redemption" genres="Drama" release_date="1994-09-23" rating="8.7" overview="Framed in the 1940s for..."/>
            <Filmcard 
            poster="https://image.tmdb.org/t/p/w500/6zbKgwgaaCyyBXE4Sun4oWQfQmi.jpg" 
            title="The Shawshank Redemption" 
            genres={["Drama", "Comedy"]} 
            release_date="1994-09-23" 
            rating="8.7" 
            overview="Framed in the 1940s for..."/>
    <Filmcard poster="https://image.tmdb.org/t/p/w500/6zbKgwgaaCyyBXE4Sun4oWQfQmi.jpg" title="The Shawshank Redemption" genres="Drama" release_date="1994-09-23" rating="8.7" overview="Framed in the 1940s for..."/>
    <Filmcard poster="https://image.tmdb.org/t/p/w500/6zbKgwgaaCyyBXE4Sun4oWQfQmi.jpg" title="The Shawshank Redemption" genres="Drama" release_date="1994-09-23" rating="8.7" overview="Framed in the 1940s for..."/>
    <Filmcard poster="https://image.tmdb.org/t/p/w500/6zbKgwgaaCyyBXE4Sun4oWQfQmi.jpg" title="The Shawshank Redemption" genres="Drama" release_date="1994-09-23" rating="8.7" overview="Framed in the 1940s for..."/>
        </div>
    )
}

export default Home
