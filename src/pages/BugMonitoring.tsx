import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/services/api';
import { Task, User, Project } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Bug, AlertCircle, Clock, CheckCircle2, User as UserIcon } from 'lucide-react';

const priorityColors = {
  low: 'bg-muted text-muted-foreground',
  medium: 'bg-info/10 text-info',
  high: 'bg-warning/10 text-warning',
  critical: 'bg-destructive/10 text-destructive',
};

const statusColors = {
  todo: 'bg-muted text-muted-foreground',
  in_progress: 'bg-info/10 text-info',
  in_review: 'bg-warning/10 text-warning',
  done: 'bg-success/10 text-success',
};

const BugMonitoring = () => {
  const { user, company } = useAuth();
  const [bugs, setBugs] = useState<Task[]>([]);
  const [employees, setEmployees] = useState<User[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBug, setSelectedBug] = useState<Task | null>(null);

  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    const loadData = async () => {
      if (!company?.id || !user?.id) return;
      try {
        const [bugsData, employeesData, projectsData] = await Promise.all([
          isAdmin ? api.getBugsByCompany(company.id) : api.getBugsAssignedToUser(user.id),
          api.getUsersByCompany(company.id),
          api.getProjectsByCompany(company.id),
        ]);
        setBugs(bugsData);
        setEmployees(employeesData);
        setProjects(projectsData);
      } catch (error) {
        console.error('Failed to load bugs:', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [company?.id, user?.id, isAdmin]);

  const getEmployeeName = (id: string | null) => {
    if (!id) return 'Unassigned';
    const emp = employees.find(e => e.id === id);
    return emp?.name || 'Unknown';
  };

  const getProjectName = (id: string) => {
    const proj = projects.find(p => p.id === id);
    return proj?.name || 'Unknown';
  };

  const handleStatusUpdate = (bugId: string, newStatus: string) => {
    setBugs(bugs.map(bug => 
      bug.id === bugId ? { ...bug, status: newStatus as Task['status'] } : bug
    ));
  };

  const handleAssign = (bugId: string, employeeId: string) => {
    setBugs(bugs.map(bug =>
      bug.id === bugId ? { ...bug, assigneeId: employeeId || null } : bug
    ));
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  const activeBugs = bugs.filter(b => b.status !== 'done');
  const resolvedBugs = bugs.filter(b => b.status === 'done');

  return (
    <div className="h-full overflow-auto p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Bug Monitoring</h1>
          <p className="text-muted-foreground mt-1">
            {isAdmin ? 'Track and assign bugs to employees' : 'View and update your assigned bugs'}
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="border-border/50">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-lg bg-destructive/10 flex items-center justify-center">
                  <Bug className="h-6 w-6 text-destructive" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Bugs</p>
                  <p className="text-2xl font-bold text-foreground">{bugs.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-lg bg-warning/10 flex items-center justify-center">
                  <AlertCircle className="h-6 w-6 text-warning" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Active Bugs</p>
                  <p className="text-2xl font-bold text-foreground">{activeBugs.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-lg bg-success/10 flex items-center justify-center">
                  <CheckCircle2 className="h-6 w-6 text-success" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Resolved</p>
                  <p className="text-2xl font-bold text-foreground">{resolvedBugs.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Bug List */}
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="text-xl">Bugs</CardTitle>
            <CardDescription>
              {isAdmin ? 'All bugs in your company' : 'Bugs assigned to you'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {bugs.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No bugs found
              </div>
            ) : (
              <div className="space-y-3">
                {bugs.map((bug) => (
                  <Dialog key={bug.id}>
                    <DialogTrigger asChild>
                      <div
                        className="p-4 rounded-lg border border-border/50 bg-card hover:bg-muted/30 transition-colors cursor-pointer"
                        onClick={() => setSelectedBug(bug)}
                      >
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                          <div className="flex items-start gap-3">
                            <Bug className="h-5 w-5 text-destructive mt-0.5" />
                            <div>
                              <h3 className="font-medium text-foreground">{bug.title}</h3>
                              <p className="text-sm text-muted-foreground line-clamp-1">
                                {bug.description}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <Badge className={priorityColors[bug.priority]}>
                              {bug.priority}
                            </Badge>
                            <Badge className={statusColors[bug.status]}>
                              {bug.status.replace('_', ' ')}
                            </Badge>
                            <Badge variant="outline" className="gap-1">
                              <UserIcon className="h-3 w-3" />
                              {getEmployeeName(bug.assigneeId)}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </DialogTrigger>

                    <DialogContent className="sm:max-w-lg">
                      <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                          <Bug className="h-5 w-5 text-destructive" />
                          {bug.title}
                        </DialogTitle>
                        <DialogDescription>
                          Project: {getProjectName(bug.projectId)}
                        </DialogDescription>
                      </DialogHeader>

                      <div className="space-y-4">
                        <div>
                          <p className="text-sm font-medium text-foreground mb-1">Description</p>
                          <p className="text-sm text-muted-foreground">{bug.description}</p>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm font-medium text-foreground mb-1">Priority</p>
                            <Badge className={priorityColors[bug.priority]}>{bug.priority}</Badge>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-foreground mb-1">Hours</p>
                            <p className="text-sm text-muted-foreground flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              {bug.loggedHours} / {bug.estimatedHours}h
                            </p>
                          </div>
                        </div>

                        <div>
                          <p className="text-sm font-medium text-foreground mb-2">Status</p>
                          <Select
                            value={bug.status}
                            onValueChange={(value) => handleStatusUpdate(bug.id, value)}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="todo">To Do</SelectItem>
                              <SelectItem value="in_progress">In Progress</SelectItem>
                              <SelectItem value="in_review">In Review</SelectItem>
                              <SelectItem value="done">Done</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        {isAdmin && (
                          <div>
                            <p className="text-sm font-medium text-foreground mb-2">Assign To</p>
                            <Select
                              value={bug.assigneeId || ''}
                              onValueChange={(value) => handleAssign(bug.id, value)}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select employee" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="">Unassigned</SelectItem>
                                {employees.filter(e => e.role !== 'admin').map((emp) => (
                                  <SelectItem key={emp.id} value={emp.id}>
                                    {emp.name} ({emp.role})
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        )}
                      </div>
                    </DialogContent>
                  </Dialog>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default BugMonitoring;
