import React from 'react';
import { useTasks } from '../contexts/TaskContext.jsx';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import dayjs from 'dayjs';

const TaskStatusPieChart = () => {
  const { tasks } = useTasks();

  // Get the start and end of the current week (Sunday to Saturday)
  const today = dayjs();
  const startOfWeek = today.startOf('week');
  const endOfWeek = today.endOf('week');

  // Filter tasks due this week
  const tasksThisWeek = tasks.filter(task => {
    const dueDate = dayjs(task.dueDate);
    return dueDate.isBetween(startOfWeek, endOfWeek, 'day', '[]'); // inclusive
  });

  // Calculate status counts
  const completed = tasksThisWeek.filter(task => task.status === 'completed').length;
  const inProgress = tasksThisWeek.filter(task => task.status === 'in-progress').length;
  const notStarted = tasksThisWeek.length - completed - inProgress;

  const data = [
    { name: 'Completed', value: completed },
    { name: 'In Progress', value: inProgress },
    { name: 'Not Started', value: notStarted },
  ];

  const COLORS = ['#4caf50', '#ff9800', '#f44336'];

  return (
    <div>
      <h4>Task Status This Week</h4>
      <ResponsiveContainer width="100%" height={250}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            outerRadius={80}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default TaskStatusPieChart;
