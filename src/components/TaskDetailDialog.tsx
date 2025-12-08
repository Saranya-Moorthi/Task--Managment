import { useState } from 'react';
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
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Bug, CheckCircle2, Clock, Calendar, User as UserIcon, Flag, Edit2, Save, X, Paperclip, Plus, FileText, Image as ImageIcon, File } from 'lucide-react';

interface Attachment {
  id: string;
  name: string;
  type: 'image' | 'document' | 'other';
  size: string;
  uploadedBy: string;
  uploadedAt: string;
}

interface TaskDetailDialogProps {
  task: Task | null;
  users: User[];
  features: Feature[];
  projects: Project[];
  isAdmin: boolean;
  onClose: () => void;
  onUpdateTask?: (task: Task) => void;
  onAddAttachment?: (taskId: string, attachment: Attachment) => void;
}

const TaskDetailDialog = ({ 
  task, 
  users, 
  features, 
  projects, 
  isAdmin,
  onClose,
  onUpdateTask,
  onAddAttachment
}: TaskDetailDialogProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedTask, setEditedTask] = useState<Task | null>(null);
  const [attachments, setAttachments] = useState<Attachment[]>([]);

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

  const handleEdit = () => {
    setEditedTask({ ...task });
    setIsEditing(true);
  };

  const handleSave = () => {
    if (editedTask && onUpdateTask) {
      onUpdateTask({ ...editedTask, updatedAt: new Date().toISOString() });
    }
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditedTask(null);
    setIsEditing(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const formatFileSize = (bytes: number) => {
      if (bytes === 0) return '0 Bytes';
      const k = 1024;
      const sizes = ['Bytes', 'KB', 'MB', 'GB'];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    const newAttachments: Attachment[] = Array.from(files).map((file, index) => ({
      id: `attachment-${Date.now()}-${index}`,
      name: file.name,
      type: file.type.startsWith('image/') ? 'image' : 
            file.type.includes('pdf') || file.type.includes('document') ? 'document' : 'other',
      size: formatFileSize(file.size),
      uploadedBy: 'Current User',
      uploadedAt: new Date().toLocaleString(),
    }));

    setAttachments([...attachments, ...newAttachments]);
    
    if (onAddAttachment) {
      newAttachments.forEach(att => onAddAttachment(task.id, att));
    }
  };

  const getFileIcon = (type: string) => {
    switch (type) {
      case 'image': return <ImageIcon className="h-4 w-4 text-info" />;
      case 'document': return <FileText className="h-4 w-4 text-warning" />;
      default: return <File className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const currentTask = isEditing && editedTask ? editedTask : task;

  return (
    <Dialog open={!!task} onOpenChange={() => onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 text-muted-foreground text-sm">
              {currentTask.type === 'bug' ? (
                <Bug className="h-4 w-4 text-destructive" />
              ) : (
                <CheckCircle2 className="h-4 w-4 text-primary" />
              )}
              <span>{project?.key}-{currentTask.id.split('-')[1]}</span>
              <Badge className={getStatusColor(currentTask.status)} variant="secondary">
                {currentTask.status.replace('_', ' ')}
              </Badge>
            </div>
            {isAdmin && !isEditing && (
              <Button variant="outline" size="sm" onClick={handleEdit} className="gap-2">
                <Edit2 className="h-4 w-4" />
                Edit
              </Button>
            )}
            {isEditing && (
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={handleCancel} className="gap-2">
                  <X className="h-4 w-4" />
                  Cancel
                </Button>
                <Button size="sm" onClick={handleSave} className="gap-2 gradient-primary">
                  <Save className="h-4 w-4" />
                  Save
                </Button>
              </div>
            )}
          </div>
          {isEditing ? (
            <Input
              value={editedTask?.title || ''}
              onChange={(e) => setEditedTask(prev => prev ? { ...prev, title: e.target.value } : null)}
              className="text-xl font-semibold"
            />
          ) : (
            <DialogTitle className="text-xl">{currentTask.title}</DialogTitle>
          )}
        </DialogHeader>

        <div className="space-y-6">
          {/* Description */}
          <div>
            <h4 className="text-sm font-semibold mb-2">Description</h4>
            {isEditing ? (
              <Textarea
                value={editedTask?.description || ''}
                onChange={(e) => setEditedTask(prev => prev ? { ...prev, description: e.target.value } : null)}
                rows={4}
                className="resize-none"
              />
            ) : (
              <p className="text-sm text-muted-foreground">{currentTask.description}</p>
            )}
          </div>

          <Separator />

          {/* Details Grid */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-4">
              <div>
                <h4 className="text-xs font-semibold text-muted-foreground mb-1 flex items-center gap-1">
                  <Flag className="h-3 w-3" /> Priority
                </h4>
                {isEditing ? (
                  <Select 
                    value={editedTask?.priority} 
                    onValueChange={(value) => setEditedTask(prev => prev ? { ...prev, priority: value as Task['priority'] } : null)}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="critical">Critical</SelectItem>
                    </SelectContent>
                  </Select>
                ) : (
                  <Badge className={getPriorityColor(currentTask.priority)} variant="secondary">
                    {currentTask.priority}
                  </Badge>
                )}
              </div>

              <div>
                <h4 className="text-xs font-semibold text-muted-foreground mb-1 flex items-center gap-1">
                  <UserIcon className="h-3 w-3" /> Assignee
                </h4>
                {isEditing ? (
                  <Select 
                    value={editedTask?.assigneeId || ''} 
                    onValueChange={(value) => setEditedTask(prev => prev ? { ...prev, assigneeId: value || null } : null)}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select assignee" />
                    </SelectTrigger>
                    <SelectContent>
                      {users.map(user => (
                        <SelectItem key={user.id} value={user.id}>
                          {user.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : assignee ? (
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
                  <span className="font-medium">{currentTask.loggedHours}h</span>
                  <span className="text-muted-foreground"> / {currentTask.estimatedHours}h estimated</span>
                </div>
                <div className="h-2 rounded-full bg-muted mt-1 overflow-hidden">
                  <div 
                    className="h-full bg-primary transition-all"
                    style={{ width: `${Math.min((currentTask.loggedHours / currentTask.estimatedHours) * 100, 100)}%` }}
                  />
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-muted-foreground mb-1">Status</h4>
                {isEditing ? (
                  <Select 
                    value={editedTask?.status} 
                    onValueChange={(value) => setEditedTask(prev => prev ? { ...prev, status: value as Task['status'] } : null)}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="todo">To Do</SelectItem>
                      <SelectItem value="in_progress">In Progress</SelectItem>
                      <SelectItem value="in_review">In Review</SelectItem>
                      <SelectItem value="done">Done</SelectItem>
                    </SelectContent>
                  </Select>
                ) : (
                  <Badge className={getStatusColor(currentTask.status)} variant="secondary">
                    {currentTask.status.replace('_', ' ')}
                  </Badge>
                )}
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
                    {new Date(currentTask.createdAt).toLocaleDateString()}
                  </p>
                  <p>
                    <span className="text-muted-foreground">Updated: </span>
                    {new Date(currentTask.updatedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Attachments Section - For proof of completion */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold flex items-center gap-2">
                <Paperclip className="h-4 w-4" />
                Attachments / Proof of Completion
              </h4>
              <label>
                <input
                  type="file"
                  multiple
                  className="hidden"
                  onChange={handleFileUpload}
                />
                <Button variant="outline" size="sm" className="cursor-pointer gap-2" asChild>
                  <span>
                    <Plus className="h-4 w-4" />
                    Add File
                  </span>
                </Button>
              </label>
            </div>

            {attachments.length > 0 ? (
              <div className="space-y-2">
                {attachments.map(attachment => (
                  <div
                    key={attachment.id}
                    className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 border border-border"
                  >
                    {getFileIcon(attachment.type)}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{attachment.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {attachment.size} • Uploaded by {attachment.uploadedBy} • {attachment.uploadedAt}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-4 border-2 border-dashed border-border rounded-lg">
                <Paperclip className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                <p className="text-sm text-muted-foreground">No attachments yet</p>
                <p className="text-xs text-muted-foreground">Upload files as proof of completion</p>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default TaskDetailDialog;
