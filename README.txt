
Prince Style — Custom Website (Node + Express + SQLite)
------------------------------------------------------

What's included:
- server.js : Express server with REST API for products, image upload (multer), SQLite DB.
- public/   : Frontend (index.html, admin.html, styles, scripts)
- uploads/  : Uploaded product images (created at runtime)
- data.sqlite : SQLite DB (created at runtime)

How to run locally (requires Node.js installed):
1. unzip the package and open a terminal in the project folder.
2. run: npm init -y
3. run: npm install express multer sqlite3 body-parser
4. run: node server.js
5. open http://localhost:3000 in your browser
6. Admin panel: http://localhost:3000/admin.html

Notes:
- The admin panel is intentionally simple (no auth). For production, add authentication.
- Images are stored in /uploads and served statically.
- For deployment, use a Node-capable host (Heroku, Render, DigitalOcean, etc.) and set up HTTPS.
- You can replace the WhatsApp number inside public files with your correct number.

If you want, I can:
- Add authentication (username/password) to admin.
- Deploy it to Heroku/Render for you.
- Convert to Dockerfile for easy deploy.
