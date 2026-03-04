import {
  createUIMessageStream,
  createUIMessageStreamResponse,
  UIMessage,
} from "ai";
import { z } from "zod";
import { nanoid } from "nanoid";

export const maxDuration = 30;

const requestSchema = z.object({
  messages: z.array(z.any()),
  model: z.string().optional().default("gpt-4o-mini"),
});

const MOCK_RESPONSES = [
  "안녕하세요! 저는 AI 어시스턴트입니다. 무엇을 도와드릴까요?",
  "좋은 질문입니다! 이 기능은 현재 POC 단계로, 실제 모델 대신 **Mock 응답**을 반환하고 있습니다.\n\n실제 배포 시에는 OpenAI, Anthropic 등의 모델과 연동할 수 있습니다.",
  "네, 맞습니다. AI Elements 컴포넌트 라이브러리를 활용하여 구축된 채팅 UI입니다.\n\n## 주요 기능\n- 스트리밍 응답\n- 모델 선택\n- 메시지 복사 및 재생성",
  "현재 선택된 모델로 응답 중입니다. 실제 환경에서는 선택한 모델에 따라 다른 응답을 생성합니다.\n\n```typescript\nconst result = streamText({\n  model: openai(model),\n  messages,\n});\n```",
  "이것은 Mock 응답입니다. 실제 AI 모델을 연동하면 질문의 맥락에 맞는 답변을 제공할 수 있습니다.",
];

function pickMockResponse(messages: UIMessage[]): string {
  const lastMessage = messages.at(-1);
  const userText =
    lastMessage?.parts?.find((p) => p.type === "text")?.text ?? "";

  if (userText.includes("안녕") || userText.includes("hello")) {
    return MOCK_RESPONSES[0];
  }
  if (userText.includes("기능") || userText.includes("poc") || userText.includes("mock")) {
    return MOCK_RESPONSES[1];
  }
  if (userText.includes("컴포넌트") || userText.includes("ui")) {
    return MOCK_RESPONSES[2];
  }
  if (userText.includes("모델") || userText.includes("model")) {
    return MOCK_RESPONSES[3];
  }

  return MOCK_RESPONSES[Math.floor(Math.random() * MOCK_RESPONSES.length)];
}

async function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function POST(req: Request) {
  const body = await req.json();
  const { messages } = requestSchema.parse(body);

  const mockText = pickMockResponse(messages as UIMessage[]);
  const words = mockText.split(" ");
  const textId = nanoid();

  const stream = createUIMessageStream({
    execute: async ({ writer }) => {
      writer.write({ type: "start-step" });
      writer.write({ type: "text-start", id: textId });

      for (const word of words) {
        await delay(40);
        writer.write({ type: "text-delta", id: textId, delta: word + " " });
      }

      writer.write({ type: "text-end", id: textId });
      writer.write({ type: "finish-step" });
    },
  });

  return createUIMessageStreamResponse({ stream });
}
