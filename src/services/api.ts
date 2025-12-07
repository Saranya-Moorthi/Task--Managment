import { Company, User, Project, Module, Release, Feature, Task } from '@/types';

const fetchJson = async <T>(path: string): Promise<T> => {
  const response = await fetch(path);
  if (!response.ok) {
    throw new Error(`Failed to fetch ${path}`);
  }
  return response.json();
};

export const api = {
  // Companies
  getCompanies: () => fetchJson<Company[]>('/data/companies.json'),
  
  // Users / Employees
  getUsers: () => fetchJson<User[]>('/data/users.json'),
  
  getUsersByCompany: async (companyId: string) => {
    const users = await fetchJson<User[]>('/data/users.json');
    return users.filter(u => u.companyId === companyId);
  },

  getEmployeesByCompany: async (companyId: string) => {
    const users = await fetchJson<User[]>('/data/users.json');
    return users.filter(u => u.companyId === companyId && u.role !== 'admin');
  },
  
  // Projects
  getProjects: () => fetchJson<Project[]>('/data/projects.json'),
  
  getProjectsByCompany: async (companyId: string) => {
    const projects = await fetchJson<Project[]>('/data/projects.json');
    return projects.filter(p => p.companyId === companyId);
  },
  
  // Modules
  getModules: () => fetchJson<Module[]>('/data/modules.json'),
  
  getModulesByProject: async (projectId: string) => {
    const modules = await fetchJson<Module[]>('/data/modules.json');
    return modules.filter(m => m.projectId === projectId);
  },

  getModulesByCompany: async (companyId: string) => {
    const projects = await fetchJson<Project[]>('/data/projects.json');
    const projectIds = projects.filter(p => p.companyId === companyId).map(p => p.id);
    const modules = await fetchJson<Module[]>('/data/modules.json');
    return modules.filter(m => projectIds.includes(m.projectId));
  },

  getModulesAssignedToUser: async (userId: string) => {
    const modules = await fetchJson<Module[]>('/data/modules.json');
    return modules.filter(m => m.assigneeId === userId);
  },
  
  // Releases
  getReleases: () => fetchJson<Release[]>('/data/releases.json'),
  
  getReleasesByModule: async (moduleId: string) => {
    const releases = await fetchJson<Release[]>('/data/releases.json');
    return releases.filter(r => r.moduleId === moduleId);
  },
  
  // Features
  getFeatures: () => fetchJson<Feature[]>('/data/features.json'),
  
  getFeaturesByRelease: async (releaseId: string) => {
    const features = await fetchJson<Feature[]>('/data/features.json');
    return features.filter(f => f.releaseId === releaseId);
  },
  
  // Tasks
  getTasks: () => fetchJson<Task[]>('/data/tasks.json'),
  
  getTasksByProject: async (projectId: string) => {
    const tasks = await fetchJson<Task[]>('/data/tasks.json');
    return tasks.filter(t => t.projectId === projectId);
  },
  
  getTasksByFeature: async (featureId: string) => {
    const tasks = await fetchJson<Task[]>('/data/tasks.json');
    return tasks.filter(t => t.featureId === featureId);
  },

  getBugsByCompany: async (companyId: string) => {
    const projects = await fetchJson<Project[]>('/data/projects.json');
    const projectIds = projects.filter(p => p.companyId === companyId).map(p => p.id);
    const tasks = await fetchJson<Task[]>('/data/tasks.json');
    return tasks.filter(t => projectIds.includes(t.projectId) && t.type === 'bug');
  },

  getBugsAssignedToUser: async (userId: string) => {
    const tasks = await fetchJson<Task[]>('/data/tasks.json');
    return tasks.filter(t => t.assigneeId === userId && t.type === 'bug');
  },

  getTasksAssignedToUser: async (userId: string) => {
    const tasks = await fetchJson<Task[]>('/data/tasks.json');
    return tasks.filter(t => t.assigneeId === userId);
  },

  // Stats
  getCompanyStats: async () => {
    const companies = await fetchJson<Company[]>('/data/companies.json');
    const users = await fetchJson<User[]>('/data/users.json');
    const projects = await fetchJson<Project[]>('/data/projects.json');
    const tasks = await fetchJson<Task[]>('/data/tasks.json');

    return companies.map(company => {
      const companyUsers = users.filter(u => u.companyId === company.id);
      const companyProjects = projects.filter(p => p.companyId === company.id);
      const projectIds = companyProjects.map(p => p.id);
      const companyTasks = tasks.filter(t => projectIds.includes(t.projectId));
      const companyBugs = companyTasks.filter(t => t.type === 'bug');

      return {
        company,
        employeeCount: companyUsers.filter(u => u.role !== 'admin').length,
        adminCount: companyUsers.filter(u => u.role === 'admin').length,
        projectCount: companyProjects.length,
        taskCount: companyTasks.length,
        bugCount: companyBugs.length,
        activeBugs: companyBugs.filter(b => b.status !== 'done').length,
      };
    });
  },

  // Auth
  login: async (email: string, password: string) => {
    const users = await fetchJson<User[]>('/data/users.json');
    const user = users.find(u => u.email === email && u.password === password);
    if (!user) {
      throw new Error('Invalid credentials');
    }
    
    if (user.role === 'superadmin') {
      return { user, company: null };
    }
    
    const companies = await fetchJson<Company[]>('/data/companies.json');
    const company = companies.find(c => c.id === user.companyId);
    return { user, company };
  },
};
