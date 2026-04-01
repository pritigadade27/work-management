'use strict';

// ─── Load environment variables FIRST ────────────────────────────────────────
require('dotenv').config();

const express = require('express');
const path = require('path');
const fileUpload = require('express-fileupload');
const cookieSession = require('cookie-session');
const helmet = require('helmet');
const compression = require('compression');
const mongoSanitize = require('express-mongo-sanitize');

const mongoconnect = require('./mongoConfig');
const globalErrorHandler = require('./middlewares/errorMiddleware');
const { globalLimiter } = require('./middlewares/rateLimiter');

// ─── Route modules ────────────────────────────────────────────────────────────
const routes = require('./routes/getRoutes');
const events = require('./routes/event');
const restroutes = require('./REST/restRoutes');
const photoroutes = require('./REST/photo');
const jobpoolroutes = require('./REST/jobpool');
const authuser = require('./REST/authuser');
const teams = require('./REST/team');
const tasks = require('./REST/task');
const profileRoutes = require('./REST/profile');

// ─── Global path helper (used by legacy EJS renders) ─────────────────────────
global.appRoot = path.resolve(__dirname);

// ─── Connect to MongoDB ───────────────────────────────────────────────────────
mongoconnect();

// ─── Bootstrap Express ───────────────────────────────────────────────────────
const app = express();

// Security headers
app.use(helmet({
    contentSecurityPolicy: false // disabled so existing inline scripts/styles still work
}));

// Gzip compression
app.use(compression());

// Global rate limiting (disabled for development/testing)
// app.use(globalLimiter);

// File uploads
app.use(fileUpload());

// View engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'html'));

// Session (secret from env)
app.use(cookieSession({
    name: 'wk_sess',
    keys: [process.env.SESSION_SECRET || 'fallback_dev_secret'],
    maxAge: 48 * 60 * 60 * 1000  // 48 hours
}));

// ─── Global Locals (Sync Session to UI) ──────────────────────────────────────
app.use((req, res, next) => {
    res.locals.userid = req.session.userid || null;
    res.locals.username = req.session.username || 'Guest';
    res.locals.role = req.session.role || 0;
    res.locals.appRoot = global.appRoot;
    next();
});

// Body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Sanitize MongoDB query injection (strips $ and . from req.body/params/query)
app.use(mongoSanitize());

// Static files
app.use(express.static('./public'));

// ─── Emergency cookie-clear route (run this if stuck in redirect loop) ───────
app.get('/clearsession', (req, res) => {
    req.session = null;
    res.send('<h2>Session cleared!</h2><a href="/login">Go to Login</a>');
});

// ─── Routes ──────────────────────────────────────────────────────────────────
app.use(routes);
app.use(restroutes);
app.use(events);
app.use(authuser);
app.use(jobpoolroutes);
app.use(profileRoutes);
app.use(photoroutes);
app.use(teams);
const taskAPI = require('./REST/taskAPI');
app.use(taskAPI);
app.use(tasks);

// ─── Global Error Handler (must be last) ─────────────────────────────────────
app.use(globalErrorHandler);

// ─── Start Server ─────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 8000;
app.listen(PORT, () => {
    console.log(`[Server] Running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
});

module.exports = app;