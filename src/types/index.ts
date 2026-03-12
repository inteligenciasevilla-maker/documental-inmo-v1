export type Status = 'pending' | 'in_progress' | 'blocked' | 'in_review' | 'completed';
export type Priority = 'low' | 'medium' | 'high' | 'urgent';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'manager' | 'operator' | 'supervisor' | 'client';
  avatar?: string;
}

export interface Process {
  id: string;
  name: string;
  description: string;
  status: Status;
  priority: Priority;
  progress: number;
  manager: User;
  due_date: string;
  created_at: string;
  tags: string[];
}

export interface Stage {
  id: string;
  process_id: string;
  name: string;
  description: string;
  status: Status;
  order: number;
  responsible: User;
  due_date: string;
}

export interface Task {
  id: string;
  stage_id: string;
  name: string;
  description: string;
  status: 'pending' | 'assigned' | 'in_progress' | 'overdue' | 'completed';
  priority: Priority;
  responsible: User;
  due_date: string;
}

export interface Document {
  id: string;
  name: string;
  type: string;
  url: string;
  status: 'pending_review' | 'validated' | 'rejected';
  uploaded_by: User;
  created_at: string;
}
