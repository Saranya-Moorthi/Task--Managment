import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { CheckCircle, XCircle, Layers } from 'lucide-react';

interface ModuleCreationDialogProps {
  open: boolean;
  onClose: () => void;
  projectId: string;
  projectName: string;
  onCreateModule: (module: {
    name: string;
    description: string;
    projectId: string;
  }) => void;
}

const ModuleCreationDialog = ({
  open,
  onClose,
  projectId,
  projectName,
  onCreateModule,
}: ModuleCreationDialogProps) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = () => {
    if (!name.trim()) return;
    onCreateModule({
      name,
      description,
      projectId,
    });
    handleClose();
  };

  const handleClose = () => {
    setName('');
    setDescription('');
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader className="gradient-primary rounded-t-lg -m-6 mb-4 p-6">
          <DialogTitle className="text-xl font-bold text-primary-foreground flex items-center gap-2">
            <Layers className="h-5 w-5" />
            Add New Module
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="p-3 rounded-lg bg-muted/50 border border-border">
            <p className="text-xs text-muted-foreground">Adding module to project:</p>
            <p className="text-sm font-medium">{projectName}</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="name" className="text-sm font-semibold">
              Module Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="name"
              placeholder="Enter module name..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description" className="text-sm font-semibold">
              Description
            </Label>
            <Textarea
              id="description"
              placeholder="Describe the module..."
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
            disabled={!name.trim()}
            className="gradient-primary gap-2 shadow-glow-sm hover:shadow-glow transition-shadow"
          >
            <CheckCircle className="h-4 w-4" />
            Add Module
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ModuleCreationDialog;
