import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/services/api';
import { Project, Module, Release, Feature } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { 
  FolderKanban, 
  Plus, 
  Search,
  Layers,
  Package,
  Puzzle,
  ChevronRight
} from 'lucide-react';
import ProjectCreationDialog from '@/components/ProjectCreationDialog';
import ModuleCreationDialog from '@/components/ModuleCreationDialog';
import { toast } from '@/hooks/use-toast';

const Projects = () => {
  const { company, user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [modules, setModules] = useState<Module[]>([]);
  const [releases, setReleases] = useState<Release[]>([]);
  const [features, setFeatures] = useState<Feature[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [showProjectDialog, setShowProjectDialog] = useState(false);
  const [showModuleDialog, setShowModuleDialog] = useState(false);

  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    const fetchData = async () => {
      if (!company) return;
      try {
        const [projectsData, modulesData, releasesData, featuresData] = await Promise.all([
          api.getProjectsByCompany(company.id),
          api.getModules(),
          api.getReleases(),
          api.getFeatures(),
        ]);
        setProjects(projectsData);
        setModules(modulesData);
        setReleases(releasesData);
        setFeatures(featuresData);
        if (projectsData.length > 0) {
          setSelectedProject(projectsData[0]);
        }
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [company]);

  const filteredProjects = projects.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getModulesByProject = (projectId: string) => 
    modules.filter(m => m.projectId === projectId);

  const getReleasesByModule = (moduleId: string) =>
    releases.filter(r => r.moduleId === moduleId);

  const getFeaturesByRelease = (releaseId: string) =>
    features.filter(f => f.releaseId === releaseId);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'released':
      case 'done': return 'bg-success text-success-foreground';
      case 'in_progress': return 'bg-primary text-primary-foreground';
      case 'planned':
      case 'todo': return 'bg-muted text-muted-foreground';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const handleCreateProject = (projectData: { name: string; key: string; description: string }) => {
    if (!company) return;
    const newProject: Project = {
      id: `project-${Date.now()}`,
      companyId: company.id,
      name: projectData.name,
      key: projectData.key,
      description: projectData.description,
      status: 'active',
      createdAt: new Date().toISOString(),
    };
    setProjects([...projects, newProject]);
    setSelectedProject(newProject);
    toast({
      title: "Project Created",
      description: `"${projectData.name}" has been created successfully.`,
    });
  };

  const handleCreateModule = (moduleData: { name: string; description: string; projectId: string }) => {
    const newModule: Module = {
      id: `module-${Date.now()}`,
      projectId: moduleData.projectId,
      name: moduleData.name,
      description: moduleData.description,
      status: 'active',
      assigneeId: null,
      createdAt: new Date().toISOString(),
    };
    setModules([...modules, newModule]);
    toast({
      title: "Module Added",
      description: `"${moduleData.name}" has been added to the project.`,
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="h-full flex animate-fade-in">
      {/* Project List Sidebar */}
      <div className="w-80 border-r border-border/50 flex flex-col">
        <div className="p-4 border-b border-border/50">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">Projects</h2>
            {isAdmin && (
              <Button 
                size="sm" 
                variant="ghost" 
                className="h-8 w-8 p-0"
                onClick={() => setShowProjectDialog(true)}
              >
                <Plus className="h-4 w-4" />
              </Button>
            )}
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search projects..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-9"
            />
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto scrollbar-thin p-2">
          {filteredProjects.map(project => (
            <button
              key={project.id}
              onClick={() => setSelectedProject(project)}
              className={`w-full text-left p-3 rounded-lg mb-1 transition-colors ${
                selectedProject?.id === project.id
                  ? 'bg-primary/10 border border-primary/20'
                  : 'hover:bg-muted/50'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <span className="text-sm font-bold text-primary">{project.key}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{project.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{project.description}</p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Project Details */}
      <div className="flex-1 overflow-y-auto scrollbar-thin">
        {selectedProject ? (
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 rounded-xl bg-primary/10 flex items-center justify-center">
                  <FolderKanban className="h-7 w-7 text-primary" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold">{selectedProject.name}</h1>
                  <p className="text-muted-foreground">{selectedProject.description}</p>
                </div>
              </div>
              <Badge className={selectedProject.status === 'active' ? 'bg-success text-success-foreground' : 'bg-muted text-muted-foreground'}>
                {selectedProject.status}
              </Badge>
            </div>

            {/* Modules */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <Layers className="h-5 w-5 text-primary" />
                  Modules
                </h2>
                {isAdmin && (
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="gap-2"
                    onClick={() => setShowModuleDialog(true)}
                  >
                    <Plus className="h-4 w-4" />
                    Add Module
                  </Button>
                )}
              </div>

              <Accordion type="multiple" className="space-y-2">
                {getModulesByProject(selectedProject.id).map(module => (
                  <AccordionItem 
                    key={module.id} 
                    value={module.id}
                    className="border border-border/50 rounded-lg px-4"
                  >
                    <AccordionTrigger className="hover:no-underline py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-lg bg-accent/10 flex items-center justify-center">
                          <Puzzle className="h-4 w-4 text-accent" />
                        </div>
                        <div className="text-left">
                          <p className="font-medium">{module.name}</p>
                          <p className="text-xs text-muted-foreground">{module.description}</p>
                        </div>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="pb-4">
                      <div className="pl-11 space-y-3">
                        <p className="text-sm font-medium text-muted-foreground mb-2">Releases</p>
                        {getReleasesByModule(module.id).map(release => (
                          <div key={release.id} className="border border-border/50 rounded-lg p-3">
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-2">
                                <Package className="h-4 w-4 text-primary" />
                                <span className="font-medium">{release.name}</span>
                              </div>
                              <Badge className={getStatusColor(release.status)} variant="secondary">
                                {release.status.replace('_', ' ')}
                              </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground mb-3">{release.description}</p>
                            
                            {/* Features */}
                            <div className="space-y-2">
                              {getFeaturesByRelease(release.id).map(feature => (
                                <div 
                                  key={feature.id}
                                  className="flex items-center justify-between p-2 rounded bg-muted/30"
                                >
                                  <div className="flex items-center gap-2">
                                    <ChevronRight className="h-3 w-3 text-muted-foreground" />
                                    <span className="text-sm">{feature.name}</span>
                                  </div>
                                  <Badge className={getStatusColor(feature.status)} variant="secondary">
                                    {feature.status.replace('_', ' ')}
                                  </Badge>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                        {getReleasesByModule(module.id).length === 0 && (
                          <p className="text-sm text-muted-foreground">No releases yet</p>
                        )}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
                {getModulesByProject(selectedProject.id).length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    <Layers className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p>No modules yet</p>
                    {isAdmin && <p className="text-sm">Click "Add Module" to create one</p>}
                  </div>
                )}
              </Accordion>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            Select a project to view details
          </div>
        )}
      </div>

      {/* Project Creation Dialog */}
      <ProjectCreationDialog
        open={showProjectDialog}
        onClose={() => setShowProjectDialog(false)}
        onCreateProject={handleCreateProject}
      />

      {/* Module Creation Dialog */}
      {selectedProject && (
        <ModuleCreationDialog
          open={showModuleDialog}
          onClose={() => setShowModuleDialog(false)}
          projectId={selectedProject.id}
          projectName={selectedProject.name}
          onCreateModule={handleCreateModule}
        />
      )}
    </div>
  );
};

export default Projects;
