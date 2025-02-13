import { useState, useEffect } from "react";
import { auth, firestore } from "../../firebase/firebase";
import { doc, setDoc, getDoc } from "firebase/firestore";

const User = () => {
  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState({ name: "", phone: ""});

  useEffect(() => {
    // Get authenticated user
    const currentUser = auth.currentUser;
    if (currentUser) {
      setUser(currentUser);
      fetchUserData(currentUser.uid);
    }
  }, []);

  const fetchUserData = async (uid) => {
    const docRef = doc(firestore, "users", uid);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      setFormData(docSnap.data());
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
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
    <div className="max-w-lg mx-auto p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-xl font-semibold mb-4">User Profile</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input type="text" name="name" value={formData.name} onChange={handleChange}
          placeholder="Full Name" className="w-full p-2 border rounded" required />
        <input type="tel" name="phone" value={formData.phone} onChange={handleChange}
          placeholder="Phone Number" className="w-full p-2 border rounded" required />
        <button type="submit" className="w-full bg-blue-500 text-white py-2 rounded">Save</button>
      </form>
    </div>
  );
};

export default User;
