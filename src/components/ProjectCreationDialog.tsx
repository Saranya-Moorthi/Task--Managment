import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { CheckCircle, XCircle, FolderKanban } from 'lucide-react';

interface ProjectCreationDialogProps {
  open: boolean;
  onClose: () => void;
  onCreateProject: (project: {
    name: string;
    key: string;
    description: string;
  }) => void;
}

const ProjectCreationDialog = ({
  open,
  onClose,
  onCreateProject,
}: ProjectCreationDialogProps) => {
  const [name, setName] = useState('');
  const [key, setKey] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = () => {
    if (!name.trim() || !key.trim()) return;
    onCreateProject({
      name,
      key: key.toUpperCase(),
      description,
    });
    handleClose();
  };

  const handleClose = () => {
    setName('');
    setKey('');
    setDescription('');
    onClose();
  };

  const handleNameChange = (value: string) => {
    setName(value);
    // Auto-generate key from name if key is empty or matches previous auto-generation
    if (!key || key === name.substring(0, 4).toUpperCase()) {
      setKey(value.substring(0, 4).toUpperCase());
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader className="gradient-primary rounded-t-lg -m-6 mb-4 p-6">
          <DialogTitle className="text-xl font-bold text-primary-foreground flex items-center gap-2">
            <FolderKanban className="h-5 w-5" />
            Create New Project
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-sm font-semibold">
              Project Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="name"
              placeholder="Enter project name..."
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              className="focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="key" className="text-sm font-semibold">
              Project Key <span className="text-destructive">*</span>
            </Label>
            <Input
              id="key"
              placeholder="e.g., PROJ"
              value={key}
              onChange={(e) => setKey(e.target.value.toUpperCase())}
              maxLength={6}
              className="focus:ring-2 focus:ring-primary/20 uppercase"
            />
            <p className="text-xs text-muted-foreground">
              Short unique identifier for tasks (e.g., PROJ-123)
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description" className="text-sm font-semibold">
              Description
            </Label>
            <Textarea
              id="description"
              placeholder="Describe the project..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="resize-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </div>

        <DialogFooter className="mt-6 gap-2">
          <Button variant="outline" onClick={handleClose} className="gap-2">
            <XCircle className="h-4 w-4" />
            Cancel
          </Button>
          <Button 
            onClick={handleSubmit} 
            disabled={!name.trim() || !key.trim()}
            className="gradient-primary gap-2 shadow-glow-sm hover:shadow-glow transition-shadow"
          >
            <CheckCircle className="h-4 w-4" />
            Create Project
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ProjectCreationDialog;
