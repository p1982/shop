import React from 'react';
import { MainContainer } from './styled';

interface MainComponentProps {
  children: React.ReactNode;
}

const MainContent: React.FC<MainComponentProps> = ({ children }) => {
  return <MainContainer>{children}</MainContainer>;
};

export default MainContent;
