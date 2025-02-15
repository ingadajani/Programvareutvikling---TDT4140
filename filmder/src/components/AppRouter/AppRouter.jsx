import { protectedRoutes, publicRoutes, notFoundRoute } from './routes';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import { useAuth } from '../../contexts/AuthContext';

function ProtectedRoute({ children }) {
  const { userLoggedIn, loading } = useAuth();

  if (loading) return <div>Loading...</div>;
  return userLoggedIn ? children : <Navigate to="/" />;
}
/*
This component is a wrapper for the routes that require the user to be logged in. 
It checks if the user is logged in and if not, it redirects the user to the login page.
If the user is logged in, it renders the children prop, 
which is the route that requires the user to be logged in.
*/
function AppRouter() {
  return (
    <div>
      <BrowserRouter>
        <Routes>
          {publicRoutes.map(({ path, element }) => (
            <Route key={path} path={path} element={element} />
          ))}

          {protectedRoutes.map(({ path, element }) => (
            <Route key={path} path={path} element={<ProtectedRoute>{element}</ProtectedRoute>} />
          ))}

          <Route path={notFoundRoute.path} element={notFoundRoute.element} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default AppRouter;
