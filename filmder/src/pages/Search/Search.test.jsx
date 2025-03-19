import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import React from 'react';
import Search from './Search';
import * as Router from 'react-router';
import * as firebase from '../../firebase/firebase';

vi.mock('react-router', () => ({
  useNavigate: vi.fn(),
}));

vi.mock('../../firebase/firebase', () => ({
  __esModule: true,
  firestore: {},
  collection: vi.fn(),
  query: vi.fn(),
  where: vi.fn(),
  getDocs: vi.fn(),
}));

vi.mock('../../components/Banner/Banner', () => ({
  default: () => <div data-testid="banner">Banner</div>,
}));

vi.mock('../../components/Filmcard/Filmcard', () => ({
  default: ({ title }) => <div data-testid="filmcard">{title}</div>,
}));

vi.mock('./Search.module.css', () => ({
  __esModule: true,
  default: {
    container: 'container',
    explanation: 'explanation',
    genreContainer: 'genreContainer',
    genreButtons: 'genreButtons',
    active: 'active',
    searchButton: 'searchButton',
    movieGrid: 'movieGrid',
    movieCard: 'movieCard',
    noMovies: 'noMovies',
  },
}));

describe('Search Component', () => {
  const navigate = vi.fn();

  beforeEach(() => {
    vi.resetAllMocks();
    Router.useNavigate.mockReturnValue(navigate);
  });

  afterEach(() => {
    cleanup();
  });

  it('renders Banner, explanatory text, genre buttons and search button', () => {
    render(<Search />);
    expect(screen.getByTestId('banner')).toBeDefined();
    expect(screen.getByText('Discover Movies by Genre')).toBeDefined();
    expect(screen.getByText('Search by Genre')).toBeDefined();
    expect(screen.getByText('Action')).toBeDefined();
  });

  it('toggles genre selection on click', () => {
    render(<Search />);
    const actionButton = screen.getByText('Action');
    expect(actionButton.className).not.toContain('active');
    fireEvent.click(actionButton);
    expect(actionButton.className).toContain('active');
    fireEvent.click(actionButton);
    expect(actionButton.className).not.toContain('active');
  });

  it('does not search when no genre is selected', async () => {
    render(<Search />);
    const searchButton = screen.getByText('Search by Genre');
    fireEvent.click(searchButton);
    expect(firebase.getDocs).not.toHaveBeenCalled();
    expect(screen.getByText('No movies found')).toBeDefined();
  });

  it('searches movies by genre and displays results', async () => {
    const fakeDocs = [
      {
        id: '1',
        data: () => ({
          genres: ['Action', 'Comedy'],
          visible: true,
          poster: 'poster1.jpg',
          title: 'Movie 1',
          release_date: '2021',
          rating: 5,
          overview: 'Overview 1',
        }),
      },
      {
        id: '2',
        data: () => ({
          genres: ['Action', 'Comedy'],
          visible: true,
          poster: 'poster2.jpg',
          title: 'Movie 2',
          release_date: '2022',
          rating: 4,
          overview: 'Overview 2',
        }),
      },
    ];
    firebase.getDocs.mockResolvedValue({ docs: fakeDocs });
    render(<Search />);
    fireEvent.click(screen.getByText('Action'));
    fireEvent.click(screen.getByText('Comedy'));
    fireEvent.click(screen.getByText('Search by Genre'));
    await waitFor(() => {
      expect(firebase.getDocs).toHaveBeenCalled();
    });
    expect(screen.getByText('Movie 1')).toBeDefined();
    expect(screen.getByText('Movie 2')).toBeDefined();
  });

  it('navigates to movie detail when a film card is clicked', async () => {
    const fakeDocs = [
      {
        id: '1',
        data: () => ({
          genres: ['Action', 'Comedy'],
          visible: true,
          poster: 'poster1.jpg',
          title: 'Movie 1',
          release_date: '2021',
          rating: 5,
          overview: 'Overview 1',
        }),
      },
    ];
    firebase.getDocs.mockResolvedValue({ docs: fakeDocs });
    render(<Search />);
    fireEvent.click(screen.getByText('Action'));
    fireEvent.click(screen.getByText('Comedy'));
    fireEvent.click(screen.getByText('Search by Genre'));
    await waitFor(() => {
      expect(firebase.getDocs).toHaveBeenCalled();
    });
    fireEvent.click(screen.getByTestId('filmcard'));
    expect(navigate).toHaveBeenCalledWith('/movie/1');
  });
});
