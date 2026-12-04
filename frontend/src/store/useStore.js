import { create } from 'zustand';

const ROLE_CONFIG = {
  ADMIN: { label: 'Municipal Administrator', color: 'bg-indigo-600', icon: '🏛️' },
  DEPARTMENT_OFFICER: { label: 'Department Officer', color: 'bg-blue-600', icon: '👷' },
  ROAD_INSPECTOR: { label: 'Road Inspector', color: 'bg-emerald-600', icon: '🔍' },
  CONTRACTOR: { label: 'Contractor', color: 'bg-amber-600', icon: '🏗️' },
  CITIZEN: { label: 'Citizen', color: 'bg-slate-600', icon: '👤' },
};

export const useStore = create((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  roleConfig: ROLE_CONFIG.ADMIN,
  setUser: (user) => {
    const roleKey = user?.role || 'CITIZEN';
    set({ user, isAuthenticated: !!user, isLoading: false, roleConfig: ROLE_CONFIG[roleKey] || ROLE_CONFIG.CITIZEN });
  },
  logout: () => set({ user: null, isAuthenticated: false, isLoading: false }),
  setLoading: (loading) => set({ isLoading: loading }),
  activeWard: null,
  activeDepartment: null,
  setFilters: (ward, department) => set({ activeWard: ward, activeDepartment: department }),
  offlineQueue: [],
  addToOfflineQueue: (action) =>
    set((state) => ({ offlineQueue: [...state.offlineQueue, { ...action, timestamp: Date.now() }] })),
  removeFromOfflineQueue: (id) =>
    set((state) => ({ offlineQueue: state.offlineQueue.filter((a) => a.id !== id) })),
  clearOfflineQueue: () => set({ offlineQueue: [] }),
}));