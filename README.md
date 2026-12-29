# MoniCraft: Customizable MERN Portfolio for Maleah Slade

MoniCraft is a customizable personal portfolio built with the MERN stack (MongoDB, Express, React, Node). Think of it as a portfolio site you can actually redecorate: change the text, swap the projects, make it yours. 🪴

This deployment is the portfolio of Maleah Slade: Full Stack Developer, Product Designer and Communications Specialist.

The home page is a brownstone at night, full of confused neighbors. Pull the lever on the switch box (click the dial) and the windows light up one by one, and each neighbor's speech bubble changes from puzzled to "got it!" Thirty seconds later the lights reset, so you can do it again. 💡

## 🔗 Live Links

| What | URL |
| --- | --- |
| GitHub repository | https://github.com/MaleahSlade/MoniCraft |
| Live site | https://www.maleahmslade.com |
| Vercel address | https://moni-craft.vercel.app |
| Backend (Render web service) | https://monicraft-api.onrender.com |

## ✨ Features

### For visitors
- **Animated home page:** layered, hand-drawn brownstone art with a lever, flickering windows, streetlights and speech bubbles. Phones show the three people; larger screens add the dog and cat.
- **Web Development and Graphic Design pages:** a short introduction, a featured project banner, a grid of more work, and the toolkit, plus how I build or design. The Web Development banner shows the first project in your order; the Graphic Design banner always shows the PCAPP case study.
- **Project pages:** web projects read as case studies (problem, feedback and changes, hardest part, result). Design projects show the purpose, the process, the linked work and client feedback.
- **PCAPP case study:** a public affairs campaign with its chapters, social media feeds, a behind-the-shot photo and more photos and videos.
- **Fine Art page:** charcoal, collage and mixed media pieces in picture frames, with category filters and a large view (arrow keys and Escape work).
- **MS 447 Weekly PTA Newsletter:** an inbox-style reader at `/newsletter/ms447`.
- **About Me page** with testimonials, and buttons to view or download the resume.
- Sign up and log in with email and password, or with GitHub, and reset a forgotten password by email. Logged-in users can add a testimonial under their name and edit or delete it. New and edited testimonials appear after the Site Owner approves them.

### For the Site Owner 👑
- Add, edit, reorder and delete projects.
- Fill in each project page one section at a time, with an **Edit** button beside each section on the page. Empty sections stay hidden from visitors.
- Edit the PCAPP case study, adding photos and videos as links.
- Add, edit, reorder and delete Fine Art pieces by uploading a picture or pasting a link.
- Upload, replace or remove the resume.
- Write, save drafts of and publish newsletter issues.
- Edit the home text, About Me page, section headings and descriptions, and footer.
- Edit or remove users, and approve or delete testimonials.

### Accessibility ♿
- A page-specific browser tab title
- Reduced-motion support on the home animation
- One screen reader summary when the lights come on
- A visible focus ring on the lever, and Escape to close the menu

### Making it your own 🪴
Much of the text is editable on the site. Some things still live in the code: the logo, your name in several places, the home page art and speech bubble lines, and the newsletter name and sender.

## 🧰 Tech Stack

- **Frontend:** React 19, Vite, React Router 7, Axios, heic-to (converts HEIC photos)
- **Backend:** Node.js, Express 5, Mongoose, Nodemailer (password reset email)
- **Database:** MongoDB Atlas
- **Auth:** JSON Web Tokens (JWT), bcrypt password hashing, GitHub OAuth through Passport
- **Hosting:** Render (backend), Vercel (frontend)

## 🗂️ Project Structure

The frontend is what visitors see (the storefront). The backend is the stockroom: it holds the data and decides who's allowed in.

```
MoniCraft/
├── Backend/
│   ├── config/        passport (GitHub OAuth) setup
│   ├── models/        User, Project, Testimonial, NewsletterIssue, PcappPage,
│   │                  ArtPiece, ArtImage, Resume, HomeContent, AboutContent,
│   │                  FooterContent, SectionContent
│   ├── routes/        API route files
│   ├── utils/         auth helpers (JWT, Site Owner check) and mailer
│   └── server.js
└── Frontend/MoniCraft-Frontend/
    ├── src/           api, assets, components, constants, context,
    │                  hooks, pages, routes, styles, utils
    └── vercel.json    sends page routes to index.html
```

## 🚀 Setting Up and Running Locally

You'll run two things at once: the backend (the stockroom) and the frontend (the storefront). Two terminals, one project. Let's go.

### What you need first

- [Node.js](https://nodejs.org/) 20.19 or newer (or 22.12 or newer)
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
| `GMAIL_USER` | The Gmail address that sends password reset emails |
| `GMAIL_APP_PASSWORD` | A Gmail app password for that address, never your normal password |
| `SITE_URL` | The website the reset link opens. Locally: `http://localhost:5173` |
| `TRUST_PROXY_HOPS` | Optional. How many proxies sit in front of the API, for rate limiting. Defaults to 3 on Render and 0 elsewhere. |

The GitHub values are optional (the server runs without them, with GitHub login off). The Gmail values are only needed for password reset. Some hosts block email ports on free plans.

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

Open the address Vite prints (usually http://localhost:5173) and turn on the lights. 💡

### 5. Make yourself the Site Owner 👑

Everybody who signs up starts as a **Reviewer**, like a guest at a party. To get the keys to the house, register an account on the site, then open your database (in Atlas: **Browse Collections > users**) and change your user's `classification` from `Reviewer` to `Site Owner`. Log out and back in, and the owner tools show up.

### Production build

```bash
cd Frontend/MoniCraft-Frontend
npm run build      # outputs to dist/
npm run preview    # serves the build locally
```

When you deploy the frontend, set `VITE_API_URL` to your backend's `/api` URL (for example `https://monicraft-api.onrender.com/api`). Page routes also need to be rewritten to `index.html`, or refreshing a page will give you a 404. `vercel.json` handles this on Vercel. Also: `VITE_` variables get baked into the site and anyone can read them, so never put secrets in there. It's a billboard, not a vault. 📢

## 📡 API Endpoints

Think of the API as a restaurant. The frontend is the customer, the endpoints are the menu, and the backend is the kitchen. Some items anyone can order, and some are staff only.

Base URL: `https://monicraft-api.onrender.com/api` (locally `http://localhost:3001/api`)

The free Render plan sleeps when idle, so the first request can take about a minute. ☕

Protected routes need this header: `Authorization: Bearer <token>`. You get a token when you register or log in, and it expires after 2 hours.

**Who can use it:**
- 🌍 **Public:** anyone
- 🔑 **User:** any logged-in user
- 👑 **Owner:** only a logged-in user whose classification is `Site Owner`

### 👤 Users and auth: `/api/users`

| Method | Endpoint | Access | What it does |
| --- | --- | --- | --- |
| POST | `/api/users/register` | 🌍 Public | Create an account. Body: `firstName`, `lastName`, `username`, `email`, `password` (min 8 characters). Returns a token and the user. |
| POST | `/api/users/login` | 🌍 Public | Log in. Body: `email`, `password`. Returns a token and the user. |
| POST | `/api/users/forgot-password` | 🌍 Public | Email a reset link. Body: `email`. The answer is the same whether or not the account exists. |
| POST | `/api/users/reset-password` | 🌍 Public | Set a new password. Body: `token`, `password`. The link works once and expires after 30 minutes. |
| GET | `/api/users/me` | 🔑 User | Get the user you're logged in as. |
| GET | `/api/users/auth/github` | 🌍 Public | Starts GitHub login (sends you to GitHub). |
| GET | `/api/users/auth/github/callback` | 🌍 Public | GitHub sends you back here, then you're redirected to the frontend with a token. |
| GET | `/api/users/auth/failure` | 🌍 Public | What you get when GitHub login fails (401). |
| GET | `/api/users` | 👑 Owner | List all users (names, username, email, classification). |
| PUT | `/api/users/:id` | 👑 Owner | Edit a user's `firstName`, `lastName`, `username` or `email`. |
| DELETE | `/api/users/:id` | 👑 Owner | Delete a user and their testimonials. You can't delete your own account. |

Register, login and reset-password share a limit of 10 attempts per IP every 15 minutes, and forgot-password allows 5, so no spamming the door. 🚪

### 🖼️ Projects: `/api/projects`

A project needs a `category` (`webdev` or `graphicart`) and a `projectThumbnail` (image URL). Web projects also need a `projectUrl`, unless `newsletter` is true.

| Field | What it holds |
| --- | --- |
| `projectTitle`, `projectDescription` | Title and short summary for the overview card |
| `projectUrl`, `repoUrl` | Live link and repository link |
| `detailImages` | Up to 3 extra images for a graphic design project page |
| `newsletter` | Points "View Live Project" at the newsletter page |
| `pageDescription`, `sections` | Page text and image blocks |
| `caseStudy` | Web case study: role, problem, feedback and changes, hardest part, result |
| `graphic` | Design story: client, role, process, client feedback |

| Method | Endpoint | Access | What it does |
| --- | --- | --- | --- |
| GET | `/api/projects` | 🌍 Public | List projects in the owner's order (new ones first). Filter with `?category=webdev` or `?category=graphicart`. |
| GET | `/api/projects/:id` | 🌍 Public | Get one project. |
| PUT | `/api/projects/order` | 👑 Owner | Save the order. Body: `ids`. |
| POST | `/api/projects` | 👑 Owner | Create a project. |
| PUT | `/api/projects/:id` | 👑 Owner | Update a project. |
| DELETE | `/api/projects/:id` | 👑 Owner | Delete a project. |

### 💬 Testimonials: `/api/testimonials`

| Method | Endpoint | Access | What it does |
| --- | --- | --- | --- |
| GET | `/api/testimonials` | 🌍 Public | List approved testimonials with their authors. |
| GET | `/api/testimonials/mine` | 🔑 User | Get your own, even while it is pending. |
| GET | `/api/testimonials/all` | 👑 Owner | List all, pending included. |
| PUT | `/api/testimonials/:id/approve` | 👑 Owner | Approve one. Body: the `testimonial` text you read. |
| POST | `/api/testimonials` | 🔑 User | Add a testimonial. Body: `testimonial`, plus `firstName` and `lastName` if your account has none. Your account comes from your token, so no pretending to be someone else. |
| PUT | `/api/testimonials/:id` | ✍️ Author or 👑 Owner | Edit a testimonial's text. |
| DELETE | `/api/testimonials/:id` | ✍️ Author or 👑 Owner | Delete a testimonial. |

### 🏠 Home page text: `/api/home`

| Method | Endpoint | Access | What it does |
| --- | --- | --- | --- |
| GET | `/api/home` | 🌍 Public | Get the home `title`, `subtitle` and `professionalTitle`. Empty fields fall back to the site defaults. |
| PUT | `/api/home` | 👑 Owner | Save the home text. Max lengths: title 80, subtitle 100, professional title 100. |

### 🙋 About Me: `/api/about`

| Method | Endpoint | Access | What it does |
| --- | --- | --- | --- |
| GET | `/api/about` | 🌍 Public | Get the `title`, `subtitle`, `body` and `photo`. Null means use the default. |
| PUT | `/api/about` | 👑 Owner | Save the About Me page. Max lengths: title 80, subtitle 100, body 10,000. |
| GET | `/api/about/resume/info` | 🌍 Public | The resume's file name and type (null if none). |
| GET | `/api/about/resume` | 🌍 Public | View the resume. Add `?download=1` to save it. |
| PUT | `/api/about/resume?name=file.pdf` | 👑 Owner | Upload a PDF, DOC, DOCX, JPEG or PNG (up to 5 MB). |
| DELETE | `/api/about/resume` | 👑 Owner | Remove the resume. |

### 🎨 Fine Art: `/api/art`

A piece needs a `category` (`charcoal`, `collage` or `mixedmedia`) and an `image`. `title` and `caption` are optional.

| Method | Endpoint | Access | What it does |
| --- | --- | --- | --- |
| GET | `/api/art` | 🌍 Public | List pieces. |
| GET | `/api/art/images/:id` | 🌍 Public | Get an uploaded picture. |
| POST | `/api/art/images` | 👑 Owner | Upload a JPEG or PNG (up to 5 MB). |
| POST | `/api/art` | 👑 Owner | Add a piece. |
| PUT | `/api/art/order` | 👑 Owner | Save the order. Body: `ids`. |
| PUT | `/api/art/:id` | 👑 Owner | Update a piece. |
| DELETE | `/api/art/:id` | 👑 Owner | Delete a piece. |

### 📋 PCAPP case study: `/api/pcapp`

| Method | Endpoint | Access | What it does |
| --- | --- | --- | --- |
| GET | `/api/pcapp` | 🌍 Public | Get the saved page (`content` is null until first saved). |
| PUT | `/api/pcapp` | 👑 Owner | Save the page. Pictures and videos are links. |

### 📰 Newsletter: `/api/newsletter`

An issue has a `subject`, a `date` (`YYYY-MM-DD`), an optional `preview` line, the pasted `html` (requests up to 1 MB) and a `published` flag.

| Method | Endpoint | Access | What it does |
| --- | --- | --- | --- |
| GET | `/api/newsletter` | 🌍 Public | List published issues (without the HTML). |
| GET | `/api/newsletter/:id` | 🌍 Public | Get one published issue. |
| GET | `/api/newsletter/all` | 👑 Owner | List all issues, drafts included. |
| GET | `/api/newsletter/all/:id` | 👑 Owner | Get any issue. |
| POST | `/api/newsletter` | 👑 Owner | Create an issue. |
| PUT | `/api/newsletter/:id` | 👑 Owner | Update an issue. |
| DELETE | `/api/newsletter/:id` | 👑 Owner | Delete an issue. |

Pasted newsletter code is shown in a sandboxed frame: scripts don't run, and links open in a new tab.

### 🦶 Footer text: `/api/footer`

| Method | Endpoint | Access | What it does |
| --- | --- | --- | --- |
| GET | `/api/footer` | 🌍 Public | Get the saved footer text. |
| PUT | `/api/footer` | 👑 Owner | Update the footer text. |

### 🏷️ Section headings: `/api/sections`

`:section` is `webdev`, `graphicart` or `fineart`.

| Method | Endpoint | Access | What it does |
| --- | --- | --- | --- |
| GET | `/api/sections/:section` | 🌍 Public | Get a section's custom `title` and `description` (null means use the default). |
| PUT | `/api/sections/:section` | 👑 Owner | Save a custom title, description or both. |
| DELETE | `/api/sections/:section` | 👑 Owner | Remove the custom description and go back to the default. |

### 🚦 Common responses

| Status | What it means |
| --- | --- |
| 400 | Something's missing or wrong in what you sent, or the ID is invalid |
| 401 | You're not logged in, or your token is invalid or expired |
| 403 | You're logged in, but you don't have permission (for example, not the Site Owner) |
| 404 | Couldn't find it |
| 500 | Something broke on the server, not your fault |

## 👩‍💻 Author

Maleah Slade: Full Stack Developer • Product Designer • Communications Specialist

MoniCraft © 2026