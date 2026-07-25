'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase } from '@/app/lib/supabase';

export default function MessagesPage() {
  const [orgName, setOrgName] = useState('Church Assembly Rep');
  const [toastMessage, setToastMessage] = useState(null);
  const [isMounted, setIsMounted] = useState(false);
  const [newMessage, setNewMessage] = useState('');

  // Start empty to prevent server/client hydration mismatches
  const [conversations, setConversations] = useState([]);
  const [activeChatId, setActiveChatId] = useState(1);

  useEffect(() => {
    setIsMounted(true);

    const saved = localStorage.getItem('churchmerce_messages');
    if (saved) {
      setConversations(JSON.parse(saved));
    } else {
      setConversations([
        {
          id: 1,
          itemTitle: 'Yamaha M7CL 48-Channel Digital Mixing Console',
          partnerOrg: 'Living Word Mission (District 7)',
          lastMessage: 'Can we schedule pickup for Tuesday morning?',
          timestamp: '10:45 AM',
          messages: [
            { sender: 'Living Word Mission (District 7)', text: 'Hello, is the 48-channel mixer still available for transfer?', time: 'Yesterday' },
            { sender: 'You', text: 'Yes, it is fully functional. All 48 channels tested and verified.', time: 'Yesterday' },
            { sender: 'Living Word Mission (District 7)', text: 'Can we schedule pickup for Tuesday morning?', time: '10:45 AM' }
          ]
        },
        {
          id: 2,
          itemTitle: 'Wireless Handheld Microphone Set',
          partnerOrg: 'Grace Assembly Chapel',
          lastMessage: 'Thank you for approving the transfer request!',
          timestamp: '2 days ago',
          messages: [
            { sender: 'Grace Assembly Chapel', text: 'Thank you for approving the transfer request!', time: '2 days ago' }
          ]
        }
      ]);
    }

    async function getProfile() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user && user.user_metadata?.org_name) {
        setOrgName(user.user_metadata.org_name);
      }
    }
    getProfile();
  }, []);

  useEffect(() => {
    if (isMounted) {
      localStorage.setItem('churchmerce_messages', JSON.stringify(conversations));
    }
  }, [conversations, isMounted]);

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    const updated = conversations.map(conv => {
      if (conv.id === activeChatId) {
        const updatedMessages = [
          ...conv.messages,
          { sender: 'You', text: newMessage, time: 'Just now' }
        ];
        return {
          ...conv,
          lastMessage: newMessage,
          timestamp: 'Just now',
          messages: updatedMessages
        };
      }
      return conv;
    });

    setConversations(updated);
    setNewMessage('');
    triggerToast('Message sent successfully.');
  };

  const activeChat = conversations.find(c => c.id === activeChatId) || conversations[0];

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 flex flex-col">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 right-6 z-50 bg-gray-900 text-white px-5 py-3 rounded-2xl shadow-xl text-xs font-semibold flex items-center gap-3 animate-bounce">
          <span className="w-2 h-2 rounded-full bg-indigo-400"></span>
          {toastMessage}
        </div>
      )}

      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-8 py-4 flex justify-between items-center sticky top-0 z-30">
        <div className="flex items-center gap-4">
          <Link href="/store" className="text-xl font-black tracking-wider text-indigo-600">
            CHURCH<span className="text-gray-900">MERCE</span>
          </Link>
          <span className="bg-indigo-50 text-indigo-600 text-xs font-bold px-3 py-1 rounded-full border border-indigo-100">
            Negotiation & Chat Portal: {orgName}
          </span>
        </div>
        
        <div className="flex items-center gap-3">
          <Link href="/dashboard" className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold rounded-xl transition-colors">
            ← Back to Dashboard
          </Link>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-8 py-10 flex-1 w-full flex flex-col">
        <div className="mb-6">
          <h1 className="text-2xl font-black text-gray-900">Assembly Negotiations & Chats</h1>
          <p className="text-xs text-gray-500 mt-1">Direct communication channel between buyers and vendors for asset transfer logistics.</p>
        </div>

        <div className="bg-white rounded-3xl border border-gray-200 shadow-xs grid grid-cols-1 md:grid-cols-3 overflow-hidden flex-1 min-h-[550px]">
          {/* Conversation List Sidebar */}
          <div className="border-r border-gray-100 flex flex-col">
            <div className="p-4 border-b border-gray-100 bg-gray-50/50">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Active Conversations</span>
            </div>
            <div className="divide-y divide-gray-100 overflow-y-auto flex-1">
              {isMounted && conversations.map(conv => (
                <button
                  key={conv.id}
                  onClick={() => setActiveChatId(conv.id)}
                  className={`w-full text-left p-4 transition-colors cursor-pointer flex flex-col gap-1 ${
                    activeChatId === conv.id ? 'bg-indigo-50/60 border-l-4 border-indigo-600' : 'hover:bg-gray-50'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-gray-900 truncate">{conv.partnerOrg}</span>
                    <span className="text-[10px] text-gray-400">{conv.timestamp}</span>
                  </div>
                  <span className="text-[11px] font-semibold text-indigo-600 truncate">{conv.itemTitle}</span>
                  <p className="text-xs text-gray-500 truncate">{conv.lastMessage}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Active Chat Window */}
          <div className="md:col-span-2 flex flex-col justify-between bg-white">
            {isMounted && activeChat ? (
              <>
                {/* Chat Header */}
                <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/30">
                  <div>
                    <h3 className="font-bold text-gray-900 text-sm">{activeChat.partnerOrg}</h3>
                    <span className="text-[11px] text-indigo-600 font-semibold">Item: {activeChat.itemTitle}</span>
                  </div>
                  <span className="bg-emerald-50 text-emerald-600 text-[10px] font-bold px-2.5 py-1 rounded-full border border-emerald-100">
                    Secure Channel Active
                  </span>
                </div>

                {/* Message Log */}
                <div className="p-6 flex-1 overflow-y-auto space-y-4 flex flex-col">
                  {activeChat.messages.map((msg, index) => {
                    const isMe = msg.sender === 'You';
                    return (
                      <div key={index} className={`flex flex-col max-w-[80%] ${isMe ? 'ml-auto items-end' : 'mr-auto items-start'}`}>
                        <span className="text-[10px] text-gray-400 mb-1">{msg.sender} • {msg.time}</span>
                        <div className={`p-3.5 rounded-2xl text-xs ${
                          isMe ? 'bg-indigo-600 text-white rounded-br-xs' : 'bg-gray-100 text-gray-900 rounded-bl-xs'
                        }`}>
                          {msg.text}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Message Input Form */}
                <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-100 flex gap-3 bg-gray-50/30">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type a message regarding pickup logistics or negotiation..."
                    className="flex-1 px-4 py-3 bg-white border border-gray-200 rounded-xl text-xs focus:outline-indigo-600 shadow-xs"
                    required
                  />
                  <button
                    type="submit"
                    className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl shadow-md transition-all cursor-pointer"
                  >
                    Send Message
                  </button>
                </form>
              </>
            ) : (
              <div className="flex items-center justify-center flex-1">
                <p className="text-xs text-gray-400">Loading secure communication channels...</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}