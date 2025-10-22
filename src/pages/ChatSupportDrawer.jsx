import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Drawer, Input, Spin, message, Avatar } from 'antd';
import { SendOutlined } from '@ant-design/icons';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import messagingService from '../api/messagingService;';
import userService from '../api/userService';
import { useAuth } from '../hooks/useAuth';

const { Text } = Input; // 👈 For timestamp text (unused for now, but kept)

// 👈 Enhanced Message Bubble Component (Zalo/Messenger style)
const MessageBubble = React.memo(({ msg, userId, isOwn, adminAvatar = 'https://xsgames.co/randomusers/avatar.php?g=pixel' }) => {
  if (!msg || !msg.sender) return null;

  const bubbleStyle = {
    maxWidth: '70%',
    marginBottom: 12,
    display: 'flex',
    flexDirection: 'column',
    alignItems: isOwn ? 'flex-end' : 'flex-start',
  };

  const contentStyle = {
    background: isOwn ? '#1890ff' : '#f0f0f0',
    color: isOwn ? 'white' : 'black',
    padding: '10px 14px',
    borderRadius: isOwn ? '18px 18px 4px 18px' : '18px 18px 18px 4px', // 👈 Rounded like Messenger
    boxShadow: '0 1px 2px rgba(0,0,0,0.1)', // 👈 Shadow for depth
    wordWrap: 'break-word',
  };

  const timeStyle = {
    fontSize: '11px',
    color: '#999',
    marginTop: 4,
    alignSelf: isOwn ? 'flex-end' : 'flex-start',
  };

  const senderName = !isOwn ? (msg.sender.username || 'Admin') : null;

  return (
    <div style={bubbleStyle}>
      {!isOwn && (
        <div style={{ display: 'flex', alignItems: 'flex-end', marginBottom: 4 }}>
          <Avatar size={24} src={msg.sender.avatar || adminAvatar} style={{ marginRight: 8 }} />
          <span style={{ fontSize: '12px', color: '#666', fontWeight: 500 }}>{senderName}</span>
        </div>
      )}
      <div style={contentStyle}>{msg.content}</div>
      <div style={timeStyle}>
        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        {!isOwn && !msg.isRead && <span style={{ color: '#1890ff', marginLeft: 6 }}> • Chưa đọc</span>}
      </div>
    </div>
  );
});

const ChatSupportDrawer = ({ visible, onClose }) => {
  const [messages, setMessages] = useState([]);
  const [convId, setConvId] = useState(null);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState(null); // ✅ NEW: State để lưu userId (fix async issue)
  const { user, token: contextToken, isAuthLoading } = useAuth();
  const stompClientRef = useRef(null);
  const inputRef = useRef(null);
  const subscribeRef = useRef(null);
  const messagesEndRef = useRef(null); // 👈 NEW: Ref to scroll to bottom
  const fetchedProfile = useRef(false);

  const getToken = useCallback(() => contextToken || localStorage.getItem('authToken'), [contextToken]);

  // ✅ UPDATED: getUserId giờ set state nếu cần
  const getUserId = useCallback(async () => {
    if (userId) return userId; // Ưu tiên state
    if (user?.id) {
      setUserId(user.id);
      return user.id;
    }
    const storedUser = localStorage.getItem('authUser');
    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        if (parsed.id) {
          setUserId(parsed.id);
          return parsed.id;
        }
      } catch (e) {
        console.error('Parse stored user fail:', e);
      }
    }
    if (!fetchedProfile.current && getToken()) {
      fetchedProfile.current = true;
      console.log('🔄 No userId, fetching profile...');
      try {
        const profileRes = await userService.getProfile();
        const fullUser = profileRes.data;
        if (fullUser.id) {
          localStorage.setItem('authUser', JSON.stringify(fullUser));
          setUserId(fullUser.id); // ✅ Set state
          console.log('✅ Profile fetched, userId:', fullUser.id);
          return fullUser.id;
        }
      } catch (e) {
        console.error('Fetch profile fail:', e);
      }
    }
    return null;
  }, [userId, user?.id, getToken]);

  // 👈 NEW: Auto-scroll to bottom on new message
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // Connect STOMP (giữ nguyên)
  const connectStomp = useCallback(() => {
    const currentToken = getToken();
    if (!currentToken) {
      message.warning('Đăng nhập lại để chat real-time');
      return null;
    }
    const wsUrl = `${process.env.REACT_APP_API_URL || 'http://localhost:8081'}/ws`;
    console.log('🔌 Connect WS:', wsUrl);
    const socket = new SockJS(wsUrl);
    const client = new Client({
      webSocketFactory: () => socket,
      connectHeaders: { Authorization: `Bearer ${currentToken}` },
      debug: (str) => console.log('STOMP Debug:', str),
      reconnectDelay: 5000,
      onConnect: (frame) => {
        console.log('✅ STOMP Connected');
        stompClientRef.current = client;
        if (convId) subscribeToConversation(convId);
      },
      onStompError: (frame) => console.error('❌ STOMP Error:', frame),
    });
    client.activate();
    return client;
  }, [getToken, convId]);

  // Subscribe (updated để dùng userId state) - Giống Admin: add to end, no dups, mark read
  const subscribeToConversation = useCallback((convId) => {
    if (!stompClientRef.current?.connected || subscribeRef.current) return;
    console.log('📡 Subscribe to conv:', convId);
    subscribeRef.current = stompClientRef.current.subscribe(`/topic/conversations/${convId}`, (msg) => {
      let newMsg;
      try {
        newMsg = JSON.parse(msg.body);
        console.log('📨 Received raw:', newMsg);
      } catch (e) {
        console.error('Parse error:', e);
        return;
      }
      if (!newMsg.sender || !newMsg.id) return;

      setMessages((prev) => {
        if (prev.some(m => m.id === newMsg.id)) {
          console.log('🔄 Dup skipped: ID', newMsg.id);
          return prev;
        }
        console.log('➕ Add new msg ID:', newMsg.id);
        return [...prev, newMsg]; // 👈 Add to end (newest bottom, like Admin detail)
      });

      // ✅ Use state userId (non-async)
      if (newMsg.sender.id !== userId && !newMsg.isRead) {
        messagingService.markAsRead(newMsg.id).catch(console.error);
      }
    });
  }, [userId]); // ✅ Dep: userId thay vì getUserId

  // Load chat (updated để await getUserId và set state) - Giống Admin: sort messages asc
  const loadChat = useCallback(async () => {
    try {
      console.log('🚀 Load chat');
      setLoading(true);
      const res = await messagingService.getConversations();
      const adminConv = res.data.find(conv => conv.recipient?.role === 'ADMIN' || conv.author?.role === 'ADMIN');
      let newConvId, newMessages;
      if (adminConv) {
        const convRes = await messagingService.getConversation(adminConv.id);
        newConvId = adminConv.id;
        // 👈 Sort messages asc (oldest first, like Admin detail)
        newMessages = (convRes.data.messages || []).filter(msg => msg?.sender).sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
      } else {
        const createRes = await messagingService.createConversation(null, 'Xin chào admin, tôi cần hỗ trợ!');
        newConvId = createRes.data.id;
        newMessages = (createRes.data.messages || []).filter(msg => msg?.sender).sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
      }
      setConvId(newConvId);
      setMessages(newMessages);
      connectStomp();
      const uid = await getUserId(); // Await và set state đã handle trong getUserId
      console.log('💬 Loaded convId:', newConvId, 'msgs:', newMessages.length, 'userId:', uid);
    } catch (error) {
      console.error('Load error:', error);
      message.error('Lỗi tải chat');
    } finally {
      setLoading(false);
    }
  }, [connectStomp, getUserId]);

  // Effects (giữ nguyên)
  useEffect(() => {
    if (visible && !isAuthLoading) loadChat();
    else if (!visible) {
      setConvId(null);
      setMessages([]);
      setInput('');
      setUserId(null); // ✅ Reset userId
      if (subscribeRef.current) subscribeRef.current.unsubscribe();
      if (stompClientRef.current) stompClientRef.current.deactivate();
      fetchedProfile.current = false;
    }
  }, [visible, isAuthLoading, loadChat]);

  useEffect(() => {
    if (convId && stompClientRef.current?.connected) subscribeToConversation(convId);
  }, [convId, subscribeToConversation]);

  // Send (updated deps và dùng userId state) - Giống Admin: publish STOMP, fallback REST + local add/sort
  const sendMessage = useCallback(async () => {
    // ✅ Use state userId (non-async)
    console.log('📤 Send attempt - input:', input.trim(), 'convId:', convId, 'userId:', userId);
    if (!input.trim()) return;
    if (!convId) return;
    if (!userId) {
      message.warning('Đăng nhập lại');
      return;
    }
    console.log('📤 Conditions OK - sending...');
    const dto = { receiverId: null, content: input };
    if (stompClientRef.current?.connected) {
      stompClientRef.current.publish({ destination: `/app/messages/${convId}`, body: JSON.stringify(dto) });
      console.log('📤 WS publish sent');
    } else {
      messagingService.sendMessage(convId, null, input)
        .then((res) => {
          console.log('📤 REST OK');
          if (res.data && res.data.id && !messages.some(m => m.id === res.data.id)) {
            // 👈 Add & sort asc (like Admin fallback)
            setMessages((prev) => {
              const updated = [...prev, res.data].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
              return updated;
            });
          }
        })
        .catch((e) => message.error('Lỗi gửi'));
    }
    setInput('');
    inputRef.current?.focus();
  }, [input, convId, userId, messages]); // ✅ Fixed deps: userId thay vì getUserId, và messages thay vì messages.length

  const filteredMessages = useMemo(() => messages.filter(msg => msg?.sender && msg.id), [messages]);

  if (!visible) return null;
  if (!user && !isAuthLoading && !userId) return <Drawer title="Chat" open closable onClose={onClose}><div>Đăng nhập để chat.</div></Drawer>; // ✅ Updated check

  return (
    <Drawer title="Chat Hỗ Trợ" placement="right" width={400} open={visible} onClose={onClose} closable footer={
      <div style={{ display: 'flex', padding: '8px 16px', borderTop: '1px solid #f0f0f0' }}>
        <Input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onPressEnter={sendMessage}
          placeholder="Nhập tin nhắn hỗ trợ..."
          suffix={<SendOutlined onClick={sendMessage} style={{ color: '#1890ff', cursor: 'pointer' }} />}
          style={{ flex: 1, borderRadius: 20, border: '1px solid #d9d9d9' }}
          disabled={loading}
        />
      </div>
    }>
      <Spin spinning={loading}>
        <div style={{ height: '100%', overflowY: 'auto', padding: '16px', backgroundColor: '#fafafa' }}>
          {filteredMessages.map((msg) => (
            <MessageBubble
              key={msg.id}
              msg={msg}
              userId={userId} // ✅ Pass state value (sync)
              isOwn={msg.sender.id === userId} // ✅ Compare với state (sync, no async issue)
            />
          ))}
          <div ref={messagesEndRef} /> {/* 👈 Anchor for scroll to bottom */}
        </div>
      </Spin>
    </Drawer>
  );
};

export default ChatSupportDrawer;