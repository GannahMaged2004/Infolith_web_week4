# Blog REST API with JWT Auth

A small, submission-ready REST API for users, blog posts, and nested comments. It uses Express, MongoDB/Mongoose, bcrypt password hashing, and JWT bearer authentication.

## Submission details

- GitHub repo: add your repository URL here before submitting
- Deployed API URL: add your Render or Railway URL here after deployment
- Postman collection: `postman/Blog-REST-API.postman_collection.json`


## Features

- Register, log in, and view the authenticated user
- Public post listing and individual posts with comments
- Protected create, update, and delete routes
- Ownership rules: users can only change their own posts and comments
- Pagination, Mongoose validation, consistent JSON errors, and cascading comment deletion
- Seed script, API tests, Postman collection, and Render configuration

## API routes

| Method | Route | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Public | Register and return a JWT |
| POST | `/api/auth/login` | Public | Log in and return a JWT |
| GET | `/api/auth/me` | JWT | Get the current user |
| GET | `/api/posts` | Public | List posts (`page`, `limit`) |
| POST | `/api/posts` | JWT | Create a post |
| GET | `/api/posts/:postId` | Public | Get a post and its comments |
| PATCH | `/api/posts/:postId` | Owner | Update a post |
| DELETE | `/api/posts/:postId` | Owner | Delete a post and its comments |
| POST | `/api/posts/:postId/comments` | JWT | Add a comment |
| PATCH | `/api/posts/:postId/comments/:commentId` | Owner | Update a comment |
| DELETE | `/api/posts/:postId/comments/:commentId` | Owner | Delete a comment |

## Local setup

Requirements: Node.js 18+ and either local MongoDB or a free MongoDB Atlas database.

```bash
git clone YOUR_GITHUB_REPO_URL
cd blog-rest-api-jwt
npm install
cp .env.example .env
```

Edit `.env` with your MongoDB connection string and a long random `JWT_SECRET`. Never commit `.env`.

```bash
npm run seed
npm test
npm run dev
```

The API runs at `http://localhost:3000`. Seed login: `ada@example.com` / `Password123!`.

## Deployment

This repo includes `render.yaml` for a free Render web service. Create a new Web Service in Render and set:

- Build command: `npm ci`
- Start command: `npm start`
- Environment variables: `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`

After deployment, paste the live base URL into the "Submission details" section above and set the Postman collection variable `baseUrl` to that same URL.

## Example curl flow

Register and copy the returned token:

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Alex","email":"alex@example.com","password":"Password123!"}'
```

Create a post:

```bash
curl -X POST http://localhost:3000/api/posts \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"My first post","content":"Hello from the API."}'
```

List posts:

```bash
curl "http://localhost:3000/api/posts?page=1&limit=10"
```

Add a comment:

```bash
curl -X POST http://localhost:3000/api/posts/POST_ID/comments \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"content":"Nice post!"}'
```

## Postman

Import `postman/Blog-REST-API.postman_collection.json`. Run **Register** or **Login** first; its test script automatically stores the JWT. **Create Post** and **Create Comment** similarly store their IDs.

For the deployed API, change the collection variable `baseUrl` to your live URL.


## Example results

```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "66a...",
    "name": "Alex",
    "email": "alex@example.com"
  }
}
```

```json
{
  "posts": [],
  "pagination": { "page": 1, "limit": 10, "total": 0, "pages": 0 }
}
```

## Local verification

Run these commands to verify the project locally:

```bash
npm run check
npm test
```

Current automated coverage checks:

- registration returns a JWT and public user data
- protected post creation rejects unauthenticated requests
- post listing returns pagination metadata
- nested comment creation works for authenticated users

You can also capture screenshots of successful Postman requests or terminal `curl` responses and add them to this README before submission if your course expects visual proof.

## Security notes

Passwords are hashed with bcrypt and never returned. JWTs expire after seven days by default. Write routes require `Authorization: Bearer <token>`, and update/delete operations verify resource ownership. Production secrets belong only in deployment environment variables.

## Reflection

The main challenge was keeping authentication and ownership checks consistent across two related resources. A shared JWT middleware keeps authentication in one place, while each update/delete controller checks the stored author ID. Nesting comment routes makes the post relationship explicit. With more time, I would add integration tests backed by a temporary MongoDB instance, request rate limiting, refresh tokens, and API documentation generated from an OpenAPI specification.
"# Infolith_web_week4" 
