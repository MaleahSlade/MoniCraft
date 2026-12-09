# MoniCraft: My Digital Terrarium

MoniCraft is a customizable personal portfolio built with the MERN stack (MongoDB, Express, React, Node). This deployment is **"Maleah's Digital Terrarium,"** the portfolio of Maleah Slade, a Full Stack Developer and Graphic Designer.

The home page is an interactive aquatic terrarium with three animated turtles, drawn in Procreate and layered with CSS. Each turtle leads to a section of the site:

- **Green turtle**: Web Development work
- **Pink turtle**: Graphic Design work
- **Orange turtle**: Testimonials, revealed below the tank

## Live Links

| What | URL |
| --- | --- |
| GitHub repository | https://github.com/MaleahSlade/MoniCraft |
| Frontend (deployed site) | https://moni-craft.vercel.app |
| Custom domain | https://www.maleahmslade.com |
| Backend (Render web service) | https://monicraft-api.onrender.com |

> The backend runs on Render's free plan, so the first request after a period of inactivity can take up to a minute while the service wakes up.

## Features

- Interactive animated terrarium (moving turtles, swaying water, rising bubbles, hover labels)
- Web Development and Graphic Design pages with sticky, stacking project cards
- Testimonials that any logged-in user can add, edit and delete (authors can change their own; the Site Owner can change any)
- Registration and login with email and password, or with GitHub (OAuth)
- **Site Owner** tools: add, edit and delete projects; edit the home title, subtitle and professional title; edit section headings and descriptions; edit footer text; manage users
- Footer credit that follows the home title (for example, "Maleah's Digital Terrarium is powered by MoniCraft ©")

## Tech Stack

- **Frontend:** React 19, Vite, React Router 7, Axios
- **Backend:** Node.js, Express 5, Mongoose
- **Database:** MongoDB Atlas
- **Auth:** JSON Web Tokens (JWT), bcrypt password hashing, GitHub OAuth through Passport
- **Hosting:** Render (backend), Vercel (frontend)

## Project Structure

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

## Setting Up and Running Locally

### Prerequisites

- [Node.js](https://nodejs.org/) 18 or newer
- A [MongoDB Atlas](https://www.mongodb.com/atlas) cluster (or a local MongoDB) and its connection string
- A GitHub OAuth app, only if you want GitHub login (see step 3)

### 1. Clone the repository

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

Open `Backend/.env` and fill in your values:

| Variable | Description |
| --- | --- |
| `MONGO_URI` | Your MongoDB connection string |
| `PORT` | Port for the API (default `3001`) |
| `JWT_SECRET` | A long random string used to sign login tokens |
| `GITHUB_CLIENT_ID` | From your GitHub OAuth app |
| `GITHUB_CLIENT_SECRET` | From your GitHub OAuth app |
| `GITHUB_CALLBACK_URL` | `http://localhost:3001/api/users/auth/github/callback` |
| `CLIENT_URL` | Allowed frontend origin(s) for CORS, comma-separated. Locally: `http://localhost:5173` |
| `CLIENT_REDIRECT_URL` | Where GitHub login sends the user afterward. Locally: `http://localhost:5173/auth/callback` |

Start the server:

```bash
npm run dev     # restarts on file changes
# or
npm start
```

You should see `MongoDB connected` and `Maleah's server running on port 3001`.

### 3. (Optional) Create a GitHub OAuth app

In GitHub, go to **Settings > Developer settings > OAuth Apps > New OAuth App** and use:

- Homepage URL: `http://localhost:5173`
- Authorization callback URL: `http://localhost:3001/api/users/auth/github/callback`

Copy the Client ID and a new Client Secret into `Backend/.env`. A GitHub OAuth app allows only one callback URL, so use a separate app for production.

### 4. Set up the frontend

In a second terminal:

```bash
cd Frontend/MoniCraft-Frontend
npm install
```

Create a file named `.env` in `Frontend/MoniCraft-Frontend` containing:

```
VITE_API_URL=http://localhost:3001/api
```

Start the dev server:

```bash
npm run dev
```

Open the address Vite prints (normally http://localhost:5173).

### 5. Make yourself the Site Owner

Everyone who registers starts as a **Reviewer**. To manage projects and site text, register an account on the site, then open your database (for example in Atlas, **Browse Collections > users**) and change your user's `classification` from `Reviewer` to `Site Owner`. Log out and back in.

### Production build

```bash
cd Frontend/MoniCraft-Frontend
npm run build      # outputs to dist/
npm run preview    # serves the build locally
```

When deploying the frontend, set `VITE_API_URL` to your backend's `/api` URL (for example `https://monicraft-api.onrender.com/api`) and rewrite all routes to `index.html` so page refreshes work. `VITE_` variables are built into the site and are public, so never put secrets in them.

## API Endpoints

Base URL: `https://monicraft-api.onrender.com/api` (locally `http://localhost:3001/api`).

Protected routes need the header `Authorization: Bearer <token>`. Tokens are returned by login and registration and expire after 2 hours.

**Access levels:** *Public* means anyone; *User* means any logged-in user; *Owner* means a logged-in user whose classification is `Site Owner`.

### Users and authentication: `/api/users`

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| POST | `/api/users/register` | Public | Create an account. Body: `username`, `email`, `password` (min 8 characters). Returns a token and the user. |
| POST | `/api/users/login` | Public | Log in. Body: `email`, `password`. Returns a token and the user. |
| GET | `/api/users/me` | User | Get the currently logged-in user. |
| GET | `/api/users/auth/github` | Public | Start GitHub login (redirects to GitHub). |
| GET | `/api/users/auth/github/callback` | Public | GitHub returns here; redirects to the frontend with a token. |
| GET | `/api/users/auth/failure` | Public | Returned when GitHub login fails (401). |
| GET | `/api/users` | Owner | List all users (username, email, classification). |
| PUT | `/api/users/:id` | Owner | Edit a user's `username` or `email`. |
| DELETE | `/api/users/:id` | Owner | Delete a user and their testimonials. You cannot delete your own account. |

Register and login are rate limited.

### Projects: `/api/projects`

A project has a `category` (`webdev` or `graphicart`), an optional `projectTitle`, a required `projectThumbnail` (image URL), a `projectUrl` (required for `webdev`, optional for `graphicart`), and a `projectDescription`.

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/api/projects` | Public | List projects, newest first. Filter with `?category=webdev` or `?category=graphicart`. |
| GET | `/api/projects/:id` | Public | Get one project. |
| POST | `/api/projects` | Owner | Create a project. |
| PUT | `/api/projects/:id` | Owner | Update a project. |
| DELETE | `/api/projects/:id` | Owner | Delete a project. |

### Testimonials: `/api/testimonials`

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/api/testimonials` | Public | List all testimonials with their authors. |
| POST | `/api/testimonials` | User | Add a testimonial. Body: `testimonial`. The author comes from the token. |
| PUT | `/api/testimonials/:id` | Author or Owner | Edit a testimonial's text. |
| DELETE | `/api/testimonials/:id` | Author or Owner | Delete a testimonial. |

### Home page text: `/api/home`

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/api/home` | Public | Get the home `title`, `subtitle` and `professionalTitle` (null fields use the site defaults). |
| PUT | `/api/home` | Owner | Save the home text. Max lengths: title 80, subtitle 100, professional title 100. |

### Footer text: `/api/footer`

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/api/footer` | Public | Get the saved footer text. |
| PUT | `/api/footer` | Owner | Update the footer text. |

### Section headings: `/api/sections`

`:section` is either `webdev` or `graphicart`.

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/api/sections/:section` | Public | Get a section's custom `title` and `description` (null means use the default). |
| PUT | `/api/sections/:section` | Owner | Save a custom title and description. |
| DELETE | `/api/sections/:section` | Owner | Remove the custom text and go back to the default. |

### Common responses

| Status | Meaning |
| --- | --- |
| 400 | Invalid or missing input, or an invalid ID |
| 401 | Not logged in, or the token is invalid or expired |
| 403 | Logged in, but not allowed (for example, not the Site Owner) |
| 404 | Not found |
| 500 | Server error |

## Author

Maleah Slade: Full Stack Developer & Graphic Designer

MoniCraft © 2026