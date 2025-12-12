# CircuitCraft Backend

RESTful API backend for CircuitCraft built with Node.js, Express, and MySQL.

## 🚀 Deployment to Railway

### Quick Deploy

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin <your-backend-repo-url>
   git push -u origin main
   ```

2. **Deploy to Railway**
   - Go to [railway.app](https://railway.app)
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose your backend repository
   - Railway will auto-detect Node.js and start deployment

3. **Configure Environment Variables**
   In Railway dashboard, go to Variables tab and add:
   ```
   DB_PASS=your_mysql_password
   JWT_SECRET=your_secure_random_secret_key
   PORT=5000
   FRONTEND_URL=https://your-vercel-app.vercel.app
   ```

4. **Set up MySQL Database**
   - In Railway, click "New" → "Database" → "Add MySQL"
   - Railway will provide connection details
   - Update your environment variables with the MySQL credentials:
     ```
     MYSQL_HOST=<railway-provided-host>
     MYSQL_USER=<railway-provided-user>
     MYSQL_PASSWORD=<railway-provided-password>
     MYSQL_DATABASE=<railway-provided-database>
     ```

5. **Update server.js** to use Railway MySQL variables:
   ```javascript
   const pool = mysql.createPool({
     host: process.env.MYSQL_HOST || "localhost",
     user: process.env.MYSQL_USER || "root",
     password: process.env.MYSQL_PASSWORD || process.env.DB_PASS,
     database: process.env.MYSQL_DATABASE || "circuitcraft",
   });
   ```

6. **Run database setup** (one-time):
   - Use Railway's CLI or connect via MySQL client
   - Or add a setup script that runs on first deploy

## 📁 Project Structure

```
backend/
├── controllers/      # Request handlers
│   ├── userController.js
│   ├── equationController.js
│   ├── scoreController.js
│   └── contactController.js
├── routes/          # API route definitions
│   ├── userRoutes.js
│   ├── equationRoutes.js
│   ├── scoreRoutes.js
│   └── contactRoutes.js
├── models/          # Database models
│   ├── db.js
│   └── model.js
├── middleware/      # Express middleware
│   └── auth.js
├── server.js        # Main server file
├── setup-db.js      # Database setup script
└── package.json     # Dependencies
```

## 🔧 Local Development

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up environment variables**
   Create a `.env` file:
   ```env
   DB_PASS=your_mysql_password
   JWT_SECRET=your_secret_key
   PORT=5000
   FRONTEND_URL=http://localhost:8000
   ```

3. **Set up database**
   ```bash
   node setup-db.js
   ```

4. **Start server**
   ```bash
   npm start
   ```

   Server runs on `http://localhost:5000`

## 🌐 API Endpoints

### Authentication
- `POST /api/signup` - Create account
- `POST /api/login` - Login

### Equations
- `GET /api/equations` - Get user's equations (auth required)
- `POST /api/equations` - Save equation (auth required)

### Scores
- `GET /api/scores` - Get user's scores (auth required)
- `POST /api/scores` - Update scores (auth required)

### Contact
- `POST /api/contact` - Send message (auth required)

## 🔐 Environment Variables

Required:
- `DB_PASS` or `MYSQL_PASSWORD` - MySQL password
- `JWT_SECRET` - Secret key for JWT tokens

Optional:
- `PORT` - Server port (default: 5000)
- `FRONTEND_URL` - Frontend URL for CORS (default: allows all)
- `MYSQL_HOST` - MySQL host (default: localhost)
- `MYSQL_USER` - MySQL user (default: root)
- `MYSQL_DATABASE` - Database name (default: circuitcraft)

## 🗄️ Database Schema

- **users** - User accounts
- **equations** - Saved Boolean equations
- **game_scores** - Game scores
- **messages** - Contact form messages

Run `node setup-db.js` to create tables.

## 🔒 Security

- Passwords hashed with bcrypt
- JWT authentication
- CORS configured
- SQL injection protection via parameterized queries

## 📝 Notes

- Update `FRONTEND_URL` in Railway to match your Vercel frontend URL
- Railway provides MySQL automatically - use those credentials
- The server serves static files in development but not in production (frontend is separate)

## 🔗 Related

- Frontend repository: [Link to frontend repo]
- API URL: [Your Railway URL]

