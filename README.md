# 🐢 MoniCraft: My Digital Terrarium

MoniCraft is a customizable personal portfolio built with the MERN stack (MongoDB, Express, React, Node). Think of it as a portfolio site you can actually redecorate: change the text, swap the projects, make it yours. 🪴

This deployment is **"Maleah's Digital Terrarium,"** the portfolio of Maleah Slade, a Full Stack Developer and Graphic Designer.

The home page is a tiny aquatic world: an interactive jar with three animated turtles, drawn in Procreate and layered with CSS. It's basically a snow globe, but you can click stuff. Each turtle leads somewhere:

- 🟢 **Green turtle:** Web Development work
- 🩷 **Pink turtle:** Graphic Design work
- 🟠 **Orange turtle:** Testimonials, which pop up under the tank

## 🔗 Live Links

| What | URL |
| --- | --- |
| GitHub repository | https://github.com/MaleahSlade/MoniCraft |
| Frontend (deployed site) | https://moni-craft.vercel.app |
| Custom domain | https://www.maleahmslade.com |
| Backend (Render web service) | https://monicraft-api.onrender.com |

## ✨ Features

- An animated terrarium with moving turtles, swaying water, rising bubbles and hover labels
- Web Development and Graphic Design pages with sticky, stacking project cards (like a deck of cards you flip through as you scroll)
- Testimonials that any logged-in user can add, edit and delete. Authors can change their own, and the Site Owner can change any of them.
- Sign up and log in with email and password, or with GitHub
- **Site Owner** powers: add, edit and delete projects; change the home title, subtitle and professional title; edit section headings and descriptions; edit the footer; manage users
- A footer credit that follows the home title, so it always reads like "Maleah's Digital Terrarium is powered by MoniCraft ©"

## 🧰 Tech Stack

- **Frontend:** React 19, Vite, React Router 7, Axios
- **Backend:** Node.js, Express 5, Mongoose
- **Database:** MongoDB Atlas
- **Auth:** JSON Web Tokens (JWT), bcrypt password hashing, GitHub OAuth through Passport
- **Hosting:** Render (backend), Vercel (frontend)

## 🗂️ Project Structure

The frontend is what visitors see (the storefront). The backend is the stockroom: it holds the data and decides who's allowed in.

```
MoniCraft/
├── Backend/
│   ├── config/        db and passport (GitHub OAuth) setup
│   ├── models/        User, Project, Testimonial, HomeContent, FooterContent, SectionContent
│   ├── routes/        API route files
│   ├── utils/         auth helpers (JWT, Site Owner check)
│   └── server.js
└── Frontend/MoniCraft-Frontend/
    └── src/           components, pages, context, api, styles
```

## 🚀 Setting Up and Running Locally

You'll run two things at once: the backend (the stockroom) and the frontend (the storefront). Two terminals, one project. Let's go.

### What you need first

- [Node.js](https://nodejs.org/) 18 or newer
- A [MongoDB Atlas](https://www.mongodb.com/atlas) cluster (or a local MongoDB) and its connection string
- A GitHub OAuth app, but only if you want the GitHub login button to work (see step 3)

### 1. Clone the repo

```bash
git clone https://github.com/MaleahSlade/MoniCraft.git
cd MoniCraft
```

### 2. Set up the backend

```bash
cd Backend
npm install
cp .env.example .env
```

Open `Backend/.env` and fill in your own values. This file is your secret recipe card, so keep it out of GitHub. 🤫

| Variable | What it is |
| --- | --- |
| `MONGO_URI` | Your MongoDB connection string |
| `PORT` | Port for the API (default `3001`) |
| `JWT_SECRET` | A long random string used to sign login tokens. Make it way harder to guess than "password123". |
| `GITHUB_CLIENT_ID` | From your GitHub OAuth app |
| `GITHUB_CLIENT_SECRET` | From your GitHub OAuth app |
| `GITHUB_CALLBACK_URL` | `http://localhost:3001/api/users/auth/github/callback` |
| `CLIENT_URL` | The frontend address(es) allowed to talk to the API. Separate several with commas. Locally: `http://localhost:5173` |
| `CLIENT_REDIRECT_URL` | Where GitHub login sends you afterward. Locally: `http://localhost:5173/auth/callback` |

Start the server:

```bash
npm run dev     # restarts automatically when you change a file
# or
npm start
```

If you see `MongoDB connected` and `Maleah's server running on port 3001`, you're in business. ✅

### 3. (Optional) Make a GitHub OAuth app

This is what powers the "Login with GitHub" button. In GitHub, go to **Settings > Developer settings > OAuth Apps > New OAuth App** and use:

- Homepage URL: `http://localhost:5173`
- Authorization callback URL: `http://localhost:3001/api/users/auth/github/callback`

Copy the Client ID and a new Client Secret into `Backend/.env`. Heads up: a GitHub OAuth app only allows one callback URL, so make a separate app for your live site.

### 4. Set up the frontend

Open a second terminal:

```bash
cd Frontend/MoniCraft-Frontend
npm install
```

Create a file named `.env` in `Frontend/MoniCraft-Frontend` with this inside:

```
VITE_API_URL=http://localhost:3001/api
```

Fire it up:

```bash
npm run dev
```

Open the address Vite prints (usually http://localhost:5173) and say hi to the turtles. 🐢

### 5. Make yourself the Site Owner 👑

Everybody who signs up starts as a **Reviewer**, like a guest at a party. To get the keys to the house, register an account on the site, then open your database (in Atlas: **Browse Collections > users**) and change your user's `classification` from `Reviewer` to `Site Owner`. Log out and back in, and the owner tools show up.

### Production build

```bash
cd Frontend/MoniCraft-Frontend
npm run build      # outputs to dist/
npm run preview    # serves the build locally
```

When you deploy the frontend, set `VITE_API_URL` to your backend's `/api` URL (for example `https://monicraft-api.onrender.com/api`). Also set up a rewrite that sends every route to `index.html`, or refreshing a page will give you a 404. Also: `VITE_` variables get baked into the site and anyone can read them, so never put secrets in there. It's a billboard, not a vault. 📢

## 📡 API Endpoints

Think of the API as a restaurant. The frontend is the customer, the endpoints are the menu, and the backend is the kitchen. Some items anyone can order, and some are staff only.

Base URL: `https://monicraft-api.onrender.com/api` (locally `http://localhost:3001/api`)

Protected routes need this header: `Authorization: Bearer <token>`. You get a token when you register or log in, and it expires after 2 hours.

**Who can use it:**
- 🌍 **Public:** anyone
- 🔑 **User:** any logged-in user
- 👑 **Owner:** only a logged-in user whose classification is `Site Owner`

### 👤 Users and auth: `/api/users`

| Method | Endpoint | Access | What it does |
| --- | --- | --- | --- |
| POST | `/api/users/register` | 🌍 Public | Create an account. Body: `username`, `email`, `password` (min 8 characters). Returns a token and the user. |
| POST | `/api/users/login` | 🌍 Public | Log in. Body: `email`, `password`. Returns a token and the user. |
| GET | `/api/users/me` | 🔑 User | Get the user you're logged in as. |
| GET | `/api/users/auth/github` | 🌍 Public | Starts GitHub login (sends you to GitHub). |
| GET | `/api/users/auth/github/callback` | 🌍 Public | GitHub sends you back here, then you're redirected to the frontend with a token. |
| GET | `/api/users/auth/failure` | 🌍 Public | What you get when GitHub login fails (401). |
| GET | `/api/users` | 👑 Owner | List all users (username, email, classification). |
| PUT | `/api/users/:id` | 👑 Owner | Edit a user's `username` or `email`. |
| DELETE | `/api/users/:id` | 👑 Owner | Delete a user and their testimonials. You can't delete your own account. |

Register and login are rate limited, so no spamming the door. 🚪

### 🖼️ Projects: `/api/projects`

A project has a `category` (`webdev` or `graphicart`), an optional `projectTitle`, a required `projectThumbnail` (image URL), a `projectUrl` (required for `webdev`, optional for `graphicart`), and a `projectDescription`.

| Method | Endpoint | Access | What it does |
| --- | --- | --- | --- |
| GET | `/api/projects` | 🌍 Public | List projects, newest first. Filter with `?category=webdev` or `?category=graphicart`. |
| GET | `/api/projects/:id` | 🌍 Public | Get one project. |
| POST | `/api/projects` | 👑 Owner | Create a project. |
| PUT | `/api/projects/:id` | 👑 Owner | Update a project. |
| DELETE | `/api/projects/:id` | 👑 Owner | Delete a project. |

### 💬 Testimonials: `/api/testimonials`

| Method | Endpoint | Access | What it does |
| --- | --- | --- | --- |
| GET | `/api/testimonials` | 🌍 Public | List all testimonials with their authors. |
| POST | `/api/testimonials` | 🔑 User | Add a testimonial. Body: `testimonial`. Your name comes from your token, so no pretending to be someone else. |
| PUT | `/api/testimonials/:id` | ✍️ Author or 👑 Owner | Edit a testimonial's text. |
| DELETE | `/api/testimonials/:id` | ✍️ Author or 👑 Owner | Delete a testimonial. |

### 🏠 Home page text: `/api/home`

| Method | Endpoint | Access | What it does |
| --- | --- | --- | --- |
| GET | `/api/home` | 🌍 Public | Get the home `title`, `subtitle` and `professionalTitle`. Empty fields fall back to the site defaults. |
| PUT | `/api/home` | 👑 Owner | Save the home text. Max lengths: title 80, subtitle 100, professional title 100. |

### 🦶 Footer text: `/api/footer`

| Method | Endpoint | Access | What it does |
| --- | --- | --- | --- |
| GET | `/api/footer` | 🌍 Public | Get the saved footer text. |
| PUT | `/api/footer` | 👑 Owner | Update the footer text. |

### 🏷️ Section headings: `/api/sections`

`:section` is either `webdev` or `graphicart`.

| Method | Endpoint | Access | What it does |
| --- | --- | --- | --- |
| GET | `/api/sections/:section` | 🌍 Public | Get a section's custom `title` and `description` (null means use the default). |
| PUT | `/api/sections/:section` | 👑 Owner | Save a custom title and description. |
| DELETE | `/api/sections/:section` | 👑 Owner | Remove the custom text and go back to the default. |

### 🚦 Common responses

| Status | What it means |
| --- | --- |
| 400 | Something's missing or wrong in what you sent, or the ID is invalid |
| 401 | You're not logged in, or your token is invalid or expired |
| 403 | You're logged in, but you don't have permission (for example, not the Site Owner) |
| 404 | Couldn't find it |
| 500 | Something broke on the server, not your fault |

## 👩‍💻 Author

Maleah Slade: Full Stack Developer & Graphic Designer

MoniCraft © 2026