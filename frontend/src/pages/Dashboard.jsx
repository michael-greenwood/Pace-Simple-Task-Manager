import React, { useEffect } from 'react';
import axios from 'axios';
import { useTasks } from '../contexts/TaskContext.jsx';
import TaskTable from '../components/TaskTable';
import TaskStatusPieChart from '../components/TaskStatusPieChart.jsx';
import TaskLoadForecastChart from '../components/TaskLoadForecastChart.jsx';
import { Container, Grid, Paper } from '@mui/material';
import { styled } from '@mui/material/styles';
import { getAuthHeaders } from '../utils/auth';
// Optional: styled Paper for consistency
const StyledPaper = styled(Paper)(({ theme }) => ({
  backgroundColor: theme.palette.background.paper,
  padding: theme.spacing(2),
  color: theme.palette.text.primary,
  boxSizing: 'border-box',
  height: '100%',
}));

const Dashboard = () => {
  const { tasks, setTasks } = useTasks();

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const token = localStorage.getItem('userToken');
        const response = await axios.get(`${import.meta.env.VITE_API_URL}/tasks`, {
          headers: getAuthHeaders()
        });
        setTasks(response.data);

      } catch (error) {
        console.error('Error fetching tasks:', error);
      }
    };
  
    fetchTasks();
  }, [setTasks]);
  

  return (
    <Container maxWidth="xl" sx={{ mt: 2 }}>
      <Grid container spacing={2}>
        {/* Pie Chart */}
        <Grid size={{ xs: 12, md: 4 }}>
          <StyledPaper elevation={2}>
            <TaskStatusPieChart />
          </StyledPaper>
        </Grid>

        {/* Bar Chart */}
        <Grid size={{ xs: 12, md: 8 }}>
          <StyledPaper elevation={2}>
            <TaskLoadForecastChart />
          </StyledPaper>
        </Grid>

        {/* Task Table */}
        <Grid size={{ xs: 12 }}>
          <StyledPaper elevation={2}>
            <TaskTable tasks={tasks} setTasks={setTasks} />
          </StyledPaper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Dashboard;



