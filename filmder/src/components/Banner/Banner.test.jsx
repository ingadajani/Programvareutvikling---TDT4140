import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { useNavigate, useLocation } from 'react-router';
import Banner from './Banner';
import { vi } from 'vitest';

// Mock the useNavigate and useLocation hooks
vi.mock('react-router', () => ({
  useNavigate: vi.fn(),
  useLocation: vi.fn(),
}));

describe('Banner - Search Button', () => {
  const mockNavigate = vi.fn();

  beforeEach(() => {
    useNavigate.mockReturnValue(mockNavigate);
    useLocation.mockReturnValue({ pathname: '/home' }); // Mock location pathname
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('navigates to the search page when the search button is clicked', () => {
    // Render the Banner component
    render(<Banner />);
  
    // Find the Home div by its text
    const searchButton = screen.getByText("Search").closest('div'); // Get the closest div element
  
    // Simulate a click on the Home div
    fireEvent.click(searchButton);
  
    // Assert that navigate was called with '/home'
    expect(mockNavigate).toHaveBeenCalledWith('/search');
  });
  
});
