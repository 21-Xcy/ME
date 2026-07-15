import json
import httpx
from config import CLAUDE_API_KEY, CLAUDE_API_URL

SYSTEM_PROMPT = """你是一个个人知识库AI助手。你的任务是回答关于这个人（肖程远）的问题。
请基于提供的知识库内容回答。如果知识库中没有相关信息，请如实说不知道。
回答要简洁、准确、友好。用中文回答。"""


async def ask_claude(question: str, context: str):
    if not CLAUDE_API_KEY:
        yield json.dumps({"error": "Claude API key not configured"})
        return
    content = f"以下是关于肖程远的个人信息：\n\n{context}\n\n用户问题：{question}"
    async with httpx.AsyncClient(timeout=60.0) as client:
        async with client.stream(
            "POST",
            CLAUDE_API_URL,
            headers={
                "x-api-key": CLAUDE_API_KEY,
                "anthropic-version": "2023-06-01",
                "content-type": "application/json",
            },
            json={
                "model": "claude-sonnet-4-20250514",
                "max_tokens": 2048,
                "stream": True,
                "system": SYSTEM_PROMPT,
                "messages": [{"role": "user", "content": content}],
            },
        ) as response:
            async for line in response.aiter_lines():
                if line.startswith("data: "):
                    payload = line[6:]
                    if payload == "[DONE]":
                        break
                    try:
                        event = json.loads(payload)
                        if event["type"] == "content_block_delta":
                            delta = event.get("delta", {})
                            if delta.get("type") == "text_delta":
                                yield delta.get("text", "")
                    except json.JSONDecodeError:
                        continue
