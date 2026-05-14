import React, { useState, useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useSelector } from 'react-redux';
import { Send, X, MoreVertical, MessageSquare, Phone } from 'lucide-react';
import { AdminPrescription } from '../../store/api/adminPrescriptionApi';
import { formatDistanceToNow } from 'date-fns';

const QUICK_REPLIES = [
  "Prescription is unclear, please resend",
  "Approved! Medicines ready to order",
  "Need front and back of prescription",
  "Please contact us at +91 1800-XXXX",
  "Your prescription expires in 30 days"
];

interface ChatPanelProps {
  prescription: AdminPrescription;
  onClose?: () => void;
}

export const PrescriptionChatPanel = ({ prescription, onClose }: ChatPanelProps) => {
  const token = useSelector((state: any) => state.auth?.token);
  const myId = useSelector((state: any) => state.auth?.user?._id || state.auth?.user?.id);

  const [socket, setSocket] = useState<Socket | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  useEffect(() => {
    if (!token) return;
    let newSocket: Socket;

    const initChat = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/v1'}/prescriptions/${prescription._id}/chat`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const json = await res.json();
        if (json.success) setMessages(json.data.reverse()); // REST returns newest first, reverse for desktop chat view
      } catch (err) {
        console.error('Failed to load chat history', err);
      } finally {
        setIsLoading(false);
      }

      newSocket = io(import.meta.env.VITE_API_URL?.replace('/v1', '') || 'http://localhost:5000', {
        auth: { token },
        transports: ['websocket'],
        reconnection: true,
        reconnectionAttempts: 10,
        reconnectionDelay: 1000,
      });
      setSocket(newSocket);

      newSocket.on('connect', () => {
        newSocket.emit('subscribe:prescription', { prescriptionId: prescription._id });
      });

      newSocket.on('prescription:newMessage', (msg: any) => {
        setMessages((prev) => [...prev, msg]);
        if (msg.sender?._id !== myId) {
          newSocket.emit('prescription:read', { prescriptionId: prescription._id, messageIds: [msg._id] });
        }
      });

      newSocket.on('prescription:userTyping', (data: any) => {
        if (data.userId !== myId) setIsTyping(data.isTyping);
      });

      newSocket.on('prescription:messagesRead', (data: any) => {
        if (data.readByUserId !== myId) {
          setMessages((prev) => 
            prev.map(m => (!m.isRead && m.sender?._id === myId) ? { ...m, isRead: true } : m)
          );
        }
      });
    };

    initChat();

    return () => {
      if (newSocket) newSocket.disconnect();
    };
  }, [prescription._id, token, myId]);

  const handleSend = (text: string = inputText) => {
    if (!text.trim() || !socket) return;
    socket.emit('prescription:message', {
      prescriptionId: prescription._id,
      content: text.trim(),
      messageType: 'text'
    });
    setInputText('');
    socket.emit('prescription:typing', { prescriptionId: prescription._id, isTyping: false });
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
  };

  const handleTyping = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputText(e.target.value);
    if (!socket) return;
    socket.emit('prescription:typing', { prescriptionId: prescription._id, isTyping: true });
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('prescription:typing', { prescriptionId: prescription._id, isTyping: false });
    }, 1500);
  };

  return (
    <div className="flex flex-col h-full bg-base-100 border-l border-base-200">
      
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-base-200 bg-base-100 shrink-0">
        <div className="flex items-center gap-3">
          <div className="avatar placeholder online relative">
            <div className="bg-primary text-primary-content rounded-full w-10">
              <span className="text-xs uppercase">{prescription.patientName?.substring(0,2) || 'PT'}</span>
            </div>
            <span className="absolute bottom-0 right-0 w-3 h-3 bg-success border-2 border-base-100 rounded-full"></span>
          </div>
          <div>
            <h3 className="font-bold text-sm leading-none">{prescription.patientName || 'Patient'}</h3>
            <span className="text-xs text-success font-semibold">Online</span>
          </div>
        </div>
        <div className="flex gap-2">
          {onClose && (
            <button onClick={onClose} className="btn btn-ghost btn-sm btn-circle">
              <X size={18} />
            </button>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 bg-base-200/30">
        {isLoading ? (
          <div className="flex justify-center items-center h-full">
            <span className="loading loading-spinner text-primary"></span>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            
            <div className="text-center text-xs text-base-content/50 my-2">
              Chat started for Prescription #{prescription._id.slice(-6).toUpperCase()}
            </div>

            {messages.map((m) => {
              const isAdmin = m.senderRole === 'admin' || m.sender?._id === myId;
              return (
                <div key={m._id} className={`chat ${isAdmin ? 'chat-end' : 'chat-start'}`}>
                  <div className="chat-image avatar">
                    <div className="w-8 rounded-full bg-neutral text-neutral-content flex items-center justify-center">
                      <span className="text-[10px] uppercase">
                        {isAdmin ? 'RX' : (m.sender?.name?.substring(0,2) || 'PT')}
                      </span>
                    </div>
                  </div>
                  <div className="chat-header text-xs opacity-50 mb-1">
                    {isAdmin ? 'You' : m.sender?.name}
                    <time className="text-xs opacity-50 ml-1">
                      {formatDistanceToNow(new Date(m.createdAt), { addSuffix: true })}
                    </time>
                  </div>
                  <div className={`chat-bubble text-sm ${isAdmin ? 'chat-bubble-primary' : 'chat-bubble-base-100 shadow-sm border border-base-200 text-base-content'}`}>
                    {m.content}
                  </div>
                  {isAdmin && (
                    <div className="chat-footer opacity-50 text-[10px] mt-1 flex items-center gap-1">
                      {m.isRead ? <span className="text-info">Read ✓✓</span> : <span>Delivered ✓</span>}
                    </div>
                  )}
                </div>
              );
            })}
            
            {isTyping && (
              <div className="chat chat-start">
                <div className="chat-image avatar">
                  <div className="w-8 rounded-full bg-neutral text-neutral-content flex items-center justify-center">
                    <span className="text-[10px]">PT</span>
                  </div>
                </div>
                <div className="chat-bubble chat-bubble-base-100 shadow-sm border border-base-200">
                  <span className="loading loading-dots loading-sm text-base-content/50"></span>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Quick Replies */}
      <div className="p-2 border-t border-base-200 bg-base-100 shrink-0 overflow-x-auto whitespace-nowrap scrollbar-hide flex gap-2">
        {QUICK_REPLIES.map((reply, idx) => (
          <button 
            key={idx} 
            onClick={() => handleSend(reply)}
            className="badge badge-outline hover:bg-base-200 cursor-pointer text-xs p-3 font-semibold"
          >
            {reply}
          </button>
        ))}
      </div>

      {/* Input */}
      <div className="p-4 bg-base-100 border-t border-base-200 shrink-0">
        <div className="join w-full">
          <input 
            type="text" 
            className="input input-bordered join-item w-full bg-base-200/50 focus:bg-base-100" 
            placeholder="Type a message..." 
            value={inputText}
            onChange={handleTyping}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          />
          <button 
            className="btn btn-primary join-item"
            disabled={!inputText.trim()}
            onClick={() => handleSend()}
          >
            <Send size={18} />
          </button>
        </div>
      </div>
      
    </div>
  );
};
