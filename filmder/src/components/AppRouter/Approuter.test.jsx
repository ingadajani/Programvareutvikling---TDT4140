import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import AppRouter from './AppRouter';
import * as AuthContext from '../../contexts/AuthContext';

vi.mock('../../pages', () => ({
  Login: () => <div>Login Page</div>,
  Home: () => <div>Home Page</div>,
  SignUp: () => <div>SignUp Page</div>,
  NoPage: () => <div>404 Page</div>,
  Search: () => <div>Search Page</div>,
  User: () => <div>User Page</div>,
  MovieDetail: () => <div>Movie Detail Page</div>,
  Swipe: () => <div>Swipe Page</div>,
  Admin: () => <div>Admin</div>,
  Friends: () => <div>Friends</div>,
  Event: () => <div>Event</div>, 
  CreateEvent: () => <div>CreateEvent</div>,
  EventDetail: () => <div>EventDetail</div>
}));

describe('AppRouter', () => {
  let mockAuthContext;

  beforeEach(() => {
    mockAuthContext = {
      userLoggedIn: false,
      loading: false,
    };
    vi.spyOn(AuthContext, 'useAuth').mockReturnValue(mockAuthContext);
    window.history.pushState({}, 'Test page', '/');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Public Routes', () => {
    it('renders Login page at root path when not logged in', () => {
      window.history.pushState({}, 'Test page', '/');
      render(<AppRouter />);
      const loginElement = screen.getByText('Login Page');
      expect(loginElement).toBeDefined();
      expect(loginElement.textContent).toBe('Login Page');
    });

    it('renders SignUp page at /sign-up when not logged in', () => {
      window.history.pushState({}, 'Test page', '/sign-up');
      render(<AppRouter />);
      const signupElement = screen.getByText('SignUp Page');
      expect(signupElement).toBeDefined();
      expect(signupElement.textContent).toBe('SignUp Page');
    });
  });

  describe('Protected Routes', () => {
    it('redirects to login when trying to access protected route while not logged in', () => {
      window.history.pushState({}, 'Test page', '/home');
      render(<AppRouter />);
      const loginElement = screen.getByText('Login Page');
      expect(loginElement).toBeDefined();
      expect(loginElement.textContent).toBe('Login Page');
    });

    it('renders protected route when user is logged in', () => {
      vi.spyOn(AuthContext, 'useAuth').mockReturnValue({
        userLoggedIn: true,
        loading: false,
      });
      window.history.pushState({}, 'Test page', '/home');
      render(<AppRouter />);
      const homeElement = screen.getByText('Home Page');
      expect(homeElement).toBeDefined();
      expect(homeElement.textContent).toBe('Home Page');
    });
  });

  describe('Loading State', () => {
    it('shows loading state when auth is loading', () => {
      vi.spyOn(AuthContext, 'useAuth').mockReturnValue({
        userLoggedIn: false,
        loading: true,
      });
      window.history.pushState({}, 'Test page', '/home');
      render(<AppRouter />);
      const loadingElement = screen.getByText('Loading...');
      expect(loadingElement).toBeDefined();
      expect(loadingElement.textContent).toBe('Loading...');
    });
  });

  describe('Not Found Route', () => {
    it('renders 404 page for unknown routes', () => {
      window.history.pushState({}, 'Test page', '/non-existent-route');
      render(<AppRouter />);
      const notFoundElement = screen.getByText('404 Page');
      expect(notFoundElement).toBeDefined();
      expect(notFoundElement.textContent).toBe('404 Page');
    });
  });
});
