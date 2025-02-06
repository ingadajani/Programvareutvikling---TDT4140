import "./Login.css"

import lock_icon from "../../assets/lock.png"
import email_icon from "../../assets/email.png"
import { doSignInWithEmailAndPassword } from "../../firebase/auth"
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";


const Login = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [isSigningIn, setIsSigningIn] = useState(false);
    const navigate = useNavigate();
    const { userLoggedIn } = useAuth();
    

    useEffect(() => {
        if (userLoggedIn) {
          navigate("/home"); // Redirect if already logged in
        }
      }, [userLoggedIn, navigate]);

    const onSubmit = async (e) => {
        e.preventDefault();
        if(!isSigningIn) {
            setIsSigningIn(true)
            try {
                await doSignInWithEmailAndPassword(email, password);
                navigate("/home");
            } catch (error) {
                setError('Invalid email or password');
            } finally {
                setIsSigningIn(false);
            }
            
        }
    }

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        if (name === "email") {
            setEmail(value);
        } else if (name === "password") {
            setPassword(value);
        }

        if (error) {
            setError(""); // Clear error when the user starts typing
        }
    };

    return (
        <div className="login-container">
            <div className="header">
                <div className="text">Log in</div>
            </div>
            <form onSubmit={onSubmit}> {/* Form submission event */}
                <div className="inputs">
                    <div className="input">
                        <img src={email_icon} alt="email" />
                        <input 
                            type="email" 
                            name="email"
                            placeholder="Email" 
                            value={email} 
                            onChange={handleInputChange}
                            
                        />
                    </div>
                    <div className="input">
                        <img src={lock_icon} alt="password" />
                        <input 
                            type="password" 
                            name="password"
                            placeholder="Password" 
                            value={password} 
                            onChange={handleInputChange}
                        />
                    </div>
                </div>
                {error && <div className="error">{error}</div>}
                <div className="submit-container">
                    <div className="submit" onClick={onSubmit}>
                        Log in
                    </div>
                    <div className="submit" onClick={() =>navigate("/sign-up")}>
                        Register
                    </div>
                </div>
            </form>
        </div>
    );
}

export default Login
