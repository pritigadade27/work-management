var bodyParser = require('body-parser');
const express = require('express');
const routes = express.Router();
const profile = require('../models/profilemodel');
const authUser = require('../models/authUser');
var urlencodedParser = bodyParser.urlencoded({ extended: false });
const asyncHandler = require('../utils/asyncHandler');

routes.get('/onboarding', asyncHandler(async (req, res) => {
    const userid = req.session.userid;
    const obj = await profile.findOne({ _id: userid });
    const userObj = await authUser.findOne({ _id: userid });
    const username = userObj ? userObj.username : "Guest";
    res.render('profile', { userid, isNew: !obj, username });
}));

routes.get('/REST/profile/:id/view', asyncHandler(async (req, res) => {
    const obj = await profile.findOne({ _id: req.params.id });
    if (obj) {
        const role = req.session.role || 1;
        return res.send({ name: obj.name, phone: obj.phone, institution: obj.institution, role });
    }
    res.status(404).send({ message: "Profile not found" });
}));

routes.get('/REST/profile/:id/view/name', asyncHandler(async (req, res) => {
    const obj = await profile.findOne({ _id: req.params.id });
    if (obj) return res.send({ name: obj.name });
    res.status(404).send({ message: "Profile not found" });
}));

routes.get('/REST/profile/view/all', asyncHandler(async (req, res) => {
    const obj = await profile.find({});
    res.send({ data: obj });
}));

routes.post('/REST/profile/:id/update', urlencodedParser, asyncHandler(async (req, res) => {
    const id = req.params.id;
    const { name, phone, institution } = req.body;

    if (!name || !phone || !institution) {
        return res.status(400).send({ status: 0, message: "Missing required fields" });
    }

    let obj = await profile.findOne({ _id: id });

    if (!obj) {
        const newprofile = new profile({ _id: id, name, phone, institution });
        await newprofile.save();
    } else {
        obj.name = name;
        obj.phone = phone;
        obj.institution = institution;
        await obj.save();
    }

    res.send({ status: 1 });
}));

module.exports = routes;