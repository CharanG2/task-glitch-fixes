import { Box, Card, CardContent, Stack, Tooltip, Typography, Chip, Grid } from '@mui/material';
import { TrendingUp,  AttachMoney, Analytics, Grade } from '@mui/icons-material';
import { useTasksContext } from '@/context/TasksContext';
import { Metrics } from '@/types';

// Custom icons since EfficiencyIcon doesn't exist in MUI
import ScheduleIcon from '@mui/icons-material/Schedule';
import ShowChartIcon from '@mui/icons-material/ShowChart';

interface StatProps { 
  label: string; 
  value: string; 
  hint?: string;
  icon?: React.ReactNode;
  trend?: 'up' | 'down' | 'neutral';
  color?: 'primary' | 'success' | 'warning' | 'error' | 'info';
}

function Stat({ label, value, hint, icon, trend, color = 'primary' }: StatProps) {
  const getTrendColor = () => {
    switch (trend) {
      case 'up': return '#10B981';
      case 'down': return '#EF4444';
      default: return '#6B7280';
    }
  };

  const getTrendIcon = () => {
    switch (trend) {
      case 'up': return '↗';
      case 'down': return '↘';
      default: return '→';
    }
  };

  const content = (
    <Card 
      variant="outlined" 
      sx={{ 
        height: '100%',
        borderLeft: `4px solid ${
          color === 'primary' ? '#3B82F6' :
          color === 'success' ? '#10B981' :
          color === 'warning' ? '#F59E0B' :
          color === 'error' ? '#EF4444' :
          '#8B5CF6'
        }`,
        '&:hover': {
          backgroundColor: 'action.hover',
          transform: 'translateY(-2px)',
          transition: 'all 0.2s ease-in-out'
        }
      }}
    >
      <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
        <Stack spacing={1.5}>
          {/* Header with icon and label */}
          <Stack direction="row" alignItems="center" spacing={1}>
            <Box sx={{ 
              color: 
                color === 'primary' ? 'primary.main' :
                color === 'success' ? 'success.main' :
                color === 'warning' ? 'warning.main' :
                color === 'error' ? 'error.main' :
                'info.main'
            }}>
              {icon}
            </Box>
            <Typography 
              variant="overline" 
              color="text.secondary" 
              sx={{ 
                fontWeight: 600, 
                letterSpacing: '0.5px',
                fontSize: '0.7rem'
              }}
            >
              {label}
            </Typography>
          </Stack>

          {/* Value with trend indicator */}
          <Stack direction="row" alignItems="baseline" spacing={1}>
            <Typography 
              variant="h5" 
              fontWeight={800}
              sx={{ 
                color: 
                  color === 'primary' ? 'primary.main' :
                  color === 'success' ? 'success.main' :
                  color === 'warning' ? 'warning.main' :
                  color === 'error' ? 'error.main' :
                  'info.main'
              }}
            >
              {value}
            </Typography>
            {trend && (
              <Chip
                label={getTrendIcon()}
                size="small"
                sx={{
                  backgroundColor: getTrendColor(),
                  color: 'white',
                  fontSize: '0.75rem',
                  height: 20,
                  minWidth: 20,
                  '& .MuiChip-label': { px: 0.5 }
                }}
              />
            )}
          </Stack>

          {/* Optional hint as caption */}
          {hint && (
            <Typography 
              variant="caption" 
              color="text.secondary"
              sx={{ 
                fontStyle: 'italic',
                lineHeight: 1.2,
                display: 'block'
              }}
            >
              {hint}
            </Typography>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
  
  return hint ? <Tooltip title={hint} placement="top">{content}</Tooltip> : content;
}

export default function MetricsBar({ metricsOverride }: { metricsOverride?: Metrics }) {
  const { metrics } = useTasksContext();
  const m = metricsOverride ?? metrics;
  const { totalRevenue, timeEfficiencyPct, revenuePerHour, averageROI, performanceGrade, totalTimeTaken } = m;

  // Determine trends (you can replace with actual trend logic)
  const getEfficiencyTrend = (efficiency: number) => 
    efficiency > 50 ? 'up' : efficiency > 30 ? 'neutral' : 'down';
  
  const getGradeColor = (grade: string) => {
    switch (grade) {
      case 'Excellent': return 'success';
      case 'Good': return 'primary';
      case 'Needs Improvement': return 'warning';
      default: return 'info';
    }
  };

  const getROITrend = (roi: number) => 
    roi > 500 ? 'up' : roi > 200 ? 'neutral' : 'down';

  return (
    <Box sx={{ mb: 3 }}>
      <Typography variant="h6" fontWeight={700} gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Analytics color="primary" />
        Performance Metrics
      </Typography>
      
      <Grid container spacing={2}>
        <Grid item xs={12} sm={6} md={2.4}>
          <Stat 
            label="Total Revenue" 
            value={`$${totalRevenue.toLocaleString()}`} 
            hint={`Sum of revenue for completed tasks • ${Math.round(totalRevenue / 1000)}k total`}
            icon={<AttachMoney fontSize="small" />}
            color="success"
            trend="up"
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={2.4}>
          <Stat 
            label="Time Efficiency" 
            value={`${timeEfficiencyPct.toFixed(0)}%`} 
            hint="Percentage of tasks completed vs total tasks"
            icon={<ScheduleIcon fontSize="small" />}
            color="primary"
            trend={getEfficiencyTrend(timeEfficiencyPct)}
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={2.4}>
          <Stat 
            label="Revenue / Hour" 
            value={`$${(Number.isFinite(revenuePerHour) ? revenuePerHour : 0).toFixed(1)}`} 
            hint="Total revenue divided by total time invested"
            icon={<TrendingUp fontSize="small" />}
            color="info"
            trend={revenuePerHour > 100 ? 'up' : 'neutral'}
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={2.4}>
          <Stat 
            label="Average ROI" 
            value={`${averageROI.toFixed(1)}`} 
            hint="Return on Investment: Revenue ÷ Time"
            icon={<ShowChartIcon fontSize="small" />}
            color="warning"
            trend={getROITrend(averageROI)}
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={2.4}>
          <Stat 
            label="Performance Grade" 
            value={performanceGrade} 
            hint={`Based on ROI performance • Total time: ${totalTimeTaken}h`}
            icon={<Grade fontSize="small" />}
            color={getGradeColor(performanceGrade) as any}
          />
        </Grid>
      </Grid>

      {/* Summary Chip */}
      <Box sx={{ mt: 2, display: 'flex', justifyContent: 'center' }}>
        <Chip
          label={`Overall Health: ${performanceGrade}`}
          color={getGradeColor(performanceGrade)}
          variant="outlined"
          sx={{ fontWeight: 600 }}
        />
      </Box>
    </Box>
  );
}