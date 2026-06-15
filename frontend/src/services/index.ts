import api from '@/lib/api';

export const profileService = {
    async getMyProfile() {
        const res = await api.get('/profiles/me');
        return res.data;
    },
    async createProfile(data: any) {
        const res = await api.post('/profiles/', data);
        return res.data;
    },
    async updateProfile(data: any) {
        const res = await api.put('/profiles/me', data);
        return res.data;
    },
    async getUserProfile(userId: string) {
        const res = await api.get(`/profiles/${userId}`);
        return res.data;
    },
    async updateUser(data: any) {
        const res = await api.put('/users/me', data);
        return res.data;
    },
    async addSkill(data: { skill_name: string }) {
        const res = await api.post('/profiles/skills', data);
        return res.data;
    },
    async getMySkills() {
        const res = await api.get('/profiles/skills/me');
        return res.data;
    },
};

export const connectionService = {
    async getConnections() {
        const res = await api.get('/connections/');
        return res.data;
    },
    async getPending() {
        const res = await api.get('/connections/pending');
        return res.data;
    },
    async getMyConnections() {
        const res = await api.get('/connections/my');
        return res.data;
    },
    async requestById(targetUserId: string) {
        const res = await api.post(`/connections/request/${targetUserId}`);
        return res.data;
    },
    async sendRequest(userId: string) {
        const res = await api.post('/connections/', { connected_user_id: userId });
        return res.data;
    },
    async accept(connectionId: string) {
        const res = await api.post(`/connections/accept/${connectionId}`);
        return res.data;
    },
    async reject(connectionId: string) {
        const res = await api.post(`/connections/reject/${connectionId}`);
        return res.data;
    },
    async remove(connectionId: string) {
        await api.delete(`/connections/${connectionId}`);
    },
};

export const postService = {
    async getFeed(skip = 0, limit = 20) {
        const res = await api.get(`/posts/?skip=${skip}&limit=${limit}`);
        return res.data;
    },
    async createPost(data: { content: string; media_link?: string; media_type?: string }) {
        const res = await api.post('/posts/', data);
        return res.data;
    },
    async likePost(postId: string) {
        const res = await api.post(`/posts/${postId}/like`);
        return res.data;
    },
    async deletePost(postId: string) {
        await api.delete(`/posts/${postId}`);
    },
    async getUserPosts(userId: string) {
        const res = await api.get(`/posts/user/${userId}`);
        return res.data;
    },
    async getComments(postId: string) {
        const res = await api.get(`/posts/${postId}/comments`);
        return res.data;
    },
    async addComment(postId: string, content: string) {
        const res = await api.post(`/posts/${postId}/comments`, { content });
        return res.data;
    },
};

export const messageService = {
    async getConversations() {
        const res = await api.get('/messages/conversations');
        return res.data;
    },
    async getThread(partnerId: string) {
        const res = await api.get(`/messages/${partnerId}`);
        return res.data;
    },
    async send(receiverId: string, content: string) {
        const res = await api.post('/messages/send', { receiver_id: receiverId, content });
        return res.data;
    },
};

export const mediaService = {
    async upload(file: File): Promise<{ url: string; media_type: 'image' | 'video' }> {
        const form = new FormData();
        form.append('file', file);
        const res = await api.post('/media/upload', form, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return res.data;
    },
    async uploadPhoto(file: File): Promise<{ url: string }> {
        const form = new FormData();
        form.append('file', file);
        const res = await api.post('/media/upload-photo', form, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return res.data;
    },
    async uploadCertificate(file: File): Promise<{ url: string }> {
        const form = new FormData();
        form.append('file', file);
        const res = await api.post('/media/upload-certificate', form, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return res.data;
    },
};

// Keep backward-compat alias
export const mediaCertService = {
    uploadCertificate: mediaService.uploadCertificate,
};

export const analyticsService = {
    async getSummary() {
        const res = await api.get('/analytics/me/summary');
        return res.data;
    },
    async getViews() {
        const res = await api.get('/analytics/me/views');
        return res.data;
    },
    async recordView(userId: string) {
        await api.post(`/analytics/view/${userId}`);
    },
    async getPerformanceMetrics() {
        const res = await api.get('/analytics/me');
        return res.data;
    },
};

export const jobService = {
    async getJobs(params?: { sport?: string }) {
        const res = await api.get('/jobs/', { params });
        return res.data;
    },
    async createJob(data: any) {
        const res = await api.post('/jobs/', data);
        return res.data;
    },
    async applyToJob(jobId: string) {
        const res = await api.post(`/jobs/${jobId}/apply`);
        return res.data;
    },
    async getMyApplications() {
        const res = await api.get('/jobs/my-applications');
        return res.data;
    },
    async deleteJob(jobId: string) {
        await api.delete(`/jobs/${jobId}`);
    },
};

export const groupService = {
    async getGroups() {
        const res = await api.get('/groups/');
        return res.data;
    },
    async createGroup(data: any) {
        const res = await api.post('/groups/', data);
        return res.data;
    },
    async joinGroup(groupId: string): Promise<{ members_count: number; is_member: boolean }> {
        const res = await api.post(`/groups/${groupId}/join`);
        return res.data;
    },
    async leaveGroup(groupId: string): Promise<{ members_count: number; is_member: boolean }> {
        const res = await api.delete(`/groups/${groupId}/leave`);
        return res.data;
    },
    async getMembership(groupId: string): Promise<{ is_member: boolean; members_count: number }> {
        const res = await api.get(`/groups/${groupId}/membership`);
        return res.data;
    },
};

export const userService = {
    async getAllUsers(skip = 0, limit = 20) {
        const res = await api.get(`/users/?skip=${skip}&limit=${limit}`);
        return res.data;
    },
    async getUser(userId: string) {
        const res = await api.get(`/users/${userId}`);
        return res.data;
    },
};

export const searchService = {
    async search(q: string, page = 1) {
        const res = await api.get('/search/', { params: { q, page } });
        return res.data;
    },
};

export const achievementService = {
    async getMyAchievements() {
        const res = await api.get('/achievements/my');
        return res.data;
    },
    async create(data: { title: string; description?: string; certificate_url?: string }) {
        const res = await api.post('/achievements/', data);
        return res.data;
    },
    async remove(id: string) {
        await api.delete(`/achievements/${id}`);
    },
};

export const announcementService = {
    async getAnnouncements(params?: { sport?: string }) {
        const res = await api.get('/announcements/', { params });
        return res.data;
    },
    async getAnnouncement(id: string) {
        const res = await api.get(`/announcements/${id}`);
        return res.data;
    },
    async create(data: any) {
        const res = await api.post('/announcements/', data);
        return res.data;
    },
    async update(id: string, data: any) {
        const res = await api.put(`/announcements/${id}`, data);
        return res.data;
    },
    async remove(id: string) {
        await api.delete(`/announcements/${id}`);
    },
};

export const comparisonService = {
    async compareAthletes(user1Id: string, user2Id: string) {
        const res = await api.get(`/analytics/compare/${user1Id}/${user2Id}`);
        return res.data;
    },
};

export const talentService = {
    async getTalentAlerts(minPerformance = 70, limit = 50) {
        const res = await api.get('/scouts', {
            params: { min_index: minPerformance, limit }
        });
        return res.data;
    },
};
