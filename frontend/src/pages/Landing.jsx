import React from 'react';
import { Typography, Box } from '@mui/material';

const Landing = () => {
  return (
    <Box sx={{ padding: 4 }}>
      <Typography variant="h3">Welcome to Pace</Typography>
      <Typography variant="subtitle1" sx={{ mt: 2 }}>
        Please login or sign up to get started.
      </Typography>
    </Box>
  );
};

export default Landing;
