import React from 'react';
import { render, cleanup } from '@testing-library/react';
import RootLayout from '../src/app/[locale]/layout';

describe('RootLayout', () => {
  afterEach(() => {
    cleanup();
  });

  it('should render successfully', () => {
    const { container } = render(
      <RootLayout>
        <div>Test content</div>
      </RootLayout>,
    );
    expect(container).toBeTruthy();
  });

  it('should render children correctly', () => {
    const { getByText } = render(
      <RootLayout>
        <div>Test content</div>
      </RootLayout>,
    );
    expect(getByText('Test content')).toBeTruthy();
  });

  it('should render multiple children', () => {
    const { getByText } = render(
      <RootLayout>
        <div>First child</div>
        <div>Second child</div>
      </RootLayout>,
    );

    expect(getByText('First child')).toBeTruthy();
    expect(getByText('Second child')).toBeTruthy();
  });

  it('should be a function component', () => {
    expect(typeof RootLayout).toBe('function');
  });

  it('should accept children prop', () => {
    const TestComponent = () => <div>Test</div>;
    const { getByText } = render(
      <RootLayout>
        <TestComponent />
      </RootLayout>,
    );
    expect(getByText('Test')).toBeTruthy();
  });
});
