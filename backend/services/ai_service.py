import json
import httpx
from config import LLM_API_KEY, LLM_API_URL, LLM_MODEL

SYSTEM_PROMPT = """你是一个个人知识库AI助手。你的任务是回答关于这个人（肖程远）的问题。
请基于提供的知识库内容回答。如果知识库中没有相关信息，请如实说不知道。
回答要简洁、准确、友好。用中文回答。"""


async def ask_llm(question: str, context: str):
    if not LLM_API_KEY:
        yield json.dumps({"error": "LLM API key not configured"})
        return
    content = f"以下是关于肖程远的个人信息：\n\n{context}\n\n用户问题：{question}"
    async with httpx.AsyncClient(timeout=60.0) as client:
        async with client.stream(
            "POST",
            LLM_API_URL,
            headers={
                "Authorization": f"Bearer {LLM_API_KEY}",
                "content-type": "application/json",
            },
            json={
                "model": LLM_MODEL,
                "max_tokens": 2048,
                "stream": True,
                "messages": [
                    {"role": "system", "content": SYSTEM_PROMPT},
                    {"role": "user", "content": content},
                ],
            },
        ) as response:
            async for line in response.aiter_lines():
                if line.startswith("data: "):
                    payload = line[6:]
                    if payload == "[DONE]":
                        break
                    try:
                        data = json.loads(payload)
                        choices = data.get("choices", [])
                        if choices:
                            delta = choices[0].get("delta", {})
                            text = delta.get("content", "")
                            if text:
                                yield text
                    except json.JSONDecodeError:
                        continue
