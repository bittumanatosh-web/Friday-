# FRIDAY / EDITH — Free Server Test (Render)

Ye **separate test backend** hai. Tumhare existing EDITH v7/Netlify project mein koi change nahi karta.

## Isme kya hai?

- `GET /` — mobile-friendly red Friday test screen
- `GET /api/health` — server connection status
- `POST /api/command` — test response, e.g. `{"command":"Hello Friday"}`
- `aiConnected: false` — AI connection ko galat tarike se live nahi dikhata
- **Koi paid API key, database, voice recording ya mic permission nahi chahiye.**

## Mobile se Render Free par live test kaise karein

1. ZIP extract karo. GitHub par ek naya repository banao, jaise `edith-friday-free-test`.
2. Extract kiye hue 4 files (`server.js`, `index.html`, `package.json`, `render.yaml`) repo ke **root** mein upload karo. `README.md` bhi rakh sakte ho. Koi API key upload mat karna.
3. https://dashboard.render.com/ kholo, account login karke **New > Web Service** select karo.
4. GitHub repository connect karo. Settings: **Runtime: Node**, **Build: `npm install`**, **Start: `npm start`**, **Instance: Free**. Blueprint (`render.yaml`) bhi use kar sakte ho.
5. Deploy complete hone par Render ka `https://<your-service>.onrender.com` URL kholo.
6. Page par **Server connected** aana chahiye. "Test Response" dabane par greeting aayegi.
7. Extra check: `https://<your-service>.onrender.com/api/health` kholo. `"status":"ok"` aur `"serverConnected":true` ka matlab backend reachable hai.

**Important:** URL tabhi banega jab tum apne Render/GitHub account par deploy karoge. ZIP banne ka matlab internet par live hona nahi hai.

### Free tier ki limitation

Render Free web service 15 minute inactivity ke baad sleep ho sakti hai; agli request par start hone me delay ho sakta hai. Isliye yeh 24x7 always-on voice assistant hosting ka final solution nahi hai. Free testing ke baad main EDITH v7 ke saath integration ko alag step maanunga.

### Security and later integration

- Ye demo test ke liye public commands accept karta hai. Kisi secret/personal command ko demo par mat bhejna.
- Production integration se pehle authentication, origin restriction aur rate limits add karne honge.
- AI API key kabhi frontend HTML/JS mein mat rakhna; server-side environment variable use karna.
- Android background microphone limitation alag hai; server deployment ise solve nahi karta.

## Local test (optional)

```bash
npm start
```

Phir `http://localhost:3000` kholo. Node.js 20+ chahiye.
