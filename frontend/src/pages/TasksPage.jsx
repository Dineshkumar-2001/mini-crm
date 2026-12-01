import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  FormControl,
  FormHelperText,
  Grid,
  InputLabel,
  MenuItem,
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
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';

const formatDate = (dateValue) => {
  if (!dateValue) return '-';
  return new Date(dateValue).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const TasksPage = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [form, setForm] = useState({
    title: '',
    lead: '',
    assignedTo: '',
    dueDate: '',
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [authNotice, setAuthNotice] = useState('');

  const { data: tasks = [], isLoading, isError, error } = useQuery({
    queryKey: ['tasks'],
    queryFn: async () => {
      const res = await axiosClient.get('/tasks');
      return res.data.tasks || [];
    },
  });

  const { data: leads = [] } = useQuery({
    queryKey: ['allLeadsForTasks'],
    queryFn: async () => {
      const res = await axiosClient.get('/leads', { params: { page: 1, limit: 50 } });
      return res.data.leads || [];
    },
  });

  const { data: users = [] } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const res = await axiosClient.get('/auth/users');
      return res.data.users || [];
    },
  });

  const createTaskMutation = useMutation({
    mutationFn: async (payload) => {
      const res = await axiosClient.post('/tasks', payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
      setForm({ title: '', lead: '', assignedTo: '', dueDate: '' });
      setErrors({});
      setApiError('');
    },
    onError: (err) => {
      setApiError(err.response?.data?.message || 'Failed to create task');
    },
  });

  const statusMutation = useMutation({
    mutationFn: async ({ taskId, status }) => {
      const res = await axiosClient.patch(`/tasks/${taskId}/status`, { status });
      return res.data;
    },
    onSuccess: () => {
      setAuthNotice('');
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
    },
    onError: (err) => {
      setAuthNotice(
        err.response?.data?.message || 'Only the assigned user can update this task status'
      );
    },
  });

  const handleCreateTask = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!form.title.trim()) nextErrors.title = 'Task title is required';
    if (!form.lead) nextErrors.lead = 'Lead is required';
    if (!form.assignedTo) nextErrors.assignedTo = 'Assigned user is required';
    if (!form.dueDate) nextErrors.dueDate = 'Due date is required';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    createTaskMutation.mutate(form);
  };

  return (
    <Box>
      <Typography variant="h5" sx={{ mb: 3 }}>
        Tasks
      </Typography>

      {authNotice && (
        <Alert
          severity="warning"
          variant="outlined"
          onClose={() => setAuthNotice('')}
          sx={{ mb: 2.5, bgcolor: '#fffbeb' }}
        >
          {authNotice}
        </Alert>
      )}

      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <Paper elevation={0} sx={{ p: 2.5, bgcolor: '#ffffff' }}>
            <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2 }}>
              Create Task
            </Typography>
            <Stack spacing={2} component="form" onSubmit={handleCreateTask} noValidate>
              {apiError && (
                <Alert severity="error" variant="outlined">
                  {apiError}
                </Alert>
              )}

              <TextField
                label="Title"
                size="small"
                fullWidth
                required
                value={form.title}
                onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                error={Boolean(errors.title)}
                helperText={errors.title}
              />

              <FormControl size="small" fullWidth required error={Boolean(errors.lead)}>
                <InputLabel>Lead</InputLabel>
                <Select
                  label="Lead"
                  value={form.lead}
                  onChange={(e) => setForm((prev) => ({ ...prev, lead: e.target.value }))}
                >
                  {leads.map((l) => (
                    <MenuItem key={l._id} value={l._id}>
                      {l.name}
                    </MenuItem>
                  ))}
                </Select>
                {errors.lead && <FormHelperText>{errors.lead}</FormHelperText>}
              </FormControl>

              <FormControl size="small" fullWidth required error={Boolean(errors.assignedTo)}>
                <InputLabel>Assigned To</InputLabel>
                <Select
                  label="Assigned To"
                  value={form.assignedTo}
                  onChange={(e) => setForm((prev) => ({ ...prev, assignedTo: e.target.value }))}
                >
                  {users.map((u) => (
                    <MenuItem key={u._id} value={u._id}>
                      {u.name}
                    </MenuItem>
                  ))}
                </Select>
                {errors.assignedTo && <FormHelperText>{errors.assignedTo}</FormHelperText>}
              </FormControl>

              <TextField
                label="Due Date"
                type="date"
                size="small"
                fullWidth
                required
                InputLabelProps={{ shrink: true }}
                value={form.dueDate}
                onChange={(e) => setForm((prev) => ({ ...prev, dueDate: e.target.value }))}
                error={Boolean(errors.dueDate)}
                helperText={errors.dueDate}
              />

              <Button type="submit" variant="contained" disabled={createTaskMutation.isPending}>
                {createTaskMutation.isPending ? 'Creating...' : 'Create Task'}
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
              {error.response?.data?.message || 'Failed to load tasks'}
            </Alert>
          ) : (
            <Paper elevation={0} sx={{ bgcolor: '#ffffff', overflow: 'hidden' }}>
              <TableContainer>
                <Table>
                  <TableHead sx={{ bgcolor: '#f8fafc' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Title</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Lead</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Due Date</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Assigned To</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                      <TableCell sx={{ fontWeight: 600 }} align="right">
                        Actions
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {tasks.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                          <Typography color="text.secondary">No tasks available.</Typography>
                        </TableCell>
                      </TableRow>
                    ) : (
                      tasks.map((task) => {
                        const assignedId = task.assignedTo?._id || task.assignedTo;
                        const canUpdate = Boolean(user?.id && assignedId && user.id === assignedId);
                        const isCompleted = task.status === 'Completed';

                        return (
                          <TableRow key={task._id} hover>
                            <TableCell sx={{ fontWeight: 500 }}>{task.title}</TableCell>
                            <TableCell>{task.lead?.name || '-'}</TableCell>
                            <TableCell>{formatDate(task.dueDate)}</TableCell>
                            <TableCell>{task.assignedTo?.name || '-'}</TableCell>
                            <TableCell>
                              <Chip
                                label={task.status}
                                size="small"
                                color={isCompleted ? 'success' : 'warning'}
                                variant="outlined"
                              />
                            </TableCell>
                            <TableCell align="right">
                              <Button
                                size="small"
                                variant={isCompleted ? 'outlined' : 'contained'}
                                color="success"
                                disabled={!canUpdate || statusMutation.isPending}
                                onClick={() =>
                                  statusMutation.mutate({
                                    taskId: task._id,
                                    status: isCompleted ? 'Pending' : 'Completed',
                                  })
                                }
                              >
                                {isCompleted ? 'Reopen' : 'Done'}
                              </Button>
                            </TableCell>
                          </TableRow>
                        );
                      })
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

export default TasksPage;