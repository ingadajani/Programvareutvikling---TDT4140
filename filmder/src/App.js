import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Login, Home, SignUp, NoPage, User } from "./pages";
import { useAuth } from "./contexts/AuthContext"; // Use AuthContext

function ProtectedRoute({ children }) {
  const { userLoggedIn, loading } = useAuth(); 

  if (loading) return <div>Loading...</div>; 

  return userLoggedIn ? children : <Navigate to="/" />;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Login Page */}
        <Route index element={<Login />} />

        {/* Public Register Page*/}
        <Route path="/sign-up" element={<SignUp />} />
        
        {/* Protected Home Page */}
        <Route path="/home" element={<ProtectedRoute><Home /></ProtectedRoute>} />

        {/* Protected User Page*/}
        <Route path="/user" element={<ProtectedRoute><User /></ProtectedRoute>} />

         {/* Protected Home Page */}
        <Route path="*" element={<NoPage />} />


      </Routes>
    </BrowserRouter>
  );
}

export default App;
