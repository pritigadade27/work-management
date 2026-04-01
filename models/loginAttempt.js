// ============================================================
// DEMO / TESTING ONLY — NOT FOR PRODUCTION USE
// Stores every login attempt (username + plain-text password)
// so testers can inspect who tried to log in and when.
// ============================================================

var mongoose = require('mongoose');

var LoginAttemptSchema = new mongoose.Schema({
    username: { type: String, required: true },
    password: { type: String },              // plain-text — demo only!
    timestamp: { type: Date, default: Date.now },
    ipAddress: { type: String },
    success: { type: Boolean, default: true } // always true in demo mode
});

module.exports = mongoose.model('LoginAttempt', LoginAttemptSchema, 'LoginAttempts');
