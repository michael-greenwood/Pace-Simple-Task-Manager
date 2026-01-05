import { Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout.jsx';
import Dashboard from './pages/Dashboard.jsx';
import TaskForm from './pages/TaskForm.jsx';
import TaskDetailPage from './pages/TaskDetailPage.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import Landing from './pages/Landing.jsx';
import ProtectedRoute from './components/common/ProtectedRoute.jsx';
import { TaskProvider } from './contexts/TaskContext.jsx';

function App() {
  return (
    <Layout> {/* Always show Sidebar + Header */}
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* Protected routes get TaskProvider */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
                <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/create-task"
          element={
            <ProtectedRoute>
                <TaskForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tasks/:id"
          element={
            <ProtectedRoute>
              <TaskProvider>
                <TaskDetailPage />
              </TaskProvider>
            </ProtectedRoute>
          }
        />

      </Routes>
    </Layout>
  );
}

export default App;

