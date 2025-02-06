import "./Home.css"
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
        <div className="container">
            <div className="header">
                <div className="text">Home page</div>
            </div>
            <div className="submit-container">
                <div className="submit" onClick={onSubmit}>
                    Sign out
                </div>
            </div>
        </div>
    )
}

export default Home