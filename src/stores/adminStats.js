import { defineStore } from 'pinia';
import axios from '../utils/axios';

export const useAdminStatsStore = defineStore('adminStats', {
  state: () => ({
    userCount: 0,
    branchCount: 0
  }),
  actions: {
    async fetchStats() {
      try {
        const [userRes, branchRes] = await Promise.all([
          axios.get('/admin/stats/users/count'),
          axios.get('/admin/stats/branches/count')
        ]);
        this.userCount = userRes.data.data.count;
        this.branchCount = branchRes.data.data.count;
      } catch (err) {
        console.error('Failed to load admin stats', err);
      }
    }
  }
});