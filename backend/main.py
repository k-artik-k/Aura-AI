from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import List
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer, TextIteratorStreamer
from threading import Thread
import asyncio
import json

app = FastAPI(title="Student AI Agent API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins for development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Use a very small instruct model for fast local CPU execution (case study)
MODEL_NAME = "Qwen/Qwen2.5-0.5B-Instruct"

print(f"Loading local model '{MODEL_NAME}'... This might take a bit on first run.")
tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)
model = AutoModelForCausalLM.from_pretrained(
    MODEL_NAME,
    torch_dtype=torch.float32,
    device_map="cpu",
    low_cpu_mem_usage=True
)
print("Model loaded successfully!")

class Message(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    messages: List[Message]

@app.get("/")
def read_root():
    return {"status": "Model loaded and API running."}

@app.post("/api/chat")
async def chat_endpoint(request: ChatRequest):
    # System prompt shaping the AI
    system_prompt = {
        "role": "system",
        "content": "You are a helpful, very concise AI assistant built exclusively for students. You help manage timetables, provide study tips, prepare for assignments, and summarize notes. Always be incredibly polite and clear. Maintain a minimalist, professional tone."
    }
    
    messages = [system_prompt] + [{"role": m.role, "content": m.content} for m in request.messages]
    
    # Apply chat template
    prompt = tokenizer.apply_chat_template(
        messages,
        tokenize=False,
        add_generation_prompt=True
    )
    
    inputs = tokenizer([prompt], return_tensors="pt").to(model.device)
    
    # We will use streaming to give it the "ChatGPT/Gemini" feel
    streamer = TextIteratorStreamer(tokenizer, timeout=10.0, skip_prompt=True, skip_special_tokens=True)
    
    generation_kwargs = dict(
        inputs,
        streamer=streamer,
        max_new_tokens=512,
        temperature=0.7,
        top_p=0.9,
        do_sample=True
    )
    
    thread = Thread(target=model.generate, kwargs=generation_kwargs)
    thread.start()
    
    async def event_generator():
        for text in streamer:
            # Yield SSE format
            yield f"data: {json.dumps({'content': text})}\n\n"
            await asyncio.sleep(0.01)
        yield "data: [DONE]\n\n"
        
    return StreamingResponse(event_generator(), media_type="text/event-stream")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
