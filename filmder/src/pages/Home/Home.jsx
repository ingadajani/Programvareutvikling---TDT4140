import styles from "./Home.module.css"
import { doSignOut } from "../../firebase/auth";
import { useNavigate } from "react-router-dom";

export const Home = () => {
    const navigate = useNavigate();

    const onSubmit = async (e) => {
            e.preventDefault();
            try {
                await doSignOut()
                navigate("/login");
            } catch (error) {
                console.log(error)
            } 
        }

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div className={styles.text}>Home page</div>
            </div>
            <div className={styles.submitContainer}>
                <div className={styles.submit} onClick={onSubmit}>
                    Sign out
                </div>
            </div>
        </div>
    )
}

export default Home