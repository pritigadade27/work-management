const express=require('express')
const routes=express.Router()
const authUser=require('../models/authUser')
const notify=require('../models/notify')
var bodyParser = require('body-parser')
var random = require('random')
var urlencodedParser = bodyParser.urlencoded({ extended: false })
const asyncHandler = require('../utils/asyncHandler');

// Auth guard — protect all pages that require a logged-in session
const protectedRoutes = [
    '/dashboard', '/tasks', '/employees', '/profile',
    '/manage', '/teams', '/addtask',
    '/apply-leave', '/leave-approve',
    '/jobpool', '/empjobpool'
];
routes.get(protectedRoutes, (req, res, next) => {
    if (!req.session.userid) {
        return res.redirect('/login');
    }
    next();
});

// /demo - Instant Demo Mode with seeded data
routes.get('/demo', asyncHandler(async (req, res) => {
    const taskModel = require('../models/task');
    const teamModel = require('../models/team');
    const leaveModel = require('../models/leavemodel');
    const profileModel = require('../models/profilemodel');
    const authUserModel = require('../models/authUser');

    // 1. Setup Demo Manager (GUEST)
    let guestManager = await authUserModel.findOne({ _id: 99999 });
    if (!guestManager) {
        guestManager = new authUserModel({
            _id: 99999,
            username: 'demo_manager',
            password: 'demo_password',
            role: 2 // Manager
        });
        await guestManager.save();
        
        await new profileModel({ _id: 99999, name: 'Demo Manager' }).save().catch(e => console.log("Profile already exists"));
    }

        // 3. Setup demo staff - ensure they exist
        const staffData = [
            { id: 90001, name: 'Alice Smith', username: 'alice_demo' },
            { id: 90002, name: 'Bob Johnson', username: 'bob_demo' },
            { id: 90003, name: 'Charlie Davis', username: 'charlie_demo' }
        ];

        // Clear any old messy demo data to ensure a clean state
        await teamModel.deleteMany({ employerid: 99999 });
        await taskModel.deleteMany({ employerid: 99999 });
        await leaveModel.deleteMany({ employerid: 99999 });

        for (const s of staffData) {
            // Delete old auth/profile for these IDs to avoid unique constraints
            await authUserModel.deleteOne({ _id: s.id });
            await profileModel.deleteOne({ _id: s.id });
            
            await new authUserModel({ _id: s.id, username: s.username, password: 'password', role: 1 }).save();
            await new profileModel({ _id: s.id, name: s.name }).save();
            
            await new teamModel({ _id: random.int(1000, 999999), employerid: 99999, employeeid: s.id }).save();
        }

        // 4. Seed new demo tasks
        const tasks = [
            { task: 'Prepare Q3 Reports', msg: 'Need the financial breakdown by Friday.', empid: 90001 },
            { task: 'Update Landing Page', msg: 'New branding colors need to be applied.', empid: 90002 },
            { task: 'Staff Meeting Notes', msg: 'Summarize the points from this morning.', empid: 90003 }
        ];
        for (const t of tasks) {
            await new taskModel({
                _id: random.int(1000, 999999),
                employerid: 99999,
                employeeid: t.empid,
                task: t.task,
                message: t.msg,
                date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
                status: 0
            }).save();
        }

        // 4. Seed a leave request
        await new leaveModel({
            _id: random.int(1000, 999999),
            employerid: 99999,
            employeeid: 90001,
            leavetype: 'Vacation',
            startdate: new Date(),
            enddate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
            message: 'Family trip.',
            status: 0
        }).save();

    // 5. Establish session and redirect
    req.session.userid = 99999;
    req.session.username = 'Demo Manager';
    req.session.role = 2;
    res.redirect('/manage');
}));
routes.get('/', (req, res, next) => {
    if (req.session.userid) {
        if (req.session.role == 2) return res.redirect('/manage');
        return res.redirect('/dashboard');
    }
    res.render('index', { 'username': 'Guest', currentPage: 'home' });
});



routes.get('/apply-leave', (req, res) => {
    res.render('leaveform', { currentPage: 'leaves' });
})





routes.post('/requestlogin', (req, res) => {
    res.render('login');
})


// /profile - Render profile update page
routes.get('/profile', (req, res) => {
    res.render('profile', { 
        username: req.session.username || 'User', 
        userid: req.session.userid,
        isNew: false, // assuming existing user for /profile link
        currentPage: 'profile'
    });
});

// /tasks - Dedicated Kanban task view for BOTH roles
routes.get('/tasks', asyncHandler(async (req, res) => {
    const userid = req.session.userid;
    if (!userid) return res.redirect('/login');

    const task = require('../models/task');
    let tasksList;

    if (req.session.role == 2) {
        // Manager: see tasks they assigned to others
        tasksList = await task.find({ employerid: userid });
    } else {
        // Employee: see tasks assigned to them
        tasksList = await task.find({ employeeid: userid });
    }

    const pending   = tasksList.filter(t => t.status == 0);
    const inReview  = tasksList.filter(t => t.status == 1);
    const completed = tasksList.filter(t => t.status == 2);

    const team = require('../models/team');
    const userModel = require('../models/authUser');
    let teamData = [];
    if (req.session.role == 2) {
        const teamRecords = await team.find({ employerid: userid });
        const empids = teamRecords.map(item => item.employeeid);
        teamData = await userModel.find({ _id: { $in: empids } });
    }

    res.render('tasks', {
        data: tasksList,
        pending,
        inReview,
        completed,
        teamData,
        currentPage: 'tasks'
    });
}));

// /employees - Team management for Managers
routes.get('/employees', (req, res) => {
    if (req.session.role != 2) {
        return res.redirect('/dashboard'); // Non-managers can't see employee list
    }
    res.redirect('/teams');
});


routes.get('/switch_role', asyncHandler(async (req, res, next) => {
    const obj = await authUser.findOne({ _id: req.session.userid });
    if (!obj) {
        return res.redirect('/logout');
    }

    if (obj.role == 1) {
        obj.role = 2;
        await obj.save();
        req.session.role = 2;
        res.redirect('/manage');
    } else {
        obj.role = 1;
        await obj.save();
        req.session.role = 1;
        res.redirect('/dashboard');
    }
}));

routes.get('/getTime', asyncHandler(async (req, res, next) => {
    const datetime = new Date();
    const id = req.session.userid;
    const data = await notify.findOne({ userid: id });
    if (data) {
        res.send({ time: datetime, message: data.message, notifyid: data._id });
    } else {
        res.send({ time: datetime });
    }
}));

routes.get("/dismissnotify",urlencodedParser,(req,res,next)=>
{
var notificationid=req.query.id;
console.log(notificationid)
notify.deleteOne({_id:notificationid},(err,data)=>{
    if(data.deletedCount>=1)
    {
    console.log("deleted",data)
    res.send({status:"1"})
    }
    else
    {
        res.send({status:"0"})
    }
})
});

routes.get("/addaddress",urlencodedParser,(req,res,next)=>
{
    res.render('addcontact', { currentPage: 'employees' })   
})

routes.post("/addaddress",urlencodedParser,(req,res,next)=>
{
    var { name, email, city, state, country, organization, jobProfile } = req.body;
    if(!name || !email || !city || !state || !country || !organization || !jobProfile) {
        return res.status(400).send({status:'0', error: "Missing required fields"});
    }
    var addressbook=require('../models/addressbook')
    var newaddress=addressbook()
    newaddress._id=random.int(200, 624233232);
    newaddress.name=req.body.name
    newaddress.email=req.body.email
    newaddress.phone=req.body.phone
    newaddress.city=req.body.city
    newaddress.state=req.body.state
    newaddress.country=req.body.country
    newaddress.organization=req.body.organization
    newaddress.jobProfile=req.body.jobProfile
    newaddress.additionalInfo="nil"
    console.log(newaddress)
    newaddress.save((err,data)=>{
        if(err)
        {
            res.send({status:'0'})
        }
        else
        {
            res.render('addcontact', { currentPage: 'employees' })   
        }
    })
})
module.exports=routes;