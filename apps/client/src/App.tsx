import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ChatProvider } from '@/context/ChatContext';
import { Chat } from '@/pages/Chat';
import { Home } from '@/pages/Home';
import { Privacy } from '@/pages/Privacy';
import { Safety } from '@/pages/Safety';
import { Terms } from '@/pages/Terms';

export function App() {
  return (
    <ChatProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/safety" element={<Safety />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ChatProvider>
  );
}

export default App;
