import { Box, Card, CardContent, Stack, Typography, Grid, Chip, Alert } from '@mui/material';
import { BarChart, LineChart, PieChart } from '@mui/x-charts';
import { TrendingUp, Timeline, PieChart as PieChartIcon, Analytics, Speed, Warning } from '@mui/icons-material';
import { DerivedTask, Task } from '@/types';
import {
  computeFunnel,
  computeThroughputByWeek,
  computeWeightedPipeline,
  computeForecast,
  computeVelocityByPriority,
} from '@/utils/logic';

interface Props {
  tasks: DerivedTask[];
}

export default function AnalyticsDashboard({ tasks }: Props) {
  const baseTasks = tasks as unknown as Task[];
  const funnel = computeFunnel(baseTasks);
  const weekly = computeThroughputByWeek(baseTasks);
  const weightedPipeline = computeWeightedPipeline(baseTasks);
  const forecast = computeForecast(weekly.map(w => ({ week: w.week, revenue: w.revenue })), 4);
  const velocity = computeVelocityByPriority(baseTasks);

  // Calculate conversion rates with safety checks
  const conversionTodoToProgress = Math.round((funnel.conversionTodoToInProgress || 0) * 100);
  const conversionProgressToDone = Math.round((funnel.conversionInProgressToDone || 0) * 100);

  // Check for data issues
  const hasVelocityData = velocity.High.avgDays > 0 || velocity.Medium.avgDays > 0 || velocity.Low.avgDays > 0;
  const hasForecastData = forecast.length > 0 && forecast.some(f => f.revenue > 0);
  const hasWeeklyData = weekly.length > 0;

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Stack direction="row" alignItems="center" spacing={1} mb={3}>
          <Analytics color="primary" />
          <Typography variant="h6" fontWeight={700}>Advanced Analytics</Typography>
        </Stack>

        {/* Data Quality Warnings */}
        {!hasVelocityData && (
          <Alert severity="warning" sx={{ mb: 2 }} icon={<Warning />}>
            Velocity data unavailable. Tasks may be missing completion dates.
          </Alert>
        )}

        {conversionProgressToDone >= 100 && (
          <Alert severity="info" sx={{ mb: 2 }}>
            High conversion rate detected. Review task completion statuses.
          </Alert>
        )}
        
        <Grid container spacing={3}>
          {/* Funnel Analytics */}
          <Grid item xs={12} md={6}>
            <Card variant="outlined" sx={{ height: '100%' }}>
              <CardContent>
                <Stack direction="row" alignItems="center" spacing={1} mb={2}>
                  <TrendingUp fontSize="small" color="primary" />
                  <Typography variant="subtitle1" fontWeight={600}>Sales Funnel</Typography>
                </Stack>
                
                <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                  <Typography variant="caption" color="text.secondary">Pipeline Health:</Typography>
                  <Stack direction="row" spacing={1}>
                    <Chip 
                      label={`Todo: ${funnel.todo}`} 
                      size="small" 
                      variant="outlined"
                      color="default"
                    />
                    <Chip 
                      label={`In Progress: ${funnel.inProgress}`} 
                      size="small" 
                      variant="outlined"
                      color="warning"
                    />
                    <Chip 
                      label={`Done: ${funnel.done}`} 
                      size="small" 
                      variant="outlined"
                      color="success"
                    />
                  </Stack>
                </Stack>

                <Stack direction="row" justifyContent="space-between" mb={1}>
                  <Typography variant="caption" color="text.secondary">Conversion Rates:</Typography>
                  <Stack direction="row" spacing={1}>
                    <Chip 
                      label={`Todo→Progress: ${conversionTodoToProgress}%`} 
                      size="small" 
                      variant="outlined"
                      color="primary"
                    />
                    <Chip 
                      label={`Progress→Done: ${conversionProgressToDone}%`} 
                      size="small" 
                      variant="outlined"
                      color="secondary"
                    />
                  </Stack>
                </Stack>
                
                <BarChart
                  height={240}
                  xAxis={[{ 
                    scaleType: 'band', 
                    data: ['Todo', 'In Progress', 'Done'],
                    label: 'Pipeline Stages'
                  }]}
                  yAxis={[{ label: 'Number of Tasks' }]}
                  series={[{ 
                    data: [funnel.todo, funnel.inProgress, funnel.done], 
                    color: '#4F6BED',
                    label: 'Tasks Count'
                  }]}
                  grid={{ vertical: true, horizontal: true }}
                />
              </CardContent>
            </Card>
          </Grid>

          {/* Throughput Analytics */}
          <Grid item xs={12} md={6}>
            <Card variant="outlined" sx={{ height: '100%' }}>
              <CardContent>
                <Stack direction="row" alignItems="center" spacing={1} mb={2}>
                  <Timeline fontSize="small" color="success" />
                  <Typography variant="subtitle1" fontWeight={600}>Weekly Throughput</Typography>
                </Stack>
                
                <Stack direction="row" spacing={2} mb={1}>
                  <Chip 
                    label={`Total Completed: ${weekly.reduce((sum, w) => sum + w.count, 0)}`} 
                    size="small" 
                    color="success"
                    variant="outlined"
                  />
                  <Chip 
                    label={`Avg/Week: ${hasWeeklyData ? Math.round(weekly.reduce((sum, w) => sum + w.count, 0) / Math.max(weekly.length, 1)) : 0}`} 
                    size="small" 
                    variant="outlined"
                  />
                </Stack>
                
                {hasWeeklyData ? (
                  <LineChart
                    height={240}
                    xAxis={[{ 
                      scaleType: 'band', 
                      data: weekly.map(w => w.week.replace('2025-', '')),
                      label: 'Weeks'
                    }]}
                    yAxis={[{ label: 'Tasks Completed' }]}
                    series={[{ 
                      data: weekly.map(w => w.count), 
                      color: '#22A699',
                      label: 'Completed Tasks',
                      area: true,
                      showMark: true
                    }]}
                    grid={{ vertical: true, horizontal: true }}
                  />
                ) : (
                  <Box textAlign="center" py={6}>
                    <Typography variant="body2" color="text.secondary">
                      No weekly completion data available
                    </Typography>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* Weighted Pipeline */}
          <Grid item xs={12} md={4}>
            <Card variant="outlined" sx={{ height: '100%' }}>
              <CardContent>
                <Stack direction="row" alignItems="center" spacing={1} mb={2}>
                  <PieChartIcon fontSize="small" color="warning" />
                  <Typography variant="subtitle1" fontWeight={600}>Weighted Pipeline</Typography>
                </Stack>
                
                <Box textAlign="center" mb={2}>
                  <Typography variant="h4" fontWeight={700} color="warning.main">
                    ${Math.round(weightedPipeline).toLocaleString()}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Expected Revenue
                  </Typography>
                  <Typography variant="caption" display="block" color="text.secondary" mt={0.5}>
                    Based on status weights
                  </Typography>
                </Box>
                
                <PieChart 
                  height={200} 
                  series={[{ 
                    data: [
                      { 
                        id: 0, 
                        label: `Weighted\n$${Math.round(weightedPipeline).toLocaleString()}`, 
                        value: weightedPipeline 
                      },
                    ],
                    innerRadius: 50,
                    outerRadius: 80,
                  }]} 
                  slotProps={{
                    legend: { hidden: true }
                  }}
                />
              </CardContent>
            </Card>
          </Grid>

          {/* Revenue Forecast */}
          <Grid item xs={12} md={4}>
            <Card variant="outlined" sx={{ height: '100%' }}>
              <CardContent>
                <Stack direction="row" alignItems="center" spacing={1} mb={2}>
                  <Analytics fontSize="small" color="info" />
                  <Typography variant="subtitle1" fontWeight={600}>Revenue Forecast</Typography>
                </Stack>
                
                {hasForecastData ? (
                  <>
                    <Stack direction="row" justifyContent="space-between" mb={1}>
                      <Typography variant="caption" color="text.secondary">
                        Next 4 Weeks
                      </Typography>
                      <Chip 
                        label={`Avg: $${Math.round(forecast.reduce((sum, f) => sum + f.revenue, 0) / forecast.length)}`} 
                        size="small" 
                        color="info"
                        variant="outlined"
                      />
                    </Stack>
                    
                    <LineChart
                      height={200}
                      xAxis={[{ 
                        scaleType: 'band', 
                        data: forecast.map(f => f.week),
                        label: 'Weeks Ahead'
                      }]}
                      yAxis={[{ label: 'Revenue ($)' }]}
                      series={[{ 
                        data: forecast.map(f => f.revenue), 
                        color: '#F59E0B',
                        label: 'Forecasted Revenue',
                        showMark: true
                      }]}
                    />
                  </>
                ) : (
                  <Box textAlign="center" py={4}>
                    <Typography variant="body2" color="text.secondary">
                      Not enough historical data for forecast
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Complete more tasks to enable forecasting
                    </Typography>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* Velocity Analytics */}
          <Grid item xs={12} md={4}>
            <Card variant="outlined" sx={{ height: '100%' }}>
              <CardContent>
                <Stack direction="row" alignItems="center" spacing={1} mb={2}>
                  <Speed fontSize="small" color="secondary" />
                  <Typography variant="subtitle1" fontWeight={600}>Task Velocity</Typography>
                </Stack>
                
                {hasVelocityData ? (
                  <>
                    <Stack spacing={1} mb={2}>
                      {(['High', 'Medium', 'Low'] as const).map(priority => (
                        <Stack key={priority} direction="row" justifyContent="space-between" alignItems="center">
                          <Typography variant="body2">{priority}</Typography>
                          <Chip 
                            label={`${velocity[priority].avgDays.toFixed(1)} days`} 
                            size="small" 
                            color={
                              priority === 'High' ? 'error' : 
                              priority === 'Medium' ? 'warning' : 'success'
                            }
                          />
                        </Stack>
                      ))}
                    </Stack>
                    
                    <BarChart
                      height={180}
                      xAxis={[{ 
                        scaleType: 'band', 
                        data: ['High', 'Medium', 'Low'],
                        label: 'Priority Levels'
                      }]}
                      yAxis={[{ label: 'Avg Days to Complete' }]}
                      series={[{ 
                        data: [velocity.High.avgDays, velocity.Medium.avgDays, velocity.Low.avgDays], 
                        color: '#8B5CF6',
                        label: 'Completion Time'
                      }]}
                      grid={{ vertical: true, horizontal: true }}
                    />
                  </>
                ) : (
                  <Box textAlign="center" py={4}>
                    <Typography variant="body2" color="text.secondary">
                      Velocity data unavailable
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Tasks may need completion dates
                    </Typography>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
}