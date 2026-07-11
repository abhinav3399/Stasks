import { api } from '@/lib/api';

export type HierarchyList = {
  id: string;
  name: string;
  colorCode: string;
  _count: { tasks: number };
};

export type HierarchySpace = {
  id: string;
  name: string;
  icon: string;
  isPrivate: boolean;
  lists: HierarchyList[];
};

export type HierarchyWorkspace = {
  id: string;
  name: string;
  slug: string;
  spaces: HierarchySpace[];
};

export async function fetchHierarchies(): Promise<HierarchyWorkspace[]> {
  return api.get<HierarchyWorkspace[]>('/workspaces/hierarchy');
}
