import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/services/api';
import { Module, User, Project } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Boxes, User as UserIcon, FolderKanban, CheckCircle2, Archive } from 'lucide-react';

const ModuleAssignment = () => {
  const { user, company } = useAuth();
  const [modules, setModules] = useState<Module[]>([]);
  const [employees, setEmployees] = useState<User[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    const loadData = async () => {
      if (!company?.id || !user?.id) return;
      try {
        const [modulesData, employeesData, projectsData] = await Promise.all([
          isAdmin ? api.getModulesByCompany(company.id) : api.getModulesAssignedToUser(user.id),
          api.getUsersByCompany(company.id),
          api.getProjectsByCompany(company.id),
        ]);
        setModules(modulesData);
        setEmployees(employeesData);
        setProjects(projectsData);
      } catch (error) {
        console.error('Failed to load modules:', error);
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

  const handleAssign = (moduleId: string, employeeId: string) => {
    setModules(modules.map(mod =>
      mod.id === moduleId ? { ...mod, assigneeId: employeeId || null } : mod
    ));
  };

  const handleStatusChange = (moduleId: string, status: string) => {
    setModules(modules.map(mod =>
      mod.id === moduleId ? { ...mod, status: status as Module['status'] } : mod
    ));
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  const activeModules = modules.filter(m => m.status === 'active');
  const archivedModules = modules.filter(m => m.status === 'archived');
  const assignedModules = modules.filter(m => m.assigneeId !== null);

  return (
    <div className="h-full overflow-auto p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Module Assignment</h1>
          <p className="text-muted-foreground mt-1">
            {isAdmin ? 'Assign modules to employees' : 'View your assigned modules'}
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="border-border/50">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Boxes className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Modules</p>
                  <p className="text-2xl font-bold text-foreground">{modules.length}</p>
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
                  <p className="text-sm text-muted-foreground">Active</p>
                  <p className="text-2xl font-bold text-foreground">{activeModules.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-lg bg-info/10 flex items-center justify-center">
                  <UserIcon className="h-6 w-6 text-info" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Assigned</p>
                  <p className="text-2xl font-bold text-foreground">{assignedModules.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Module List */}
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="text-xl">Modules</CardTitle>
            <CardDescription>
              {isAdmin ? 'All modules in your company' : 'Modules assigned to you'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {modules.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No modules found
              </div>
            ) : (
              <div className="space-y-3">
                {modules.map((module) => (
                  <Dialog key={module.id}>
                    <DialogTrigger asChild>
                      <div className="p-4 rounded-lg border border-border/50 bg-card hover:bg-muted/30 transition-colors cursor-pointer">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                          <div className="flex items-start gap-3">
                            <Boxes className="h-5 w-5 text-primary mt-0.5" />
                            <div>
                              <h3 className="font-medium text-foreground">{module.name}</h3>
                              <p className="text-sm text-muted-foreground line-clamp-1">
                                {module.description}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <Badge variant="outline" className="gap-1">
                              <FolderKanban className="h-3 w-3" />
                              {getProjectName(module.projectId)}
                            </Badge>
                            <Badge className={module.status === 'active' ? 'bg-success/10 text-success' : 'bg-muted text-muted-foreground'}>
                              {module.status === 'active' ? (
                                <CheckCircle2 className="h-3 w-3 mr-1" />
                              ) : (
                                <Archive className="h-3 w-3 mr-1" />
                              )}
                              {module.status}
                            </Badge>
                            <Badge variant="outline" className="gap-1">
                              <UserIcon className="h-3 w-3" />
                              {getEmployeeName(module.assigneeId)}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </DialogTrigger>

                    <DialogContent className="sm:max-w-lg">
                      <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                          <Boxes className="h-5 w-5 text-primary" />
                          {module.name}
                        </DialogTitle>
                        <DialogDescription>
                          Project: {getProjectName(module.projectId)}
                        </DialogDescription>
                      </DialogHeader>

                      <div className="space-y-4">
                        <div>
                          <p className="text-sm font-medium text-foreground mb-1">Description</p>
                          <p className="text-sm text-muted-foreground">{module.description}</p>
                        </div>

                        <div>
                          <p className="text-sm font-medium text-foreground mb-1">Created</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(module.createdAt).toLocaleDateString()}
                          </p>
                        </div>

                        {isAdmin && (
                          <>
                            <div>
                              <p className="text-sm font-medium text-foreground mb-2">Status</p>
                              <Select
                                value={module.status}
                                onValueChange={(value) => handleStatusChange(module.id, value)}
                              >
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="active">Active</SelectItem>
                                  <SelectItem value="archived">Archived</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>

                            <div>
                              <p className="text-sm font-medium text-foreground mb-2">Assign To</p>
                              <Select
                                value={module.assigneeId || ''}
                                onValueChange={(value) => handleAssign(module.id, value)}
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
                          </>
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

export default ModuleAssignment;
