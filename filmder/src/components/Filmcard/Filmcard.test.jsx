import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import Filmcard from './Filmcard';

// Mock CSS module
vi.mock('./Filmcard.module.css', () => ({
  default: {
    container: 'container',
    poster: 'poster',
    cardBody: 'cardBody',
    cardTitle: 'cardTitle',
    cardText: 'cardText',
  },
}));

describe('Filmcard Component', () => {
  const defaultProps = {
    poster: 'https://example.com/poster.jpg',
    title: 'Test Movie',
    genres: ['Action', 'Drama'],
    release_date: '2023-01-01',
    rating: '8.5',
    overview: 'This is a test movie overview.',
  };

  it('renders all film details correctly', () => {
    render(<Filmcard {...defaultProps} />);

    // Check poster
    const posterImg = screen.getByAltText('Test Movie');
    expect(posterImg).toBeDefined();
    expect(posterImg.src).toBe('https://example.com/poster.jpg');

    // Check title
    expect(screen.getByText('Test Movie')).toBeDefined();

    // Target the paragraph containing all details and check its content
    const paragraph = screen.getByText('Genres:').closest('p');
    expect(paragraph.textContent).toContain('Action, Drama');
    expect(paragraph.textContent).toContain('Release Date: 2023-01-01');
    expect(paragraph.textContent).toContain('Rating: 8.5');
    expect(paragraph.textContent).toContain('This is a test movie overview.');
  });

  it('handles single genre as an array', () => {
    const singleGenreProps = {
      ...defaultProps,
      genres: 'Comedy', // Note: This should ideally be ['Comedy'] to match array expectation
    };
    render(<Filmcard {...singleGenreProps} />);

    // Target the paragraph and check for single genre
    const paragraph = screen.getByText('Genres:').closest('p');
    expect(paragraph.textContent).toContain('Comedy');
  });

  it('renders without genres gracefully', () => {
    const noGenresProps = {
      ...defaultProps,
      genres: undefined,
    };
    render(<Filmcard {...noGenresProps} />);

    // Check that genres are absent
    const paragraph = screen.getByText('Genres:').closest('p');
    expect(paragraph.textContent).not.toContain('Action, Drama');
  });

  it('renders without optional props', () => {
    const minimalProps = {
      poster: 'https://example.com/poster.jpg',
      title: 'Minimal Movie',
    };
    render(<Filmcard {...minimalProps} />);

    // Check minimal rendering
    expect(screen.getByAltText('Minimal Movie')).toBeDefined();
    expect(screen.getByText('Minimal Movie')).toBeDefined();
    expect(screen.getByText('Genres:')).toBeDefined();

    const paragraph = screen.getByText('Genres:').closest('p');
    expect(paragraph.textContent).not.toContain('2023-01-01');
    expect(paragraph.textContent).not.toContain('8.5');
    expect(paragraph.textContent).not.toContain('This is a test movie overview.');
  });

  it('applies correct CSS classes', () => {
    render(<Filmcard {...defaultProps} />);

    // Check CSS classes
    const container = screen.getByText('Test Movie').closest('div');
    expect(container.className).toBe('cardBody');

    const poster = screen.getByAltText('Test Movie');
    expect(poster.className).toBe('poster');
  });
});
