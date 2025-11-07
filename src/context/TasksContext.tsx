import { createContext, useContext, useMemo } from 'react';
import { useTasks } from '@/hooks/useTasks';

// Use the exact same type as useTasks to avoid errors
const TasksContext = createContext<ReturnType<typeof useTasks> | undefined>(undefined);

interface TasksProviderProps {
  children: React.ReactNode;
}

export function TasksProvider({ children }: TasksProviderProps) {
  const tasksData = useTasks();
  
  return (
    <TasksContext.Provider value={tasksData}>
      {children}
    </TasksContext.Provider>
  );
}

export function useTasksContext() {
  const context = useContext(TasksContext);
  if (!context) {
    throw new Error('useTasksContext must be used within a TasksProvider');
  }
  return context;
}

// Simple utility hooks that work with your existing structure
export function useTaskStats() {
  const { tasks, metrics } = useTasksContext();
  
  return useMemo(() => {
    const taskCountByStatus = {
      todo: tasks.filter(t => t.status === 'Todo').length,
      inProgress: tasks.filter(t => t.status === 'In Progress').length,
      done: tasks.filter(t => t.status === 'Done').length,
    };
    
    const taskCountByPriority = {
      high: tasks.filter(t => t.priority === 'High').length,
      medium: tasks.filter(t => t.priority === 'Medium').length,
      low: tasks.filter(t => t.priority === 'Low').length,
    };
    
    return {
      status: taskCountByStatus,
      priority: taskCountByPriority,
      metrics,
      hasTasks: tasks.length > 0,
      hasCompletedTasks: taskCountByStatus.done > 0,
      completionRate: tasks.length > 0 ? (taskCountByStatus.done / tasks.length) * 100 : 0,
    };
  }, [tasks, metrics]);
}

export function useTaskActions() {
  const { addTask, updateTask, deleteTask, undoDelete, clearLastDeleted } = useTasksContext();
  
  return {
    addTask,
    updateTask,
    deleteTask,
    undoDelete,
    clearLastDeleted,
  };
}