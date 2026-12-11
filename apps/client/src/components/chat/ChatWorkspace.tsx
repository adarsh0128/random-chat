import { MessageSquarePlus, ShieldAlert } from 'lucide-react';
import { ChatHeader } from '@/components/chat/ChatHeader';
import { ConnectionBanner } from '@/components/chat/ConnectionBanner';
import { ConversationEndedBar } from '@/components/chat/ConversationEndedBar';
import { SearchingScreen } from '@/components/matchmaking/SearchingScreen';
import { MessageInput } from '@/components/messaging/MessageInput';
import { MessageList } from '@/components/messaging/MessageList';
import { Button } from '@/components/ui/button';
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
    <div className="flex h-dvh flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <div className="mx-auto flex h-full w-full max-w-4xl flex-col border-x border-zinc-200/70 bg-white shadow-xs dark:border-zinc-800/70 dark:bg-zinc-950">
        <ChatHeader
          connectionStatus={connectionStatus}
          phase={phase}
          roomRef={roomRefActive}
          isActionPending={isActionPending}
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
            className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center"
            data-testid="idle-screen"
          >
            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-teal-200 bg-teal-50 text-teal-700 dark:border-teal-900 dark:bg-teal-950/60 dark:text-teal-300">
              <MessageSquarePlus className="h-6 w-6" />
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
              Ready to meet someone random?
            </h1>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
              You&apos;ll be paired with one random stranger for a private, text-only conversation.
              {typeof onlineCount === 'number' && onlineCount > 0
                ? ` Currently ${onlineCount} ${onlineCount === 1 ? 'person' : 'people'} online.`
                : ''}
            </p>
            <Button
              type="button"
              size="lg"
              onClick={startSearching}
              className="mt-7"
              data-testid="start-chat-btn"
            >
              Start Chatting
            </Button>
            <p className="mt-5 inline-flex items-center gap-1.5 text-xs text-zinc-400 dark:text-zinc-500">
              <ShieldAlert className="h-3.5 w-3.5" />
              Keep personal details private. Text only, no history saved.
            </p>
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
    </div>
  );
}
