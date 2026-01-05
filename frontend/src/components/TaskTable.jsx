import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { DataGrid } from '@mui/x-data-grid';
import { Typography, Chip, Box, TextField,Button } from '@mui/material';
import dayjs from 'dayjs';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';
import isBetween from 'dayjs/plugin/isBetween';
import { Select, MenuItem} from '@mui/material';
import { getAuthHeaders } from '../utils/auth';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import DeleteIcon from '@mui/icons-material/Delete';
import IconButton from '@mui/material/IconButton';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { useNavigate } from 'react-router-dom';


dayjs.extend(isSameOrAfter);
dayjs.extend(isSameOrBefore);
dayjs.extend(isBetween);


const statusColors = {
  'not-started': '#9e9e9e', // grey
  'in-progress': '#2196f3', // blue
  'completed': '#4caf50',   // green
};
const priorityLabels = {
  0: 'Normal',
  1: 'High',
};

const TaskTable = ({ tasks, setTasks }) => {
  const [searchText, setSearchText] = useState('');
  const [filteredTasks, setFilteredTasks] = useState([]);
  const [filterMode, setFilterMode] = useState('all'); // 'all', 'today', 'thisWeek'
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [viewOpen, setViewOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const navigate = useNavigate();
  useEffect(() => {
    const lowercasedFilter = searchText.toLowerCase();
  
    const filteredData = tasks.filter((task) => {
      const matchesSearch =
        task.title.toLowerCase().includes(lowercasedFilter) ||
        (task.description && task.description.toLowerCase().includes(lowercasedFilter));
  
      const taskDate = dayjs(task.dueDate);
      const today = dayjs();
  
      let matchesFilterMode = true;
      if (filterMode === 'today') {
        matchesFilterMode = taskDate.isSame(today, 'day');
      } else if (filterMode === 'thisWeek') {
        const startOfWeek = today.startOf('week');
        const endOfWeek = today.endOf('week');
        matchesFilterMode = taskDate.isBetween(startOfWeek, endOfWeek, 'day', '[]');
      }
  
      return matchesSearch && matchesFilterMode;
    });
  
    setFilteredTasks(filteredData);
  }, [searchText, filterMode, tasks]);
  

  const columns = [
    { field: 'id', headerName: 'ID', width: 70 },
    {
      field: 'title',
      headerName: 'Title',
      width: 200,
      flex: 1,
    },
    {
      field: 'description',
      headerName: 'Description',
      width: 200,
      flex: 1,
    },
    {
      field: 'dueDate',
      headerName: 'Due Date',
      width: 160,
      align: 'center',
      headerAlign: 'center',
      renderCell: (params) => {
        const [editMode, setEditMode] = useState(false);
        const [open, setOpen] = useState(false);
    
        const handleChange = async (newValue) => {
          const newDate = dayjs(newValue).format('YYYY-MM-DD');
          try {
            await axios.put(
              `${import.meta.env.VITE_API_URL}/tasks/${params.row.id}`,
              { dueDate: newDate },
              { headers: getAuthHeaders() }
            );
    
            const updatedTasks = tasks.map((task) =>
              task.id === params.row.id ? { ...task, dueDate: newDate } : task
            );
            setTasks(updatedTasks);
          } catch (error) {
            console.error('Failed to update due date:', error);
          } finally {
            setEditMode(false);
          }
        };
    
        if (editMode) {
          return (
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DatePicker
                open={open}
                onOpen={() => setOpen(true)}
                onClose={() => setOpen(false)}
                value={dayjs(params.row.dueDate)}
                onChange={handleChange}
                onAccept={() => setEditMode(false)}
                slotProps={{
                  textField: {
                    variant: 'standard',
                    sx: {
                      fontSize: '0.875rem',
                      width: '100%',
                    },
                  },
                }}
              />
            </LocalizationProvider>
          );
        }
    
        return (
          <Box
            onClick={() => {
              setEditMode(true);
              setOpen(true);
            }}
            sx={{
              cursor: 'pointer',
              width: '100%',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              fontSize: '0.875rem',
              height: '100%',
            }}
          >
            {dayjs(params.row.dueDate).format('YYYY-MM-DD')}
          </Box>
        );
      },
    },
    {
      field: 'priorityFlag',
      headerName: 'Priority',
      width: 130,
      renderCell: (params) => {
        const handleTogglePriority = async () => {
          const newPriority = params.row.priorityFlag === 1 ? 0 : 1;
    
          try {
            await axios.put(
              `${import.meta.env.VITE_API_URL}/tasks/${params.row.id}`,
              { priorityFlag: newPriority },
              { headers: getAuthHeaders() }
            );
    
            const updatedTasks = tasks.map((task) =>
              task.id === params.row.id ? { ...task, priorityFlag: newPriority } : task
            );
            setTasks(updatedTasks);
          } catch (error) {
            console.error('Failed to update priority:', error);
          }
        };
    
        return (
          <Chip
            label={priorityLabels[params.row.priorityFlag]}
            color={params.row.priorityFlag === 1 ? 'error' : 'default'}
            size="small"
            onClick={handleTogglePriority}
            sx={{ cursor: 'pointer' }}
          />
        );
      },
    },
    {
      field: 'status',
      headerName: 'Status',
      width: 150,
      align: 'center',
      headerAlign: 'center',
      renderCell: (params) => {
        const handleStatusChange = async (event) => {
          const newStatus = event.target.value;
    
          try {
            await axios.put(
              `${import.meta.env.VITE_API_URL}/tasks/${params.row.id}`,
              { status: newStatus },
              {
                headers: getAuthHeaders(),
              }
            );
    
            const updatedTasks = tasks.map((task) =>
              task.id === params.row.id ? { ...task, status: newStatus } : task
            );
            setTasks(updatedTasks);
          } catch (error) {
            console.error('Failed to update task status:', error);
          }
        };
    
        const currentColor = statusColors[params.row.status?.toLowerCase()] || '#9e9e9e';
    
        return (
          <Select
            value={params.row.status}
            onChange={handleStatusChange}
            variant="standard"
            fullWidth
            size="small"
            disableUnderline
            sx={{
              fontSize: '0.875rem',
              fontWeight: 600,
              color: currentColor,
              textAlign: 'center',
              '& .MuiSelect-icon': {
                color: currentColor,
              },
              '& .MuiInputBase-input': {
                paddingY: 0.5,
                textAlign: 'center',
              },
            }}
          >
            <MenuItem value="Not started">Not Started</MenuItem>
            <MenuItem value="in-progress">In Progress</MenuItem>
            <MenuItem value="completed">Completed</MenuItem>
          </Select>
        );
      },
    }
    ,
    
    {
      field: 'attachments',
      headerName: 'Attachments',
      width: 150,
      align: 'center',
      headerAlign: 'center',
      renderCell: (params) => {
        const attachments = Array.isArray(params.row?.attachments)
          ? params.row.attachments
          : [];
    
        return <Typography variant="body2">{attachments.length}</Typography>;
      },
    }
    ,
    {
      field: 'view',
      headerName: '',
      width: 60,
      sortable: false,
      filterable: false,
      disableColumnMenu: true,
      align: 'center',
      headerAlign: 'center',
      renderCell: (params) => {
        const handleClick = () => {
          setSelectedTask(params.row);
          setViewOpen(true);
        };
    
        return (
          <IconButton onClick={() => navigate(`/tasks/${params.row.id}`)} size="small" color="primary">
            <VisibilityIcon fontSize="small" />
          </IconButton>

        );
      },
    },
    {
      field: 'delete',
      headerName: '',
      width: 60,
      sortable: false,
      filterable: false,
      disableColumnMenu: true,
      align: 'center',
      headerAlign: 'center',
      renderCell: (params) => {
        const handleClick = () => {
          setTaskToDelete(params.row);
          setConfirmOpen(true);
        };
    
        return (
          <IconButton onClick={handleClick} size="small" color="error">
            <DeleteIcon fontSize="small" />
          </IconButton>
        );
      },
    },
  ];

  return (
    <>
    <Dialog
      open={confirmOpen}
      onClose={() => setConfirmOpen(false)}
    >
      <DialogTitle>Delete Task</DialogTitle>
      <DialogContent>
        <DialogContentText>
          Are you sure you want to delete the task “{taskToDelete?.title}”?
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setConfirmOpen(false)} color="primary">
          Cancel
        </Button>
        <Button
          onClick={async () => {
            try {
              await axios.delete(
                `${import.meta.env.VITE_API_URL}/tasks/${taskToDelete.id}`,
                { headers: getAuthHeaders() }
              );
              setTasks(tasks.filter((task) => task.id !== taskToDelete.id));
            } catch (error) {
              console.error('Failed to delete task:', error);
            } finally {
              setConfirmOpen(false);
              setTaskToDelete(null);
            }
          }}
          color="error"
        >
          Delete
        </Button>
      </DialogActions>
    </Dialog>
   

    <Box>
      <Typography variant="h6" gutterBottom>
        Task List
      </Typography>
  
      {/* ✅ Manual filter buttons go here */}
      <Box display="flex" gap={2} mb={2}>
        <Button
          variant={filterMode === 'all' ? 'contained' : 'outlined'}
          onClick={() => setFilterMode('all')}
        >
          Show All
        </Button>
        <Button
          variant={filterMode === 'today' ? 'contained' : 'outlined'}
          onClick={() => setFilterMode('today')}
        >
          Due Today
        </Button>
        <Button
          variant={filterMode === 'thisWeek' ? 'contained' : 'outlined'}
          onClick={() => setFilterMode('thisWeek')}
        >
          Due This Week
        </Button>
      </Box>
  
      {/* ✅ Search bar */}
      <TextField
        label="Search Tasks"
        variant="outlined"
        size="small"
        fullWidth
        margin="normal"
        value={searchText}
        onChange={(e) => setSearchText(e.target.value)}
      />
  
      {/* ✅ Data grid */}
      <DataGrid
        rows={filteredTasks}
        columns={columns}
        pageSize={10}
        rowsPerPageOptions={[5, 10, 20]}
        autoHeight
        disableSelectionOnClick
      />
    </Box>
    </>
  );
  
};

export default TaskTable;
