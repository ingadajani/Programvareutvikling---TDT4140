//file for all routes in the app
import {
  Login,
  Admin,
  Home,
  SignUp,
  NoPage,
  Search,
  User,
  MovieDetail,
  Friends,
  Event,
  EventDetail,
  CreateEvent,
  Swipe,
} from '../../pages';

//For when user is logged in
export const protectedRoutes = [
  { path: '/home', element: <Home /> },
  { path: '/search', element: <Search /> },
  { path: '/user', element: <User /> },
  { path: '/movie/:id', element: <MovieDetail /> },
  { path: '/swipe', element: <Swipe /> },
  { path: '/admin', element: <Admin /> },
  { path: '/friends', element: <Friends /> },
  { path: '/event', element: <Event /> },
  { path: '/event/:id', element: <EventDetail /> },
  { path: '/createEvent', element: <CreateEvent /> },
];

//For when user is not logged in
export const publicRoutes = [
  { path: '/', element: <Login /> },
  { path: '/login', element: <Login /> },
  { path: '/sign-up', element: <SignUp /> },
  { path: '/swipe', element: <Swipe /> },
];
//For when user tries to access a page that doesn't exist
export const notFoundRoute = { path: '*', element: <NoPage /> };
