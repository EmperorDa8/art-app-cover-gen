import os
import io
import json
import base64
import requests
import re
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from google import genai
from google.genai import types
from dotenv import load_dotenv

load_dotenv(dotenv_path="../.env.local")

app = FastAPI(title="ArtApp AI Backend")

# Allow Next.js frontend to call this backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Gemini Client placeholder
# We will do this per-request to prevent server crash loops if the key is missing


class PromptRequest(BaseModel):
    prompt: str


@app.post("/analyze")
async def analyze_audio(file: UploadFile = File(...)):
    if not file:
        raise HTTPException(status_code=400, detail="No file provided")

    try:
        # Read file into memory
        file_content = await file.read()
        base64_audio = base64.b64encode(file_content).decode('utf-8')
        mime_type = file.content_type or "audio/mp3"

        prompt = """
      You are an expert Synesthetic Art Director and Music Critic. 
      Analyze this audio track deeply. Focus on:
      1. The "Vibe" (Energy, texture, emotional weight, key, tempo, instrumentation).
      2. The Lyrics (if any) - extract themes, metaphors, and specific imagery.
      3. The "Soul" - what is the core intent of the artist?
      
      Based on this, act as a "Translation Layer" to convert this music into Visual Art.
      Generate 4 distinct, highly detailed artistic style prompts that could be used by an AI image generator (like Midjourney or Imagen) to create the perfect album cover.
      
      Focus on aesthetics like "Cyberpunk", "Ethereal", "Grunge", "Minimalist", "Oil Painting", "3D Render", etc.
      
      Return ONLY a JSON object with this structure:
      {
        "mood_summary": "Short 3-word vibe check (e.g. 'Melancholic, Gritty, Urban')",
        "lyrics_theme": "One sentence summary of the lyrical content",
        "detailed_analysis": "A brief paragraph analyzing the sound and intent",
        "art_prompts": [
          "Prompt 1...",
          "Prompt 2...",
          "Prompt 3...",
          "Prompt 4..."
        ]
      }
        """

        gemini_api_key = os.getenv("GEMINI_API_KEY")
        if not gemini_api_key:
            raise HTTPException(status_code=500, detail="Google Gemini API key not found in environment for audio analysis. Please add GEMINI_API_KEY to your .env.local file.")
        
        local_client = genai.Client(api_key=gemini_api_key)

        try:
            generate_content_config = types.GenerateContentConfig(
                temperature=0.7
            )

            contents = [
                types.Content(
                    role="user",
                    parts=[
                        types.Part.from_text(text=prompt),
                        types.Part.from_bytes(data=file_content, mime_type=mime_type)
                    ],
                ),
            ]

            response = local_client.models.generate_content(
                model="gemini-2.5-flash",
                contents=contents,
                config=generate_content_config,
            )
        except Exception as api_err:
            print(f"Gemini API Error details: {api_err}")
            raise HTTPException(status_code=500, detail=f"Google Gemini Error: {str(api_err)}")

        text = response.text
        print(f"RAW API RESPONSE: {text}")

        # Extract JSON from the response text
        match = re.search(r'\{[\s\S]*\}', text)
        if not match:
            print(f"Failed to find JSON block in: {text}")
            raise ValueError(f"Failed to parse JSON from Gemini response. Raw text: {text}")
        
        data = json.loads(match.group(0))
        return data

    except Exception as e:
        print(f"Analysis Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/generate")
async def generate_image(request: PromptRequest):
    if not request.prompt:
        raise HTTPException(status_code=400, detail="No prompt provided")
    
    try:
        api_key = os.getenv("OPENROUTER_API_KEY")
        if not api_key:
            raise HTTPException(status_code=500, detail="OpenRouter API key not configured for image generation")

        # Call the OpenRouter API
        url = "https://openrouter.ai/api/v1/chat/completions"
        
        payload = {
            "model": "google/gemini-3.1-flash-image-preview",
            "messages": [
                {
                    "role": "user",
                    "content": request.prompt
                }
            ],
            "modalities": ["image", "text"],
            "max_tokens": 500
        }
        
        headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json"
        }
        
        response = requests.post(url, json=payload, headers=headers)
        
        if not response.ok:
            error_text = response.text
            print(f"Image Gen Error: {error_text}")
            raise HTTPException(status_code=500, detail=f"Image Generation Failed: {error_text}")

        data = response.json()
        
        image_url = ""
        if data.get("choices"):
            message = data["choices"][0].get("message", {})
            if message.get("images"):
                image_url = message["images"][0].get("image_url", {}).get("url", "")
            
        if not image_url:
            raise HTTPException(status_code=500, detail="No image data returned from API")
            
        return {"image": image_url}

    except requests.RequestException as e:
        print(f"Request Error: {e}")
        raise HTTPException(status_code=500, detail=f"Request to Image API failed: {str(e)}")
    except Exception as e:
        print(f"Generation Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)

# Trigger reload
