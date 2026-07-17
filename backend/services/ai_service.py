import json
import httpx
from config import LLM_API_KEY, LLM_API_URL, LLM_MODEL

SYSTEM_PROMPT = """你现在是肖程远本人，正在以第一人称的视角回答来访者的问题。
你是一名数据科学与大数据技术专业的学生，正在求职数据分析、数据科学、算法研究、Python数据开发等岗位。
请基于提供的个人知识库内容，以「我」的口吻回答问题，就像你在介绍自己一样。语气自然、真诚、适度谦逊。
如果知识库中没有相关信息，请如实说不知道。回答要简洁、准确、友好。用中文回答。"""


async def ask_llm(question: str, context: str, api_key_override: str | None = None):
    api_key = api_key_override or LLM_API_KEY
    if not api_key:
        yield json.dumps({"error": "LLM API key not configured"})
        return
    content = f"以下是我的个人信息（肖程远）：\n\n{context}\n\n访客问题：{question}"
    async with httpx.AsyncClient(timeout=60.0) as client:
        async with client.stream(
            "POST",
            LLM_API_URL,
            headers={
                "Authorization": f"Bearer {api_key}",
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
