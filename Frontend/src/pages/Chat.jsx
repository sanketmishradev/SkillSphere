import { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { getChatHistory, sendMessage as sendMessageAPI, markAsRead } from '../api/messageAPI';
import { uploadFile } from '../api/profileAPI';
import socket from '../utils/socket';
import Navbar from '../components/Navbar';

function Chat() {
  const { userId: receiverId } = useParams();
  const { userInfo } = useSelector((state) => state.auth);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [isTyping, setIsTyping] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);
  const bottomRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    socket.emit('join', userInfo._id);

    socket.on('receiveMessage', (data) => {
      if (data.senderId === receiverId) {
        setMessages((prev) => [
          ...prev,
          { sender: data.senderId, content: data.content, fileUrl: data.fileUrl, createdAt: data.createdAt },
        ]);
        markAsRead(receiverId);
      }
    });

    socket.on('userTyping', (data) => {
      if (data.senderId === receiverId) {
        setIsTyping(true);
        setTimeout(() => setIsTyping(false), 2000);
      }
    });

    return () => {
      socket.off('receiveMessage');
      socket.off('userTyping');
    };
  }, [receiverId, userInfo._id]);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const { data } = await getChatHistory(receiverId);
        setMessages(data);
        await markAsRead(receiverId);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [receiverId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleTextChange = (e) => {
    setText(e.target.value);
    socket.emit('typing', { senderId: userInfo._id, receiverId });
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    const content = text;
    setText('');

    const { data: saved } = await sendMessageAPI({ receiverId, content });

    socket.emit('sendMessage', { senderId: userInfo._id, receiverId, content, fileUrl: '' });

    setMessages((prev) => [...prev, saved]);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploadingFile(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const { data } = await uploadFile(fd);

      const content = `📎 ${file.name}`;
      const { data: saved } = await sendMessageAPI({ receiverId, content, fileUrl: data.fileUrl });

      socket.emit('sendMessage', { senderId: userInfo._id, receiverId, content, fileUrl: data.fileUrl });

      setMessages((prev) => [...prev, saved]);
    } catch (err) {
      alert('File upload failed');
    } finally {
      setUploadingFile(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      <Navbar />

      <div className="max-w-2xl mx-auto w-full flex-1 flex flex-col px-6 mt-6">
        <div className="bg-white rounded-t-lg shadow flex-1 p-4 overflow-y-auto max-h-[60vh] min-h-[60vh]">
          {loading ? (
            <p className="text-gray-500 text-sm">Loading messages...</p>
          ) : messages.length === 0 ? (
            <p className="text-gray-500 text-sm">No messages yet. Say hello! 👋</p>
          ) : (
            messages.map((msg, i) => {
              const isMine = msg.sender === userInfo._id;
              return (
                <div key={i} className={`flex mb-3 ${isMine ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-xs px-4 py-2 rounded-lg text-sm ${
                      isMine ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-800'
                    }`}
                  >
                    {msg.fileUrl ? (
                      <a
                        href={msg.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className={`underline ${isMine ? 'text-white' : 'text-blue-700'}`}
                      >
                        {msg.content}
                      </a>
                    ) : (
                      msg.content
                    )}
                    {isMine && (
                      <p className="text-[10px] mt-1 text-right opacity-75">
                        {msg.isRead ? '✓✓ Read' : '✓ Sent'}
                      </p>
                    )}
                  </div>
                </div>
              );
            })
          )}
          {isTyping && (
            <div className="flex justify-start mb-2">
              <div className="bg-gray-200 text-gray-500 text-xs px-3 py-1.5 rounded-lg italic">
                typing...
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <form onSubmit={handleSend} className="bg-white rounded-b-lg shadow p-3 flex gap-2 border-t items-center">
          <label className="cursor-pointer text-gray-500 hover:text-blue-600 text-lg">
            📎
            <input type="file" onChange={handleFileUpload} className="hidden" />
          </label>
          <input
            type="text"
            value={text}
            onChange={handleTextChange}
            placeholder="Type a message..."
            className="flex-1 border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700">
            Send
          </button>
        </form>
        {uploadingFile && <p className="text-xs text-gray-500 mt-1">Uploading file...</p>}
      </div>
    </div>
  );
}

export default Chat;