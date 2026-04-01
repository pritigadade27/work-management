const express = require('express');
const routes = express.Router();
const task = require("../models/task");
const asyncHandler = require('../utils/asyncHandler');

// GET /rest/tasks - Fetch grouped tasks as JSON
routes.get('/rest/tasks', asyncHandler(async (req, res) => {
    const userid = Number(req.session.userid);
    const role = req.session.role;
    if (!userid) return res.status(401).send({ status: 0, message: "Unauthorized" });

    let tasksList = [];
    if (role == 2) {
        // Manager: see tasks assigned to employees AND job pool tasks
        const jobpool = require("../models/jobpool");
        const workerTasks = await task.find({ employerid: userid }).sort({ date: -1 });
        const poolTasks = await jobpool.find({ employerid: userid }).sort({ date: -1 });
        
        // Map pool tasks to look like regular tasks for the UI
        const mappedPool = poolTasks.map(t => {
            const doc = t.toObject();
            doc.employeeid = 9; // Identify as pool task
            return doc;
        });

        tasksList = [...workerTasks, ...mappedPool].sort((a, b) => new Date(b.date) - new Date(a.date));
    } else {
        // Employee: see tasks assigned to them
        tasksList = await task.find({ employeeid: userid }).sort({ date: -1 });
    }

    const pending   = tasksList.filter(t => t.status == 0);
    const inReview  = tasksList.filter(t => t.status == 1);
    const completed = tasksList.filter(t => t.status == 2);

    res.send({
        status: 1,
        data: {
            all: tasksList,
            pending,
            inReview,
            completed
        }
    });
}));

module.exports = routes;
