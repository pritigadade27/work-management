var bodyParser = require('body-parser');
var mime = require('mime');
var urlencodedParser = bodyParser.urlencoded({ extended: false });
const express = require('express');
const teams = require("../models/team");
const user = require("../models/authUser");
const task = require("../models/task");
const jobpool = require("../models/jobpool");
const profile = require("../models/profilemodel");
var random = require('random');
const notify = require("../models/notify");
const asyncHandler = require('../utils/asyncHandler');
const routes = express.Router();

routes.get('/addtask', asyncHandler(async (req, res) => {
    const id = req.session.userid;
    const data = await teams.find({ employerid: id });

    if (!data || data.length === 0) {
        return res.render('addtask', { data: [] });
    }

    const empids = data.map(item => item.employeeid);
    const usersList = await user.find({ _id: { $in: empids } });
    res.render('addtask', { data: usersList });
}));

routes.post('/rest/:id/addtask', urlencodedParser, asyncHandler(async (req, res) => {
    try {
        const empid = Number(req.params.id);
        const employerid = Number(req.session.userid);
        const { task: taskName, message, date } = req.body;

        if (!taskName || !message || !date) {
            return res.status(400).send({ status: 0, message: "Missing required fields" });
        }

        if (empid === 9) {
            const newjobpool = new jobpool();
            newjobpool._id = Date.now() + random.int(1, 1000);
            newjobpool.employerid = employerid;
            newjobpool.status = 0;
            newjobpool.task = taskName;
            newjobpool.message = message;
            newjobpool.date = date;
            await newjobpool.save();
            return res.send({ status: 1 });
        }

        const newtask = new task();
        newtask._id = Date.now() + random.int(1, 1000);
        newtask.employeeid = empid;
        newtask.employerid = employerid;
        newtask.task = taskName;
        newtask.message = message;
        newtask.date = date;
        newtask.status = 0;
        await newtask.save();

        const newnotify = new notify();
        newnotify._id = Date.now() + random.int(1, 1000);
        newnotify.userid = empid;
        newnotify.message = "Task added to you : " + taskName;
        await newnotify.save();

        res.send({ status: 1 });
    } catch (saveErr) {
        console.error('[DATABASE] Save Failure:', saveErr.message);
        res.status(500).send({ status: 0, message: "Database save failed: " + saveErr.message });
    }
}));

routes.get('/manage', asyncHandler(async (req, res) => {
    const userid = req.session.userid;
    const obj = await user.findOne({ _id: userid });
    if (!obj) {
        req.session = null;
        return res.redirect('/login');
    }

    if (obj.role == 1) {
        return res.redirect('/dashboard');
    }

    const tasksData = await task.find({ employerid: userid });

    if (tasksData && tasksData.length > 0) {
        const profilesList = [];
        const taskids = [];

        for (const item of tasksData) {
            taskids.push(item._id);
            const p = await profile.find({ _id: item.employeeid });
            profilesList.push(p);
        }

        const notification = await notify.findOne({ userid: { $in: taskids } });

        return res.render('manager_dashboard', {
            data: tasksData,
            names: profilesList,
            userid,
            notifications: notification,
            currentPage: 'dashboard'
        });
    }

    res.render('manager_dashboard', { data: [], names: [], userid, notifications: null, currentPage: 'dashboard' });
}));

routes.get('/dashboard', asyncHandler(async (req, res) => {
    const userid = req.session.userid;
    if (!userid) return res.redirect('/login');

    const obj = await user.findOne({ _id: userid });
    if (!obj) {
        req.session = null;
        return res.redirect('/login');
    }

    if (obj.role == 2) return res.redirect('/manage');

    const tasksList = await task.find({ employeeid: userid });
    res.render('dashboard', { data: tasksList, pendingcount: tasksList.length, userid, currentPage: 'dashboard' });
}));

routes.get('/rest/viewtask/:id', asyncHandler(async (req, res) => {
    const data = await task.find({ _id: req.params.id });
    if (data && data.length > 0) {
        return res.render('viewtask', { data, currentPage: 'tasks' });
    }
    res.status(404).send("Task not found");
}));

routes.post('/rest/submittask/:id', asyncHandler(async (req, res) => {
    const taskid = req.params.id;
    const { message, status } = req.body;

    if (!req.files || !req.files.file) {
        return res.status(400).send({ status: 0, message: "No file uploaded" });
    }

    const { data: filedata, mimetype: filetype, name: filename } = req.files.file;
    const datetime = new Date();

    const newnotify = new notify();
    newnotify._id = random.int(200, 624233232);
    newnotify.userid = taskid;
    newnotify.message = taskid + ": status changed";
    await newnotify.save();

    const updateData = {
        submissionmessage: message,
        status,
        submission: { name: filename, data: filedata, contentType: filetype },
        submissiondate: datetime
    };

    const updatedTask = await task.findOneAndUpdate({ _id: taskid }, updateData, { new: true });
    res.send({ status: 1 });
}));

routes.get('/rest/viewsubmisssion/:id/download', asyncHandler(async (req, res) => {
    const taskData = await task.findOne({ _id: req.params.id });

    if (taskData && taskData.submission && taskData.submission.data) {
        res.writeHead(200, {
            "Content-Disposition": "attachment;filename=" + req.params.id + "." + mime.getExtension(taskData.submission.contentType),
            'Content-Type': taskData.submission.contentType,
            'Content-Length': taskData.submission.data.length
        });
        res.write(taskData.submission.data);
        return res.end();
    }

    res.status(404).send("Submission not found");
}));

routes.get('/rest/submissions/:id', asyncHandler(async (req, res) => {
    const data = await task.find({ _id: req.params.id });
    if (data && data.length > 0) {
        return res.render('employerviewtasks', { data });
    }
    res.status(404).send("Task not found");
}));

module.exports = routes;