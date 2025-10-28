import { defineStore } from 'pinia';
import { useAuthStore } from './auth.store';

export const useTasksStore = defineStore('tasks', {
  state: () => ({
    tasks: [] as any[],
    loading: false,
    error: null as string | null,
    filters: {
      status: '' as 'completed' | 'pending' | '',
      category: '',
      search: '',
    }
  }),
  
  getters: {
    completedTasks: (state) => state.tasks.filter(task => task.completed),
    pendingTasks: (state) => state.tasks.filter(task => !task.completed),
    filteredTasks: (state) => {
      let filtered = state.tasks;
      
      if (state.filters.status) {
        filtered = filtered.filter(task => 
          state.filters.status === 'completed' ? task.completed : !task.completed
        );
      }
      
      if (state.filters.category) {
        filtered = filtered.filter(task => 
          task.category === state.filters.category
        );
      }
      
      if (state.filters.search) {
        const searchLower = state.filters.search.toLowerCase();
        filtered = filtered.filter(task => 
          task.title.toLowerCase().includes(searchLower) ||
          task.description?.toLowerCase().includes(searchLower)
        );
      }
      
      return filtered;
    }
  },
  
  actions: {
    async fetchTasks() {
      this.loading = true;
      this.error = null;
      
      try {
        const authStore = useAuthStore();
        const response = await $fetch<any>('http://localhost:3000/tasks', {
          headers: {
            'Authorization': `Bearer ${authStore.token}`
          }
        });
        
        this.tasks = response;
        return response;
      } catch (error: any) {
        this.error = error.data?.message || 'Error al cargar tareas';
        throw error;
      } finally {
        this.loading = false;
      }
    },
    
    async createTask(taskData: { title: string; description?: string; category?: string; dueDate?: string }) {
      try {
        const authStore = useAuthStore();
        const response = await $fetch<any>('http://localhost:3000/tasks', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${authStore.token}`
          },
          body: taskData
        });
        
        this.tasks.unshift(response);
        return response;
      } catch (error: any) {
        this.error = error.data?.message || 'Error al crear tarea';
        throw error;
      }
    },
    
    async updateTask(id: number, taskData: any) {
      try {
        const authStore = useAuthStore();
        const response = await $fetch<any>(`http://localhost:3000/tasks/${id}`, {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${authStore.token}`
          },
          body: taskData
        });
        
        const index = this.tasks.findIndex(task => task.id === id);
        if (index !== -1) {
          this.tasks[index] = response;
        }
        
        return response;
      } catch (error: any) {
        this.error = error.data?.message || 'Error al actualizar tarea';
        throw error;
      }
    },
    
    async deleteTask(id: number) {
      try {
        const authStore = useAuthStore();
        await $fetch(`http://localhost:3000/tasks/${id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${authStore.token}`
          }
        });
        
        this.tasks = this.tasks.filter(task => task.id !== id);
      } catch (error: any) {
        this.error = error.data?.message || 'Error al eliminar tarea';
        throw error;
      }
    },
    
    async toggleComplete(id: number) {
      try {
        const authStore = useAuthStore();
        const response = await $fetch<any>(`http://localhost:3000/tasks/${id}/complete`, {
          method: 'PATCH',
          headers: {
            'Authorization': `Bearer ${authStore.token}`
          }
        });
        
        const index = this.tasks.findIndex(task => task.id === id);
        if (index !== -1) {
          this.tasks[index] = response;
        }
        
        return response;
      } catch (error: any) {
        this.error = error.data?.message || 'Error al actualizar tarea';
        throw error;
      }
    },
    
    updateFilters(newFilters: any) {
      this.filters = { ...this.filters, ...newFilters };
    },
    
    clearFilters() {
      this.filters = {
        status: '',
        category: '', 
        search: '',
      };
    }
  }
});