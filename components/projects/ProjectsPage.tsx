'use client';

import { styled } from '@mui/material/styles';
import Container from '@mui/material/Container';

const Main = styled('main')({ padding: '80px 0' });

export default function ProjectsPage() {
  return (
    <Main>
      <Container maxWidth="xl">
        <h1>Projects</h1>
        <p>Projects are currently unavailable.</p>
      </Container>
    </Main>
  );
}
