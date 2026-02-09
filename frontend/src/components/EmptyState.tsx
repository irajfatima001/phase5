import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { PlusCircle, Sparkles } from 'lucide-react';

interface EmptyStateProps {
  onAddTask?: () => void;
}

export function EmptyState({ onAddTask }: EmptyStateProps) {
  return (
    <motion.div
      className="flex flex-col items-center justify-center py-16 text-center"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
    >
      <div className="relative mb-6">
        <div className="bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900/30 dark:to-indigo-900/30 rounded-full p-6">
          <PlusCircle className="h-12 w-12 text-blue-500 dark:text-blue-400" />
        </div>
        <div className="absolute -top-2 -right-2 bg-yellow-400 dark:bg-yellow-500 rounded-full p-1.5">
          <Sparkles className="h-4 w-4 text-white" />
        </div>
      </div>
      <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
        No tasks yet
      </h3>
      <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md">
        Get started by creating your first task. You can add tasks manually or use the AI chatbot to create them with natural language.
      </p>
      {onAddTask && (
        <Button
          onClick={onAddTask}
          className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white flex items-center gap-2"
        >
          <PlusCircle className="mr-2 h-4 w-4" />
          <span>Add Your First Task</span>
        </Button>
      )}
      <div className="mt-10 max-w-2xl mx-auto px-4">
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-gray-800/50 dark:to-gray-800/30 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
          <h4 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-blue-500" />
            Try the AI Assistant
          </h4>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
            Use the floating chat widget to create tasks with natural language:
          </p>
          <div className="space-y-3 text-left">
            <div className="flex items-start">
              <div className="bg-blue-100 text-blue-800 text-xs font-medium mr-3 px-2.5 py-1 rounded-full dark:bg-blue-900/30 dark:text-blue-300">
                Example
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">"Add task: Buy groceries with due date tomorrow"</p>
            </div>
            <div className="flex items-start">
              <div className="bg-blue-100 text-blue-800 text-xs font-medium mr-3 px-2.5 py-1 rounded-full dark:bg-blue-900/30 dark:text-blue-300">
                Example
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">"Mark task 'Buy groceries' as completed"</p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}