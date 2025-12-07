import { Task, User, Feature, Project } from '@/types';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Bug, CheckCircle2, Clock, Calendar, User as UserIcon, Flag } from 'lucide-react';

interface TaskDetailDialogProps {
  task: Task | null;
  users: User[];
  features: Feature[];
  projects: Project[];
  onClose: () => void;
}

const TaskDetailDialog = ({ task, users, features, projects, onClose }: TaskDetailDialogProps) => {
  if (!task) return null;

  const assignee = users.find(u => u.id === task.assigneeId);
  const reporter = users.find(u => u.id === task.reporterId);
  const feature = features.find(f => f.id === task.featureId);
  const project = projects.find(p => p.id === task.projectId);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-destructive text-destructive-foreground';
      case 'high': return 'bg-warning text-warning-foreground';
      case 'medium': return 'bg-primary text-primary-foreground';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'done': return 'bg-success text-success-foreground';
      case 'in_progress': return 'bg-primary text-primary-foreground';
      case 'in_review': return 'bg-accent text-accent-foreground';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <Dialog open={!!task} onOpenChange={() => onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2 text-muted-foreground text-sm mb-2">
            {task.type === 'bug' ? (
              <Bug className="h-4 w-4 text-destructive" />
            ) : (
              <CheckCircle2 className="h-4 w-4 text-primary" />
            )}
            <span>{project?.key}-{task.id.split('-')[1]}</span>
            <Badge className={getStatusColor(task.status)} variant="secondary">
              {task.status.replace('_', ' ')}
            </Badge>
          </div>
          <DialogTitle className="text-xl">{task.title}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Description */}
          <div>
            <h4 className="text-sm font-semibold mb-2">Description</h4>
            <p className="text-sm text-muted-foreground">{task.description}</p>
          </div>

          <Separator />

          {/* Details Grid */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-4">
              <div>
                <h4 className="text-xs font-semibold text-muted-foreground mb-1 flex items-center gap-1">
                  <Flag className="h-3 w-3" /> Priority
                </h4>
                <Badge className={getPriorityColor(task.priority)} variant="secondary">
                  {task.priority}
                </Badge>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-muted-foreground mb-1 flex items-center gap-1">
                  <UserIcon className="h-3 w-3" /> Assignee
                </h4>
                {assignee ? (
                  <div className="flex items-center gap-2">
                    <Avatar className="h-6 w-6">
                      <AvatarFallback className="text-xs bg-primary/10 text-primary">
                        {assignee.avatar}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm">{assignee.name}</span>
                  </div>
                ) : (
                  <span className="text-sm text-muted-foreground">Unassigned</span>
                )}
              </div>

              <div>
                <h4 className="text-xs font-semibold text-muted-foreground mb-1">Reporter</h4>
                {reporter && (
                  <div className="flex items-center gap-2">
                    <Avatar className="h-6 w-6">
                      <AvatarFallback className="text-xs bg-accent/10 text-accent">
                        {reporter.avatar}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm">{reporter.name}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <h4 className="text-xs font-semibold text-muted-foreground mb-1 flex items-center gap-1">
                  <Clock className="h-3 w-3" /> Time Tracking
                </h4>
                <div className="text-sm">
                  <span className="font-medium">{task.loggedHours}h</span>
                  <span className="text-muted-foreground"> / {task.estimatedHours}h estimated</span>
                </div>
                <div className="h-2 rounded-full bg-muted mt-1 overflow-hidden">
                  <div 
                    className="h-full bg-primary transition-all"
                    style={{ width: `${Math.min((task.loggedHours / task.estimatedHours) * 100, 100)}%` }}
                  />
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-muted-foreground mb-1">Feature</h4>
                <span className="text-sm">{feature?.name || 'N/A'}</span>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-muted-foreground mb-1 flex items-center gap-1">
                  <Calendar className="h-3 w-3" /> Dates
                </h4>
                <div className="text-sm space-y-1">
                  <p>
                    <span className="text-muted-foreground">Created: </span>
                    {new Date(task.createdAt).toLocaleDateString()}
                  </p>
                  <p>
                    <span className="text-muted-foreground">Updated: </span>
                    {new Date(task.updatedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default TaskDetailDialog;
