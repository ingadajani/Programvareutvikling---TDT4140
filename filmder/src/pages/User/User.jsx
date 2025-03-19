import { useState, useEffect } from "react";
import { auth, firestore, storage } from "../../firebase/firebase";
import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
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
  const [formData, setFormData] = useState({ name: "", phone: "", genres: [], profilePic: "" });
  const [imageFile, setImageFile] = useState(null);
  const [uploading, setUploading] = useState(false);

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
            genres: userData.genres || [],
            profilePic: userData.profilePic || ""
          });
        }
      });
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
        ? prevData.genres.filter((g) => g !== genre)
        : [...prevData.genres, genre]
    }));
  };

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      try {
        const base64String = await convertImageToBase64(file);
        setFormData({ ...formData, profilePic: base64String });
      } catch (error) {
        console.error("Error converting image to Base64:", error);
      }
    }
  };

  const convertImageToBase64 = (file, maxWidth = 300, maxHeight = 300) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target.result;
  
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const ctx = canvas.getContext("2d");
  
          let width = img.width;
          let height = img.height;
  
          if (width > maxWidth || height > maxHeight) {
            const scale = Math.min(maxWidth / width, maxHeight / height);
            width = Math.round(width * scale);
            height = Math.round(height * scale);
          }
  
          canvas.width = width;
          canvas.height = height;
          ctx.drawImage(img, 0, 0, width, height);
  
          const compressedBase64 = canvas.toDataURL("image/jpeg", 0.7);
          resolve(compressedBase64);
        };
  
        img.onerror = (error) => reject(error);
      };
  
      reader.onerror = (error) => reject(error);
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return alert("No authenticated user found!");
  
    try {
      const updatedData = {
        email: user.email,
        ...formData,
      };
  
      await setDoc(doc(firestore, "users", user.uid), updatedData);
      alert("Profile saved successfully!");
    } catch (error) {
      console.error("Error saving data:", error);
    }
  };

  return (
    <div className={styles.container}>
      <Banner />
      <h2 className={styles.title}>User Profile</h2>
      <form onSubmit={handleSubmit} className={styles.form}>
        {formData.profilePic && <img src={formData.profilePic} alt="Profile" className={styles.profilePic} />}
        <input type="file" accept="image/*" onChange={handleImageChange} className={styles.fileInput} />
        {uploading && <p>Uploading...</p>}
        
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
        
        <h3>Preferred Genres</h3>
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

        <button type="submit" className={styles.button} disabled={uploading}>
          {uploading ? "Saving..." : "Save"}
        </button>
      </form>
    </div>
  );
};

export default User;