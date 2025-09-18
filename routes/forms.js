const express = require("express");
const router = express.Router();
const Form = require("../models/Form");
const { body, validationResult } = require("express-validator");

// Middleware: check login
function isLoggedIn(req, res, next) {
  if (req.isAuthenticated()) return next();
  req.flash("error", "You must be logged in first!");
  res.redirect("/login");
}

// Show all forms
router.get("/", async (req, res) => {
  const forms = await Form.find({});
  res.render("forms", { forms });
});

// New form page
router.get("/new", isLoggedIn, (req, res) => {
  res.render("new");
});

// Create form
router.post("/",
  isLoggedIn,
  [
    body("name").notEmpty().withMessage("Name is required"),
    body("email").isEmail().withMessage("Valid email is required")
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      req.flash("error", errors.array().map(err => err.msg).join(", "));
      return res.redirect("/forms/new");
    }

    try {
      const form = new Form(req.body);
      await form.save();
      req.flash("success", "Form submitted successfully!");
      res.redirect("/forms");
    } catch (err) {
      console.error(err);
      req.flash("error", "Something went wrong while submitting.");
      res.redirect("/forms/new");
    }
  }
);

// Edit form page
router.get("/:id/edit", isLoggedIn, async (req, res) => {
  try {
    const form = await Form.findById(req.params.id);
    if (!form) {
      req.flash("error", "Form not found.");
      return res.redirect("/forms");
    }
    res.render("edit", { form });
  } catch (err) {
    req.flash("error", "Error loading form.");
    res.redirect("/forms");
  }
});

// Update form
router.put("/:id", isLoggedIn, async (req, res) => {
  try {
    await Form.findByIdAndUpdate(req.params.id, req.body);
    req.flash("success", "Form updated successfully!");
    res.redirect("/forms");
  } catch (err) {
    req.flash("error", "Failed to update form.");
    res.redirect("/forms");
  }
});

// Delete form
router.delete("/:id", isLoggedIn, async (req, res) => {
  try {
    await Form.findByIdAndDelete(req.params.id);
    req.flash("success", "Form deleted successfully!");
    res.redirect("/forms");
  } catch (err) {
    req.flash("error", "Failed to delete form.");
    res.redirect("/forms");
  }
});

module.exports = router;
