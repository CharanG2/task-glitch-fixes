import { Box, Card, CardContent, Typography, Stack, Chip, Grid } from '@mui/material';
import { BarChart, PieChart } from '@mui/x-charts';
import { Analytics, TrendingUp, PieChart as PieChartIcon, BarChart as BarChartIcon } from '@mui/icons-material';
import { DerivedTask } from '@/types';

interface Props {
  tasks: DerivedTask[];
}

export default function ChartsDashboard({ tasks }: Props) {
  // ✅ FIXED: Proper ROI calculation with null/NaN handling
  const validTasks = tasks.filter(t => t.roi !== null && Number.isFinite(t.roi));
  
  const revenueByPriority = ['High', 'Medium', 'Low'].map(p => ({
    priority: p,
    revenue: tasks.filter(t => t.priority === p).reduce((s, t) => s + t.revenue, 0),
    count: tasks.filter(t => t.priority === p).length,
  }));

  const revenueByStatus = ['Todo', 'In Progress', 'Done'].map(s => ({
    status: s,
    revenue: tasks.filter(t => t.status === s).reduce((s2, t) => s2 + t.revenue, 0),
    count: tasks.filter(t => t.status === s).length,
  }));

  // ✅ FIXED: Proper ROI bucketing with null handling
  const roiBuckets = [
    { 
      label: '<200', 
      count: validTasks.filter(t => t.roi! < 200).length,
      color: '#EF4444' // Red for low ROI
    },
    { 
      label: '200-500', 
      count: validTasks.filter(t => t.roi! >= 200 && t.roi! <= 500).length,
      color: '#F59E0B' // Orange for medium ROI
    },
    { 
      label: '>500', 
      count: validTasks.filter(t => t.roi! > 500).length,
      color: '#10B981' // Green for high ROI
    },
    { 
      label: 'N/A', 
      count: tasks.filter(t => t.roi === null || !Number.isFinite(t.roi)).length,
      color: '#6B7280' // Gray for N/A
    },
  ];

  // Calculate totals and averages
  const totalRevenue = tasks.reduce((sum, t) => sum + t.revenue, 0);
  const avgROI = validTasks.length > 0 ? validTasks.reduce((sum, t) => sum + t.roi!, 0) / validTasks.length : 0;

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Stack direction="row" alignItems="center" spacing={1} mb={3}>
          <Analytics color="primary" />
          <Typography variant="h6" fontWeight={700}>Performance Insights</Typography>
        </Stack>

        {/* Summary Stats */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={4}>
            <Card variant="outlined" sx={{ textAlign: 'center', p: 1 }}>
              <Typography variant="h5" fontWeight={700} color="primary.main">
                ${totalRevenue.toLocaleString()}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Total Revenue
              </Typography>
            </Card>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Card variant="outlined" sx={{ textAlign: 'center', p: 1 }}>
              <Typography variant="h5" fontWeight={700} color="success.main">
                {validTasks.length}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Valid ROI Tasks
              </Typography>
            </Card>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Card variant="outlined" sx={{ textAlign: 'center', p: 1 }}>

              <Typography variant="h5" fontWeight={700} color="warning.main">
                {avgROI.toFixed(1)}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Avg ROI
              </Typography>
            </Card>
          </Grid>
        </Grid>

        <Grid container spacing={3}>
          {/* Revenue by Priority */}
          <Grid item xs={12} md={4}>
            <Card variant="outlined" sx={{ height: '100%' }}>
              <CardContent>
                <Stack direction="row" alignItems="center" spacing={1} mb={2}>
                  <TrendingUp fontSize="small" color="primary" />
                  <Typography variant="subtitle1" fontWeight={600}>Revenue by Priority</Typography>
                </Stack>

                <Stack spacing={1} mb={2}>
                  {revenueByPriority.map((item) => (
                    <Stack key={item.priority} direction="row" justifyContent="space-between" alignItems="center">
                      <Chip 
                        label={item.priority} 
                        size="small"
                        color={
                          item.priority === 'High' ? 'error' : 
                          item.priority === 'Medium' ? 'warning' : 'success'
                        }
                        variant="outlined"
                      />
                      <Typography variant="body2" fontWeight={500}>
                        ${item.revenue.toLocaleString()}
                      </Typography>
                    </Stack>
                  ))}
                </Stack>

                <BarChart
                  height={200}
                  xAxis={[{ 
                    scaleType: 'band', 
                    data: revenueByPriority.map(d => d.priority),
                    label: 'Priority Levels'
                  }]}
                  yAxis={[{ label: 'Revenue ($)' }]}
                  series={[{ 
                    data: revenueByPriority.map(d => d.revenue), 
                    color: '#4F6BED',
                    label: 'Revenue'
                  }]}
                  grid={{ vertical: true, horizontal: true }}
                />
              </CardContent>
            </Card>
          </Grid>

          {/* Revenue by Status */}
          <Grid item xs={12} md={4}>
            <Card variant="outlined" sx={{ height: '100%' }}>
              <CardContent>
                <Stack direction="row" alignItems="center" spacing={1} mb={2}>
                  <PieChartIcon fontSize="small" color="secondary" />
                  <Typography variant="subtitle1" fontWeight={600}>Revenue by Status</Typography>
                </Stack>

                <Stack spacing={1} mb={2}>
                  {revenueByStatus.map((item) => (
                    <Stack key={item.status} direction="row" justifyContent="space-between" alignItems="center">
                      <Chip 
                        label={item.status} 
                        size="small"
                        color={
                          item.status === 'Done' ? 'success' : 
                          item.status === 'In Progress' ? 'warning' : 'default'
                        }
                        variant="outlined"
                      />
                      <Typography variant="body2" fontWeight={500}>
                        ${item.revenue.toLocaleString()}
                      </Typography>
                    </Stack>
                  ))}
                </Stack>

                <PieChart
                  height={200}
                  series={[{
                    data: revenueByStatus.map((d, i) => ({ 
                      id: i, 
                      label: `${d.status} (${d.count})`, 
                      value: d.revenue 
                    })),
                    innerRadius: 30,
                    outerRadius: 80,
                  }]}
                  slotProps={{
                    legend: { 
                      direction: 'row',
                      position: { vertical: 'bottom', horizontal: 'middle' },
                      padding: 0,
                    }
                  }}
                />
              </CardContent>
            </Card>
          </Grid>

          {/* ROI Distribution */}
          <Grid item xs={12} md={4}>
            <Card variant="outlined" sx={{ height: '100%' }}>
              <CardContent>
                <Stack direction="row" alignItems="center" spacing={1} mb={2}>
                  <BarChartIcon fontSize="small" color="info" />
                  <Typography variant="subtitle1" fontWeight={600}>ROI Distribution</Typography>
                </Stack>

                <Stack spacing={1} mb={2}>
                  {roiBuckets.map((bucket) => (
                    <Stack key={bucket.label} direction="row" justifyContent="space-between" alignItems="center">
                      <Chip 
                        label={bucket.label} 
                        size="small"
                        sx={{ 
                          backgroundColor: bucket.color,
                          color: 'white',
                          fontWeight: 600
                        }}
                      />
                      <Typography variant="body2" fontWeight={500}>
                        {bucket.count} tasks
                      </Typography>
                    </Stack>
                  ))}
                </Stack>

                <BarChart
                  height={200}
                  xAxis={[{ 
                    scaleType: 'band', 
                    data: roiBuckets.map(b => b.label),
                    label: 'ROI Ranges'
                  }]}
                  yAxis={[{ label: 'Number of Tasks' }]}
                  series={[{ 
                    data: roiBuckets.map(b => b.count), 
                    color: '#22A699',
                    label: 'Task Count'
                  }]}
                  colors={roiBuckets.map(b => b.color)}
                  grid={{ vertical: true, horizontal: true }}
                />
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Data Quality Note */}
        {roiBuckets[3].count > 0 && (
          <Box sx={{ mt: 2, p: 1, backgroundColor: 'grey.50', borderRadius: 1 }}>
            <Typography variant="caption" color="text.secondary">
              Note: {roiBuckets[3].count} task(s) have invalid ROI calculations and are categorized as N/A
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
}