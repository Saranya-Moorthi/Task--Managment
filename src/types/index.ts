export interface Company {
  id: string;
  name: string;
  domain: string;
  createdAt: string;
}

export interface User {
  id: string;
  companyId: string | null;
  email: string;
  password: string;
  name: string;
  role: 'superadmin' | 'admin' | 'project_manager' | 'developer' | 'tester';
  avatar: string;
  createdAt: string;
}

export interface Project {
  id: string;
  companyId: string;
  name: string;
  key: string;
  description: string;
  status: 'active' | 'archived' | 'on_hold';
  createdAt: string;
}

export interface Module {
  id: string;
  projectId: string;
  name: string;
  description: string;
  status: 'active' | 'archived';
  assigneeId: string | null;
  createdAt: string;
}

export interface Release {
  id: string;
  moduleId: string;
  name: string;
  description: string;
  status: 'planned' | 'in_progress' | 'released';
  releaseDate: string;
  createdAt: string;
}

export interface Feature {
  id: string;
  releaseId: string;
  name: string;
  description: string;
  status: 'todo' | 'in_progress' | 'done';
  priority: 'low' | 'medium' | 'high' | 'critical';
  createdAt: string;
}

export interface Task {
  id: string;
  featureId: string;
  projectId: string;
  title: string;
  description: string;
  type: 'task' | 'bug';
  status: 'todo' | 'in_progress' | 'in_review' | 'done';
  priority: 'low' | 'medium' | 'high' | 'critical';
  assigneeId: string | null;
  reporterId: string;
  estimatedHours: number;
  loggedHours: number;
  createdAt: string;
  updatedAt: string;
}

export interface AuthState {
  user: User | null;
  company: Company | null;
  isAuthenticated: boolean;
}
