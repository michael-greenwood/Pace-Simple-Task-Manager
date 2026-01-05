import React from 'react';
import { useTasks } from '../contexts/TaskContext.jsx';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import dayjs from 'dayjs';

const TaskLoadForecastChart = () => {
  const { tasks } = useTasks();

  const today = dayjs();
  const startOfNextWeek = today.add(1, 'week').startOf('week');
  const daysOfNextWeek = Array.from({ length: 7 }, (_, i) => startOfNextWeek.add(i, 'day'));

  const data = daysOfNextWeek.map(day => {
    const taskCount = tasks.filter(task => dayjs(task.dueDate).isSame(day, 'day')).length;
    return {
      date: day.format('ddd'),
      tasks: taskCount
    };
  });

  return (
    <div>
      <h4>Next Week Task Forecast</h4>
      <ResponsiveContainer width="100%" height={250}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis allowDecimals={false} />
          <Tooltip />
          <Bar dataKey="tasks" fill="#1976d2" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default TaskLoadForecastChart;
