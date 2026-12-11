import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { submitReportHttp } from '@/services/api.service';
import { socketService } from '@/services/socket.service';
import type {
  ChatEndedReason,
  ChatMessage,
  ChatPhase,
  ConnectionStatus,
  ReportReason,
} from '@/types/chat.types';
import { validateChatMessage } from '@/utils/validators';

interface ChatContextValue {
  connectionStatus: ConnectionStatus;
  connectionError: string | null;
  onlineCount: number | null;
  phase: ChatPhase;
  endedReason: ChatEndedReason;
  roomRef: string | null;
  messages: ChatMessage[];
  partnerTyping: boolean;
  errorBanner: string | null;
  isActionPending: boolean;
  connectSocket: () => void;
  startSearching: () => void;
  cancelSearching: () => void;
  sendMessage: (rawText: string) => boolean;
  notifyTyping: (isTyping: boolean) => void;
  nextStranger: () => void;
  disconnectChat: () => void;
  resetConversation: () => void;
  submitReport: (payload: {
    reason: ReportReason;
    explanation?: string;
  }) => Promise<{ reportId: string; submittedAt: string }>;
  clearErrorBanner: () => void;
}

const ChatContext = createContext<ChatContextValue | null>(null);

function generateClientMessageId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `msg_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('disconnected');
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [onlineCount, setOnlineCount] = useState<number | null>(null);
  const [phase, setPhase] = useState<ChatPhase>('idle');
  const [endedReason, setEndedReason] = useState<ChatEndedReason>(null);
  const [roomRef, setRoomRef] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [partnerTyping, setPartnerTyping] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [isActionPending, setIsActionPending] = useState(false);

  const pendingAutoSearchRef = useRef(false);
  const phaseRef = useRef<ChatPhase>('idle');

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const clearErrorBanner = useCallback(() => {
    setErrorBanner(null);
  }, []);

  const connectSocket = useCallback(() => {
    const socket = socketService.getSocket();
    if (!socket.connected) {
      setConnectionStatus('connecting');
      setConnectionError(null);
      socket.connect();
    } else {
      setConnectionStatus('connected');
    }
  }, []);

  useEffect(() => {
    const socket = socketService.getSocket();

    const onConnect = () => {
      setConnectionStatus('connected');
      setConnectionError(null);

      if (pendingAutoSearchRef.current) {
        pendingAutoSearchRef.current = false;
        setPhase('searching');
        setEndedReason(null);
        setMessages([]);
        socket.emit('queue:join', (res) => {
          if (res && !res.ok) {
            setPhase('idle');
            setErrorBanner(res.error || 'Could not enter matchmaking queue.');
          }
        });
      }
    };

    const onDisconnect = (reason: string) => {
      setPartnerTyping(false);
      if (reason === 'io client disconnect') {
        setConnectionStatus('disconnected');
        return;
      }
      setConnectionStatus('reconnecting');
      if (phaseRef.current === 'matched') {
        setPhase('ended');
        setEndedReason('server_shutdown');
      } else if (phaseRef.current === 'searching') {
        pendingAutoSearchRef.current = true;
      }
    };

    const onConnectError = (err: Error) => {
      setConnectionStatus('error');
      setConnectionError(err.message || 'Unable to connect to the chat server.');
      setIsActionPending(false);
    };

    const onReconnectAttempt = () => {
      setConnectionStatus('reconnecting');
    };

    const onReconnectFailed = () => {
      setConnectionStatus('error');
      setConnectionError('Connection lost. Please retry.');
    };

    const onSessionReady = (payload: { connectedAt: number; onlineCount: number }) => {
      setOnlineCount(payload.onlineCount);
    };

    const onStatsOnline = (payload: { onlineCount: number }) => {
      setOnlineCount(payload.onlineCount);
    };

    const onQueueWaiting = () => {
      setPhase('searching');
      setEndedReason(null);
      setMessages([]);
      setPartnerTyping(false);
      setIsActionPending(false);
    };

    const onQueueCancelled = () => {
      setPhase('idle');
      setPartnerTyping(false);
      setIsActionPending(false);
    };

    const onMatchFound = (payload: { roomRef: string; matchedAt: number }) => {
      setRoomRef(payload.roomRef);
      setPhase('matched');
      setEndedReason(null);
      setPartnerTyping(false);
      setErrorBanner(null);
      setIsActionPending(false);
      setMessages([
        {
          id: `sys_${payload.matchedAt}`,
          sender: 'system',
          content: 'You are now chatting with a random stranger. Messages are never stored.',
          timestamp: payload.matchedAt,
        },
      ]);
    };

    const onChatMessage = (payload: {
      id: string;
      sender: 'stranger';
      content: string;
      timestamp: number;
    }) => {
      setPartnerTyping(false);
      setMessages((prev) => [
        ...prev,
        {
          id: payload.id,
          sender: 'stranger',
          content: payload.content,
          timestamp: payload.timestamp,
        },
      ]);
    };

    const onChatTyping = (payload: { isTyping: boolean }) => {
      setPartnerTyping(payload.isTyping);
    };

    const onChatEnded = (payload: {
      reason: 'partner_left' | 'partner_next' | 'self_left' | 'server_shutdown';
    }) => {
      setPhase('ended');
      setEndedReason(payload.reason);
      setPartnerTyping(false);
      setIsActionPending(false);
    };

    const onServerShutdown = (payload: { message: string }) => {
      setErrorBanner(payload.message);
      setPartnerTyping(false);
    };

    const onErrorEvent = (payload: { code: string; message: string }) => {
      setErrorBanner(payload.message);
      setIsActionPending(false);
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('connect_error', onConnectError);
    socket.io.on('reconnect_attempt', onReconnectAttempt);
    socket.io.on('reconnect_failed', onReconnectFailed);
    socket.on('session:ready', onSessionReady);
    socket.on('stats:online', onStatsOnline);
    socket.on('queue:waiting', onQueueWaiting);
    socket.on('queue:cancelled', onQueueCancelled);
    socket.on('match:found', onMatchFound);
    socket.on('chat:message', onChatMessage);
    socket.on('chat:typing', onChatTyping);
    socket.on('chat:ended', onChatEnded);
    socket.on('server:shutdown', onServerShutdown);
    socket.on('error:event', onErrorEvent);

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('connect_error', onConnectError);
      socket.io.off('reconnect_attempt', onReconnectAttempt);
      socket.io.off('reconnect_failed', onReconnectFailed);
      socket.off('session:ready', onSessionReady);
      socket.off('stats:online', onStatsOnline);
      socket.off('queue:waiting', onQueueWaiting);
      socket.off('queue:cancelled', onQueueCancelled);
      socket.off('match:found', onMatchFound);
      socket.off('chat:message', onChatMessage);
      socket.off('chat:typing', onChatTyping);
      socket.off('chat:ended', onChatEnded);
      socket.off('server:shutdown', onServerShutdown);
      socket.off('error:event', onErrorEvent);
    };
  }, []);

  const startSearching = useCallback(() => {
    const socket = socketService.getSocket();
    setErrorBanner(null);
    setEndedReason(null);
    setMessages([]);
    setPartnerTyping(false);

    if (!socket.connected) {
      pendingAutoSearchRef.current = true;
      setPhase('searching');
      connectSocket();
      return;
    }

    setIsActionPending(true);
    setPhase('searching');
    socket.emit('queue:join', (res) => {
      setIsActionPending(false);
      if (res && !res.ok) {
        setPhase('idle');
        setErrorBanner(res.error || 'Could not enter matchmaking queue.');
      }
    });
  }, [connectSocket]);

  const cancelSearching = useCallback(() => {
    pendingAutoSearchRef.current = false;
    const socket = socketService.getSocket();
    if (socket.connected) {
      socket.emit('queue:leave', () => {
        setPhase('idle');
        setMessages([]);
      });
    } else {
      setPhase('idle');
      setMessages([]);
    }
  }, []);

  const sendMessage = useCallback((rawText: string): boolean => {
    if (phaseRef.current !== 'matched') return false;

    const validation = validateChatMessage(rawText);
    if (!validation.valid) {
      if (validation.error) setErrorBanner(validation.error);
      return false;
    }

    const socket = socketService.getSocket();
    if (!socket.connected) {
      setErrorBanner('You are currently disconnected. Attempting to reconnect.');
      return false;
    }

    const clientMessageId = generateClientMessageId();
    const optimisticMessage: ChatMessage = {
      id: clientMessageId,
      clientMessageId,
      sender: 'you',
      content: validation.sanitized,
      timestamp: Date.now(),
      status: 'sending',
    };

    setMessages((prev) => [...prev, optimisticMessage]);

    socket.emit(
      'chat:send',
      {
        content: validation.sanitized,
        clientMessageId,
      },
      (ack) => {
        if (!ack || !ack.ok || !ack.data) {
          setMessages((prev) =>
            prev.map((m) =>
              m.clientMessageId === clientMessageId ? { ...m, status: 'failed' } : m
            )
          );
          if (ack?.error) setErrorBanner(ack.error);
          return;
        }

        setMessages((prev) =>
          prev.map((m) =>
            m.clientMessageId === clientMessageId
              ? {
                  ...m,
                  id: ack.data!.messageId,
                  timestamp: ack.data!.timestamp,
                  status: 'sent',
                }
              : m
          )
        );
      }
    );

    return true;
  }, []);

  const notifyTyping = useCallback((isTyping: boolean) => {
    if (phaseRef.current !== 'matched') return;
    const socket = socketService.getSocket();
    if (socket.connected) {
      socket.emit('chat:typing', { isTyping });
    }
  }, []);

  const nextStranger = useCallback(() => {
    if (isActionPending) return;
    const socket = socketService.getSocket();
    setErrorBanner(null);
    setPartnerTyping(false);

    if (!socket.connected) {
      startSearching();
      return;
    }

    setIsActionPending(true);
    setMessages([]);
    setEndedReason(null);
    setPhase('searching');

    socket.emit('chat:next', (ack) => {
      setIsActionPending(false);
      if (ack && !ack.ok && ack.code !== 'COOLDOWN') {
        setErrorBanner(ack.error || 'Unable to switch to next stranger.');
      }
    });
  }, [isActionPending, startSearching]);

  const disconnectChat = useCallback(() => {
    const socket = socketService.getSocket();
    setPartnerTyping(false);
    if (socket.connected) {
      setIsActionPending(true);
      socket.emit('chat:disconnect', () => {
        setIsActionPending(false);
      });
    } else {
      setPhase('ended');
      setEndedReason('self_left');
    }
  }, []);

  const resetConversation = useCallback(() => {
    setMessages([]);
    setEndedReason(null);
    setPartnerTyping(false);
    setRoomRef(null);
    setPhase('idle');
    setErrorBanner(null);
  }, []);

  const submitReport = useCallback(
    async (payload: { reason: ReportReason; explanation?: string }) => {
      const socket = socketService.getSocket();
      if (socket.connected) {
        return new Promise<{ reportId: string; submittedAt: string }>((resolve, reject) => {
          socket.emit(
            'report:submit',
            {
              reason: payload.reason,
              explanation: payload.explanation,
              incidentRef: roomRef ?? undefined,
            },
            (ack) => {
              if (!ack || !ack.ok || !ack.data) {
                reject(new Error(ack?.error || 'Could not submit report.'));
                return;
              }
              resolve(ack.data);
            }
          );
        });
      }

      return submitReportHttp({
        reason: payload.reason,
        explanation: payload.explanation,
        incidentRef: roomRef ?? undefined,
      });
    },
    [roomRef]
  );

  return (
    <ChatContext.Provider
      value={{
        connectionStatus,
        connectionError,
        onlineCount,
        phase,
        endedReason,
        roomRef,
        messages,
        partnerTyping,
        errorBanner,
        isActionPending,
        connectSocket,
        startSearching,
        cancelSearching,
        sendMessage,
        notifyTyping,
        nextStranger,
        disconnectChat,
        resetConversation,
        submitReport,
        clearErrorBanner,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}

export function useChatContext(): ChatContextValue {
  const ctx = useContext(ChatContext);
  if (!ctx) {
    throw new Error('useChatContext must be used inside ChatProvider');
  }
  return ctx;
}
