import { Check, Clock, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export interface Task {
  id: string;
  title: string;
  description: string;
  dueTime?: Date;
  duration?: number;
  completed: boolean;
  createdAt: Date;
}

interface TaskListProps {
  tasks: Task[];
  onToggleComplete: (id: string) => void;
  onDelete: (id: string) => void;
}

const TaskList = ({ tasks, onToggleComplete, onDelete }: TaskListProps) => {
  const formatTime = (date?: Date) => {
    if (!date) return null;
    return new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(date);
  };

  const formatDuration = (minutes?: number) => {
    if (!minutes) return null;
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  };

  if (tasks.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground text-lg">
          No tasks yet. Speak to Aval to get started!
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {tasks.map((task) => (
        <Card
          key={task.id}
          className={`
            p-4 transition-all duration-300 hover:shadow-[var(--shadow-soft)]
            ${task.completed ? 'bg-muted/50 opacity-75' : 'bg-card'}
          `}
        >
          <div className="flex items-start gap-4">
            {/* Checkbox */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onToggleComplete(task.id)}
              className={`
                mt-1 h-8 w-8 rounded-full p-0
                ${task.completed 
                  ? 'bg-primary text-primary-foreground hover:bg-primary/90' 
                  : 'border-2 border-primary hover:bg-primary/10'
                }
              `}
            >
              {task.completed && <Check className="h-4 w-4" />}
            </Button>

            {/* Task Content */}
            <div className="flex-1 min-w-0">
              <h3 className={`
                font-medium text-lg mb-1
                ${task.completed ? 'line-through text-muted-foreground' : 'text-foreground'}
              `}>
                {task.title}
              </h3>
              
              {task.description && (
                <p className="text-sm text-muted-foreground mb-2">
                  {task.description}
                </p>
              )}

              {/* Time and Duration */}
              <div className="flex flex-wrap gap-3 text-sm">
                {task.dueTime && (
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    <span>{formatTime(task.dueTime)}</span>
                  </div>
                )}
                {task.duration && (
                  <div className="px-2 py-1 bg-secondary rounded-md text-secondary-foreground text-xs font-medium">
                    {formatDuration(task.duration)}
                  </div>
                )}
              </div>
            </div>

            {/* Delete Button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDelete(task.id)}
              className="text-destructive hover:text-destructive hover:bg-destructive/10 h-8 w-8 p-0"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </Card>
      ))}
    </div>
  );
};

export default TaskList;
