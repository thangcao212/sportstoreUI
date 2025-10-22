// src/pages/admin/AdminChatPage.jsx
import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Layout, List, Avatar, Input, Typography, Spin, message, Empty } from 'antd';
import { SendOutlined, UserOutlined } from '@ant-design/icons';
import { useAuth } from '../../hooks/useAuth';
import messagingService from '../../api/messagingService;';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

const { Content } = Layout;
const { Title } = Typography;

// 👈 Enhanced Message Bubble (Messenger style: Name for customer only)
const MessageBubble = React.memo(({ msg, isOwn, adminUserId, customerAvatar = 'https://xsgames.co/randomusers/avatar.php?g=pixel' }) => {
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
    borderRadius: isOwn ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
    boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
    wordWrap: 'break-word',
  };

  const timeStyle = {
    fontSize: '11px',
    color: '#999',
    marginTop: 4,
    alignSelf: isOwn ? 'flex-end' : 'flex-start',
  };

  const senderName = !isOwn ? (msg.sender.username || msg.sender.email || 'Customer') : null;

  return (
    <div style={bubbleStyle}>
      {!isOwn && (
        <div style={{ display: 'flex', alignItems: 'flex-end', marginBottom: 4 }}>
          <Avatar size={24} src={msg.sender.avatar || customerAvatar} style={{ marginRight: 8 }} />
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

const AdminChatPage = () => {
  const [conversations, setConversations] = useState([]);
  const [selectedConv, setSelectedConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [convLoading, setConvLoading] = useState(false);
  const { user, token, isAuthLoading } = useAuth();
  const stompClientRef = useRef(null);
  const subscriptionsRef = useRef(new Map()); // 👈 Map để sub tất cả convs real-time
  const messagesEndRef = useRef(null);
  const adminUserId = user?.id; // Admin ID sync

  // Scroll to bottom
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // Connect STOMP
  const connectStomp = useCallback(() => {
    if (!token) return null;
    const wsUrl = `${process.env.REACT_APP_API_URL || 'http://localhost:8081'}/ws`;
    const socket = new SockJS(wsUrl);
    const client = new Client({
      webSocketFactory: () => socket,
      connectHeaders: { Authorization: `Bearer ${token}` },
      debug: (str) => console.log('STOMP Debug:', str),
      reconnectDelay: 5000,
      onConnect: (frame) => {
        console.log('✅ STOMP Connected for Admin');
        stompClientRef.current = client;
        subscribeToAllConversations(); // 👈 Sub tất cả để list real-time
      },
      onStompError: (frame) => console.error('❌ STOMP Error:', frame),
    });
    client.activate();
    return client;
  }, [token]);

  // 👈 Sub tất cả convs để real-time: update detail & list (bubble up newest conv)
  const subscribeToAllConversations = useCallback(() => {
    if (!stompClientRef.current?.connected) return;
    unsubscribeAll(); // Clear old
    conversations.forEach((conv) => {
      console.log('📡 Admin subscribe to conv:', conv.id);
      const sub = stompClientRef.current.subscribe(`/topic/conversations/${conv.id}`, (msg) => {
        let newMsg;
        try {
          newMsg = JSON.parse(msg.body);
          console.log('📨 Admin received for conv', conv.id, ':', newMsg);
        } catch (e) {
          console.error('Parse error:', e);
          return;
        }
        if (!newMsg.sender || !newMsg.id) return;

        // Update selected nếu đang mở
        if (selectedConv?.id === conv.id) {
          setMessages((prev) => {
            if (prev.some(m => m.id === newMsg.id)) return prev;
            return [...prev, newMsg];
          });
        }

        // 👈 Update list: add msg & re-sort (newest conv lên đầu real-time)
        setConversations((prevConvs) => {
          const updatedConvs = prevConvs.map((c) => {
            if (c.id === conv.id) {
              const updatedConv = { ...c };
              updatedConv.messages = [...(updatedConv.messages || []), newMsg];
              updatedConv.messages.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)); // Asc cho detail
              return updatedConv;
            }
            return c;
          });
          // Re-sort desc theo last msg (newest on top, bubble up)
          return updatedConvs.sort((a, b) => {
            const aLast = a.messages?.[a.messages.length - 1]?.createdAt ? new Date(a.messages[a.messages.length - 1].createdAt) : new Date(0);
            const bLast = b.messages?.[b.messages.length - 1]?.createdAt ? new Date(b.messages[b.messages.length - 1].createdAt) : new Date(0);
            return bLast - aLast;
          });
        });

        // Auto mark read từ customer
        if (newMsg.sender.id !== adminUserId && !newMsg.isRead) {
          messagingService.markAsRead(newMsg.id).catch(console.error);
        }
      });
      subscriptionsRef.current.set(conv.id, sub);
    });
  }, [conversations, selectedConv?.id, adminUserId]);

  // Unsubscribe all
  const unsubscribeAll = useCallback(() => {
    subscriptionsRef.current.forEach((sub) => sub.unsubscribe());
    subscriptionsRef.current.clear();
  }, []);

  // Load conversations (sort desc newest on top)
  const loadConversations = useCallback(async () => {
    try {
      setLoading(true);
      const res = await messagingService.getConversations();
      const convList = res?.data || [];
      const adminConvs = convList.filter(conv => 
        (conv.author.id === adminUserId && conv.recipient.role === 'CUSTOMER') ||
        (conv.recipient.id === adminUserId && conv.author.role === 'CUSTOMER')
      );
      // Sort messages asc cho mỗi conv
      const processedConvs = adminConvs.map(conv => {
        if (conv.messages) {
          conv.messages.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        }
        return conv;
      });
      // Sort convs desc theo last msg (newest on top)
      const sortedConvs = processedConvs.sort((a, b) => {
        const aLast = a.messages?.length > 0 ? new Date(a.messages[a.messages.length - 1].createdAt) : new Date(0);
        const bLast = b.messages?.length > 0 ? new Date(b.messages[b.messages.length - 1].createdAt) : new Date(0);
        return bLast - aLast;
      });
      setConversations(sortedConvs);
      console.log('Loaded admin conversations:', sortedConvs.length);
    } catch (err) {
      console.error('Load convs error:', err);
      message.error('Không thể tải danh sách chat.');
    } finally {
      setLoading(false);
    }
  }, [adminUserId]);

  // Load selected conversation
  const loadConversation = useCallback(async (convId) => {
    try {
      setConvLoading(true);
      const res = await messagingService.getConversation(convId);
      const conv = res?.data;
      setSelectedConv(conv);
      // Sort messages asc
      const sortedMsgs = (conv?.messages || []).sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
      setMessages(sortedMsgs);
    } catch (err) {
      console.error('Load conv error:', err);
      message.error('Không thể tải chi tiết chat.');
    } finally {
      setConvLoading(false);
    }
  }, []);

  // Send message
  const sendMessage = useCallback(async () => {
    if (!input.trim() || !selectedConv?.id) return;
    try {
      const dto = { receiverId: null, content: input };
      if (stompClientRef.current?.connected) {
        stompClientRef.current.publish({ 
          destination: `/app/messages/${selectedConv.id}`, 
          body: JSON.stringify(dto) 
        });
        console.log('📤 Admin WS sent');
      } else {
        // Fallback REST + local update
        const res = await messagingService.sendMessage(selectedConv.id, null, input);
        if (res.data && res.data.id) {
          setMessages((prev) => [...prev, res.data]);
          // Update list convs real-time
          setConversations((prevConvs) => {
            const updated = prevConvs.map((c) => {
              if (c.id === selectedConv.id) {
                const updatedConv = { ...c };
                updatedConv.messages = [...(updatedConv.messages || []), res.data];
                updatedConv.messages.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
                return updatedConv;
              }
              return c;
            });
            return updated.sort((a, b) => {
              const aLast = a.messages?.length > 0 ? new Date(a.messages[a.messages.length - 1].createdAt) : new Date(0);
              const bLast = b.messages?.length > 0 ? new Date(b.messages[b.messages.length - 1].createdAt) : new Date(0);
              return bLast - aLast;
            });
          });
        }
      }
      setInput('');
    } catch (err) {
      console.error('Send error:', err);
      message.error('Gửi tin nhắn thất bại.');
    }
  }, [input, selectedConv?.id, stompClientRef.current?.connected]);

  // Effects
  useEffect(() => {
    if (!isAuthLoading && user?.role === 'ADMIN') {
      loadConversations();
      connectStomp();
    }
  }, [isAuthLoading, user?.role, loadConversations, connectStomp]);

  useEffect(() => {
    if (conversations.length > 0) {
      subscribeToAllConversations();
    }
  }, [conversations, subscribeToAllConversations]);

  useEffect(() => {
    if (selectedConv?.id) {
      loadConversation(selectedConv.id);
    }
  }, [selectedConv?.id, loadConversation]);

  useEffect(() => {
    return () => {
      unsubscribeAll();
      if (stompClientRef.current) stompClientRef.current.deactivate();
    };
  }, [unsubscribeAll]);

  const handleConvSelect = (conv) => {
    setSelectedConv(conv);
  };

  // 👈 Memoized conversations for List to avoid re-renders causing DOM issues
  const memoizedConversations = useMemo(() => conversations, [conversations]);

  if (loading || isAuthLoading) {
    return (
      <Content style={{ padding: 24, background: '#fff', minHeight: 360 }}>
        <Spin tip="Đang tải danh sách chat..." />
      </Content>
    );
  }

  return (
    <Layout style={{ height: '100vh' }}>
      {/* Danh sách conversations bên trái - real-time, newest on top */}
      <Layout.Sider width={300} style={{ background: '#fff', borderRight: '1px solid #f0f0f0' }}>
        <Title level={4} style={{ padding: '16px' }}>Danh sách chat</Title>
        <List
          dataSource={memoizedConversations} // 👈 Use memoized to stabilize
          loading={loading}
          renderItem={(conv) => {
            const otherUser = conv.author.id === adminUserId ? conv.recipient : conv.author;
            const lastMsg = conv.messages?.length > 0 ? conv.messages[conv.messages.length - 1] : null;
            // 👈 Format last msg preview như Messenger: customer "Tên: tin nhắn", admin chỉ "tin nhắn"
            const lastMsgPreview = lastMsg ? (
              lastMsg.sender.id === adminUserId 
                ? `${lastMsg.content?.substring(0, 50)}...` 
                : `${otherUser.username || otherUser.email}: ${lastMsg.content?.substring(0, 50)}...`
            ) : 'Chưa có tin nhắn';
            return (
              <List.Item
                key={conv.id} // 👈 Stable key
                style={{ cursor: 'pointer', borderBottom: '1px solid #f0f0f0' }}
                onClick={() => handleConvSelect(conv)}
                className={selectedConv?.id === conv.id ? 'ant-list-item-active' : ''}
              >
                <List.Item.Meta
                  avatar={<Avatar icon={<UserOutlined />} src={otherUser.avatar} />}
                  title={otherUser.username || otherUser.email}
                  description={
                    <div>
                      <span style={{ color: lastMsg ? (lastMsg.isRead ? '#999' : '#1890ff') : '#999' }}>
                        {lastMsgPreview}
                      </span>
                      <br />
                      <small style={{ color: '#999' }}>
                        {lastMsg ? new Date(lastMsg.createdAt).toLocaleString() : ''}
                      </small>
                    </div>
                  }
                />
              </List.Item>
            );
          }}
          locale={{ emptyText: <Empty description="Chưa có cuộc trò chuyện nào" /> }}
        />
      </Layout.Sider>

      {/* Chi tiết chat bên phải */}
      <Layout style={{ background: '#fafafa' }}>
        <Content style={{ padding: 0, overflow: 'hidden' }}>
          {convLoading ? (
            <div style={{ textAlign: 'center', padding: 50 }}>
              <Spin tip="Đang tải tin nhắn..." />
            </div>
          ) : selectedConv ? (
            <>
              <div style={{ 
                height: 'calc(100vh - 64px - 48px)',
                overflowY: 'auto', 
                padding: '16px',
                backgroundColor: '#fafafa',
                display: 'flex',
                flexDirection: 'column',
              }}>
                {messages.map((msg) => (
                  <MessageBubble
                    key={msg.id} // 👈 Stable key
                    msg={msg}
                    isOwn={msg.sender.id === adminUserId}
                    adminUserId={adminUserId}
                  />
                ))}
                <div ref={messagesEndRef} />
              </div>
              <div style={{ padding: '16px', borderTop: '1px solid #f0f0f0', background: '#fff' }}>
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Nhập tin nhắn..."
                  onPressEnter={sendMessage}
                  suffix={<SendOutlined onClick={sendMessage} style={{ color: '#1890ff', cursor: 'pointer' }} />}
                  style={{ borderRadius: 20 }}
                  disabled={convLoading}
                />
              </div>
            </>
          ) : (
            <div style={{ textAlign: 'center', padding: 50, color: '#999' }}>
              <Empty description="Chọn một cuộc trò chuyện để bắt đầu" />
            </div>
          )}
        </Content>
      </Layout>
    </Layout>
  );
};

export default AdminChatPage;