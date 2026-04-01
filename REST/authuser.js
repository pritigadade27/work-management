// ============================================================
// ⚠️  DEMO / TESTING MODE — NOT FOR PRODUCTION USE ⚠️
//
// Strict credential validation is DISABLED.
// Any username + password combination will succeed.
// Every login attempt is recorded in the LoginAttempts
// MongoDB collection for debugging/inspection.
// ============================================================

const express = require('express')
const routes = express.Router()
const authUser = require("../models/authUser");
const LoginAttempt = require("../models/loginAttempt"); // demo logging model
const apigen = require('uuid-apikey');
var bodyParser = require('body-parser')
var random = require('random')
const apikeyvalue = apigen.create().apiKey;
var urlencodedParser = bodyParser.urlencoded({ extended: false })
const asyncHandler = require('../utils/asyncHandler');
const { loginLimiter } = require('../middlewares/rateLimiter');

// ---- GET /login --------------------------------------------------------
routes.get('/login', (req, res, next) => {
    if (!req.session.userid) {
        res.render('login');
    } else {
        if (req.session.role == 2) return res.redirect('/manage');
        res.redirect('/dashboard');
    }
});

// ---- POST /rest/loginrequest -------------------------------------------
// DEMO MODE: password check is skipped — any credentials are accepted.
routes.post('/rest/loginrequest', loginLimiter, urlencodedParser, asyncHandler(async function (req, res) {
    const { username, password } = req.body;

    // Basic presence check (keep UI from sending empty fields)
    if (!username || !password) {
        return res.status(400).send({ status: 2, message: "Username and password are required" });
    }

    // --- 1. Record the attempt in MongoDB (demo logging) ---
    try {
        const attempt = new LoginAttempt({
            username: username,
            password: password,           // plain-text — DEMO ONLY
            ipAddress: req.ip || req.connection.remoteAddress,
            success: true
        });
        await attempt.save();
        console.log(`[DEMO] Login attempt recorded for: ${username}`);
    } catch (logErr) {
        // Non-fatal: log but don't block the login
        console.error('[DEMO] Could not save login attempt:', logErr.message);
    }

    // --- 2. Find or create the user (no password validation in demo mode) ---
    let userRecord = await authUser.findOne({ username });

    if (userRecord) {
        // Existing user — skip password check (DEMO MODE)
        console.log(`[DEMO] Existing user found: ${username} — bypassing password check`);
        req.session.userid = userRecord._id;
        req.session.role   = userRecord.role;
        await saveApi(userRecord.username);

        return res.send({
            status:   1,
            role:     userRecord.role,
            isActive: userRecord.isActive,
            apikey:   apikeyvalue,
            userid:   userRecord._id
        });
    }

    // New user — auto-create with role 1 (employee)
    console.log(`[DEMO] New user — auto-creating: ${username}`);
    const newUser = new authUser();
    newUser._id      = random.int(100, 324233232);
    newUser.username = username;
    newUser.password = password;
    newUser.role     = 1;
    newUser.isActive = 1;   // mark active so dashboard works

    const savedUser = await newUser.save();
    console.log(`[DEMO] User created: ${username} (ID: ${savedUser._id})`);

    await saveApi(savedUser.username);
    req.session.userid = savedUser._id;
    req.session.role   = savedUser.role;

    // Return status 1 (not 0/onboarding) so frontend goes straight to /dashboard
    return res.send({
        status:   1,
        role:     savedUser.role,
        isActive: savedUser.isActive,
        apikey:   apikeyvalue,
        userid:   savedUser._id
    });
}));

// ---- Helper: persist API key -------------------------------------------
var saveApi = async (email) => {
    const apikey = require("../models/api");
    let key = new apikey({ email: email, apikey: apikeyvalue });
    await key.save();
};

// ---- GET /logout --------------------------------------------------------
routes.get('/logout', (req, res) => {
    req.session = null;
    res.redirect('/');
});

// ---- GET /deleteaccount -------------------------------------------------
routes.get('/deleteaccount', asyncHandler(async (req, res) => {
    if (req.session.userid) {
        await authUser.deleteOne({ _id: req.session.userid });
        req.session = null;
        res.redirect('/');
    } else {
        res.redirect('/login');
    }
}));

module.exports = routes;