# ✦ Recepção IA

> Ferramenta de IA para recepcionistas de clínicas estéticas fecharem mais agendamentos via WhatsApp.

---

## 🏗️ Stack

| Layer       | Technology                        |
|-------------|-----------------------------------|
| Frontend    | Next.js 14 (App Router)           |
| Auth        | NextAuth.js v4 + Google OAuth     |
| Database    | Firebase Firestore                |
| AI          | Anthropic Claude Sonnet           |
| Deployment  | Vercel                            |

---

## 📁 Project Structure

```
recepcao-ia/
├── app/
│   ├── api/
│   │   ├── auth/[...nextauth]/route.js   # NextAuth handler
│   │   ├── clients/
│   │   │   ├── route.js                  # GET list, POST create
│   │   │   └── [id]/route.js             # GET, PATCH, DELETE by ID
│   │   ├── messages/route.js             # POST save message pair
│   │   ├── procedures/route.js           # GET list, PUT replace all
│   │   └── generate/route.js            # POST AI generation
│   ├── login/page.js                     # Login screen
│   ├── page.js                           # Main app (auth-protected)
│   ├── layout.js                         # Root layout + fonts
│   └── globals.css
├── components/
│   └── Providers.js                      # SessionProvider wrapper
├── lib/
│   ├── firebase.js                       # Client SDK (browser)
│   ├── firebase-admin.js                 # Admin SDK (server only)
│   ├── auth-options.js                   # NextAuth config
│   └── auth.js                           # requireAuth helper
├── middleware.js                          # Route protection
├── firestore.rules                        # Security rules
├── firestore.indexes.json                 # Composite indexes
├── .env.example                           # Template (safe to commit)
└── vercel.json                            # Vercel config
```

---

## 🚀 Local Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Set up Google OAuth

1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Create a project → **APIs & Services** → **Credentials**
3. Create **OAuth 2.0 Client ID** (Web application)
4. Add Authorized redirect URIs:
   - `http://localhost:3000/api/auth/callback/google`
   - `https://yourdomain.com/api/auth/callback/google` (for production)
5. Copy **Client ID** and **Client Secret**

### 3. Set up Firebase

1. Go to [console.firebase.google.com](https://console.firebase.google.com)
2. Create a new project
3. **Enable Firestore** → Create database in **production mode**
4. Deploy security rules:
   ```bash
   npm install -g firebase-tools
   firebase login
   firebase use --add   # select your project
   firebase deploy --only firestore:rules,firestore:indexes
   ```

#### Get Client SDK config
- Firebase Console → Project Settings → **Your apps** → **Web app** → SDK config
- Copy the `firebaseConfig` values

#### Get Admin SDK credentials
- Firebase Console → Project Settings → **Service accounts**
- Click **Generate new private key** → download JSON
- Open the JSON and copy `project_id`, `client_email`, `private_key`

### 4. Configure environment

```bash
cp .env.example .env.local
```

Fill in `.env.local`:

```env
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=           # run: openssl rand -base64 32

GOOGLE_CLIENT_ID=          # from step 2
GOOGLE_CLIENT_SECRET=      # from step 2

NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=

FIREBASE_ADMIN_PROJECT_ID=
FIREBASE_ADMIN_CLIENT_EMAIL=
FIREBASE_ADMIN_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"

ANTHROPIC_API_KEY=         # from console.anthropic.com
```

> ⚠️ For `FIREBASE_ADMIN_PRIVATE_KEY`: paste the entire key including `-----BEGIN/END PRIVATE KEY-----`, with `\n` for newlines, all on one line inside double quotes.

### 5. Run

```bash
npm run dev
# Open http://localhost:3000
```

---

## ☁️ Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# On first deploy, set all environment variables:
vercel env add NEXTAUTH_SECRET
vercel env add GOOGLE_CLIENT_ID
# ... repeat for all variables in .env.example

# Redeploy after adding env vars
vercel --prod
```

Or connect your GitHub repo to Vercel at [vercel.com/new](https://vercel.com/new) and add environment variables in the dashboard under **Settings → Environment Variables**.

**Important after deploy:**
- Update `NEXTAUTH_URL` to your production URL
- Add your Vercel domain to Google OAuth redirect URIs

---

## 🔒 Security Architecture

| Concern                  | Solution                                           |
|--------------------------|----------------------------------------------------|
| Auth                     | NextAuth JWT — server-validated on every API call  |
| Data isolation           | All Firestore queries filter by `userId`           |
| API key exposure         | `ANTHROPIC_API_KEY` only on server (`/api/generate`) |
| Firebase Admin           | Server-only import, never bundled in client        |
| Firestore rules          | Deny all unless `request.auth.uid == resource.data.userId` |
| Route protection         | `middleware.js` redirects unauthenticated users    |

---

## 💰 Monetization (SaaS Path)

1. **Add Stripe** for subscription billing
2. **Plan limits**: free (50 AI responses/month), pro (unlimited)
3. **Track usage** in Firestore `users` document (`responseCount`, `plan`)
4. **Enforce limits** in `/api/generate` before calling Anthropic

---

## 📊 Firestore Data Model

```
users/{userId}
  name, email, image, plan, createdAt

clients/{clientId}
  userId, name, interests[], objections[],
  notes, tags[], createdAt, updatedAt

messages/{messageId}
  userId, clientId, userMessage,
  aiResponse, createdAt

procedures/{procedureId}
  userId, name, price, paymentOptions[],
  notes, createdAt
```
