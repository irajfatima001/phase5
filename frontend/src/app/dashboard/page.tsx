'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Task, TaskFormValues } from '@/lib/types';
import api from '@/lib/api';
import { TaskCard } from '@/components/TaskCard';
import { AddEditTaskModal } from '@/components/AddEditTaskModal';
import { EmptyState } from '@/components/EmptyState';
import { Button } from '@/components/ui/button';
import { PlusIcon, SearchIcon, SunIcon, MoonIcon } from 'lucide-react';
import { toast } from 'sonner';
import FloatingChatWidget from '@/components/FloatingChatWidget';
import { useTheme } from 'next-themes';

// Get user ID from wherever it's stored (localStorage, context, etc.)
// For Better Auth, the token and user info are stored in localStorage
const getUserId = () => {
  // First try to get user from better-auth
  const userStr = localStorage.getItem('better-auth-user');
  if (userStr) {
    try {
      const user = JSON.parse(userStr);
      if (user?.id) {
        return user.id;
      }
    } catch (e: any) {
      console.error('Error parsing better-auth user data:', e);
    }
  }

  // If not found in better-auth, try other common storage locations
  const userData = localStorage.getItem('user');
  if (userData) {
    try {
      const user = JSON.parse(userData);
      if (user?.id) {
        return user.id;
      }
    } catch (e: any) {
      console.error('Error parsing user data:', e);
    }
  }

  // Check for any JWT token that might contain user info
  const token = localStorage.getItem('better-auth-token');
  if (token) {
    try {
      // Simple JWT decode without verification (just for user ID extraction)
      const parts = token.split('.');
      if (parts.length !== 3) {
        throw new Error('Invalid JWT format');
      }

      const base64Url = parts[1]; // Payload is the second part
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');

      // Decode base64 to string
      const binaryString = atob(base64);
      const jsonPayload = decodeURIComponent(
        binaryString
          .split('')
          .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );

      const decodedToken = JSON.parse(jsonPayload);
      // The backend expects the user ID in the 'sub' field of the JWT
      if (decodedToken?.sub) {
        return decodedToken.sub;
      }
    } catch (e: any) {
      console.error('Error decoding JWT token:', e);
    }
  }

  // As a last resort, return null to indicate no authenticated user
  return null;
};

export default function DashboardPage() {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [authChecked, setAuthChecked] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Check if user is authenticated before proceeding
  useEffect(() => {
    // Function to check authentication and get user ID
    const checkAuth = () => {
      const id = getUserId();
      if (!id) {
        // Redirect to login if not authenticated
        router.push('/login');
        return false;
      }
      setUserId(id);
      setAuthChecked(true);
      return true;
    };

    // Check immediately
    if (!checkAuth()) return;

    // Also set up a listener for storage changes (in case auth state changes in another tab)
    const handleStorageChange = () => {
      if (!getUserId()) {
        router.push('/login');
      }
    };

    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [router]);

  // Fetch tasks from the backend
  useEffect(() => {
    if (!authChecked || !userId) return;

    const fetchTasks = async () => {
      try {
        setLoading(true);
        // Using the new API endpoint structure
        const response = await api.get(`/api/v1/tasks`);
        setTasks(response.data);
      } catch (error: any) {
        console.error('Error fetching tasks:', error);
        toast.error('Failed to load tasks');

        // Check if it's an authentication error
        if (error.response?.status === 401 || error.response?.status === 403) {
          // Redirect to login if unauthorized
          router.push('/login');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
  }, [userId, authChecked, router]);

  const handleAddTask = () => {
    setEditingTask(null);
    setIsModalOpen(true);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const handleDeleteTask = async (taskId: string) => {
    if (!userId) {
      toast.error('User not authenticated');
      router.push('/login');
      return;
    }

    try {
      await api.delete(`/api/v1/tasks/${taskId}`);
      setTasks(tasks.filter(task => task.id !== taskId));
      toast.success('Task deleted successfully');
    } catch (error: any) {
      console.error('Error deleting task:', error);
      toast.error('Failed to delete task');

      // Check if it's an authentication error
      if (error.response?.status === 401 || error.response?.status === 403) {
        router.push('/login');
      }
    }
  };

  const handleToggleComplete = async (taskId: string) => {
    if (!userId) {
      toast.error('User not authenticated');
      router.push('/login');
      return;
    }

    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    try {
      const newStatus = task.status === 'completed' ? 'pending' : 'completed';
      const response = await api.put(`/api/v1/tasks/${taskId}/complete`, {
        complete: newStatus === 'completed'
      });

      setTasks(tasks.map(t =>
        t.id === taskId ? response.data : t
      ));

      toast.success(`Task marked as ${newStatus}`);
    } catch (error: any) {
      console.error('Error updating task completion:', error);
      toast.error('Failed to update task status');

      // Check if it's an authentication error
      if (error.response?.status === 401 || error.response?.status === 403) {
        router.push('/login');
      }
    }
  };

  const handleSaveTask = async (taskData: TaskFormValues) => {
    if (!userId) {
      toast.error('User not authenticated');
      router.push('/login');
      return;
    }

    try {
      if (editingTask) {
        // Update existing task
        const response = await api.patch(`/api/v1/tasks/${editingTask.id}`, taskData);
        setTasks(tasks.map(task =>
          task.id === editingTask.id ? response.data : task
        ));
        toast.success('Task updated successfully');
      } else {
        // Add new task - include user_id in the request
        const response = await api.post(`/api/v1/tasks`, { ...taskData, user_id: userId });
        setTasks([...tasks, response.data]);
        toast.success('Task added successfully');
      }
      setIsModalOpen(false);
    } catch (error: any) {
      console.error('Error saving task:', error);
      toast.error(editingTask ? 'Failed to update task' : 'Failed to add task');

      // Check if it's an authentication error
      if (error.response?.status === 401 || error.response?.status === 403) {
        router.push('/login');
      }
    }
  };

  // Filter tasks based on search query
  const filteredTasks = tasks.filter(task => 
    task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (task.description && task.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-gray-900 dark:to-gray-800 p-4 md:p-8 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading tasks...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-gray-900 dark:to-gray-800 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">My Tasks</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'} • Manage your productivity
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="relative">
              <input
                type="text"
                placeholder="Search tasks..."
                className="pl-10 pr-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 w-48 md:w-64"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            </div>
            
            <Button
              variant="outline"
              size="icon"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="rounded-full"
            >
              {theme === 'dark' ? (
                <SunIcon className="h-5 w-5" />
              ) : (
                <MoonIcon className="h-5 w-5" />
              )}
              <span className="sr-only">Toggle theme</span>
            </Button>
            
            <Button
              onClick={handleAddTask}
              className="bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2"
            >
              <PlusIcon className="w-4 h-4" />
              <span>Add Task</span>
            </Button>
          </div>
        </header>

        {filteredTasks.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onEdit={() => handleEditTask(task)}
                onDelete={() => handleDeleteTask(task.id)}
                onToggleComplete={() => handleToggleComplete(task.id)}
              />
            ))}
          </div>
        )}

        <AddEditTaskModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSaveTask}
          task={editingTask}
        />

        {/* Floating Chat Widget */}
        <FloatingChatWidget onTasksUpdate={(tasks) => {
          console.log('Dashboard received updated tasks:', tasks);
          setTasks(tasks);
        }} />
      </div>
    </div>
  );
}