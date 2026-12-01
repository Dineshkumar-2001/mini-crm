import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Alert, Box, CircularProgress, Grid, Paper, Typography } from '@mui/material';
import axiosClient from '../api/axiosClient';

const StatCard = ({ title, value, accentBg, accentColor }) => (
  <Paper elevation={0} sx={{ p: 3, bgcolor: '#ffffff', borderRadius: 2.5, height: '100%' }}>
    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
      {title}
    </Typography>
    <Box
      sx={{
        mt: 1.5,
        display: 'inline-flex',
        alignItems: 'center',
        px: 2,
        py: 0.75,
        borderRadius: 2,
        bgcolor: accentBg,
      }}
    >
      <Typography variant="h4" fontWeight={700} color={accentColor}>
        {value}
      </Typography>
    </Box>
  </Paper>
);

const DashboardPage = () => {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['dashboardStats'],
    queryFn: async () => {
      const res = await axiosClient.get('/dashboard/stats');
      return res.data;
    },
  });

  return (
    <Box>
      <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
        Dashboard
      </Typography>

      {isLoading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress />
        </Box>
      )}

      {isError && (
        <Alert severity="error">
          {error.response?.data?.message || 'Failed to load dashboard statistics'}
        </Alert>
      )}

      {data && (
        <Grid container spacing={2.5}>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Total Leads"
              value={data.totalLeads}
              accentBg="#eff6ff"
              accentColor="#2563eb"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Qualified Leads"
              value={data.qualifiedLeads}
              accentBg="#f0fdf4"
              accentColor="#16a34a"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Tasks Due Today"
              value={data.tasksDueToday}
              accentBg="#fffbeb"
              accentColor="#d97706"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Completed Tasks"
              value={data.completedTasks}
              accentBg="#f0f9ff"
              accentColor="#0284c7"
            />
          </Grid>
        </Grid>
      )}
    </Box>
  );
};

export default DashboardPage;