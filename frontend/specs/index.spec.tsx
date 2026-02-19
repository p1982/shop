import React from 'react';
import { render, cleanup, screen } from '@testing-library/react';
import Page from '../src/app/[locale]/page';

describe('Page', () => {
  afterEach(() => {
    cleanup();
  });

  it('should render successfully', () => {
    const { baseElement } = render(<Page />);
    expect(baseElement).toBeTruthy();
  });

  it('should display the hello world text', () => {
    render(<Page />);
    expect(screen.getByText('Hello world!')).toBeInTheDocument();
  });

  it('should keep the page class for styling', () => {
    const { container } = render(<Page />);
    expect(container.querySelector('.page')).toBeTruthy();
  });
});
