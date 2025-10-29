import { useState, useEffect } from "react";
import VoiceAssistant from "@/components/VoiceAssistant";
import TaskList, { Task } from "@/components/TaskList";
import TimerWidget from "@/components/TimerWidget";
import { Sparkles } from "lucide-react";

const Index = () => {
  const [tasks, setTasks] = useState<Task[]>([]);

  // Load tasks from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("aval-tasks");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Convert date strings back to Date objects
        const tasksWithDates = parsed.map((task: any) => ({
          ...task,
          createdAt: new Date(task.createdAt),
          dueTime: task.dueTime ? new Date(task.dueTime) : undefined,
        }));
        setTasks(tasksWithDates);
      } catch (e) {
        console.error("Failed to load tasks:", e);
      }
    }
  }, []);

  // Save tasks to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem("aval-tasks", JSON.stringify(tasks));
  }, [tasks]);

  const handleTaskCreated = (taskData: { title: string; description: string }) => {
    const newTask: Task = {
      id: crypto.randomUUID(),
      title: taskData.title,
      description: taskData.description,
      completed: false,
      createdAt: new Date(),
    };
    setTasks((prev) => [newTask, ...prev]);
  };

  const handleToggleComplete = (id: string) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  };

  const handleDelete = (id: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  };

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <header className="text-center space-y-2 pt-8">
          <div className="flex items-center justify-center gap-3">
            <Sparkles className="h-8 w-8 text-accent" />
            <h1 className="text-5xl font-bold bg-gradient-to-r from-primary via-accent to-secondary bg-clip-text text-transparent">
              Aval
            </h1>
          </div>
          <p className="text-muted-foreground text-lg">
            Your Personal AI Voice Assistant
          </p>
        </header>

        {/* Voice Assistant Section */}
        <section className="py-8">
          <VoiceAssistant onTaskCreated={handleTaskCreated} />
        </section>

        {/* Main Content Grid */}
        <div className="grid md:grid-cols-3 gap-6">
          {/* Task List - Takes 2 columns */}
          <div className="md:col-span-2">
            <div className="mb-4">
              <h2 className="text-2xl font-semibold flex items-center gap-2">
                <span>Your Tasks</span>
                <span className="text-sm font-normal text-muted-foreground">
                  ({tasks.filter(t => !t.completed).length} pending)
                </span>
              </h2>
            </div>
            <TaskList
              tasks={tasks}
              onToggleComplete={handleToggleComplete}
              onDelete={handleDelete}
            />
          </div>

          {/* Timer Widget - Takes 1 column */}
          <div>
            <TimerWidget />
          </div>
        </div>

        {/* Footer */}
        <footer className="text-center text-sm text-muted-foreground pt-8">
          <p>Speak naturally. Aval understands you.</p>
        </footer>
      </div>
    </div>
  );
};

export default Index;
