import "./SignUp.css"

import lock_icon from "../../assets/lock.png"
import email_icon from "../../assets/email.png"
import { doCreateUserWithEmailAndPassword, doSignInWithEmailAndPassword } from "../../firebase/auth"
import { useState } from "react";
import { useNavigate } from "react-router-dom";


const Login = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [isSigningIn, setIsSigningIn] = useState(false);
    const navigate = useNavigate();

    const onSubmit = async (e) => {
        e.preventDefault();
        if(!isSigningIn) {
            setIsSigningIn(true)
            try {
                await doCreateUserWithEmailAndPassword(email, password)
                navigate("/login");
            } catch (error) {
                setError('Error creating user');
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
        <div className="container">
            <div className="header">
                <div className="text">Sign Up Account</div>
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
                    <div className="submit" onClick={() => navigate("/")}>
                        Return
                    </div>
                    <div className="submit" onClick={onSubmit}>
                        Sign Up
                    </div>
                    
                </div>
            </form>
        </div>
    );
}

export default Login
