import { Task } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent } from '@/components/ui/card';
import { Edit, Trash2, Calendar, Clock } from 'lucide-react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';

interface TaskCardProps {
  task: Task;
  onEdit: () => void;
  onDelete: () => void;
  onToggleComplete: () => void;
}

export function TaskCard({ task, onEdit, onDelete, onToggleComplete }: TaskCardProps) {
  const priorityColors = {
    low: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
    medium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
    high: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
  };

  // Determine if task is completed based on status
  const isCompleted = task.status === 'completed';

  // Format the due date if available
  const formattedDueDate = task.due_date ? format(new Date(task.due_date), 'MMM dd, yyyy') : '';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      className={`rounded-xl border ${
        isCompleted
          ? 'border-green-200 bg-green-50/50 dark:border-green-800/50 dark:bg-green-900/10'
          : 'border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800/50'
      } shadow-sm overflow-hidden backdrop-blur-sm hover:shadow-md transition-shadow duration-200`}
    >
      <CardContent className="p-5">
        <div className="flex items-start gap-3">
          <div className="pt-1">
            <Checkbox
              checked={isCompleted}
              onCheckedChange={onToggleComplete}
              className={`h-5 w-5 rounded-full ${
                isCompleted
                  ? 'bg-green-500 border-green-500'
                  : 'border-gray-400 dark:border-gray-500'
              }`}
            />
          </div>

          <div className="flex-1 min-w-0">
            <h3
              className={`font-semibold text-lg text-gray-900 dark:text-white truncate ${
                isCompleted ? 'line-through text-gray-500 dark:text-gray-400' : ''
              }`}
            >
              {task.title}
            </h3>

            {task.description && (
              <p
                className={`text-sm text-gray-600 dark:text-gray-300 mt-2 line-clamp-2 ${
                  isCompleted ? 'line-through text-gray-500 dark:text-gray-400' : ''
                }`}
              >
                {task.description}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2 mt-4">
              <Badge variant="secondary" className={`${priorityColors[task.priority || 'medium']} capitalize px-2 py-1 text-xs`}>
                {task.priority} priority
              </Badge>

              <Badge variant={isCompleted ? "default" : "outline"} className={`capitalize px-2 py-1 text-xs ${isCompleted ? 'bg-green-500 hover:bg-green-600' : ''}`}>
                {task.status}
              </Badge>

              {formattedDueDate && (
                <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700/50 px-2 py-1 rounded">
                  <Calendar className="w-3 h-3" />
                  <span>{formattedDueDate}</span>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={onEdit}
              className="h-8 w-8 p-0 text-gray-600 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400 rounded-full"
            >
              <Edit className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onDelete}
              className="h-8 w-8 p-0 text-gray-600 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400 rounded-full"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </motion.div>
  );
}