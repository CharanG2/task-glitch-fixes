import { 
  Card, 
  CardContent, 
  List, 
  ListItem, 
  ListItemText, 
  Typography, 
  Box,
  Chip,
  Stack,
  Divider
} from '@mui/material';
import { Add, Edit, Delete, Undo, Schedule } from '@mui/icons-material';

export interface ActivityItem {
  id: string;
  ts: number;
  type: 'add' | 'update' | 'delete' | 'undo';
  summary: string;
}

interface Props {
  items: ActivityItem[];
}

// ✅ FIXED: Use MUI color names instead of hex codes
const ACTIVITY_CONFIG = {
  add: { 
    icon: Add, 
    color: 'success' as const, // ✅ 'success' instead of '#4CAF50'
    label: 'Added',
    variant: 'outlined' as const
  },
  update: { 
    icon: Edit, 
    color: 'warning' as const, // ✅ 'warning' instead of '#FF9800'
    label: 'Updated',
    variant: 'outlined' as const
  },
  delete: { 
    icon: Delete, 
    color: 'error' as const, // ✅ 'error' instead of '#F44336'
    label: 'Deleted',
    variant: 'outlined' as const
  },
  undo: { 
    icon: Undo, 
    color: 'info' as const, // ✅ 'info' instead of '#2196F3'
    label: 'Undo',
    variant: 'outlined' as const
  }
};

export default function ActivityLog({ items }: Props) {
  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  if (items.length === 0) {
    return (
      <Card sx={{ height: '100%' }}>
        <CardContent>
          <Typography variant="h6" fontWeight={700} gutterBottom>
            Activity
          </Typography>
          <Box 
            textAlign="center" 
            py={6} 
            color="text.secondary"
            sx={{ opacity: 0.7 }}
          >
            <Schedule sx={{ fontSize: 48, mb: 2 }} />
            <Typography variant="body1" gutterBottom>
              No recent activity
            </Typography>
            <Typography variant="body2">
              Actions you take will appear here
            </Typography>
          </Box>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Typography variant="h6" fontWeight={700} gutterBottom>
          Recent Activity
        </Typography>
        
        <List dense sx={{ maxHeight: 400, overflow: 'auto' }}>
          {items.map((activity, index) => {
            const config = ACTIVITY_CONFIG[activity.type];
            const IconComponent = config.icon;
            
            return (
              <Box key={activity.id}>
                {index > 0 && (
                  <Divider variant="inset" component="li" sx={{ ml: 7 }} />
                )}
                
                <ListItem 
                  alignItems="flex-start"
                  sx={{
                    px: 1,
                    py: 1.5,
                    '&:hover': {
                      backgroundColor: 'action.hover',
                      borderRadius: 1,
                    }
                  }}
                >
                  <Box sx={{ mr: 2, mt: 0.5 }}>
                    <Chip
                      icon={<IconComponent />}
                      label={config.label}
                      color={config.color} 
                      variant={config.variant}
                      size="small"
                      sx={{ 
                        minWidth: 80,
                        fontWeight: 600,
                        '& .MuiChip-icon': {
                          fontSize: 16
                        }
                      }}
                    />
                  </Box>
                  
                  <ListItemText
                    primary={
                      <Typography 
                        variant="body2" 
                        fontWeight={500}
                        sx={{ wordBreak: 'break-word' }}
                      >
                        {activity.summary}
                      </Typography>
                    }
                    secondary={
                      <Stack 
                        direction="row" 
                        spacing={1} 
                        alignItems="center" 
                        sx={{ mt: 0.5 }}
                      >
                        <Schedule sx={{ fontSize: 14, opacity: 0.7 }} />
                        <Typography 
                          variant="caption" 
                          color="text.secondary"
                          sx={{ fontStyle: 'italic' }}
                        >
                          {formatTime(activity.ts)}
                        </Typography>
                      </Stack>
                    }
                    sx={{ 
                      m: 0,
                      '& .MuiListItemText-secondary': {
                        mt: 0.5
                      }
                    }}
                  />
                </ListItem>
              </Box>
            );
          })}
        </List>
        
        {items.length > 0 && (
          <Box sx={{ mt: 1, textAlign: 'center' }}>
            <Typography variant="caption" color="text.secondary">
              Showing {items.length} most recent activities
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
}