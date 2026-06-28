# AI Chatbot — Full Stack Setup Guide
### React + Tailwind (frontend) + Django + SQLite (backend) + Gemini API

This guide takes your existing frontend-only chatbot and connects it to a
real Django backend with login/signup and a SQL database for chat history.

---

## What changed, in plain words

Before, your React app called Gemini **directly from the browser**, and
saved chats in **localStorage**. That meant your API key was visible to
anyone who opened dev tools, and your chats lived only on one browser.

Now:
- The **Django backend** holds your Gemini API key (never sent to the browser)
- Conversations and messages are saved in a real **SQL database** (SQLite)
- Each user has their own login and their own private chat history

```
Browser (React)  --->  Django backend  --->  Gemini API
                         (your API key
                          lives only here)
                              |
                              v
                         SQLite database
                      (users, conversations,
                            messages)
```

---

## PART 1 — Backend setup (Django)

### 1. Folder structure

You should have received a `backend/chatbot_backend/` folder. Place it
next to your existing frontend project, like this:

```
my-project/
├── ai-chatbot/              <- your existing React frontend
└── chatbot_backend/         <- the new Django backend (this folder)
```

### 2. Create a virtual environment and install dependencies

Open a terminal **inside `chatbot_backend/`**:

```bash
cd chatbot_backend

# Create a virtual environment
python -m venv venv

# Activate it
# On Windows:
venv\Scripts\activate
# On Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### 3. Add your Gemini API key

Copy `.env.example` to `.env`:

```bash
# Windows
copy .env.example .env
# Mac/Linux
cp .env.example .env
```

Open `.env` and paste your real Gemini key:

```
GEMINI_API_KEY=your_real_gemini_key_here
```

> ⚠️ **Important:** Since you shared a key earlier in this chat, that key
> should be treated as compromised. Go to
> [Google AI Studio](https://aistudio.google.com/app/apikey), delete that
> key, and generate a fresh one to use here.

### 4. Create the database tables

```bash
python manage.py makemigrations
python manage.py migrate
```

This creates `db.sqlite3` — your actual SQL database file — with tables
for users, conversations, and messages.

### 5. (Optional) Create an admin account

This lets you view all users/conversations/messages in a nice admin panel.

```bash
python manage.py createsuperuser
```

Follow the prompts (username, email, password).

### 6. Run the backend server

```bash
python manage.py runserver
```

You should see it running at **http://localhost:8000**.

Visit **http://localhost:8000/admin/** and log in with your superuser to
browse the database visually.

---

## PART 2 — Frontend setup

You received a `frontend_updates/` folder with these files:

| File | Where it goes | What it does |
|---|---|---|
| `App.jsx` | `src/App.jsx` (replace) | Now talks to the Django backend instead of localStorage |
| `gemini.js` | `src/utils/gemini.js` (replace) | Calls your backend's `/api/chat/` instead of Gemini directly |
| `storage.js` | `src/utils/storage.js` (replace) | Calls your backend's `/api/conversations/` instead of localStorage |
| `auth.js` | `src/utils/auth.js` (**new file**) | Handles login/signup and storing the auth token |
| `Login.jsx` | `src/components/Login.jsx` (**new file**) | Simple login/signup screen |
| `.env.example` | `.env.example` (replace) | No longer needs the Gemini key |

### Steps

1. Copy each file into the matching location in your `ai-chatbot/src/` folder
   (overwrite the old `App.jsx`, `gemini.js`, `storage.js`)
2. Delete your old `.env` file's Gemini key — it's no longer needed in the
   frontend at all (and shouldn't be, for security)
3. Your `src/constants.js` file is no longer used by `gemini.js` — you can
   delete it, or leave it, it won't cause errors either way

### One small manual edit needed: `Header.jsx`

The new `App.jsx` passes two new props to your `Header` component —
`username` and `onLogout` — so people can see who's logged in and log out.
Open `src/components/Header.jsx` and add a logout button wherever fits
your design, for example:

```jsx
function Header({ title, onToggleSidebar, username, onLogout }) {
  return (
    <div className="...">
      {/* ...your existing header content... */}
      <div className="flex items-center gap-2">
        <span className="text-sm text-zinc-500">{username}</span>
        <button onClick={onLogout} className="text-sm text-accent hover:underline">
          Log out
        </button>
      </div>
    </div>
  );
}
```

### Run the frontend

```bash
cd ai-chatbot
npm install
npm run dev
```

Visit **http://localhost:5173** — you should now see a login/signup
screen first, then your chat UI after logging in.

---

## How it all connects (API reference)

| Endpoint | Method | Purpose |
|---|---|---|
| `/api/auth/register/` | POST | Create a new user account |
| `/api/auth/login/` | POST | Log in, get an auth token |
| `/api/auth/logout/` | POST | Log out (invalidates token) |
| `/api/conversations/` | GET | List all of your conversations |
| `/api/conversations/` | POST | Create a new empty conversation |
| `/api/conversations/<id>/` | GET | Get one conversation with full message history |
| `/api/conversations/<id>/` | PATCH | Rename a conversation |
| `/api/conversations/<id>/` | DELETE | Delete a conversation |
| `/api/chat/` | POST | Send a message → backend calls Gemini → saves both messages → returns the AI reply |

All endpoints except register/login require this header:
```
Authorization: Token <your_token>
```//
(`auth.js` adds this automatically for you.)

---

## Troubleshooting

**"Couldn't reach the server" error in the browser**
→ Make sure `python manage.py runserver` is still running in a terminal.

**CORS error in browser console**
→ Make sure the frontend is running on `http://localhost:5173` (Vite's
default). If it's running on a different port, add that port to
`CORS_ALLOWED_ORIGINS` in `chatbot_backend/settings.py`.

**"Server is missing GEMINI_API_KEY" error**
→ Double check your `.env` file inside `chatbot_backend/` has the correct
key and that you restarted `runserver` after adding it.

**Login works but chats don't load**
→ Open browser dev tools → Network tab → check the response from
`/api/conversations/`. If it's a 401, your token might not be saved
correctly — try logging out and back in.

---

## Want PostgreSQL instead of SQLite later?

This is a one-line config change. In `chatbot_backend/settings.py`, swap
the `DATABASES` block for:

```python
DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.postgresql",
        "NAME": os.environ.get("DB_NAME"),
        "USER": os.environ.get("DB_USER"),
        "PASSWORD": os.environ.get("DB_PASSWORD"),
        "HOST": os.environ.get("DB_HOST", "localhost"),
        "PORT": os.environ.get("DB_PORT", "5432"),
    }
}
```

Install the driver: `pip install psycopg2-binary`, add the new variables
to your `.env`, then re-run `python manage.py migrate`.
