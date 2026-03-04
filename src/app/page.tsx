"use client";

import {
  Conversation,
  ConversationContent,
  ConversationEmptyState,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import {
  Message,
  MessageActions,
  MessageAction,
  MessageContent,
  MessageResponse,
  MessageToolbar,
} from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputTools,
  PromptInputSelectContent,
  PromptInputSelectItem,
  PromptInputSelectTrigger,
  PromptInputSelectValue,
  PromptInputSelect,
  type PromptInputMessage,
} from "@/components/ai-elements/prompt-input";
import { Reasoning } from "@/components/ai-elements/reasoning";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { BotIcon, CopyIcon, RefreshCwIcon } from "lucide-react";
import { useState, useCallback, useMemo } from "react";

const MODELS = [
  { value: "gpt-4o-mini", label: "GPT-4o mini" },
  { value: "gpt-4o", label: "GPT-4o" },
  { value: "gpt-4.1-mini", label: "GPT-4.1 mini" },
];

export default function ChatPage() {
  const [model, setModel] = useState("gpt-4o-mini");

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/chat",
        body: { model },
      }),
    [model]
  );

  const { messages, status, stop, regenerate, sendMessage } = useChat({
    transport,
  });

  const isGenerating = status === "submitted" || status === "streaming";

  const handleSubmit = useCallback(
    ({ text }: PromptInputMessage) => {
      if (!text.trim()) return;
      sendMessage({ text });
    },
    [sendMessage]
  );

  const handleCopy = useCallback((text: string) => {
    navigator.clipboard.writeText(text);
  }, []);

  return (
    <div className="flex h-screen flex-col">
      <Conversation className="flex-1">
        <ConversationContent>
          {messages.length === 0 && (
            <ConversationEmptyState
              icon={<BotIcon className="size-8" />}
              title="AI 어시스턴트"
              description="무엇이든 물어보세요. 도움을 드리겠습니다."
            />
          )}

          {messages.map((message) => (
            <Message key={message.id} from={message.role}>
              {message.parts?.map((part, i) => {
                if (part.type === "text") {
                  return message.role === "user" ? (
                    <MessageContent key={i}>{part.text}</MessageContent>
                  ) : (
                    <MessageResponse key={i}>{part.text}</MessageResponse>
                  );
                }

                if (part.type === "reasoning") {
                  return <Reasoning key={i}>{part.text}</Reasoning>;
                }

                return null;
              })}

              {message.role === "assistant" && !isGenerating && (
                <MessageToolbar>
                  <MessageActions>
                    <MessageAction
                      tooltip="복사"
                      onClick={() => {
                        const textPart = message.parts?.find(
                          (p) => p.type === "text"
                        );
                        if (textPart && textPart.type === "text") {
                          handleCopy(textPart.text);
                        }
                      }}
                    >
                      <CopyIcon className="size-3.5" />
                    </MessageAction>
                    <MessageAction
                      tooltip="재생성"
                      onClick={() => regenerate()}
                    >
                      <RefreshCwIcon className="size-3.5" />
                    </MessageAction>
                  </MessageActions>
                </MessageToolbar>
              )}
            </Message>
          ))}
        </ConversationContent>
        <ConversationScrollButton />
      </Conversation>

      <div className="border-t p-4">
        <PromptInput onSubmit={handleSubmit} className="max-w-3xl mx-auto">
          <PromptInputTextarea placeholder="메시지를 입력하세요... (Enter로 전송, Shift+Enter로 줄바꿈)" />
          <PromptInputFooter>
            <PromptInputTools>
              <PromptInputSelect value={model} onValueChange={setModel}>
                <PromptInputSelectTrigger className="h-7 text-xs">
                  <PromptInputSelectValue />
                </PromptInputSelectTrigger>
                <PromptInputSelectContent>
                  {MODELS.map((m) => (
                    <PromptInputSelectItem key={m.value} value={m.value}>
                      {m.label}
                    </PromptInputSelectItem>
                  ))}
                </PromptInputSelectContent>
              </PromptInputSelect>
            </PromptInputTools>
            <PromptInputSubmit status={status} onStop={stop} />
          </PromptInputFooter>
        </PromptInput>
      </div>
    </div>
  );
}
