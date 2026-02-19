'use client';

import React from 'react';
import { Typography } from '@mui/material';
import { useTranslations } from 'next-intl';
import MainContent from '@/components/Main/MainComponent';
import ReturnComponent from '@/components/Return/ReturnComponent';
import {
  StyledContainer,
  StyledPaper,
  StyledTitle,
  StyledLastUpdated,
  StyledDivider,
  StyledSection,
  StyledList,
  StyledSectionDivider,
  StyledLink,
} from './styled';

/**
 * Policy Page Client Component
 * 
 * Contains all client-side logic for the privacy policy page.
 * 
 * @component
 */
export default function PolicyPageClient() {
  const t = useTranslations('policy');

  return (
    <MainContent>
      <ReturnComponent />
      <StyledContainer maxWidth="md">
        <StyledPaper elevation={3}>
          <StyledTitle variant="h3" component="h1" gutterBottom>
            {t('title')}
          </StyledTitle>
          
          <StyledLastUpdated variant="body2" color="text.secondary">
            {t('lastUpdated')}
          </StyledLastUpdated>

          <StyledDivider />

          <StyledSection>
            <Typography variant="h5" component="h2" gutterBottom>
              {t('introduction.title')}
            </Typography>
            <Typography variant="body1" paragraph>
              {t('introduction.text')}
            </Typography>
          </StyledSection>

          <StyledSection>
            <Typography variant="h5" component="h2" gutterBottom>
              {t('dataCollection.title')}
            </Typography>
            <Typography variant="body1" paragraph>
              {t('dataCollection.text')}
            </Typography>
            <StyledList component="ul">
              <li>{t('dataCollection.items.name')}</li>
              <li>{t('dataCollection.items.email')}</li>
              <li>{t('dataCollection.items.profile')}</li>
              <li>{t('dataCollection.items.orders')}</li>
              <li>{t('dataCollection.items.device')}</li>
            </StyledList>
          </StyledSection>

          <StyledSection>
            <Typography variant="h5" component="h2" gutterBottom>
              {t('oauth.title')}
            </Typography>
            <Typography variant="body1" paragraph>
              {t('oauth.text')}
            </Typography>
            <Typography variant="body1" paragraph>
              <strong>{t('oauth.google.title')}</strong> {t('oauth.google.text')}
            </Typography>
            <Typography variant="body1" paragraph>
              <strong>{t('oauth.facebook.title')}</strong> {t('oauth.facebook.text')}
            </Typography>
          </StyledSection>

          <StyledSection>
            <Typography variant="h5" component="h2" gutterBottom>
              {t('dataUsage.title')}
            </Typography>
            <Typography variant="body1" paragraph>
              {t('dataUsage.text')}
            </Typography>
            <StyledList component="ul">
              <li>{t('dataUsage.items.processing')}</li>
              <li>{t('dataUsage.items.communication')}</li>
              <li>{t('dataUsage.items.improvement')}</li>
              <li>{t('dataUsage.items.security')}</li>
            </StyledList>
          </StyledSection>

          <StyledSection>
            <Typography variant="h5" component="h2" gutterBottom>
              {t('cookies.title')}
            </Typography>
            <Typography variant="body1" paragraph>
              {t('cookies.text')}
            </Typography>
          </StyledSection>

          <StyledSection>
            <Typography variant="h5" component="h2" gutterBottom>
              {t('dataSecurity.title')}
            </Typography>
            <Typography variant="body1" paragraph>
              {t('dataSecurity.text')}
            </Typography>
          </StyledSection>

          <StyledSection>
            <Typography variant="h5" component="h2" gutterBottom>
              {t('userRights.title')}
            </Typography>
            <Typography variant="body1" paragraph>
              {t('userRights.text')}
            </Typography>
            <StyledList component="ul">
              <li>{t('userRights.items.access')}</li>
              <li>{t('userRights.items.correction')}</li>
              <li>{t('userRights.items.deletion')}</li>
              <li>{t('userRights.items.objection')}</li>
            </StyledList>
          </StyledSection>

          <StyledSection>
            <Typography variant="h5" component="h2" gutterBottom>
              {t('thirdParty.title')}
            </Typography>
            <Typography variant="body1" paragraph>
              {t('thirdParty.text')}
            </Typography>
          </StyledSection>

          <StyledSection>
            <Typography variant="h5" component="h2" gutterBottom>
              {t('changes.title')}
            </Typography>
            <Typography variant="body1" paragraph>
              {t('changes.text')}
            </Typography>
          </StyledSection>

          <StyledSectionDivider />

          <StyledSection>
            <Typography variant="h5" component="h2" gutterBottom>
              {t('contact.title')}
            </Typography>
            <Typography variant="body1" paragraph>
              {t('contact.text')}
            </Typography>
            <Typography variant="body1">
              <strong>{t('contact.email')}:</strong>{' '}
              <StyledLink href="mailto:sniff.test.dev@gmail.com">
                sniff.test.dev@gmail.com
              </StyledLink>
            </Typography>
          </StyledSection>
        </StyledPaper>
      </StyledContainer>
    </MainContent>
  );
}
