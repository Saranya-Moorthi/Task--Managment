import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/services/api';
import { Project, Task, User, Feature } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Bug, 
  CheckCircle2, 
  Clock, 
  Plus,
  Search,
  Filter,
  GripVertical,
  Paperclip
} from 'lucide-react';
import TaskDetailDialog from '@/components/TaskDetailDialog';
import TaskCreationDialog from '@/components/TaskCreationDialog';
import { toast } from '@/hooks/use-toast';

const TaskBoard = () => {
  const { company, user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [features, setFeatures] = useState<Feature[]>([]);
  const [selectedProject, setSelectedProject] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [draggedTask, setDraggedTask] = useState<Task | null>(null);

  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    const fetchData = async () => {
      if (!company) return;
      try {
        const [projectsData, tasksData, usersData, featuresData] = await Promise.all([
          api.getProjectsByCompany(company.id),
          api.getTasks(),
          api.getUsersByCompany(company.id),
          api.getFeatures(),
        ]);
        setProjects(projectsData);
        setTasks(tasksData.filter(t => 
          projectsData.some(p => p.id === t.projectId)
        ));
        setUsers(usersData);
        setFeatures(featuresData);
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [company]);

  const filteredTasks = tasks.filter(task => {
    const matchesProject = selectedProject === 'all' || task.projectId === selectedProject;
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === 'all' || task.type === filterType;
    return matchesProject && matchesSearch && matchesType;
  });

  const columns = [
    { id: 'todo', title: 'To Do', color: 'bg-muted' },
    { id: 'in_progress', title: 'In Progress', color: 'bg-primary' },
    { id: 'in_review', title: 'In Review', color: 'bg-accent' },
    { id: 'done', title: 'Done', color: 'bg-success' },
  ];

  const getTasksByStatus = (status: string) => 
    filteredTasks.filter(t => t.status === status);

  const getUserById = (id: string | null) => users.find(u => u.id === id);
  const getFeatureById = (id: string) => features.find(f => f.id === id);
  const getProjectById = (id: string) => projects.find(p => p.id === id);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'border-l-destructive';
      case 'high': return 'border-l-warning';
      case 'medium': return 'border-l-primary';
      default: return 'border-l-muted-foreground';
    }
  };

  const handleDragStart = (e: React.DragEvent, task: Task) => {
    if (isAdmin) return; // Only employees can drag
    setDraggedTask(task);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, newStatus: string) => {
    e.preventDefault();
    if (draggedTask && !isAdmin) {
      const updatedTasks = tasks.map(t => 
        t.id === draggedTask.id 
          ? { ...t, status: newStatus as Task['status'], updatedAt: new Date().toISOString() }
          : t
      );
      setTasks(updatedTasks);
      toast({
        title: "Task Updated",
        description: `"${draggedTask.title}" moved to ${newStatus.replace('_', ' ')}`,
      });
    }
    setDraggedTask(null);
  };

  const handleUpdateTask = (updatedTask: Task) => {
    setTasks(tasks.map(t => t.id === updatedTask.id ? updatedTask : t));
    setSelectedTask(updatedTask);
    toast({
      title: "Task Updated",
      description: `"${updatedTask.title}" has been updated successfully.`,
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  const handleCreateTask = (taskData: any) => {
    const newTask: Task = {
      id: `task-${Date.now()}`,
      title: taskData.title,
      description: taskData.description,
      type: taskData.type,
      status: 'todo',
      priority: taskData.priority,
      projectId: taskData.projectId,
      featureId: features[0]?.id || '',
      assigneeId: taskData.assigneeId || null,
      reporterId: users[0]?.id || '',
      estimatedHours: 8,
      loggedHours: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setTasks([...tasks, newTask]);
    toast({
      title: "Task Created",
      description: `"${taskData.title}" has been created successfully.`,
    });
  };

  return (
    <div className="h-full flex flex-col animate-fade-in">
      {/* Header */}
      <div className="p-6 border-b border-border/50 gradient-subtle">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold gradient-text">Task Board</h1>
            <p className="text-muted-foreground">
              {isAdmin ? 'Manage and track your tasks' : 'View and update your assigned tasks (drag to move)'}
            </p>
          </div>
          {isAdmin && (
            <Button 
              className="gap-2 gradient-primary shadow-glow-sm hover:shadow-glow transition-all"
              onClick={() => setShowCreateDialog(true)}
            >
              <Plus className="h-4 w-4" />
              New Task
            </Button>
          )}
        </div>
        
        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 mt-4">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          
          <Select value={selectedProject} onValueChange={setSelectedProject}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="All Projects" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Projects</SelectItem>
              {projects.map(project => (
                <SelectItem key={project.id} value={project.id}>
                  {project.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="w-[140px]">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue placeholder="All Types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="task">Tasks</SelectItem>
              <SelectItem value="bug">Bugs</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="flex-1 overflow-x-auto p-6">
        <div className="flex gap-4 h-full min-w-max">
          {columns.map(column => {
            const columnTasks = getTasksByStatus(column.id);
            return (
              <div 
                key={column.id} 
                className="w-80 flex-shrink-0 flex flex-col"
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, column.id)}
              >
                <div className="flex items-center gap-2 mb-3">
                  <div className={`h-3 w-3 rounded-full ${column.color}`} />
                  <h3 className="font-semibold text-sm">{column.title}</h3>
                  <Badge variant="secondary" className="ml-auto">
                    {columnTasks.length}
                  </Badge>
                </div>
                
                <div className={`flex-1 space-y-3 overflow-y-auto scrollbar-thin pb-4 rounded-lg transition-colors ${draggedTask && !isAdmin ? 'bg-primary/5 border-2 border-dashed border-primary/30' : ''}`}>
                  {columnTasks.map(task => {
                    const assignee = getUserById(task.assigneeId);
                    const feature = getFeatureById(task.featureId);
                    const project = getProjectById(task.projectId);
                    
                    return (
                      <Card 
                        key={task.id} 
                        className={`border-l-4 ${getPriorityColor(task.priority)} cursor-pointer hover:shadow-md transition-all group ${!isAdmin ? 'cursor-grab active:cursor-grabbing' : ''}`}
                        onClick={() => setSelectedTask(task)}
                        draggable={!isAdmin}
                        onDragStart={(e) => handleDragStart(e, task)}
                      >
                        <CardContent className="p-3">
                          <div className="flex items-start gap-2">
                            {!isAdmin && (
                              <GripVertical className="h-4 w-4 text-muted-foreground/50 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 mt-0.5" />
                            )}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                {task.type === 'bug' ? (
                                  <Bug className="h-4 w-4 text-destructive flex-shrink-0" />
                                ) : (
                                  <CheckCircle2 className="h-4 w-4 text-primary flex-shrink-0" />
                                )}
                                <span className="text-xs text-muted-foreground">
                                  {project?.key}-{task.id.split('-')[1]}
                                </span>
                              </div>
                              <p className="text-sm font-medium mb-2 line-clamp-2">
                                {task.title}
                              </p>
                              {feature && (
                                <p className="text-xs text-muted-foreground mb-2 truncate">
                                  {feature.name}
                                </p>
                              )}
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                    <Clock className="h-3 w-3" />
                                    <span>{task.estimatedHours}h</span>
                                  </div>
                                  {!isAdmin && (
                                    <label onClick={(e) => e.stopPropagation()}>
                                      <input type="file" className="hidden" />
                                      <div className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary cursor-pointer transition-colors">
                                        <Paperclip className="h-3 w-3" />
                                      </div>
                                    </label>
                                  )}
                                </div>
                                {assignee && (
                                  <Avatar className="h-6 w-6">
                                    <AvatarFallback className="text-[10px] bg-primary/10 text-primary">
                                      {assignee.avatar}
                                    </AvatarFallback>
                                  </Avatar>
                                )}
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                  
                  {columnTasks.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-8 text-center">
                      <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mb-2">
                        <CheckCircle2 className="h-6 w-6 text-muted-foreground" />
                      </div>
                      <p className="text-sm text-muted-foreground">No tasks</p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Task Detail Dialog */}
      <TaskDetailDialog
        task={selectedTask}
        users={users}
        features={features}
        projects={projects}
        isAdmin={isAdmin}
        onClose={() => setSelectedTask(null)}
        onUpdateTask={handleUpdateTask}
      />

      {/* Task Creation Dialog - Only for Admin */}
      {isAdmin && (
        <TaskCreationDialog
          open={showCreateDialog}
          onClose={() => setShowCreateDialog(false)}
          projects={projects}
          users={users}
          features={features}
          onCreateTask={handleCreateTask}
        />
      )}
    </div>
  );
};

export default TaskBoard;
