// Jest setup file for frontend
import React from 'react';
import '@testing-library/jest-dom';

// Make React available globally for tests that rely on the JSX runtime.
(global as unknown as { React: typeof React }).React = React;
