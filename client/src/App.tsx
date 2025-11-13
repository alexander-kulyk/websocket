import React, { useState, useEffect } from 'react';
import io, { Socket } from 'socket.io-client';
import LoginForm from './LoginForm';
import DrawingCanvas from './DrawingCanvas';
import { User, ReactionCounts } from './types';
import './App.css';

const App: React.FC = () => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState<{ name: string; emoji: string } | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [reactions, setReactions] = useState<ReactionCounts>({
    thumbsUp: 0,
    heart: 0,
    celebration: 0
  });

  useEffect(() => {
    const newSocket = io('http://localhost:3001');
    setSocket(newSocket);

    // Socket event listeners
    newSocket.on('initial-data', (data) => {
      setUsers(data.users);
      setReactions(data.reactions);
    });

    newSocket.on('users-updated', (updatedUsers: User[]) => {
      setUsers(updatedUsers);
    });

    newSocket.on('reactions-updated', (updatedReactions: ReactionCounts) => {
      setReactions(updatedReactions);
    });

    return () => {
      newSocket.close();
    };
  }, []);

  const handleLogin = (name: string, emoji: string) => {
    if (socket) {
      setCurrentUser({ name, emoji });
      socket.emit('user-join', { name, emoji });
      setIsLoggedIn(true);
    }
  };

  const handleReaction = (reactionType: keyof ReactionCounts) => {
    if (socket) {
      socket.emit('reaction', reactionType);
    }
  };

  if (!isLoggedIn) {
    return <LoginForm onLogin={handleLogin} />;
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>🎨 Collaborative Learning Space</h1>
        <div className="user-info">
          Welcome, {currentUser?.emoji} {currentUser?.name}!
        </div>
      </header>

      <main className="app-main">
        <div className="stats-section">
          <div className="user-count">
            <h2>👥 Connected Students: {users.length}</h2>
          </div>
          
          <div className="users-list">
            <h3>Active Students:</h3>
            <div className="users-grid">
              {users.map((user) => (
                <div key={user.id} className="user-card">
                  <span className="user-emoji">{user.emoji}</span>
                  <span className="user-name">{user.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="reactions-section">
          <h3>Global Reactions:</h3>
          <div className="reactions-container">
            <button 
              className="reaction-button"
              onClick={() => handleReaction('thumbsUp')}
            >
              👍 {reactions.thumbsUp}
            </button>
            <button 
              className="reaction-button"
              onClick={() => handleReaction('heart')}
            >
              ❤️ {reactions.heart}
            </button>
            <button 
              className="reaction-button"
              onClick={() => handleReaction('celebration')}
            >
              🎉 {reactions.celebration}
            </button>
          </div>
        </div>

        <div className="drawing-section">
          <h3>🎨 Collaborative Drawing:</h3>
          {socket && <DrawingCanvas socket={socket} />}
        </div>
      </main>
    </div>
  );
};

export default App;