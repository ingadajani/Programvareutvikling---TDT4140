// Home.test.jsx
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import Home from './Home';
import * as firebase from '../../firebase/firebase';

// Mock the dependencies
vi.mock('../../firebase/firebase', () => ({
  auth: {
    onAuthStateChanged: vi.fn(),
  },
}));

vi.mock('../../hooks/useUserGenres', () => ({
  default: vi.fn(),
}));

vi.mock('../../hooks/useMovies', () => ({
  default: vi.fn(),
}));

vi.mock('../../components/Banner/Banner', () => ({
  default: () => <div data-testid="banner">Banner Component</div>,
}));

vi.mock('../../components/Filmcard/Filmcard', () => ({
  default: ({ title }) => <div data-testid="filmcard">{title}</div>,
}));

import useUserGenres from '../../hooks/useUserGenres';
import useMovies from '../../hooks/useMovies';

describe('Home Component', () => {
  let unsubscribeMock;

  beforeEach(() => {
    unsubscribeMock = vi.fn();
    firebase.auth.onAuthStateChanged.mockImplementation((callback) => {
      callback(null); // Default: no user
      return unsubscribeMock;
    });
    useUserGenres.mockReturnValue([]);
    useMovies.mockReturnValue({
      movies: [],
      loading: false,
      refreshMovies: vi.fn(),
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('renders login message when user is not authenticated', () => {
    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>
    );

    expect(screen.getByText('Please log in to see your movie recommendations.')).toBeDefined();
  });

  it('renders movie recommendations when user is authenticated', async () => {
    firebase.auth.onAuthStateChanged.mockImplementation((callback) => {
      callback({ uid: '123' });
      return unsubscribeMock;
    });

    const mockGenres = ['action', 'drama'];
    const mockMovies = [
      {
        id: 1,
        title: 'Test Movie',
        poster: 'poster.jpg',
        genres: ['action'],
        release_date: '2023-01-01',
        rating: 8.5,
        overview: 'Test overview',
      },
    ];

    useUserGenres.mockReturnValue(mockGenres);
    useMovies.mockReturnValue({
      movies: mockMovies,
      loading: false,
      refreshMovies: vi.fn(),
    });

    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>
    );

    expect(screen.getByText('Your Movie Recommendations')).toBeDefined();
    expect(screen.getByTestId('banner')).toBeDefined();
    expect(screen.getByText('Refresh Movies')).toBeDefined();
    expect(screen.getByText('Test Movie')).toBeDefined();
  });

  it('shows loading state when movies are being fetched', async () => {
    firebase.auth.onAuthStateChanged.mockImplementation((callback) => {
      callback({ uid: '123' });
      return unsubscribeMock;
    });

    useUserGenres.mockReturnValue([]);
    useMovies.mockReturnValue({
      movies: [],
      loading: true,
      refreshMovies: vi.fn(),
    });

    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>
    );

    expect(screen.getByText('Loading movies...')).toBeDefined();
  });

  it('shows no movies found message when movies array is empty and not loading', async () => {
    firebase.auth.onAuthStateChanged.mockImplementation((callback) => {
      callback({ uid: '123' });
      return unsubscribeMock;
    });

    useUserGenres.mockReturnValue([]);
    useMovies.mockReturnValue({
      movies: [],
      loading: false,
      refreshMovies: vi.fn(),
    });

    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>
    );

    expect(screen.getByText('No movies found')).toBeDefined();
  });

  it('cleans up auth subscription on unmount', () => {
    const { unmount } = render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>
    );
    
    unmount();
    expect(unsubscribeMock).toHaveBeenCalled();
  });
});