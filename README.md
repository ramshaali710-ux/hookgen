# HookGen — setup & deploy (step by step)

## 1. Get your free AI key (5 min)
1. Go to https://aistudio.google.com
2. Sign in with a Google account
3. Click "Get API key" → "Create API key"
4. Copy the key

## 2. Run it on your laptop first
1. Install Node.js if you don't have it: https://nodejs.org (click the LTS version, install like any app)
2. Open this folder in a terminal
3. Run:
   ```
   npm install
   ```
4. Make a copy of `.env.example`, rename it to `.env`, and paste your key in:
   ```
   GEMINI_API_KEY=your_actual_key_here
   ```
5. Run:
   ```
   npm start
   ```
6. Open http://localhost:3000 in your browser — the app should work.

## 3. Put it on GitHub (free)
1. Create a free account at https://github.com
2. Create a new repository (e.g. "hookgen")
3. Upload this whole folder to it (GitHub's website lets you drag-and-drop files, or use GitHub Desktop app if you prefer clicking over typing commands)
   - Do NOT upload the `.env` file or `node_modules` folder — the `.gitignore` file already tells Git to skip them

## 4. Deploy for free on Render
1. Go to https://render.com and sign up free (you can sign in with GitHub)
2. Click "New" → "Web Service"
3. Connect your GitHub repo
4. Settings:
   - Build command: `npm install`
   - Start command: `npm start`
5. Under "Environment Variables", add:
   - Key: `GEMINI_API_KEY`
   - Value: your key from step 1
6. Click "Create Web Service"
7. Wait a couple minutes — Render gives you a live URL like `hookgen.onrender.com`

That's it. Your app is live, on the internet, for $0.

## Notes
- The free Render tier "sleeps" after inactivity and takes ~30 seconds to wake up on the next visit. Fine for testing/early users; upgrade later if it matters.
- The app already limits each visitor to 5 free generations/day so your free Google AI quota lasts longer.
- When you're ready to charge money, the next step is adding Stripe or LemonSqueezy — ask and I'll build that in.
