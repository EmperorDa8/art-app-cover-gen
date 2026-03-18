---
description: Start the AI Cover Art Generator
---
1. Navigate to the project directory:
   cd "Art app/cover-gen"

2. Install dependencies (if not already done):
   npm install

3. **IMPORTANT**: You must set your Gemini/Imagen API Key.
   Create a file named `.env.local` in `cover-gen` and add:
   ```
   GEMINI_API_KEY=your_actual_api_key_here
   ```
   *Note: Ensure your API key has access to both Gemini 1.5 Flash (for audio) and Imagen 3 (for images).*

4. Start the development server:
   npm run dev

5. Open your browser to:
   http://localhost:3000
