import express from 'express';
import { getTasks, createTask, upload, updateTask, deleteTask,getTaskById,uploadTaskAttachments   } from '../controllers/taskController.js';

const router = express.Router();

router.get('/', getTasks);
router.post('/', upload, createTask); 
router.put('/:id', updateTask);
router.delete('/:id', deleteTask);
router.get('/:id', getTaskById);
router.post('/:id/attachments', upload, uploadTaskAttachments);

export default router;
