const express = require("express");
const passport = require("passport");
const User = require("../models/User");
const router = express.Router();

// Register page
router.get("/register", (req, res) => {
  res.render("auth/register");
});

// Handle register
router.post("/register", async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = new User({ username, password });
    await user.save(); // password is auto-hashed in User.js
    req.flash("success", "Registration successful! Please log in.");
    res.redirect("/login");
  } catch (e) {
    console.error(e);
    req.flash("error", "User already exists or error registering.");
    res.redirect("/register");
  }
});

// Login page
router.get("/login", (req, res) => {
  res.render("auth/login");
});

// Handle login
router.post("/login",
  passport.authenticate("local", {
    failureRedirect: "/login",
    failureFlash: true
  }),
  (req, res) => {
    req.flash("success", "Welcome back " + req.user.username + "!");
    res.redirect("/forms");
  }
);

// Logout
router.get("/logout", (req, res, next) => {
  req.logout(err => {
    if (err) return next(err);
    req.flash("success", "Logged out successfully!");
    res.redirect("/");
  });
});

module.exports = router;
