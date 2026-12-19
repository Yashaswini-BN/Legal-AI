LEGAL AI - How to Run on Your Laptop (Step by Step)
====================================================

1. INSTALL NODE.JS (One-time setup)
   - Go to https://nodejs.org
   - Download the LTS version (Node 22 or newer is required).
   - Open the downloaded file and click Next until it finishes.

2. UNZIP THIS FOLDER
   - Put the "legal-ai" folder somewhere easy to find, like your Desktop.

3. ADD YOUR GEMINI API KEY
   - Inside the "legal-ai" folder, make a copy of ".env.example"
     and rename the copy to exactly ".env" (no ".txt" at the end!).
   - Open ".env" with Notepad (Windows) or TextEdit (Mac).
   - Replace MY_GEMINI_API_KEY with your real key from:
     https://aistudio.google.com/apikey
   - Save and close the file.

4. OPEN A TERMINAL IN THIS FOLDER
   - Windows: Open the "legal-ai" folder, click the address bar at the top,
     type  cmd  and press Enter.
   - Mac: Right-click the "legal-ai" folder and choose "New Terminal at Folder".

5. INSTALL & START
   - Type this command and press Enter (wait 1-2 minutes):
       npm install
   - Then type this command and press Enter:
       npm run dev

6. OPEN IN YOUR BROWSER
   - Open Chrome or Edge and go to:
       http://localhost:3000

Note: Keep the terminal window open while using the app.
To stop it later, press Ctrl + C in the terminal window.

Privacy Note: This ZIP contains only the clean app source code.
No personal accounts, saved documents, or API keys are included.
Your local database will be created automatically in a "data" folder
the first time you run the app.
