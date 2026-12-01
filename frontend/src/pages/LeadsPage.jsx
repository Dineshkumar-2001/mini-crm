import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Pagination,
  Paper,
  Select,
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
import AddIcon from '@mui/icons-material/Add';
import axiosClient from '../api/axiosClient';

const STATUS_OPTIONS = ['All', 'New', 'Contacted', 'Qualified', 'Lost'];
const LEAD_STATUS_LIST = ['New', 'Contacted', 'Qualified', 'Lost'];

const statusColorMap = {
  New: 'info',
  Contacted: 'warning',
  Qualified: 'success',
  Lost: 'error',
};

const LeadsPage = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput);
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['leads', { page, search, status: statusFilter }],
    queryFn: async () => {
      const res = await axiosClient.get('/leads', {
        params: { page, limit: 6, search, status: statusFilter },
      });
      return res.data;
    },
  });

  const statusMutation = useMutation({
    mutationFn: async ({ id, status }) => {
      const res = await axiosClient.patch(`/leads/${id}/status`, { status });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leads'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
      setFeedback('Lead status updated');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      await axiosClient.delete(`/leads/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leads'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
      setFeedback('Lead removed');
    },
  });

  const leads = data?.leads || [];
  const pagination = data?.pagination || { page: 1, totalPages: 1 };

  return (
    <Box>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'stretch', sm: 'center' }}
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Typography variant="h5">Leads</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate('/leads/new')}>
          Add Lead
        </Button>
      </Stack>

      {feedback && (
        <Alert
          severity="success"
          variant="outlined"
          onClose={() => setFeedback('')}
          sx={{ mb: 2, bgcolor: '#f0fdf4' }}
        >
          {feedback}
        </Alert>
      )}

      <Paper elevation={0} sx={{ p: 2, mb: 2.5, bgcolor: '#ffffff' }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <TextField
            label="Search by name, email, or phone"
            size="small"
            fullWidth
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
          <FormControl size="small" sx={{ minWidth: { xs: '100%', sm: 200 } }}>
            <InputLabel>Status</InputLabel>
            <Select
              label="Status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
            >
              {STATUS_OPTIONS.map((st) => (
                <MenuItem key={st} value={st}>
                  {st}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Stack>
      </Paper>

      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress />
        </Box>
      ) : isError ? (
        <Alert severity="error">{error.response?.data?.message || 'Failed to load leads'}</Alert>
      ) : (
        <Paper elevation={0} sx={{ bgcolor: '#ffffff', overflow: 'hidden' }}>
          <TableContainer>
            <Table>
              <TableHead sx={{ bgcolor: '#f8fafc' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600 }}>Name</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Email</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Assigned To</TableCell>
                  <TableCell sx={{ fontWeight: 600 }} align="right">
                    Actions
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {leads.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                      <Typography color="text.secondary">No leads found.</Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  leads.map((lead) => (
                    <TableRow key={lead._id} hover>
                      <TableCell sx={{ fontWeight: 500 }}>{lead.name}</TableCell>
                      <TableCell>{lead.email}</TableCell>
                      <TableCell>
                        <Select
                          size="small"
                          value={lead.status}
                          onChange={(e) =>
                            statusMutation.mutate({ id: lead._id, status: e.target.value })
                          }
                          renderValue={(selected) => (
                            <Chip
                              label={selected}
                              size="small"
                              color={statusColorMap[selected] || 'default'}
                              variant="outlined"
                            />
                          )}
                          sx={{ minWidth: 130 }}
                        >
                          {LEAD_STATUS_LIST.map((st) => (
                            <MenuItem key={st} value={st}>
                              {st}
                            </MenuItem>
                          ))}
                        </Select>
                      </TableCell>
                      <TableCell>{lead.assignedTo?.name || '-'}</TableCell>
                      <TableCell align="right">
                        <Stack direction="row" spacing={1} justifyContent="flex-end">
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() => navigate(`/leads/${lead._id}/edit`)}
                          >
                            Edit
                          </Button>
                          <Button
                            size="small"
                            color="error"
                            variant="outlined"
                            disabled={deleteMutation.isPending}
                            onClick={() => deleteMutation.mutate(lead._id)}
                          >
                            Delete
                          </Button>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>

          <Box
            sx={{
              p: 2,
              display: 'flex',
              justifyContent: 'center',
              borderTop: '1px solid #e2e8f0',
            }}
          >
            <Pagination
              count={pagination.totalPages}
              page={pagination.page}
              onChange={(_, value) => setPage(value)}
              color="primary"
              showFirstButton
              showLastButton
            />
          </Box>
        </Paper>
      )}
    </Box>
  );
};

export default LeadsPage;