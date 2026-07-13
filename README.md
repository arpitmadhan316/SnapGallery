# SnapGallery

🔗 **[Live Demo](https://snap-gallery-nine.vercel.app/)**

An image-sharing social network platform powered by a robust Node.js, Express, and MongoDB backend. 

##  Core Features

- **User Authentication** — Secure registration and login using JWT and bcrypt.
- **Optimized Media Uploads** — Direct image streaming to Cloudinary via Multer memory storage.
- **Dynamic Social Graph** — Follow/unfollow mechanism with atomic database updates.
- **Personalized Feed** — Algorithmic feed generation using MongoDB's `$in` operator to query follow-graphs.
- **RESTful API** — Fully structured API endpoints for users, posts, and engagement (likes/searches).

##  Tech Stack

| Layer | Technology |
|---|---|
| **Backend** | Node.js, Express.js (ES6 Modules) |
| **Database** | MongoDB (Mongoose ODM) |
| **Auth & Security** | JWT (jsonwebtoken), bcryptjs |
| **Media Pipeline** | multer (memory storage) → Cloudinary |
| **Client** | Vanilla JavaScript, HTML, CSS |

##  Project Structure

```text
SnapGallery/
├── public/                # Static client files (HTML/CSS/JS)
├── src/                   # Core Backend Logic
│   ├── config/
│   │   └── db.js          # Database connection
│   ├── controllers/
│   │   ├── authController.js  
│   │   ├── postController.js  
│   │   └── userController.js  
│   ├── middleware/
│   │   └── auth.js        # JWT verification 
│   ├── models/
│   │   ├── Post.js        # Post schema (author ref, media URL)
│   │   └── User.js        # User schema (social graph arrays)
│   ├── routes/
│   │   ├── auth.js        
│   │   ├── posts.js       
│   │   └── users.js       
│   └── utils/
│       └── cloudinary.js  # Cloud Storage config
├── .env                   
├── package.json
└── server.js              # Server entry point
```

##  Setup & Installation

### Prerequisites
* Node.js v18+
* MongoDB (local or Atlas)
* Cloudinary API Credentials

### Installation
1. **Clone the repository:**

```bash
git clone [https://github.com/arpitmadhan316/SnapGallery]
cd SnapGallery
```

2. **Install dependencies:**

 ```bash
 npm install
 ```
3. **Environment Setup:**
Create a `.env` file in the root directory:

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017
JWT_SECRET=your_jwt_secret_here
CLOUD_NAME=your_cloudinary_name
CLOUD_API_KEY=your_cloudinary_key
CLOUD_API_SECRET=your_cloudinary_secret
```
##  API Reference

### Auth Routes (`/api/auth`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| POST | `/register` | Register new user |
| POST | `/login` | Authenticate & receive JWT |
| GET | `/me` | Get authenticated user data |

### Post Routes (`/api/posts`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| GET | `/feed` | Fetch posts from followed users |
| POST | `/`  | Create post (multipart/form-data) |
| GET | `/user/:userId`  | Fetch user-specific posts |
| DELETE | `/:id` | Delete owned post |
| PUT | `/:id/like` | Toggle post like |

### User Routes (`/api/users`)
| Method | Endpoint | Description |
| :--- | :---  | :--- |
| GET | `/search?q=`  | Search users by username |
| GET | `/:id` | Fetch user profile |
| PUT | `/:id/follow` | Toggle follow status |

##  Architecture Highlights

* **Feed Generation:** Uses `Post.find({ author: { $in: user.following } })` — an efficient query avoiding heavy aggregation pipelines for faster read times.
* **Upload Pipeline:** Employs `multer(memoryStorage)` piped directly to `cloudinary.uploader.upload_stream()`, saving the resulting URL to MongoDB and bypassing local disk I/O.
* **Graph Consistency:** `followers` and `following` arrays are updated atomically to prevent race conditions during concurrent user actions.
