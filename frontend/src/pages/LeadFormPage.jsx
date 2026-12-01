import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  FormControl,
  FormHelperText,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import axiosClient from '../api/axiosClient';

const STATUS_OPTIONS = ['New', 'Contacted', 'Qualified', 'Lost'];

const LeadFormPage = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    status: 'New',
    assignedTo: '',
    company: '',
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');

  const { data: usersData } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const res = await axiosClient.get('/auth/users');
      return res.data.users || [];
    },
  });

  const { data: companiesData } = useQuery({
    queryKey: ['companies'],
    queryFn: async () => {
      const res = await axiosClient.get('/companies');
      return res.data.companies || [];
    },
  });

  const { data: existingLead, isLoading: loadingLead } = useQuery({
    queryKey: ['lead', id],
    enabled: isEdit,
    queryFn: async () => {
      const res = await axiosClient.get(`/leads/${id}`);
      return res.data.lead;
    },
  });

  useEffect(() => {
    if (existingLead) {
      setFormData({
        name: existingLead.name || '',
        email: existingLead.email || '',
        phone: existingLead.phone || '',
        status: existingLead.status || 'New',
        assignedTo: existingLead.assignedTo?._id || '',
        company: existingLead.company?._id || '',
      });
    }
  }, [existingLead]);

  const validate = () => {
    const nextErrors = {};
    if (!formData.name.trim()) nextErrors.name = 'Name is required';
    if (!formData.email.trim()) {
      nextErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      nextErrors.email = 'Enter a valid email address';
    }
    if (!formData.phone.trim()) nextErrors.phone = 'Phone number is required';
    if (!formData.status) nextErrors.status = 'Status is required';
    if (!formData.assignedTo) nextErrors.assignedTo = 'Assigned user is required';
    return nextErrors;
  };

  const mutation = useMutation({
    mutationFn: async (payload) => {
      if (isEdit) {
        const res = await axiosClient.put(`/leads/${id}`, payload);
        return res.data;
      }
      const res = await axiosClient.post('/leads', payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leads'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
      navigate('/leads');
    },
    onError: (err) => {
      setApiError(err.response?.data?.message || 'Failed to save lead');
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setApiError('');
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    mutation.mutate({
      ...formData,
      company: formData.company || null,
    });
  };

  if (isEdit && loadingLead) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box maxWidth={640}>
      <Typography variant="h5" sx={{ mb: 3 }}>
        {isEdit ? 'Edit Lead' : 'Add Lead'}
      </Typography>

      <Paper elevation={0} sx={{ p: { xs: 2.5, sm: 3.5 }, bgcolor: '#ffffff' }}>
        <Stack spacing={2.5} component="form" onSubmit={handleSubmit} noValidate>
          {apiError && (
            <Alert severity="error" variant="outlined" sx={{ bgcolor: '#fef2f2' }}>
              {apiError}
            </Alert>
          )}

          <TextField
            label="Name"
            fullWidth
            required
            value={formData.name}
            onChange={(e) => {
              setFormData((prev) => ({ ...prev, name: e.target.value }));
              if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
            }}
            error={Boolean(errors.name)}
            helperText={errors.name}
          />

          <TextField
            label="Email"
            type="email"
            fullWidth
            required
            value={formData.email}
            onChange={(e) => {
              setFormData((prev) => ({ ...prev, email: e.target.value }));
              if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
            }}
            error={Boolean(errors.email)}
            helperText={errors.email}
          />

          <TextField
            label="Phone"
            fullWidth
            required
            value={formData.phone}
            onChange={(e) => {
              setFormData((prev) => ({ ...prev, phone: e.target.value }));
              if (errors.phone) setErrors((prev) => ({ ...prev, phone: '' }));
            }}
            error={Boolean(errors.phone)}
            helperText={errors.phone}
          />

          <FormControl fullWidth required error={Boolean(errors.status)}>
            <InputLabel>Status</InputLabel>
            <Select
              label="Status"
              value={formData.status}
              onChange={(e) => setFormData((prev) => ({ ...prev, status: e.target.value }))}
            >
              {STATUS_OPTIONS.map((st) => (
                <MenuItem key={st} value={st}>
                  {st}
                </MenuItem>
              ))}
            </Select>
            {errors.status && <FormHelperText>{errors.status}</FormHelperText>}
          </FormControl>

          <FormControl fullWidth required error={Boolean(errors.assignedTo)}>
            <InputLabel>Assigned To</InputLabel>
            <Select
              label="Assigned To"
              value={formData.assignedTo}
              onChange={(e) => {
                setFormData((prev) => ({ ...prev, assignedTo: e.target.value }));
                if (errors.assignedTo) setErrors((prev) => ({ ...prev, assignedTo: '' }));
              }}
            >
              {(usersData || []).map((u) => (
                <MenuItem key={u._id} value={u._id}>
                  {u.name} ({u.email})
                </MenuItem>
              ))}
            </Select>
            {errors.assignedTo && <FormHelperText>{errors.assignedTo}</FormHelperText>}
          </FormControl>

          <FormControl fullWidth>
            <InputLabel>Company</InputLabel>
            <Select
              label="Company"
              value={formData.company}
              onChange={(e) => setFormData((prev) => ({ ...prev, company: e.target.value }))}
            >
              <MenuItem value="">None</MenuItem>
              {(companiesData || []).map((comp) => (
                <MenuItem key={comp._id} value={comp._id}>
                  {comp.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <Stack direction="row" spacing={2} justifyContent="flex-end" sx={{ pt: 1 }}>
            <Button variant="outlined" color="inherit" onClick={() => navigate('/leads')}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={mutation.isPending}>
              {mutation.isPending ? 'Saving...' : 'Save'}
            </Button>
          </Stack>
        </Stack>
      </Paper>
    </Box>
  );
};

export default LeadFormPage;