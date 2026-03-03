import { useState } from 'react';

const welcomeMessage =
  'Hi! I\'m your AI shopping assistant. Try commands like:\n- "I want to buy grocery"\n- "add banana to the cart"\n- "show me vegetables"\n- "checkout now"';

export function useAiChatState() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: welcomeMessage,
      products: [],
      meta: null
    }
  ]);
  const [aiState, setAiState] = useState(null);

  const appendUserMessage = (content) => {
    setMessages((prev) => [...prev, { role: 'user', content, products: [], meta: null }]);
  };

  const appendAssistantMessage = ({ content, products = [], meta = null }) => {
    setMessages((prev) => [...prev, { role: 'assistant', content, products, meta }]);
  };

  const resetAiState = () => setAiState(null);

  return {
    messages,
    aiState,
    setAiState,
    resetAiState,
    appendUserMessage,
    appendAssistantMessage
  };
}
