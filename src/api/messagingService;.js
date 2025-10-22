// src/services/messagingService.js
import api from "./axiosConfig";

const messagingService = {
  // Lấy list conversations của user hiện tại
  getConversations: async () => {
    const res = await api.get("/api/messaging/conversations");
    return res; // Trả về ApiResponse với data: array Conversation
  },

  // Lấy chi tiết conversation theo ID
  getConversation: async (conversationId) => {
    const res = await api.get(`/api/messaging/conversations/${conversationId}`);
    return res; // Trả về ApiResponse với data: Conversation + messages
  },

  // Tạo conversation mới và gửi message đầu tiên (receiverId optional, auto admin nếu null)
  createConversation: async (receiverId, content) => {
    const res = await api.post("/api/messaging/conversations", { receiverId, content });
    return res; // Trả về ApiResponse với data: Conversation mới
  },

  // Gửi message vào conversation existing
  sendMessage: async (conversationId, receiverId, content) => {
    const res = await api.post(`/api/messaging/conversations/${conversationId}/messages`, { receiverId, content });
    return res; // Trả về ApiResponse với data: Message mới
  },

  // Mark message as read
  markAsRead: async (messageId) => {
    const res = await api.put(`/api/messaging/messages/${messageId}/read`);
    return res; // Trả về ApiResponse success message
  },
};

export default messagingService;