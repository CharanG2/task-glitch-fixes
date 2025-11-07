import { Snackbar, Button, Box, LinearProgress, Typography, Stack, Chip, IconButton } from '@mui/material';
import { Undo, Close, Delete, Schedule } from '@mui/icons-material';
import { useState, useEffect } from 'react';

interface Props {
  open: boolean;
  onClose: (event?: React.SyntheticEvent | Event, reason?: string) => void;
  onUndo: () => void;
}

export default function UndoSnackbar({ open, onClose, onUndo }: Props) {
  const [progress, setProgress] = useState(100);
  const [timeLeft, setTimeLeft] = useState(6);

  useEffect(() => {
    if (open) {
      setProgress(100);
      setTimeLeft(6);
      const totalTime = 6000;
      const intervalTime = 50;
      const decrement = (intervalTime / totalTime) * 100;
      
      const progressTimer = setInterval(() => {
        setProgress(prev => {
          const newProgress = prev - decrement;
          if (newProgress <= 0) {
            clearInterval(progressTimer);
            return 0;
          }
          return newProgress;
        });
      }, intervalTime);

      const countdownTimer = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(countdownTimer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => {
        clearInterval(progressTimer);
        clearInterval(countdownTimer);
      };
    } else {
      setProgress(100);
      setTimeLeft(6);
    }
  }, [open]);

  const handleUndo = () => {
    onUndo();
  };

  const handleSnackbarClose = (event: React.SyntheticEvent | Event, reason?: string) => {
    if (reason === 'timeout' || reason === 'clickaway') {
      onClose(event, reason);
    }
  };

  const handleManualClose = (event: React.SyntheticEvent) => {
    onClose(event, 'clickaway');
  };

  return (
    <Snackbar
      open={open}
      onClose={handleSnackbarClose}
      autoHideDuration={6000}
      message={
        <Box sx={{ width: '100%' }}>
          <Stack spacing={1}>
            {/* Header */}
            <Stack direction="row" alignItems="center" spacing={1}>
              <Delete sx={{ fontSize: 20, color: '#FF6B6B' }} />
              <Typography variant="body1" fontWeight={600}>
                Task Deleted
              </Typography>
              <Chip 
                icon={<Schedule sx={{ fontSize: 14 }} />}
                label={`${timeLeft}s`}
                size="small"
                variant="outlined"
                sx={{ 
                  color: 'white', 
                  borderColor: 'rgba(255,255,255,0.3)',
                  fontSize: '0.75rem',
                  height: 24
                }}
              />
            </Stack>

            {/* Progress Bar */}
            <LinearProgress 
              variant="determinate" 
              value={progress}
              sx={{
                height: '4px',
                borderRadius: '2px',
                backgroundColor: 'rgba(255,255,255,0.2)',
                '& .MuiLinearProgress-bar': {
                  backgroundColor: '#4ECDC4',
                  borderRadius: '2px',
                  transition: 'transform 0.1s ease-out',
                }
              }}
            />

            {/* Hint Text */}
            <Typography variant="caption" sx={{ opacity: 0.8, display: 'block' }}>
              This action can be undone within {timeLeft} seconds
            </Typography>
          </Stack>
        </Box>
      }
      action={
        <Stack direction="row" spacing={0.5} alignItems="center">
          <Button 
            startIcon={<Undo sx={{ fontSize: 18 }} />}
            onClick={handleUndo}
            sx={{
              fontWeight: '700',
              fontSize: '14px',
              color: '#4ECDC4',
              backgroundColor: 'rgba(78, 205, 196, 0.1)',
              border: '1px solid rgba(78, 205, 196, 0.3)',
              borderRadius: '6px',
              padding: '6px 16px',
              textTransform: 'none',
              minWidth: 'auto',
              '&:hover': {
                backgroundColor: 'rgba(78, 205, 196, 0.2)',
                border: '1px solid rgba(78, 205, 196, 0.5)',
                transform: 'translateY(-1px)',
                boxShadow: '0 2px 8px rgba(78, 205, 196, 0.3)',
              },
              transition: 'all 0.2s ease-in-out'
            }}
          >
            Undo
          </Button>
          <IconButton 
            size="small" 
            onClick={handleManualClose}
            sx={{
              color: 'rgba(255,255,255,0.7)',
              '&:hover': {
                color: 'white',
                backgroundColor: 'rgba(255,255,255,0.1)',
              }
            }}
          >
            <Close sx={{ fontSize: 18 }} />
          </IconButton>
        </Stack>
      }
      anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      sx={{
        '& .MuiSnackbarContent-root': {
          backgroundColor: '#2D3047',
          color: 'white',
          borderRadius: '12px',
          boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
          minWidth: '400px',
          maxWidth: '500px',
          padding: '16px 20px',
          border: '1px solid rgba(255,255,255,0.1)',
          backdropFilter: 'blur(10px)',
        },
        '& .MuiSnackbarContent-message': {
          width: '100%',
          padding: 0,
          flex: 1,
        },
        '& .MuiSnackbarContent-action': {
          paddingLeft: '16px',
          marginRight: 0,
          alignItems: 'flex-start',
        }
      }}
      // Prevent auto-hide when we're managing it manually
      ClickAwayListenerProps={{
        mouseEvent: false,
        touchEvent: false,
      }}
    />
  );
}