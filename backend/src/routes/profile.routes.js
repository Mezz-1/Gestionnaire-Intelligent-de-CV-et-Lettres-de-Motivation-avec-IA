const express = require('express');
const router = express.Router();
const Profile = require('../models/Profile');

router.get('/', async (req, res) => {
  let profile = await Profile.findOne({ userId: req.user._id });
  if (!profile) {
    profile = await Profile.create({ userId: req.user._id, summary: "" });
  }
  res.json(profile);
});

router.put('/', async (req, res) => {
  const profile = await Profile.findOneAndUpdate(
    { userId: req.user._id },
    req.body,
    { new: true, upsert: true }
  );
  res.json(profile);
});

module.exports = router;