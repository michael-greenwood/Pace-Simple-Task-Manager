import React, { useState } from 'react';
import axios from 'axios';
import {
  TextField,
  Button,
  Grid,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
  Alert,
  Typography,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  IconButton,
  LinearProgress
} from '@mui/material';
import { useDropzone } from 'react-dropzone';
import DescriptionIcon from '@mui/icons-material/Description';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import MailIcon from '@mui/icons-material/Mail';
import DeleteIcon from '@mui/icons-material/Delete';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import { getAuthHeaders } from '../utils/auth';
import { useNavigate } from 'react-router-dom';


const MAX_FILE_SIZE_MB = 10;

// ...imports remain unchanged...

const TaskForm = () => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priorityFlag, setPriorityFlag] = useState(0);
  const [attachments, setAttachments] = useState([]);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const navigate = useNavigate();

  const getFileIcon = (fileName) => {
    const ext = fileName.split('.').pop().toLowerCase();
    switch (ext) {
      case 'pdf':
        return <PictureAsPdfIcon />;
      case 'msg':
      case 'eml':
        return <MailIcon />;
      case 'doc':
      case 'docx':
      case 'txt':
        return <DescriptionIcon />;
      default:
        return <InsertDriveFileIcon />;
    }
  };

  const onDrop = (acceptedFiles) => {
    const oversizedFiles = acceptedFiles.filter(file => file.size > MAX_FILE_SIZE_MB * 1024 * 1024);
    if (oversizedFiles.length > 0) {
      setErrorMessage(`File "${oversizedFiles[0].name}" exceeds the ${MAX_FILE_SIZE_MB} MB limit.`);
      return;
    }
    setAttachments([...attachments, ...acceptedFiles]);
    setErrorMessage('');
  };

  const removeFile = (indexToRemove) => {
    setAttachments(attachments.filter((_, index) => index !== indexToRemove));
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: true,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !dueDate) {
      setErrorMessage('Title and Due Date are required.');
      return;
    }

    const formData = new FormData();
    formData.append('title', title);
    formData.append('description', description);
    formData.append('dueDate', dueDate);
    formData.append('priorityFlag', priorityFlag);
    attachments.forEach(file => {
      formData.append('attachments', file);
    });

    try {
      setIsUploading(true);
      setUploadProgress(0);

      await axios.post(`${import.meta.env.VITE_API_URL}/tasks`, formData, {
        headers: getAuthHeaders(),
        onUploadProgress: (progressEvent) => {
          const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setUploadProgress(percent);
        }
      });

      setSuccessMessage('Task created successfully!');
      navigate('/dashboard');
      setErrorMessage('');
      setTitle('');
      setDescription('');
      setDueDate('');
      setPriorityFlag(0);
      setAttachments([]);
      setUploadProgress(0);
      setIsUploading(false);

    } catch (error) {
      console.error('Error creating task:', error);
      setErrorMessage('Failed to create task.');
      setSuccessMessage('');
      setIsUploading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <Grid container spacing={3} maxWidth="sm" margin="auto">
        {successMessage && (
          <Grid size={{ xs: 12 }}>
            <Alert severity="success">{successMessage}</Alert>
          </Grid>
        )}
        {errorMessage && (
          <Grid size={{ xs: 12 }}>
            <Alert severity="error">{errorMessage}</Alert>
          </Grid>
        )}
  
        {/* Row 1: Title */}
        <Grid size={{ xs: 12 }}>
          <TextField
            label="Title *"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            fullWidth
            required
          />
        </Grid>
  
        {/* Row 2: Due Date + Priority */}
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label="Due Date *"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              fullWidth
              InputLabelProps={{ shrink: true }}
              required
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <FormControl fullWidth>
              <InputLabel>Priority</InputLabel>
              <Select
                value={priorityFlag}
                onChange={(e) => setPriorityFlag(parseInt(e.target.value))}
                label="Priority"
              >
                <MenuItem value={0}>Normal</MenuItem>
                <MenuItem value={1}>High</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>
  
        {/* Row 3: Description */}
        <Grid size={{ xs: 12 }}>
          <TextField
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            fullWidth
            multiline
            rows={5}
          />
        </Grid>
  
        {/* Row 4: Drag-and-drop + file list */}
        <Grid size={{ xs: 12 }}>
          <div
            {...getRootProps()}
            style={{
              border: '2px dashed #ccc',
              padding: '20px',
              textAlign: 'center',
              cursor: 'pointer',
              backgroundColor: isDragActive ? '#f0f0f0' : '#fff',
              transition: 'background-color 0.2s ease',
            }}
          >
            <input {...getInputProps()} />
            <Typography variant="body2">
              {isDragActive ? 'Drop the files here...' : 'Drag & drop files here, or click to select files'}
            </Typography>
          </div>
  
          {attachments.length > 0 && (
            <List dense>
              {attachments.map((file, index) => (
                <ListItem
                  key={index}
                  secondaryAction={
                    <IconButton edge="end" aria-label="delete" onClick={() => removeFile(index)}>
                      <DeleteIcon />
                    </IconButton>
                  }
                >
                  <ListItemIcon>{getFileIcon(file.name)}</ListItemIcon>
                  <ListItemText
                    primary={file.name}
                    secondary={`${(file.size / 1024).toFixed(2)} KB`}
                  />
                </ListItem>
              ))}
            </List>
          )}
        </Grid>
  
        {/* Upload progress */}
        {isUploading && (
          <Grid size={{ xs: 12 }}>
            <LinearProgress variant="determinate" value={uploadProgress} />
            <Typography variant="body2" align="center" mt={1}>
              Uploading... {uploadProgress}%
            </Typography>
          </Grid>
        )}
  
        {/* Row 5: Submit */}
        <Grid size={{ xs: 12 }}>
          <Button
            type="submit"
            variant="contained"
            color="primary"
            fullWidth
            disabled={isUploading}
          >
            {isUploading ? 'Uploading...' : 'Create Task'}
          </Button>
        </Grid>
      </Grid>
    </form>
  );
  
};

export default TaskForm;

