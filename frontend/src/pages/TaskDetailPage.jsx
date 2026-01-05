import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  Box, Typography, TextField, Select, MenuItem,
  Button, Chip, Grid, IconButton, List, ListItem,
  ListItemText, ListItemIcon, Alert, LinearProgress
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { useDropzone } from 'react-dropzone';
import dayjs from 'dayjs';
import { getAuthHeaders } from '../utils/auth';
import DeleteIcon from '@mui/icons-material/Delete';
import MailIcon from '@mui/icons-material/Mail';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import DescriptionIcon from '@mui/icons-material/Description';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';

const MAX_FILE_SIZE_MB = 10;

const getFileIcon = (fileName) => {
  const ext = fileName.split('.').pop().toLowerCase();
  switch (ext) {
    case 'pdf': return <PictureAsPdfIcon />;
    case 'msg':
    case 'eml': return <MailIcon />;
    case 'doc':
    case 'docx':
    case 'txt': return <DescriptionIcon />;
    default: return <InsertDriveFileIcon />;
  }
};

const TaskDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const [error, setError] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    const fetchTask = async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_API_URL}/tasks/${id}`, {
          headers: getAuthHeaders()
        });
        setTask(res.data);
      } catch (err) {
        console.error('Failed to load task:', err);
        setError('Could not load task.');
      }
    };
    fetchTask();
  }, [id]);

  const handleSave = async () => {
    try {
      await axios.put(`${import.meta.env.VITE_API_URL}/tasks/${task.id}`, task, {
        headers: getAuthHeaders()
      });
      navigate(-1);
    } catch (err) {
      console.error('Save failed:', err);
      setError('Failed to save changes.');
    }
  };

  const onDrop = async (acceptedFiles) => {
    const oversized = acceptedFiles.find(file => file.size > MAX_FILE_SIZE_MB * 1024 * 1024);
    if (oversized) {
      setError(`File "${oversized.name}" exceeds ${MAX_FILE_SIZE_MB} MB.`);
      return;
    }

    const formData = new FormData();
    acceptedFiles.forEach(file => formData.append('attachments', file));

    try {
      setIsUploading(true);
      setUploadProgress(0);
      const res = await axios.post(`${import.meta.env.VITE_API_URL}/tasks/${id}/attachments`, formData, {
        headers: getAuthHeaders(),
        onUploadProgress: e => {
          const percent = Math.round((e.loaded * 100) / e.total);
          setUploadProgress(percent);
        }
      });

      // Update local state
      setTask(prev => ({
        ...prev,
        attachments: [...(prev.attachments || []), ...res.data.uploaded]
      }));
    } catch (err) {
      console.error('Upload failed:', err);
      setError('Failed to upload file(s).');
    } finally {
      setIsUploading(false);
    }
  };

  const removeAttachment = async (index) => {
    const fileToRemove = task.attachments[index];
    if (!fileToRemove || !fileToRemove.path) {
      setError('Invalid file path');
      return;
    }
  
    try {
      const parts = fileToRemove.path.split('/');
      const userId = parts[1]; // uploads/<userId>/<filename>
      const fullFilename = parts[2];
  
      // Delete file from server
      await axios.delete(`${import.meta.env.VITE_API_URL}/files/delete/${userId}/${fullFilename}`, {
        headers: getAuthHeaders(),
      });
  
      // Update DB with remaining attachments
      const updatedAttachments = task.attachments.filter((_, i) => i !== index);
      await axios.put(`${import.meta.env.VITE_API_URL}/tasks/${task.id}`, {
        attachments: updatedAttachments,
      }, {
        headers: getAuthHeaders(),
      });
  
      // Update local state
      setTask(prev => ({
        ...prev,
        attachments: updatedAttachments,
      }));
  
    } catch (err) {
      console.error('File delete failed:', err);
      setError('Failed to delete file.');
    }
  };
  
  
  const handleDownload = async (file) => {
    const parts = file.path.split('/');
    const userId = parts[1]; // uploads/<userId>/<filename>
    const fullFilename = parts[2]; // this includes the extension
  
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/files/download/${userId}/${fullFilename}`,
        {
          headers: getAuthHeaders(),
          responseType: 'blob',
        }
      );
  
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', file.filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error('Failed to download file:', err);
      setError('Download failed.');
    }
  };
  
  
  

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: true
  });

  if (!task) {
    return <Box p={3}><Typography>Loading task...</Typography></Box>;
  }

  return (
    <Box p={3} maxWidth="sm" mx="auto">
      <Typography variant="h5" gutterBottom>View / Edit Task</Typography>

      {error && <Alert severity="error">{error}</Alert>}

      <TextField
        fullWidth
        label="Title"
        value={task.title || ''}
        onChange={e => setTask({ ...task, title: e.target.value })}
        sx={{ mb: 2 }}
      />

      <TextField
        fullWidth
        label="Description"
        multiline
        minRows={3}
        value={task.description || ''}
        onChange={e => setTask({ ...task, description: e.target.value })}
        sx={{ mb: 2 }}
      />

      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <DatePicker
          label="Due Date"
          value={task.dueDate ? dayjs(task.dueDate) : null}
          onChange={v => setTask({ ...task, dueDate: dayjs(v).format('YYYY-MM-DD') })}
        />
      </LocalizationProvider>

      <Box mt={2}>
        <Chip
          label={task.priorityFlag === 1 ? 'High' : 'Normal'}
          color={task.priorityFlag === 1 ? 'error' : 'default'}
          onClick={() => setTask({ ...task, priorityFlag: task.priorityFlag === 1 ? 0 : 1 })}
          sx={{ cursor: 'pointer' }}
        />
      </Box>

      <Box mt={2}>
        <Select
          fullWidth
          value={task.status || ''}
          onChange={(e) => setTask({ ...task, status: e.target.value })}
        >
          <MenuItem value="Not started">Not Started</MenuItem>
          <MenuItem value="in-progress">In Progress</MenuItem>
          <MenuItem value="completed">Completed</MenuItem>
        </Select>
      </Box>

      <Box mt={3} {...getRootProps()} sx={{
        border: '2px dashed #ccc',
        p: 2, textAlign: 'center', cursor: 'pointer',
        backgroundColor: isDragActive ? '#f0f0f0' : '#fff'
      }}>
        <input {...getInputProps()} />
        <Typography variant="body2">
          {isDragActive ? 'Drop the files here...' : 'Drag & drop files here, or click to select'}
        </Typography>
      </Box>

      {isUploading && (
        <Box mt={1}>
          <LinearProgress variant="determinate" value={uploadProgress} />
          <Typography variant="body2" align="center">Uploading... {uploadProgress}%</Typography>
        </Box>
      )}

      <List dense>
        {(task.attachments || []).map((file, i) => (
          <ListItem
            key={i}
            secondaryAction={
              <IconButton edge="end" onClick={() => removeAttachment(i)} color="error">
                <DeleteIcon />
              </IconButton>
            }
          >
            <ListItemIcon>{getFileIcon(file.filename)}</ListItemIcon>
            <ListItemText
              primary={
                <span
                  style={{ cursor: 'pointer', color: '#1976d2' }}
                  onClick={() => handleDownload(file)}
                >
                  {file.filename}
                </span>
              }
            />
          </ListItem>
        ))}
      </List>

      <Box mt={3} display="flex" justifyContent="space-between">
        <Button onClick={() => navigate(-1)}>Cancel</Button>
        <Button variant="contained" onClick={handleSave}>Save</Button>
      </Box>
    </Box>
  );
};

export default TaskDetailPage;

