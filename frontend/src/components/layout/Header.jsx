import React, { useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { Typography, Box } from '@mui/material';
import dayjs from 'dayjs';
import { useTasks } from '../../contexts/TaskContext.jsx';


const Header = () => {
  const location = useLocation();
  const { tasks = [] } = useTasks?.() || {}; 
  const today = dayjs();

  const tasksDueToday = useMemo(() => {
    return tasks.filter(
      (task) =>
        dayjs(task.dueDate).format('YYYY-MM-DD') === today.format('YYYY-MM-DD')
    ).length;
  }, [tasks, today]);

  const getPageTitle = () => {
    if (['/login', '/signup', '/'].includes(location.pathname)) return 'Pace';
    if (location.pathname === '/dashboard') return 'Dashboard';
    if (location.pathname === '/create-task') return 'Create Task';
    return 'Pace';
  };

  return (
    <Box
      sx={{
        p: 2,
        borderBottom: '1px solid #e0e0e0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}
    >
      <Typography variant="h4">
        {getPageTitle()}{' '}
        {location.pathname === '/dashboard' && `(${tasksDueToday} tasks today)`}
      </Typography>
      {!['/login', '/signup'].includes(location.pathname) && (
        <Typography variant="subtitle1" color="textSecondary">
          {today.format('dddd, MMMM D, YYYY')}
        </Typography>
      )}
    </Box>
  );
};

export default Header;
