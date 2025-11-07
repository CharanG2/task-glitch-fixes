import { 
  Button, 
  Dialog, 
  DialogActions, 
  DialogContent, 
  DialogTitle, 
  Divider, 
  Stack, 
  TextField, 
  Typography, 
  Alert,
  Box,
  Chip,
  Card,
  CardContent,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material';
import { 
  AccessTime, 
  CalendarToday, 
  AttachMoney, 
  TrendingUp, 
  PriorityHigh,
  CheckCircle,
  Edit,
  Close
} from '@mui/icons-material';
import { daysBetween } from '@/utils/logic';
import { Task, Priority, Status } from '@/types';
import { useEffect, useState } from 'react';

interface Props {
  open: boolean;
  task: Task | null;
  onClose: () => void;
  onSave: (id: string, patch: Partial<Task>) => void;
}

const priorities: Priority[] = ['High', 'Medium', 'Low'];
const statuses: Status[] = ['Todo', 'In Progress', 'Done'];

export default function TaskDetailsDialog({ open, task, onClose, onSave }: Props) {
  const [revenue, setRevenue] = useState<number | ''>('');
  const [timeTaken, setTimeTaken] = useState<number | ''>('');
  const [notes, setNotes] = useState('');
  const [priority, setPriority] = useState<Priority>('Medium');
  const [status, setStatus] = useState<Status>('Todo');

  useEffect(() => {
    if (!open || !task) return;
    setRevenue(task.revenue);
    setTimeTaken(task.timeTaken);
    setNotes(task.notes ?? '');
    setPriority(task.priority);
    setStatus(task.status);
  }, [open, task]);

  // Validation and calculations
  const revenueError = typeof revenue === 'number' && revenue < 0;
  const timeTakenError = typeof timeTaken === 'number' && timeTaken <= 0;
  const roiValue = typeof revenue === 'number' && typeof timeTaken === 'number' && timeTaken > 0 
    ? revenue / timeTaken 
    : 0;
  const roiPreview = roiValue > 0 ? roiValue.toFixed(2) : 'N/A';
  
  const cycleTime = task?.completedAt ? daysBetween(task.createdAt, task.completedAt) : null;

  const getPriorityColor = (priority: Priority) => {
    switch (priority) {
      case 'High': return 'error';
      case 'Medium': return 'warning';
      case 'Low': return 'success';
      default: return 'default';
    }
  };

  const getStatusColor = (status: Status) => {
    switch (status) {
      case 'Done': return 'success';
      case 'In Progress': return 'warning';
      case 'Todo': return 'default';
      default: return 'default';
    }
  };

  const getROIColor = (roi: number) => {
    if (roi > 500) return 'success';
    if (roi > 200) return 'warning';
    return 'error';
  };

  if (!task) return null;

  const handleSave = () => {
    const safeRevenue = typeof revenue === 'number' && revenue >= 0 ? revenue : task.revenue;
    const safeTime = typeof timeTaken === 'number' && timeTaken > 0 ? timeTaken : task.timeTaken;
    
    const updates: Partial<Task> = {
      revenue: safeRevenue,
      timeTaken: safeTime,
      notes: notes.trim() || undefined,
      priority,
      status,
    };

    // Auto-set completedAt if status changed to Done
    if (task.status !== 'Done' && status === 'Done' && !task.completedAt) {
      updates.completedAt = new Date().toISOString();
    }

    onSave(task.id, updates);
    onClose();
  };

  const canSave = !revenueError && !timeTakenError;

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
      <DialogTitle>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Stack direction="row" alignItems="center" spacing={1}>
            <Edit color="primary" />
            <Typography variant="h6" fontWeight={700}>Task Details</Typography>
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
          {/* Left Column - Task Info & Metrics */}
          <Grid item xs={12} md={6}>
            <Stack spacing={3}>
              {/* Task Header */}
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h5" fontWeight={700} gutterBottom>
                    {task.title}
                  </Typography>
                  <Stack direction="row" spacing={1} flexWrap="wrap" gap={1}>
                    <Chip 
                      icon={<PriorityHigh />} 
                      label={priority} 
                      color={getPriorityColor(priority)}
                      size="small"
                    />
                    <Chip 
                      icon={<CheckCircle />} 
                      label={status} 
                      color={getStatusColor(status)}
                      size="small"
                    />
                  </Stack>
                </CardContent>
              </Card>

              {/* Timeline Info */}
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="subtitle2" fontWeight={600} gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <CalendarToday fontSize="small" />
                    Timeline
                  </Typography>
                  <Stack spacing={1}>
                    <Box>
                      <Typography variant="caption" color="text.secondary">Created</Typography>
                      <Typography variant="body2">{new Date(task.createdAt).toLocaleString()}</Typography>
                    </Box>
                    {task.completedAt && (
                      <Box>
                        <Typography variant="caption" color="text.secondary">Completed</Typography>
                        <Typography variant="body2">{new Date(task.completedAt).toLocaleString()}</Typography>
                      </Box>
                    )}
                    {cycleTime && (
                      <Box>
                        <Typography variant="caption" color="text.secondary">Cycle Time</Typography>
                        <Typography variant="body2" fontWeight={600} color="primary.main">
                          {cycleTime} days
                        </Typography>
                      </Box>
                    )}
                  </Stack>
                </CardContent>
              </Card>

              {/* Performance Metrics */}
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="subtitle2" fontWeight={600} gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <TrendingUp fontSize="small" />
                    Performance
                  </Typography>
                  <Stack spacing={2}>
                    <Box>
                      <Typography variant="caption" color="text.secondary">Current ROI</Typography>
                      <Typography 
                        variant="h6" 
                        color={`${getROIColor(roiValue)}.main`}
                        fontWeight={700}
                      >
                        ${roiPreview}
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary">Revenue Impact</Typography>
                      <Typography variant="body2" fontWeight={600}>
                        ${typeof revenue === 'number' ? revenue.toLocaleString() : task.revenue.toLocaleString()}
                      </Typography>
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            </Stack>
          </Grid>

          {/* Right Column - Editable Fields */}
          <Grid item xs={12} md={6}>
            <Stack spacing={3}>
              <Typography variant="subtitle1" fontWeight={600} color="primary">
                Edit Task Details
              </Typography>

              {/* Revenue & Time Inputs */}
              <Card variant="outlined">
                <CardContent>
                  <Stack spacing={2}>
                    <Stack direction="row" spacing={2}>
                      <TextField 
                        label="Revenue" 
                        type="number"
                        InputProps={{
                          startAdornment: <AttachMoney sx={{ color: 'text.secondary', mr: 1 }} />
                        }}
                        value={revenue} 
                        onChange={e => setRevenue(e.target.value === '' ? '' : Number(e.target.value))} 
                        error={revenueError}
                        helperText={revenueError ? 'Revenue cannot be negative' : 'Enter task revenue'}
                        fullWidth 
                      />
                      <TextField 
                        label="Time Taken" 
                        type="number"
                        InputProps={{
                          endAdornment: <Typography variant="caption" color="text.secondary">hours</Typography>
                        }}
                        value={timeTaken} 
                        onChange={e => setTimeTaken(e.target.value === '' ? '' : Number(e.target.value))} 
                        error={timeTakenError}
                        helperText={timeTakenError ? 'Time must be greater than 0' : 'Estimated hours spent'}
                        fullWidth 
                      />
                    </Stack>

                    {/* ROI Preview */}
                    <Alert 
                      severity={roiValue > 200 ? "success" : roiValue > 100 ? "warning" : "error"}
                      icon={<TrendingUp />}
                      sx={{ py: 1 }}
                    >
                      <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Typography variant="body2" fontWeight={600}>
                          ROI Preview
                        </Typography>
                        <Typography variant="h6" fontWeight={700}>
                          ${roiPreview}
                        </Typography>
                      </Stack>
                    </Alert>
                  </Stack>
                </CardContent>
              </Card>

              {/* Priority & Status */}
              <Card variant="outlined">
                <CardContent>
                  <Stack direction="row" spacing={2}>
                    <FormControl fullWidth>
                      <InputLabel>Priority</InputLabel>
                      <Select
                        value={priority}
                        label="Priority"
                        onChange={e => setPriority(e.target.value as Priority)}
                      >
                        {priorities.map(p => (
                          <MenuItem key={p} value={p}>{p}</MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                    <FormControl fullWidth>
                      <InputLabel>Status</InputLabel>
                      <Select
                        value={status}
                        label="Status"
                        onChange={e => setStatus(e.target.value as Status)}
                      >
                        {statuses.map(s => (
                          <MenuItem key={s} value={s}>{s}</MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Stack>
                </CardContent>
              </Card>

              {/* Notes */}
              <Card variant="outlined">
                <CardContent>
                  <TextField 
                    label="Notes & Description" 
                    value={notes} 
                    onChange={e => setNotes(e.target.value)} 
                    multiline 
                    rows={4}
                    fullWidth
                    placeholder="Add any additional notes, context, or details about this task..."
                  />
                </CardContent>
              </Card>
            </Stack>
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions sx={{ p: 3, pt: 0 }}>
        <Button onClick={onClose} variant="outlined">
          Cancel
        </Button>
        <Button 
          variant="contained" 
          onClick={handleSave} 
          disabled={!canSave}
          startIcon={<CheckCircle />}
          size="large"
        >
          Save Changes
        </Button>
      </DialogActions>
    </Dialog>
  );
}