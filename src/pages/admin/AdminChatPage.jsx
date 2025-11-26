// src/pages/admin/AdminChatPage.jsx
import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Layout, List, Avatar, Input, Typography, Spin, message, Empty, Divider } from 'antd';
import { SendOutlined, UserOutlined } from '@ant-design/icons';
import { useAuth } from '../../hooks/useAuth';
import messagingService from '../../api/messagingService;';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

const { Content } = Layout;
const { Title, Text } = Typography;

// 👈 Enhanced Message Bubble với date separator
const MessageBubble = React.memo(({ msg, isOwn, adminUserId, customerAvatar = 'https://xsgames.co/randomusers/avatar.php?g=pixel', showDate }) => {
  if (!msg || !msg.sender) return null;

  const bubbleStyle = {
    maxWidth: '70%',
    marginBottom: 8,
    display: 'flex',
    flexDirection: 'column',
    alignItems: isOwn ? 'flex-end' : 'flex-start',
    alignSelf: isOwn ? 'flex-end' : 'flex-start',
  };

  const contentStyle = {
    background: isOwn ? '#0084ff' : '#e4e6eb',
    color: isOwn ? 'white' : 'black',
    padding: '8px 12px',
    borderRadius: isOwn ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
    boxShadow: '0 1px 0.5px rgba(0,0,0,0.13)',
    wordWrap: 'break-word',
    lineHeight: 1.4,
  };

  const timeStyle = {
    fontSize: '11px',
    color: '#999',
    marginTop: 4,
    alignSelf: isOwn ? 'flex-end' : 'flex-start',
  };

  const dateSeparatorStyle = {
    textAlign: 'center',
    margin: '16px 0',
    color: '#65676b',
    fontSize: '12px',
    fontWeight: 500,
  };

  const senderName = !isOwn ? (msg.sender.username || msg.sender.email || 'Customer') : null;

  const formatMessageTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDateSeparator = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Hôm nay';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Hôm qua';
    } else {
      return date.toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
    }
  };

  return (
    <>
      {showDate && (
        <div style={dateSeparatorStyle}>
          {formatDateSeparator(msg.createdAt)}
        </div>
      )}
      <div style={bubbleStyle}>
        {!isOwn && (
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: 4 }}>
            <Avatar size={20} src={msg.sender.avatar || customerAvatar} style={{ marginRight: 6 }} />
            <span style={{ fontSize: '12px', color: '#65676b', fontWeight: 500 }}>{senderName}</span>
          </div>
        )}
        <div style={contentStyle}>{msg.content}</div>
        <div style={timeStyle}>
          {formatMessageTime(msg.createdAt)}
          {!isOwn && !msg.isRead && <span style={{ color: '#0084ff', marginLeft: 4 }}>•</span>}
        </div>
      </div>
    </>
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
  const subscriptionsRef = useRef(new Map());
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const adminUserId = user?.id;

  // Format date for conversation list
  const formatConversationTime = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      return 'Hôm nay';
    } else if (diffDays === 2) {
      return 'Hôm qua';
    } else if (diffDays <= 7) {
      return `${diffDays - 1} ngày trước`;
    } else {
      return date.toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
    }
  };

  // Scroll to bottom
  const scrollToBottom = useCallback(() => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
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
        subscribeToAllConversations();
      },
      onStompError: (frame) => console.error('❌ STOMP Error:', frame),
    });
    client.activate();
    return client;
  }, [token]);

  const subscribeToAllConversations = useCallback(() => {
    if (!stompClientRef.current?.connected) return;
    unsubscribeAll();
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

        if (selectedConv?.id === conv.id) {
          setMessages((prev) => {
            if (prev.some(m => m.id === newMsg.id)) return prev;
            return [...prev, newMsg];
          });
        }

        setConversations((prevConvs) => {
          const updatedConvs = prevConvs.map((c) => {
            if (c.id === conv.id) {
              const updatedConv = { ...c };
              updatedConv.messages = [...(updatedConv.messages || []), newMsg];
              updatedConv.messages.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
              return updatedConv;
            }
            return c;
          });
          return updatedConvs.sort((a, b) => {
            const aLast = a.messages?.[a.messages.length - 1]?.createdAt ? new Date(a.messages[a.messages.length - 1].createdAt) : new Date(0);
            const bLast = b.messages?.[b.messages.length - 1]?.createdAt ? new Date(b.messages[b.messages.length - 1].createdAt) : new Date(0);
            return bLast - aLast;
          });
        });

        if (newMsg.sender.id !== adminUserId && !newMsg.isRead) {
          messagingService.markAsRead(newMsg.id).catch(console.error);
        }
      });
      subscriptionsRef.current.set(conv.id, sub);
    });
  }, [conversations, selectedConv?.id, adminUserId]);

  const unsubscribeAll = useCallback(() => {
    subscriptionsRef.current.forEach((sub) => sub.unsubscribe());
    subscriptionsRef.current.clear();
  }, []);

  const loadConversations = useCallback(async () => {
    try {
      setLoading(true);
      const res = await messagingService.getConversations();
      const convList = res?.data || [];
      const adminConvs = convList.filter(conv => 
        (conv.author.id === adminUserId && conv.recipient.role === 'CUSTOMER') ||
        (conv.recipient.id === adminUserId && conv.author.role === 'CUSTOMER')
      );
      const processedConvs = adminConvs.map(conv => {
        if (conv.messages) {
          conv.messages.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        }
        return conv;
      });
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

  const loadConversation = useCallback(async (convId) => {
    try {
      setConvLoading(true);
      const res = await messagingService.getConversation(convId);
      const conv = res?.data;
      setSelectedConv(conv);
      const sortedMsgs = (conv?.messages || []).sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
      setMessages(sortedMsgs);
    } catch (err) {
      console.error('Load conv error:', err);
      message.error('Không thể tải chi tiết chat.');
    } finally {
      setConvLoading(false);
    }
  }, []);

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
        const res = await messagingService.sendMessage(selectedConv.id, null, input);
        if (res.data && res.data.id) {
          setMessages((prev) => [...prev, res.data]);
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

  // Helper function to group messages by date
  const groupMessagesByDate = useMemo(() => {
    const grouped = [];
    let currentDate = '';

    messages.forEach((msg, index) => {
      const msgDate = new Date(msg.createdAt).toDateString();
      
      if (msgDate !== currentDate) {
        currentDate = msgDate;
        grouped.push({ ...msg, showDate: true });
      } else {
        grouped.push({ ...msg, showDate: false });
      }
    });

    return grouped;
  }, [messages]);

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

  const memoizedConversations = useMemo(() => conversations, [conversations]);

  if (loading || isAuthLoading) {
    return (
      <Content style={{ padding: 24, background: '#fff', minHeight: 360 }}>
        <Spin tip="Đang tải danh sách chat..." />
      </Content>
    );
  }

  return (
    <Layout style={{ height: '100vh', overflow: 'hidden' }}>
      {/* Danh sách conversations bên trái - Fixed layout */}
      <Layout.Sider 
        width={320} 
        style={{ 
          background: '#fff', 
          borderRight: '1px solid #e0e0e0',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        <div style={{ 
          padding: '16px', 
          borderBottom: '1px solid #e0e0e0',
          background: '#fff',
          flexShrink: 0
        }}>
          <Title level={4} style={{ margin: 0, color: '#1c1e21' }}>Tin nhắn</Title>
        </div>
        <div style={{ flex: 1, overflow: 'hidden' }}>
          <List
            dataSource={memoizedConversations}
            loading={loading}
            style={{ height: '100%', overflow: 'auto' }}
            renderItem={(conv) => {
              const otherUser = conv.author.id === adminUserId ? conv.recipient : conv.author;
              const lastMsg = conv.messages?.length > 0 ? conv.messages[conv.messages.length - 1] : null;
              const lastMsgPreview = lastMsg ? (
                lastMsg.sender.id === adminUserId 
                  ? `Bạn: ${lastMsg.content?.substring(0, 30)}${lastMsg.content?.length > 30 ? '...' : ''}` 
                  : `${lastMsg.content?.substring(0, 30)}${lastMsg.content?.length > 30 ? '...' : ''}`
              ) : 'Bắt đầu trò chuyện';
              
              const isActive = selectedConv?.id === conv.id;
              
              return (
                <List.Item
                  key={conv.id}
                  style={{ 
                    cursor: 'pointer', 
                    borderBottom: '1px solid #f0f0f0',
                    padding: '12px 16px',
                    background: isActive ? '#f0f2f5' : '#fff',
                    borderLeft: isActive ? '3px solid #0084ff' : '3px solid transparent',
                  }}
                  onClick={() => handleConvSelect(conv)}
                >
                  <List.Item.Meta
                    avatar={
                      <Avatar 
                        size={48} 
                        icon={<UserOutlined />} 
                        src={otherUser.avatar}
                        style={{ border: isActive ? '2px solid #0084ff' : '2px solid transparent' }}
                      />
                    }
                    title={
                      <Text strong style={{ color: isActive ? '#0084ff' : '#1c1e21' }}>
                        {otherUser.username || otherUser.email}
                      </Text>
                    }
                    description={
                      <div>
                        <Text 
                          style={{ 
                            color: lastMsg ? (lastMsg.isRead ? '#65676b' : '#0084ff') : '#65676b',
                            fontSize: '13px'
                          }}
                        >
                          {lastMsgPreview}
                        </Text>
                        <br />
                        {lastMsg && (
                          <small style={{ color: '#8a8d91', fontSize: '11px' }}>
                            {formatConversationTime(lastMsg.createdAt)}
                          </small>
                        )}
                      </div>
                    }
                  />
                </List.Item>
              );
            }}
            locale={{ emptyText: <Empty description="Chưa có cuộc trò chuyện nào" /> }}
          />
        </div>
      </Layout.Sider>

      {/* Chi tiết chat bên phải - Messenger/Zalo style */}
      <Layout style={{ background: '#f0f2f5', overflow: 'hidden' }}>
        <Content style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          {convLoading ? (
            <div style={{ textAlign: 'center', padding: 50, flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Spin tip="Đang tải tin nhắn..." />
            </div>
          ) : selectedConv ? (
            <>
              {/* Header */}
              <div style={{ 
                padding: '12px 16px', 
                borderBottom: '1px solid #e0e0e0', 
                background: '#fff',
                flexShrink: 0
              }}>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <Avatar 
                    size={40} 
                    icon={<UserOutlined />} 
                    src={selectedConv.author.id === adminUserId ? selectedConv.recipient.avatar : selectedConv.author.avatar}
                  />
                  <div style={{ marginLeft: 12 }}>
                    <Text strong style={{ fontSize: '16px' }}>
                      {selectedConv.author.id === adminUserId ? selectedConv.recipient.username || selectedConv.recipient.email : selectedConv.author.username || selectedConv.author.email}
                    </Text>
                    {/* Đã bỏ chữ "Đang hoạt động" */}
                  </div>
                </div>
              </div>

              {/* Messages Area */}
              <div 
                ref={messagesContainerRef}
                style={{ 
                  flex: 1,
                  overflowY: 'auto',
                  padding: '16px',
                  background: '#f0f2f5',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                {groupMessagesByDate.map((msg, index) => (
                  <MessageBubble
                    key={msg.id}
                    msg={msg}
                    isOwn={msg.sender.id === adminUserId}
                    adminUserId={adminUserId}
                    showDate={msg.showDate}
                  />
                ))}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Area */}
              <div style={{ 
                padding: '16px', 
                borderTop: '1px solid #e0e0e0', 
                background: '#fff',
                flexShrink: 0
              }}>
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Nhập tin nhắn..."
                  onPressEnter={sendMessage}
                  suffix={
                    <SendOutlined 
                      onClick={sendMessage} 
                      style={{ 
                        color: input.trim() ? '#0084ff' : '#c4c4c4', 
                        cursor: input.trim() ? 'pointer' : 'not-allowed',
                        fontSize: '16px'
                      }} 
                    />
                  }
                  style={{ 
                    borderRadius: '20px',
                    padding: '8px 16px',
                    fontSize: '14px'
                  }}
                  disabled={convLoading}
                />
              </div>
            </>
          ) : (
            <div style={{ 
              textAlign: 'center', 
              padding: 50, 
              color: '#999', 
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Empty 
                description="Chọn một cuộc trò chuyện để bắt đầu"
                imageStyle={{ height: 80 }}
              />
            </div>
          )}
        </Content>
      </Layout>

      {/* Custom CSS */}
      <style jsx>{`
        .ant-list-item-active {
          background-color: #f0f2f5 !important;
        }
        
        /* Custom scrollbar */
        ::-webkit-scrollbar {
          width: 6px;
        }
        
        ::-webkit-scrollbar-track {
          background: #f1f1f1;
        }
        
        ::-webkit-scrollbar-thumb {
          background: #c1c1c1;
          border-radius: 3px;
        }
        
        ::-webkit-scrollbar-thumb:hover {
          background: #a8a8a8;
        }
      `}</style>
    </Layout>
  );
};

export default AdminChatPage;