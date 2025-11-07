import { useMemo, useState } from 'react';
import { 
  Box, 
  Button, 
  Card, 
  CardContent, 
  IconButton, 
  Stack, 
  Table, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow, 
  Tooltip, 
  Typography,
  Chip,
  Alert,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Paper
} from '@mui/material';
import { 
  Edit, 
  Delete, 
  Add, 
  Visibility,
  TrendingUp,
  PriorityHigh,
  CheckCircle,
  Schedule,
  AttachMoney
} from '@mui/icons-material';
import { DerivedTask, Task } from '@/types';
import TaskForm from '@/components/TaskForm';
import TaskDetailsDialog from '@/components/TaskDetailsDialog';

interface Props {
  tasks: DerivedTask[];
  onAdd: (payload: Omit<Task, 'id'>) => void;
  onUpdate: (id: string, patch: Partial<Task>) => void;
  onDelete: (id: string) => void;
}

export default function TaskTable({ tasks, onAdd, onUpdate, onDelete }: Props) {
  const [openForm, setOpenForm] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [details, setDetails] = useState<Task | null>(null);
  const [deleting, setDeleting] = useState<Task | null>(null);

  const existingTitles = useMemo(() => tasks.map(t => t.title), [tasks]);

  const handleAddClick = () => {
    setEditing(null);
    setOpenForm(true);
  };

  const handleEditClick = (task: Task, event: React.MouseEvent) => {
    event.stopPropagation();
    setEditing(task);
    setOpenForm(true);
  };

  const handleDeleteClick = (task: Task, event: React.MouseEvent) => {
    event.stopPropagation();
    setDeleting(task);
  };

  const handleDeleteConfirm = () => {
    if (deleting) {
      onDelete(deleting.id);
      setDeleting(null);
    }
  };

  const handleRowClick = (task: Task) => {
    setDetails(task);
  };

  const handleSubmit = (value: Omit<Task, 'id'> & { id?: string }) => {
    if (value.id) {
      const { id, ...rest } = value as Task;
      onUpdate(id, rest);
    } else {
      onAdd(value as Omit<Task, 'id'>);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High': return 'error';
      case 'Medium': return 'warning';
      case 'Low': return 'success';
      default: return 'default';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Done': return 'success';
      case 'In Progress': return 'warning';
      case 'Todo': return 'default';
      default: return 'default';
    }
  };

  const getROIColor = (roi: number | null) => {
    if (roi === null) return 'default';
    if (roi > 500) return 'success';
    if (roi > 200) return 'warning';
    return 'error';
  };

  // ✅ FIXED: Always return a React element, never null
  const getROIIcon = (roi: number | null) => {
    if (roi === null || roi <= 500) {
      return <TrendingUp sx={{ fontSize: 16, opacity: 0 }} />; // Invisible icon as placeholder
    }
    return <TrendingUp sx={{ fontSize: 16 }} />;
  };

  // Calculate summary stats
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === 'Done').length;
  const totalRevenue = tasks.filter(t => t.status === 'Done').reduce((sum, t) => sum + t.revenue, 0);

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        {/* Header with Stats */}
        <Stack direction="row" alignItems="center" justifyContent="space-between" mb={3}>
          <Stack>
            <Typography variant="h6" fontWeight={700} gutterBottom>
              Task Management
            </Typography>
            <Stack direction="row" spacing={2}>
              <Chip 
                icon={<CheckCircle />} 
                label={`${totalTasks} Total`} 
                variant="outlined" 
                size="small" 
              />
              <Chip 
                icon={<CheckCircle color="success" />} 
                label={`${completedTasks} Done`} 
                variant="outlined" 
                size="small" 
                color="success"
              />
              <Chip 
                icon={<AttachMoney color="success" />} 
                label={`$${totalRevenue.toLocaleString()} Revenue`} 
                variant="outlined" 
                size="small" 
                color="success"
              />
            </Stack>
          </Stack>
          <Button 
            startIcon={<Add />} 
            variant="contained" 
            onClick={handleAddClick}
            size="large"
          >
            Add New Task
          </Button>
        </Stack>

        {/* Table */}
        <TableContainer 
          component={Paper} 
          variant="outlined"
          sx={{ 
            maxHeight: 520,
            borderRadius: 1
          }}
        >
          <Table stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 700, backgroundColor: 'grey.50' }}>Task Details</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700, backgroundColor: 'grey.50' }}>Revenue</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700, backgroundColor: 'grey.50' }}>Time</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700, backgroundColor: 'grey.50' }}>ROI</TableCell>
                <TableCell sx={{ fontWeight: 700, backgroundColor: 'grey.50' }}>Priority</TableCell>
                <TableCell sx={{ fontWeight: 700, backgroundColor: 'grey.50' }}>Status</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700, backgroundColor: 'grey.50' }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {tasks.map((task) => (
                <TableRow 
                  key={task.id} 
                  hover 
                  onClick={() => handleRowClick(task)} 
                  sx={{ 
                    cursor: 'pointer',
                    '&:last-child td, &:last-child th': { border: 0 },
                    '&:hover': {
                      backgroundColor: 'action.hover'
                    }
                  }}
                >
                  <TableCell>
                    <Stack spacing={1}>
                      <Typography fontWeight={600} variant="body2">
                        {task.title}
                      </Typography>
                      {task.notes && (
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{
                            display: '-webkit-box',
                            WebkitLineClamp: 1,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden'
                          }}
                          title={task.notes}
                        >
                          {task.notes}
                        </Typography>
                      )}
                    </Stack>
                  </TableCell>
                  <TableCell align="right">
                    <Stack alignItems="flex-end" spacing={0.5}>
                      <Typography fontWeight={600} color="success.main">
                        ${task.revenue.toLocaleString()}
                      </Typography>
                    </Stack>
                  </TableCell>
                  <TableCell align="right">
                    <Stack alignItems="flex-end" spacing={0.5}>
                      <Typography variant="body2" fontWeight={500}>
                        {task.timeTaken}h
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        <Schedule sx={{ fontSize: 12, verticalAlign: 'middle', mr: 0.5 }} />
                        hours
                      </Typography>
                    </Stack>
                  </TableCell>
                  <TableCell align="right">
                    {task.roi == null ? (
                      <Chip 
                        label="N/A" 
                        size="small" 
                        variant="outlined"
                        color="default"
                      />
                    ) : (
                      <Chip 
                        icon={getROIIcon(task.roi)} 
                        label={task.roi.toFixed(1)} 
                        size="small" 
                        variant="filled"
                        color={getROIColor(task.roi)}
                        sx={{ fontWeight: 600 }}
                      />
                    )}
                  </TableCell>
                  <TableCell>
                    <Chip 
                      label={task.priority} 
                      size="small" 
                      color={getPriorityColor(task.priority)}
                      variant="outlined"
                      sx={{ fontWeight: 600 }}
                    />
                  </TableCell>
                  <TableCell>
                    <Chip 
                      label={task.status} 
                      size="small" 
                      color={getStatusColor(task.status)}
                      variant="filled"
                      sx={{ 
                        fontWeight: 600,
                        backgroundColor: 
                          task.status === 'Done' ? 'success.light' :
                          task.status === 'In Progress' ? 'warning.light' : 'grey.300'
                      }}
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                      <Tooltip title="View Details">
                        <IconButton 
                          size="small"
                          color="primary"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRowClick(task);
                          }}
                          sx={{ 
                            backgroundColor: 'primary.50',
                            '&:hover': { backgroundColor: 'primary.100' }
                          }}
                        >
                          <Visibility fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Edit Task">
                        <IconButton 
                          onClick={(e) => handleEditClick(task, e)}
                          size="small"
                          color="warning"
                          sx={{ 
                            backgroundColor: 'warning.50',
                            '&:hover': { backgroundColor: 'warning.100' }
                          }}
                        >
                          <Edit fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete Task">
                        <IconButton 
                          onClick={(e) => handleDeleteClick(task, e)}
                          size="small" 
                          color="error"
                          sx={{ 
                            backgroundColor: 'error.50',
                            '&:hover': { backgroundColor: 'error.100' }
                          }}
                        >
                          <Delete fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
              {tasks.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7}>
                    <Box py={6} textAlign="center" color="text.secondary">
                      <Typography variant="h6" gutterBottom color="text.secondary">
                        No tasks created yet
                      </Typography>
                      <Typography variant="body2" gutterBottom>
                        Get started by creating your first task to track revenue and ROI.
                      </Typography>
                      <Button 
                        startIcon={<Add />} 
                        variant="outlined" 
                        onClick={handleAddClick}
                        sx={{ mt: 2 }}
                      >
                        Create First Task
                      </Button>
                    </Box>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Footer Summary */}
        {tasks.length > 0 && (
          <Box sx={{ mt: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="caption" color="text.secondary">
              Showing {tasks.length} tasks • {completedTasks} completed
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Sort: ROI → Priority → Title
            </Typography>
          </Box>
        )}
      </CardContent>
      
      {/* Edit/Add Form Dialog */}
      <TaskForm
        open={openForm}
        onClose={() => setOpenForm(false)}
        onSubmit={handleSubmit}
        existingTitles={existingTitles}
        initial={editing}
      />
      
      {/* View Details Dialog */}
      <TaskDetailsDialog 
        open={!!details} 
        task={details} 
        onClose={() => setDetails(null)} 
        onSave={onUpdate} 
      />
      
      {/* Enhanced Delete Confirmation Dialog */}
      <Dialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        PaperProps={{
          sx: { borderRadius: 2 }
        }}
      >
        <DialogTitle>
          <Stack direction="row" alignItems="center" spacing={1}>
            <Delete color="error" />
            <Typography variant="h6">Confirm Deletion</Typography>
          </Stack>
        </DialogTitle>
        <DialogContent>
          <Alert severity="warning" sx={{ mb: 2 }}>
            This action cannot be undone. The task will be permanently removed.
          </Alert>
          <Typography variant="body1" gutterBottom>
            Are you sure you want to delete this task?
          </Typography>
          {deleting && (
            <Card variant="outlined" sx={{ mt: 2, p: 2, backgroundColor: 'grey.50' }}>
              <Typography variant="subtitle2" fontWeight={600}>
                {deleting.title}
              </Typography>
              <Stack direction="row" spacing={2} mt={1}>
                <Chip label={deleting.priority} size="small" color={getPriorityColor(deleting.priority)} />
                <Chip label={deleting.status} size="small" color={getStatusColor(deleting.status)} />
                <Typography variant="caption" color="text.secondary">
                  Revenue: ${deleting.revenue.toLocaleString()}
                </Typography>
              </Stack>
            </Card>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 0 }}>
          <Button onClick={() => setDeleting(null)} variant="outlined">
            Cancel
          </Button>
          <Button 
            onClick={handleDeleteConfirm} 
            variant="contained" 
            color="error"
            startIcon={<Delete />}
          >
            Delete Task
          </Button>
        </DialogActions>
      </Dialog>
    </Card>
  );
}