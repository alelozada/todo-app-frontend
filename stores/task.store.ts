import { defineStore } from 'pinia';

export const useTasksStore = defineStore('tasks', {
  state: () => ({
    tasks: [] as any[],
    loading: false,
  }),
  
  actions: {
    // Lógica para fetch, create, update, delete tasks
  }
});