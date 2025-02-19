import { useState, useEffect } from "react";
import { auth, firestore } from "../../firebase/firebase";
import { doc, onSnapshot, setDoc } from "firebase/firestore";
import styles from "./User.module.css";
import Banner from "../../components/Banner/Banner";

const genres = [
  "Action", "Adventure", "Animation", "Comedy", 
  "Crime", "Documentary", "Drama", "Family", 
  "Fantasy", "History", "Horror", "Music", 
  "Mystery", "Romance", "Science Fiction", 
  "Thriller", "TV Movie", "War", "Western"
];

const User = () => {
  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState({ name: "", phone: "", genres: [] });

  useEffect(() => {
    const currentUser = auth.currentUser;
    if (currentUser) {
      setUser(currentUser);
      const docRef = doc(firestore, "users", currentUser.uid);
      const unsubscribe = onSnapshot(docRef, (docSnap) => {
        if (docSnap.exists()) {
          const userData = docSnap.data();
          setFormData({
            name: userData.name || "",
            phone: userData.phone || "",
            genres: userData.genres || []  // Default to empty array if missing
          });
        }
      });

      // Cleanup on component unmount
      return () => unsubscribe();
    }
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleGenreClick = (genre) => {
    setFormData((prevData) => ({
      ...prevData,
      genres: prevData.genres.includes(genre)
        ? prevData.genres.filter((g) => g !== genre) // Remove if already selected
        : [...prevData.genres, genre] // Add if not selected
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return alert("No authenticated user found!");

    try {
      await setDoc(doc(firestore, "users", user.uid), {
        email: user.email,
        ...formData
      });
      alert("Profile saved successfully!");
    } catch (error) {
      console.error("Error saving data:", error);
    }
  };

  return (
    <div className={styles.container}>
      <Banner></Banner>
      <h2 className={styles.title}>User Profile</h2>
      <form onSubmit={handleSubmit} className={styles.form}>
        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="Full Name"
          className={styles.input}
          required
        />
        <input
          type="tel"
          name="phone"
          value={formData.phone}
          onChange={handleChange}
          placeholder="Phone Number"
          className={styles.input}
          required
        />
        <div className={styles.prefferedGenres}>
          <h3>Preferred Genres</h3>
        </div>
        
        {/* Genre Selection */}
        <div className={styles.genreButtons}>
          {genres.map((genre) => (
            <button
              key={genre}
              type="button"
              onClick={() => handleGenreClick(genre)}
              className={formData.genres.includes(genre) ? styles.active : ""}
            >
              {genre}
            </button>
          ))}
        </div>

        <button type="submit" className={styles.button}>
          Save
        </button>
      </form>
    </div>
  );
};

export default User;
