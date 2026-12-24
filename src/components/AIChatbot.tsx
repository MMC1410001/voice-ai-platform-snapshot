import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Sparkles, Calendar, Clock, Target, CheckCircle, Bot, User as UserIcon, Mic, MicOff } from 'lucide-react';
import { User, Task } from '../types';
import { aiAPI } from '../services/api';

interface Message {
  id: string;
  type: 'user' | 'ai';
  content: string;
  timestamp: Date;
}

interface AIChatbotProps {
  isOpen: boolean;
  onClose: () => void;
  user: User;
  onTasksCreated: () => void;
}

export const AIChatbot: React.FC<AIChatbotProps> = ({ isOpen, onClose, user, onTasksCreated }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [currentSchedule, setCurrentSchedule] = useState<any>(null);
  const [conversationHistory, setConversationHistory] = useState<any[]>([]);
  const [isCreatingTasks, setIsCreatingTasks] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speechRecognition, setSpeechRecognition] = useState<any>(null);
  const [isVoiceSupported, setIsVoiceSupported] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Check if speech recognition is supported
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      setIsVoiceSupported(true);
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';
      
      recognition.onstart = () => {
        setIsListening(true);
      };
      
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInputValue(transcript);
        setIsListening(false);
      };
      
      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        if (event.error === 'not-allowed') {
          alert('Microphone access denied. Please allow microphone access to use voice input.');
        }
      };
      
      recognition.onend = () => {
        setIsListening(false);
      };
      
      setSpeechRecognition(recognition);
    }
  }, []);

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      // Initial greeting
      setTimeout(() => {
        addAIMessage(`Hello ${user.username}! 👋 I'm your AI productivity manager. I'm here to help you plan your day effectively.\n\nWhat would you like to accomplish today? Tell me about your goals, priorities, or any specific tasks you have in mind.\n\n${isVoiceSupported ? '🎤 You can use voice input by clicking the microphone button!' : ''}`);
      }, 500);
    }
  }, [isOpen, user.username, messages.length, isVoiceSupported]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const addMessage = (type: 'user' | 'ai', content: string) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      type,
      content,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, newMessage]);
  };

  const addAIMessage = (content: string) => {
    addMessage('ai', content);
  };

  const sendMessageToAI = async (userMessage: string) => {
    setIsTyping(true);
    
    try {
      console.log('Sending message to AI:', userMessage);
      const response = await aiAPI.chat(userMessage, conversationHistory);
      console.log('AI Response:', response);
      
      if (response.success) {
        setConversationHistory(response.data.conversationHistory);
        addAIMessage(response.data.message);
        
        // Check if AI provided a schedule
        if (response.data.schedule) {
          setCurrentSchedule(response.data.schedule);
        }
      } else {
        addAIMessage("I apologize, but I'm having trouble processing your request right now. Please try again.");
      }
    } catch (error) {
      console.error('AI Chat Error:', error);
      addAIMessage("I'm sorry, I'm experiencing technical difficulties. Please try again later.");
    } finally {
      setIsTyping(false);
    }
  };

  const handleSendMessage = () => {
    if (!inputValue.trim()) return;

    addMessage('user', inputValue);
    const userMessage = inputValue;
    setInputValue('');

    // Send message to AI backend
    sendMessageToAI(userMessage);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleAddTasksToSchedule = () => {
    if (!currentSchedule) return;
    
    setIsCreatingTasks(true);
    
    aiAPI.createTasksFromSchedule(currentSchedule)
      .then(response => {
        if (response.success) {
          addAIMessage(`🎉 Perfect! I've successfully added ${response.data.count} tasks to your schedule.\n\nYou can now:\n- View them in your **Weekly Planner**\n- Track progress in your **Task List**\n- See the timeline in your **Calendar**\n\nHave an amazing and productive day, ${user.username}! 💪✨`);
          
          // Clear the current schedule and reset conversation
          setCurrentSchedule(null);
          setConversationHistory([]);
          
          // Notify parent component to refresh tasks
          onTasksCreated();
          
          // Close chatbot after a delay
          setTimeout(() => {
            onClose();
          }, 3000);
        } else {
          addAIMessage("I apologize, but there was an error creating your tasks. Please try again.");
        }
      })
      .catch(error => {
        console.error('Error creating tasks:', error);
        addAIMessage("I'm sorry, I couldn't create your tasks right now. Please try again later.");
      })
      .finally(() => {
        setIsCreatingTasks(false);
      });
  };

  const handleVoiceInput = () => {
    if (!speechRecognition || isListening) return;
    
    try {
      // Store current input value before starting recognition
      const currentInput = inputValue;
      
      speechRecognition.start();
      
      // Update the onresult handler to preserve existing text
      speechRecognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        // Append to existing text instead of replacing
        setInputValue(currentInput + (currentInput ? ' ' : '') + transcript);
        setIsListening(false);
      };
    } catch (error) {
      console.error('Error starting speech recognition:', error);
      alert('Unable to start voice recognition. Please try again.');
    }
  };

  const stopVoiceInput = () => {
    if (speechRecognition && isListening) {
      speechRecognition.stop();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
      <div className="bg-gradient-to-br from-[#1a1a1a] to-[#2a2a2a] rounded-2xl w-full max-w-4xl h-[80vh] border border-gray-800/50 backdrop-blur-xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-800/50 bg-gradient-to-r from-[#1f1f1f] to-[#2a2a2a]">
          <div className="flex items-center space-x-4">
            <div className="bg-gradient-to-br from-[#5eead4]/20 to-[#4fd1c7]/20 p-3 rounded-2xl backdrop-blur-sm">
              <Bot className="w-8 h-8 text-[#5eead4]" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">AI Productivity Manager</h2>
              <p className="text-gray-400 text-sm">Let's plan your perfect day together ✨</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors p-2 hover:bg-gray-800/50 rounded-lg"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex items-start space-x-3 ${
                message.type === 'user' ? 'flex-row-reverse space-x-reverse' : ''
              }`}
            >
              <div className={`flex-shrink-0 w-10 h-10 rounded-2xl flex items-center justify-center ${
                message.type === 'ai' 
                  ? 'bg-gradient-to-br from-[#5eead4]/20 to-[#4fd1c7]/20' 
                  : 'bg-gradient-to-br from-blue-500/20 to-blue-600/20'
              }`}>
                {message.type === 'ai' ? (
                  <Bot className="w-5 h-5 text-[#5eead4]" />
                ) : (
                  <UserIcon className="w-5 h-5 text-blue-400" />
                )}
              </div>
              <div className={`flex-1 max-w-[80%] ${
                message.type === 'user' ? 'text-right' : ''
              }`}>
                <div className={`inline-block p-4 rounded-2xl ${
                  message.type === 'ai'
                    ? 'bg-gradient-to-br from-[#2a2a2a] to-[#1f1f1f] text-white border border-gray-700/50'
                    : 'bg-gradient-to-br from-[#5eead4] to-[#4fd1c7] text-black'
                }`}>
                  <div className="whitespace-pre-wrap text-sm leading-relaxed">
                    {message.content}
                  </div>
                </div>
                <div className="text-xs text-gray-500 mt-2">
                  {message.timestamp.toLocaleTimeString('en-US', { 
                    hour: 'numeric', 
                    minute: '2-digit',
                    hour12: true 
                  })}
                </div>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 w-10 h-10 rounded-2xl bg-gradient-to-br from-[#5eead4]/20 to-[#4fd1c7]/20 flex items-center justify-center">
                <Bot className="w-5 h-5 text-[#5eead4]" />
              </div>
              <div className="bg-gradient-to-br from-[#2a2a2a] to-[#1f1f1f] p-4 rounded-2xl border border-gray-700/50">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-[#5eead4] rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-[#5eead4] rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-[#5eead4] rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Add Tasks Button */}
        {currentSchedule && currentSchedule.tasks && currentSchedule.tasks.length > 0 && (
          <div className="px-6 py-4 border-t border-gray-800/50 bg-gradient-to-r from-[#1f1f1f] to-[#2a2a2a]">
            <button
              onClick={handleAddTasksToSchedule}
              disabled={isCreatingTasks}
              className="w-full bg-gradient-to-r from-[#5eead4] to-[#4fd1c7] text-black py-4 px-6 rounded-2xl font-semibold hover:shadow-lg hover:shadow-[#5eead4]/25 transition-all duration-300 transform hover:scale-[1.02] flex items-center justify-center space-x-3 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {isCreatingTasks ? (
                <>
                  <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
                  <span>Creating Tasks...</span>
                </>
              ) : (
                <>
                  <Calendar className="w-5 h-5" />
                  <span>Add Tasks to Schedule ({currentSchedule.tasks.length} tasks)</span>
                  <Sparkles className="w-5 h-5" />
                </>
              )}
            </button>
          </div>
        )}

        {/* Input */}
        <div className="p-6 border-t border-gray-800/50 bg-gradient-to-r from-[#1f1f1f] to-[#2a2a2a]">
          <div className="flex items-center space-x-4">
            {isVoiceSupported && (
              <button
                onClick={isListening ? stopVoiceInput : handleVoiceInput}
                disabled={isTyping}
                className={`p-3 rounded-2xl transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none ${
                  isListening 
                    ? 'bg-gradient-to-r from-red-500 to-red-600 text-white shadow-lg shadow-red-500/25 animate-pulse' 
                    : 'bg-gradient-to-r from-gray-600 to-gray-700 text-white hover:from-gray-500 hover:to-gray-600'
                }`}
                title={isListening ? 'Stop voice input' : 'Start voice input'}
              >
                {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </button>
            )}
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={isVoiceSupported ? "Type or speak your message..." : "Tell me about your goals for today..."}
              className="flex-1 px-4 py-3 bg-[#2a2a2a] border border-gray-700 rounded-2xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#5eead4] focus:border-transparent transition-all duration-300"
              disabled={isTyping}
            />
            <button
              onClick={handleSendMessage}
              disabled={!inputValue.trim() || isTyping}
              className="bg-gradient-to-r from-[#5eead4] to-[#4fd1c7] text-black p-3 rounded-2xl hover:shadow-lg hover:shadow-[#5eead4]/25 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
          {isListening && (
            <div className="mt-3 flex items-center justify-center space-x-2 text-red-400">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
              <span className="text-sm font-medium">Listening... Speak now</span>
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};