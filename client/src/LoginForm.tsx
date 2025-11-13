import React, { useState } from 'react';
import './LoginForm.css';

interface LoginFormProps {
  onLogin: (name: string, emoji: string) => void;
}

const emojis = ['😎', '🐱', '🚀', '🎨', '🌟', '🎮', '🎯', '🏆', '🎭', '🦄', '🌈', '⚡'];

const LoginForm: React.FC<LoginFormProps> = ({ onLogin }) => {
  const [name, setName] = useState('');
  const [selectedEmoji, setSelectedEmoji] = useState('😎');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onLogin(name.trim(), selectedEmoji);
    }
  };

  return (
    <div className="login-container">
      <div className="login-form">
        <h1>Join the Collaborative Space! 🎉</h1>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">Your Name:</label>
            <input
              type="text"
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              maxLength={20}
              required
            />
          </div>
          
          <div className="form-group">
            <label>Choose your emoji:</label>
            <div className="emoji-grid">
              {emojis.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  className={`emoji-button ${selectedEmoji === emoji ? 'selected' : ''}`}
                  onClick={() => setSelectedEmoji(emoji)}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
          
          <button type="submit" className="join-button" disabled={!name.trim()}>
            Join Now! {selectedEmoji}
          </button>
        </form>
      </div>
    </div>
  );
};

export default LoginForm;