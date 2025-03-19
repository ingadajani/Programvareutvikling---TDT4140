import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import React from 'react';
import Swipe from './Swipe';
import * as Router from 'react-router';
import useLearnFilms from '../../hooks/useLearnFilms';

vi.mock('../../hooks/useLearnFilms');
vi.mock('react-router', () => ({
  useNavigate: vi.fn()
}));

vi.mock('./SwipeCardContainer', () => ({
  default: ({ movies, currentIndex, setCurrentIndex }) => (
    <div data-testid="swipe-card-container">
      SwipeCardContainer - Movie {currentIndex + 1} of {movies.length}
    </div>
  )
}));

describe('Swipe Component', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    Router.useNavigate.mockReturnValue(vi.fn());
  });

  afterEach(() => {
    vi.restoreAllMocks();
    cleanup();
  });

  describe('Loading State', () => {
    it('renders loading message when isLoading is true', () => {
      useLearnFilms.mockReturnValue({
        recommendedMovies: [],
        isLoading: true
      });
      render(<Swipe />);
      const loadingElement = screen.getByText('Loading recommendations...');
      expect(loadingElement).toBeDefined();
      expect(loadingElement.className).toContain('loading');
    });
  });

  describe('Empty Recommendations', () => {
    it('renders empty state when no recommendations are available', () => {
      useLearnFilms.mockReturnValue({
        recommendedMovies: [],
        isLoading: false
      });
      render(<Swipe />);
      const emptyElement = screen.getByText('No new recommendations found');
      const backButton = screen.getByText('← Tilbake til start');
      expect(emptyElement).toBeDefined();
      expect(backButton).toBeDefined();
      expect(emptyElement.className).toContain('emptyState');
    });
  });

  describe('Active Swiping', () => {
    it('renders SwipeCardContainer with movies when recommendations are available', () => {
      const mockMovies = [{ id: 1 }, { id: 2 }, { id: 3 }];
      useLearnFilms.mockReturnValue({
        recommendedMovies: mockMovies,
        isLoading: false
      });
      render(<Swipe />);
      const swipeContainer = screen.getByTestId('swipe-card-container');
      const backButton = screen.getByText('← Tilbake til start');
      expect(swipeContainer).toBeDefined();
      expect(swipeContainer.textContent).toBe('SwipeCardContainer - Movie 1 of 3');
      expect(backButton).toBeDefined();
    });
  });
});
