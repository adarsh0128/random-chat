import { Globe2 } from 'lucide-react';
import { ChatHeader } from '@/components/chat/ChatHeader';
import { ConnectionBanner } from '@/components/chat/ConnectionBanner';
import { ConversationEndedBar } from '@/components/chat/ConversationEndedBar';
import { SearchingScreen } from '@/components/matchmaking/SearchingScreen';
import { MessageInput } from '@/components/messaging/MessageInput';
import { MessageList } from '@/components/messaging/MessageList';
import { useChat } from '@/hooks/useChat';
import { useMatchmaking } from '@/hooks/useMatchmaking';
import { useSocket } from '@/hooks/useSocket';

export function ChatWorkspace() {
  const { connectionStatus, connectionError, onlineCount, connectSocket } = useSocket();
  const {
    phase,
    endedReason,
    isActionPending,
    startSearching,
    cancelSearching,
    nextStranger,
    disconnectChat,
    resetConversation,
  } = useMatchmaking();
  const {
    messages,
    partnerTyping,
    errorBanner,
    sendMessage,
    notifyTyping,
    submitReport,
    clearErrorBanner,
  } = useChat();

  const roomRefActive = phase === 'matched' || phase === 'ended' ? 'active-or-recent' : null;

  return (
    <div className="flex h-dvh flex-col bg-black text-white">
      <ChatHeader
        connectionStatus={connectionStatus}
        phase={phase}
        roomRef={roomRefActive}
        isActionPending={isActionPending}
        onCancelSearch={cancelSearching}
        onNextStranger={nextStranger}
        onDisconnect={disconnectChat}
        onSubmitReport={submitReport}
      />

      <ConnectionBanner
        connectionStatus={connectionStatus}
        connectionError={connectionError}
        errorBanner={errorBanner}
        onRetry={connectSocket}
        onDismissError={clearErrorBanner}
      />

      {phase === 'idle' && (
        <div
          className="flex flex-1 flex-col items-center justify-center bg-black px-6 py-12 text-center"
          data-testid="idle-screen"
        >
          <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-white/10 bg-[#141417] text-[#0A84FF]">
            <Globe2 className="h-7 w-7" />
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-white">
            Ready to meet someone random?
          </h1>
          <p className="mt-2 max-w-sm text-sm text-[#8E8E93]">
            Private 1-on-1 text chat with zero history.
            {typeof onlineCount === 'number' && onlineCount > 0
              ? ` ${onlineCount} ${onlineCount === 1 ? 'person' : 'people'} online.`
              : ''}
          </p>
          <button
            type="button"
            onClick={startSearching}
            data-testid="start-chat-btn"
            className="mt-7 cursor-pointer rounded-full bg-[#0A84FF] px-8 py-3 text-[15px] font-semibold text-white transition-all hover:bg-[#0070E0] active:scale-[0.98]"
          >
            Start Chatting
          </button>
        </div>
      )}

      {phase === 'searching' && <SearchingScreen onCancel={cancelSearching} />}

      {(phase === 'matched' || phase === 'ended') && (
        <>
          <MessageList messages={messages} partnerTyping={partnerTyping} />
          {phase === 'matched' ? (
            <MessageInput
              disabled={connectionStatus !== 'connected'}
              onSend={sendMessage}
              onTyping={notifyTyping}
            />
          ) : (
            <ConversationEndedBar
              reason={endedReason}
              onFindNew={startSearching}
              onClearAndReturn={resetConversation}
            />
          )}
        </>
      )}
    </div>
  );
}
