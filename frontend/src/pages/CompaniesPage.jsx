import React, { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Grid,
  Link,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import axiosClient from '../api/axiosClient';

const CompaniesPage = () => {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ name: '', industry: '', location: '' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');

  const { data: companies = [], isLoading, isError, error } = useQuery({
    queryKey: ['companies'],
    queryFn: async () => {
      const res = await axiosClient.get('/companies');
      return res.data.companies || [];
    },
  });

  const createMutation = useMutation({
    mutationFn: async (payload) => {
      const res = await axiosClient.post('/companies', payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['companies'] });
      setForm({ name: '', industry: '', location: '' });
      setErrors({});
      setApiError('');
    },
    onError: (err) => {
      setApiError(err.response?.data?.message || 'Failed to create company');
    },
  });

  const handleCreate = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Company name is required';
    if (!form.industry.trim()) nextErrors.industry = 'Industry is required';
    if (!form.location.trim()) nextErrors.location = 'Location is required';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    createMutation.mutate(form);
  };

  return (
    <Box>
      <Typography variant="h5" sx={{ mb: 3 }}>
        Companies
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <Paper elevation={0} sx={{ p: 2.5, bgcolor: '#ffffff' }}>
            <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2 }}>
              Create Company
            </Typography>
            <Stack spacing={2} component="form" onSubmit={handleCreate} noValidate>
              {apiError && (
                <Alert severity="error" variant="outlined">
                  {apiError}
                </Alert>
              )}
              <TextField
                label="Company Name"
                size="small"
                fullWidth
                required
                value={form.name}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                error={Boolean(errors.name)}
                helperText={errors.name}
              />
              <TextField
                label="Industry"
                size="small"
                fullWidth
                required
                value={form.industry}
                onChange={(e) => setForm((prev) => ({ ...prev, industry: e.target.value }))}
                error={Boolean(errors.industry)}
                helperText={errors.industry}
              />
              <TextField
                label="Location"
                size="small"
                fullWidth
                required
                value={form.location}
                onChange={(e) => setForm((prev) => ({ ...prev, location: e.target.value }))}
                error={Boolean(errors.location)}
                helperText={errors.location}
              />
              <Button type="submit" variant="contained" disabled={createMutation.isPending}>
                {createMutation.isPending ? 'Creating...' : 'Create Company'}
              </Button>
            </Stack>
          </Paper>
        </Grid>

        <Grid item xs={12} md={8}>
          {isLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
              <CircularProgress />
            </Box>
          ) : isError ? (
            <Alert severity="error">
              {error.response?.data?.message || 'Failed to load companies'}
            </Alert>
          ) : (
            <Paper elevation={0} sx={{ bgcolor: '#ffffff', overflow: 'hidden' }}>
              <TableContainer>
                <Table>
                  <TableHead sx={{ bgcolor: '#f8fafc' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Company Name</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Industry</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Location</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {companies.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={3} align="center" sx={{ py: 4 }}>
                          <Typography color="text.secondary">No companies added yet.</Typography>
                        </TableCell>
                      </TableRow>
                    ) : (
                      companies.map((company) => (
                        <TableRow key={company._id} hover>
                          <TableCell>
                            <Link
                              component={RouterLink}
                              to={`/companies/${company._id}`}
                              underline="hover"
                              fontWeight={600}
                            >
                              {company.name}
                            </Link>
                          </TableCell>
                          <TableCell>{company.industry}</TableCell>
                          <TableCell>{company.location}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          )}
        </Grid>
      </Grid>
    </Box>
  );
};

export default CompaniesPage;