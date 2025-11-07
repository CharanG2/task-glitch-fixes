import { useEffect, useMemo, useState } from 'react';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Alert,
  Box,
  Chip,
  Card,
  CardContent,
  Grid,
  Typography,
  InputAdornment,
  Divider
} from '@mui/material';
import {
  Add,
  Edit,
  AttachMoney,
  AccessTime,
  TrendingUp,
  PriorityHigh,
  CheckCircle,
  Title as TitleIcon,
  Notes as NotesIcon,
  Close
} from '@mui/icons-material';
import { Priority, Status, Task } from '@/types';

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: (value: Omit<Task, 'id'> & { id?: string }) => void;
  existingTitles: string[];
  initial?: Task | null;
}

const priorities: Priority[] = ['High', 'Medium', 'Low'];
const statuses: Status[] = ['Todo', 'In Progress', 'Done'];

export default function TaskForm({ open, onClose, onSubmit, existingTitles, initial }: Props) {
  const [title, setTitle] = useState('');
  const [revenue, setRevenue] = useState<number | ''>('');
  const [timeTaken, setTimeTaken] = useState<number | ''>('');
  const [priority, setPriority] = useState<Priority | ''>('');
  const [status, setStatus] = useState<Status | ''>('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!open) return;
    if (initial) {
      setTitle(initial.title);
      setRevenue(initial.revenue);
      setTimeTaken(initial.timeTaken);
      setPriority(initial.priority);
      setStatus(initial.status);
      setNotes(initial.notes ?? '');
    } else {
      setTitle('');
      setRevenue('');
      setTimeTaken('');
      setPriority('');
      setStatus('');
      setNotes('');
    }
  }, [open, initial]);

  const duplicateTitle = useMemo(() => {
    const current = title.trim().toLowerCase();
    if (!current) return false;
    const others = initial ? existingTitles.filter(t => t.toLowerCase() !== initial.title.toLowerCase()) : existingTitles;
    return others.map(t => t.toLowerCase()).includes(current);
  }, [title, existingTitles, initial]);

  // Enhanced validation and calculations
  const revenueError = typeof revenue === 'number' && revenue < 0;
  const timeTakenError = typeof timeTaken === 'number' && timeTaken <= 0;
  const roiValue = typeof revenue === 'number' && typeof timeTaken === 'number' && timeTaken > 0 
    ? revenue / timeTaken 
    : 0;
  const roiPreview = roiValue > 0 ? roiValue.toFixed(2) : 'N/A';

  const getROIColor = (roi: number) => {
    if (roi > 500) return 'success';
    if (roi > 200) return 'warning';
    return 'error';
  };

  const getPriorityColor = (priority: Priority) => {
    switch (priority) {
      case 'High': return 'error';
      case 'Medium': return 'warning';
      case 'Low': return 'success';
      default: return 'default';
    }
  };

  const canSubmit =
    !!title.trim() &&
    !duplicateTitle &&
    typeof revenue === 'number' && revenue >= 0 &&
    typeof timeTaken === 'number' && timeTaken > 0 &&
    !!priority &&
    !!status;

  const handleSubmit = () => {
    const safeRevenue = typeof revenue === 'number' && revenue >= 0 ? revenue : 0;
    const safeTime = typeof timeTaken === 'number' && timeTaken > 0 ? timeTaken : 1;
    
    const basePayload: Omit<Task, 'id'> = {
      title: title.trim(),
      revenue: safeRevenue,
      timeTaken: safeTime,
      priority: priority as Priority,
      status: status as Status,
      notes: notes.trim() || undefined,
      createdAt: initial ? initial.createdAt : new Date().toISOString(),
      completedAt: status === 'Done' ? (initial?.completedAt || new Date().toISOString()) : undefined,
    };

    if (initial) {
      onSubmit({ ...basePayload, id: initial.id });
    } else {
      onSubmit(basePayload);
    }
    
    onClose();
  };

  return (
    <Dialog 
      open={open} 
      onClose={onClose} 
      fullWidth 
      maxWidth="md"
      PaperProps={{
        sx: {
          borderRadius: 2,
          boxShadow: '0 8px 32px rgba(0,0,0,0.1)'
        }
      }}
    >
      <DialogTitle sx={{ pb: 2 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Stack direction="row" alignItems="center" spacing={1}>
            {initial ? <Edit color="primary" /> : <Add color="primary" />}
            <Typography variant="h6" fontWeight={700}>
              {initial ? 'Edit Task' : 'Create New Task'}
            </Typography>
          </Stack>
          <Button 
            onClick={onClose} 
            size="small" 
            sx={{ minWidth: 'auto', p: 1 }}
          >
            <Close />
          </Button>
        </Stack>
      </DialogTitle>

      <DialogContent>
        <Grid container spacing={3}>
          {/* Left Column - Form Fields */}
          <Grid item xs={12} md={7}>
            <Stack spacing={3}>
              {/* Task Title */}
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="subtitle2" fontWeight={600} gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <TitleIcon fontSize="small" />
                    Task Information
                  </Typography>
                  <TextField
                    label="Task Title"
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    error={!!title && duplicateTitle}
                    helperText={
                      duplicateTitle ? 
                      'A task with this title already exists' : 
                      'Enter a descriptive title for the task'
                    }
                    required
                    fullWidth
                    placeholder="e.g., Client Proposal Preparation"
                  />
                </CardContent>
              </Card>

              {/* Financial Metrics */}
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="subtitle2" fontWeight={600} gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <TrendingUp fontSize="small" />
                    Financial Metrics
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        label="Revenue"
                        type="number"
                        value={revenue}
                        onChange={e => setRevenue(e.target.value === '' ? '' : Number(e.target.value))}
                        InputProps={{
                          startAdornment: <InputAdornment position="start">$</InputAdornment>,
                        }}
                        error={revenueError}
                        helperText={revenueError ? 'Revenue cannot be negative' : 'Expected revenue from this task'}
                        required
                        fullWidth
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        label="Time Estimate"
                        type="number"
                        value={timeTaken}
                        onChange={e => setTimeTaken(e.target.value === '' ? '' : Number(e.target.value))}
                        InputProps={{
                          endAdornment: <InputAdornment position="end">hours</InputAdornment>,
                        }}
                        error={timeTakenError}
                        helperText={timeTakenError ? 'Time must be greater than 0' : 'Estimated hours to complete'}
                        required
                        fullWidth
                      />
                    </Grid>
                  </Grid>

                  {/* ROI Preview */}
                  <Alert 
                    severity={getROIColor(roiValue)}
                    icon={<TrendingUp />}
                    sx={{ mt: 2, py: 1 }}
                  >
                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                      <Typography variant="body2" fontWeight={600}>
                        ROI Preview
                      </Typography>
                      <Typography variant="h6" fontWeight={700}>
                        ${roiPreview}
                      </Typography>
                    </Stack>
                    <Typography variant="caption" display="block" sx={{ mt: 0.5 }}>
                      Revenue per hour: ${roiValue > 0 ? roiValue.toFixed(1) : '0.0'}
                    </Typography>
                  </Alert>
                </CardContent>
              </Card>

              {/* Task Attributes */}
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="subtitle2" fontWeight={600} gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <PriorityHigh fontSize="small" />
                    Task Attributes
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <FormControl fullWidth required>
                        <InputLabel>Priority</InputLabel>
                        <Select
                          value={priority}
                          label="Priority"
                          onChange={e => setPriority(e.target.value as Priority)}
                        >
                          {priorities.map(p => (
                            <MenuItem key={p} value={p}>
                              <Stack direction="row" alignItems="center" spacing={1}>
                                <Box
                                  sx={{
                                    width: 8,
                                    height: 8,
                                    borderRadius: '50%',
                                    backgroundColor:
                                      p === 'High' ? '#EF4444' :
                                      p === 'Medium' ? '#F59E0B' : '#10B981'
                                  }}
                                />
                                <span>{p}</span>
                              </Stack>
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <FormControl fullWidth required>
                        <InputLabel>Status</InputLabel>
                        <Select
                          value={status}
                          label="Status"
                          onChange={e => setStatus(e.target.value as Status)}
                        >
                          {statuses.map(s => (
                            <MenuItem key={s} value={s}>
                              <Stack direction="row" alignItems="center" spacing={1}>
                                <Box
                                  sx={{
                                    width: 8,
                                    height: 8,
                                    borderRadius: '50%',
                                    backgroundColor:
                                      s === 'Done' ? '#10B981' :
                                      s === 'In Progress' ? '#F59E0B' : '#6B7280'
                                  }}
                                />
                                <span>{s}</span>
                              </Stack>
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>

              {/* Notes */}
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="subtitle2" fontWeight={600} gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <NotesIcon fontSize="small" />
                    Additional Notes
                  </Typography>
                  <TextField
                    label="Task Notes & Details"
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                    multiline
                    rows={3}
                    fullWidth
                    placeholder="Add any context, requirements, or important details about this task..."
                  />
                </CardContent>
              </Card>
            </Stack>
          </Grid>

          {/* Right Column - Preview & Guidance */}
          <Grid item xs={12} md={5}>
            <Stack spacing={3}>
              {/* Task Preview */}
              <Card variant="outlined" sx={{ backgroundColor: 'grey.50' }}>
                <CardContent>
                  <Typography variant="subtitle2" fontWeight={600} gutterBottom color="primary">
                    Task Preview
                  </Typography>
                  
                  {title && (
                    <Typography variant="h6" fontWeight={700} gutterBottom>
                      {title}
                    </Typography>
                  )}

                  <Stack spacing={1} mt={1}>
                    {priority && (
                      <Stack direction="row" justifyContent="space-between">
                        <Typography variant="caption" color="text.secondary">Priority:</Typography>
                        <Chip 
                          label={priority} 
                          size="small" 
                          color={getPriorityColor(priority as Priority)}
                        />
                      </Stack>
                    )}
                    
                    {status && (
                      <Stack direction="row" justifyContent="space-between">
                        <Typography variant="caption" color="text.secondary">Status:</Typography>
                        <Chip 
                          label={status} 
                          size="small" 
                          variant="outlined"
                        />
                      </Stack>
                    )}

                    {revenue && (
                      <Stack direction="row" justifyContent="space-between">
                        <Typography variant="caption" color="text.secondary">Revenue:</Typography>
                        <Typography variant="caption" fontWeight={600}>
                          ${typeof revenue === 'number' ? revenue.toLocaleString() : revenue}
                        </Typography>
                      </Stack>
                    )}

                    {timeTaken && (
                      <Stack direction="row" justifyContent="space-between">
                        <Typography variant="caption" color="text.secondary">Time:</Typography>
                        <Typography variant="caption" fontWeight={600}>
                          {timeTaken}h
                        </Typography>
                      </Stack>
                    )}
                  </Stack>
                </CardContent>
              </Card>

              {/* ROI Guidance */}
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                    ROI Guidelines
                  </Typography>
                  <Stack spacing={1}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Box sx={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: '#10B981' }} />
                      <Typography variant="caption">
  Excellent: ROI {'>'} 500
</Typography>

                    </Stack>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Box sx={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: '#F59E0B' }} />
                      <Typography variant="caption">Good: ROI 200-500</Typography>
                    </Stack>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Box sx={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: '#EF4444' }} />
                      <Typography variant="caption">
  Needs Improvement: ROI {'<'} 200
</Typography>

                    </Stack>
                  </Stack>
                </CardContent>
              </Card>

              {/* Quick Tips */}
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                    Quick Tips
                  </Typography>
                  <Stack spacing={1}>
                    <Typography variant="caption">
                      • Be specific with task titles for better tracking
                    </Typography>
                    <Typography variant="caption">
                      • Estimate time accurately for ROI calculations
                    </Typography>
                    <Typography variant="caption">
                      • High ROI tasks are prioritized automatically
                    </Typography>
                    <Typography variant="caption">
                      • Update status as work progresses
                    </Typography>
                  </Stack>
                </CardContent>
              </Card>
            </Stack>
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions sx={{ p: 3, pt: 0 }}>
        <Button onClick={onClose} variant="outlined" size="large">
          Cancel
        </Button>
        <Button 
          onClick={handleSubmit} 
          variant="contained" 
          disabled={!canSubmit}
          startIcon={initial ? <CheckCircle /> : <Add />}
          size="large"
          sx={{ minWidth: 140 }}
        >
          {initial ? 'Update Task' : 'Create Task'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}