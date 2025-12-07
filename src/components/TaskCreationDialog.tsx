import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Paperclip, 
  X, 
  Send, 
  FileText, 
  Image,
  File,
  CheckCircle,
  XCircle,
  MessageSquare,
  Plus
} from 'lucide-react';

interface Attachment {
  id: string;
  name: string;
  type: 'image' | 'document' | 'other';
  size: string;
}

interface Comment {
  id: string;
  text: string;
  author: string;
  timestamp: string;
}

interface Project {
  id: string;
  name: string;
}

interface User {
  id: string;
  name: string;
  avatar: string;
}

interface Feature {
  id: string;
  name: string;
}

interface TaskCreationDialogProps {
  open: boolean;
  onClose: () => void;
  projects: Project[];
  users: User[];
  features: Feature[];
  onCreateTask: (task: {
    title: string;
    description: string;
    projectId: string;
    assigneeId: string;
    priority: string;
    type: string;
    attachments: Attachment[];
    comments: Comment[];
  }) => void;
}

const TaskCreationDialog = ({
  open,
  onClose,
  projects,
  users,
  features,
  onCreateTask,
}: TaskCreationDialogProps) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [projectId, setProjectId] = useState('');
  const [assigneeId, setAssigneeId] = useState('');
  const [priority, setPriority] = useState('medium');
  const [type, setType] = useState('task');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newAttachments: Attachment[] = Array.from(files).map((file, index) => ({
      id: `attachment-${Date.now()}-${index}`,
      name: file.name,
      type: file.type.startsWith('image/') ? 'image' : 
            file.type.includes('pdf') || file.type.includes('document') ? 'document' : 'other',
      size: formatFileSize(file.size),
    }));

    setAttachments([...attachments, ...newAttachments]);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const removeAttachment = (id: string) => {
    setAttachments(attachments.filter(a => a.id !== id));
  };

  const addComment = () => {
    if (!newComment.trim()) return;
    const comment: Comment = {
      id: `comment-${Date.now()}`,
      text: newComment,
      author: 'Current User',
      timestamp: new Date().toLocaleString(),
    };
    setComments([...comments, comment]);
    setNewComment('');
  };

  const removeComment = (id: string) => {
    setComments(comments.filter(c => c.id !== id));
  };

  const handleSubmit = () => {
    if (!title.trim() || !projectId) return;
    onCreateTask({
      title,
      description,
      projectId,
      assigneeId,
      priority,
      type,
      attachments,
      comments,
    });
    handleClose();
  };

  const handleClose = () => {
    setTitle('');
    setDescription('');
    setProjectId('');
    setAssigneeId('');
    setPriority('medium');
    setType('task');
    setAttachments([]);
    setComments([]);
    setNewComment('');
    onClose();
  };

  const getFileIcon = (type: string) => {
    switch (type) {
      case 'image': return <Image className="h-4 w-4 text-info" />;
      case 'document': return <FileText className="h-4 w-4 text-warning" />;
      default: return <File className="h-4 w-4 text-muted-foreground" />;
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader className="gradient-primary rounded-t-lg -m-6 mb-4 p-6">
          <DialogTitle className="text-xl font-bold text-primary-foreground flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Create New Task
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto pr-4 -mr-4 max-h-[calc(90vh-180px)]">
          <div className="space-y-6 pb-4">
            
            <div className="space-y-2">
              <Label htmlFor="title" className="text-sm font-semibold">
                Task Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="title"
                placeholder="Enter task name..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="focus:ring-2 focus:ring-primary/20"
              />
            </div>

            
            <div className="space-y-2">
              <Label htmlFor="description" className="text-sm font-semibold">
                Description
              </Label>
              <Textarea
                id="description"
                placeholder="Describe the task in detail..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                className="resize-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

           
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-sm font-semibold">
                  Project <span className="text-destructive">*</span>
                </Label>
                <Select value={projectId} onValueChange={setProjectId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select project" />
                  </SelectTrigger>
                  <SelectContent>
                    {projects.map(project => (
                      <SelectItem key={project.id} value={project.id}>
                        {project.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-semibold">Assignee</Label>
                <Select value={assigneeId} onValueChange={setAssigneeId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select assignee" />
                  </SelectTrigger>
                  <SelectContent>
                    {users.map(user => (
                      <SelectItem key={user.id} value={user.id}>
                        <div className="flex items-center gap-2">
                          <Avatar className="h-5 w-5">
                            <AvatarFallback className="text-[10px] bg-primary/10 text-primary">
                              {user.avatar}
                            </AvatarFallback>
                          </Avatar>
                          {user.name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-semibold">Type</Label>
                <Select value={type} onValueChange={setType}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="task">Task</SelectItem>
                    <SelectItem value="bug">Bug</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-semibold">Priority</Label>
                <Select value={priority} onValueChange={setPriority}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Separator />

           
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-semibold flex items-center gap-2">
                  <Paperclip className="h-4 w-4" />
                  Attachments
                </Label>
                <label>
                  <input
                    type="file"
                    multiple
                    className="hidden"
                    onChange={handleFileUpload}
                  />
                  <Button variant="outline" size="sm" className="cursor-pointer" asChild>
                    <span className="flex items-center gap-2">
                      <Plus className="h-4 w-4" />
                      Add Files
                    </span>
                  </Button>
                </label>
              </div>

              {attachments.length > 0 ? (
                <div className="grid grid-cols-2 gap-2">
                  {attachments.map(attachment => (
                    <div
                      key={attachment.id}
                      className="flex items-center gap-2 p-2 rounded-lg bg-muted/50 border border-border group"
                    >
                      {getFileIcon(attachment.type)}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{attachment.name}</p>
                        <p className="text-xs text-muted-foreground">{attachment.size}</p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => removeAttachment(attachment.id)}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4 border-2 border-dashed border-border rounded-lg">
                  <Paperclip className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                  <p className="text-sm text-muted-foreground">No attachments added yet</p>
                  <p className="text-xs text-muted-foreground">Click "Add Files" to upload</p>
                </div>
              )}
            </div>

            <Separator />

           
            <div className="space-y-3">
              <Label className="text-sm font-semibold flex items-center gap-2">
                <MessageSquare className="h-4 w-4" />
                Comments
              </Label>

              
              <div className="flex gap-2">
                <Input
                  placeholder="Add a comment..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addComment()}
                  className="flex-1"
                />
                <Button
                  size="icon"
                  className="gradient-primary shrink-0"
                  onClick={addComment}
                  disabled={!newComment.trim()}
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>

              {/* Comments List */}
              {comments.length > 0 && (
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {comments.map(comment => (
                    <div
                      key={comment.id}
                      className="flex items-start gap-2 p-3 rounded-lg bg-muted/30 border border-border group"
                    >
                      <Avatar className="h-6 w-6 shrink-0 mt-0.5">
                        <AvatarFallback className="text-[10px] bg-primary/10 text-primary">
                          CU
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-medium">{comment.author}</span>
                          <span className="text-xs text-muted-foreground">{comment.timestamp}</span>
                        </div>
                        <p className="text-sm text-foreground">{comment.text}</p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                        onClick={() => removeComment(comment.id)}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <DialogFooter className="mt-6 gap-2 border-t pt-4">
          <Button variant="outline" onClick={handleClose} className="gap-2">
            <XCircle className="h-4 w-4" />
            Cancel
          </Button>
          <Button 
            onClick={handleSubmit} 
            disabled={!title.trim() || !projectId}
            className="gradient-primary gap-2 shadow-glow-sm hover:shadow-glow transition-shadow"
          >
            <CheckCircle className="h-4 w-4" />
            Create Task
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default TaskCreationDialog;