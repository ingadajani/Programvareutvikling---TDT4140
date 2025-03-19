import styles from "./Login.module.css"
import lock_icon from "../../assets/lock.png"
import email_icon from "../../assets/email.png"
import { doSignInWithEmailAndPassword, doPasswordReset } from "../../firebase/auth"
import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../../contexts/AuthContext";

const Login = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [isSigningIn, setIsSigningIn] = useState(false);
    const [resetMessage, setResetMessage] = useState("");
    const navigate = useNavigate();
    const { userLoggedIn } = useAuth();

    useEffect(() => {
        if (userLoggedIn) {
          navigate("/home");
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
            setError("");
        }
    };

    const handlePasswordReset = async () => {
        if (!email) {
            setError("Please enter your email first");
            return;
        }
        try {
            await doPasswordReset(email);
            setResetMessage("Password reset email sent. Check your inbox.");
            setError("");
        } catch (error) {
            setError("Error sending reset email. Please try again.");
        }
    };

    return (
        <div className={styles.loginContainer}>
            <div className={styles.header}>
                <div className={styles.text}>Welcome to Filmder</div>
            </div>
            <form onSubmit={onSubmit}>
                <div className={styles.inputs}>
                    <div className={styles.input}>
                        <img src={email_icon} alt="email" />
                        <input 
                            type="email" 
                            name="email"
                            placeholder="Email" 
                            value={email} 
                            onChange={handleInputChange}
                        />
                    </div>
                    <div className={styles.input}>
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
                {error && <div className={styles.error}>{error}</div>}
                {resetMessage && <div className={styles.success}>{resetMessage}</div>}
                <div className={styles.forgotPassword}>
                    <span 
                        onClick={handlePasswordReset}
                        className={styles.forgotPasswordLink}
                    >
                        Forgot Password?
                    </span>
                </div>
                <div className={styles.submitContainer}>
                    <div className={styles.submit} onClick={onSubmit}>
                        Log in
                    </div>
                    <div className={styles.submit} onClick={() => navigate("/sign-up")}>
                        Register
                    </div>
                </div>
            </form>
        </div>
    );
}

export default Login