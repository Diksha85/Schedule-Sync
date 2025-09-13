import User from "../models/userModel.js";

export async function getSignup(req, res) {
  res.render("signup", { message: req.session.message });
  req.session.message = null;
}

export async function postSignup(req, res) {
  const { firstName, lastName, role, email, password } = req.body;

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      req.session.message = { type: "error", text: "Email already exists!" };
      return res.redirect("/signup");
    }

    let profilePic = null;
    if (req.file) {
      profilePic = `/uploads/${req.file.filename}`;
    }

    const newUser = new User({ firstName, lastName, role, email, password, profilePic });
    await newUser.save();

    req.session.message = { type: "success", text: "Signup successful! Please login." };
    res.redirect("/login");
  } catch (error) {
    console.error(error);
    req.session.message = { type: "error", text: "Signup failed!" };
    res.redirect("/signup");
  }
}

export async function getLogin(req, res) {
  res.render("login", { message: req.session.message });
  req.session.message = null;
}

export async function postLogin(req, res) {
  const { email, password, role } = req.body;

  try {
    const user = await User.findOne({ email, password, role });
    if (user) {
      req.session.user = user;
      req.session.message = { type: "success", text: `Login successful as ${role}!` };
      res.redirect("/dashboard");
    } else {
      req.session.message = { type: "error", text: "Invalid credentials or role mismatch!" };
      res.redirect("/login");
    }
  } catch (error) {
    console.error(error);
    req.session.message = { type: "error", text: "Login failed!" };
    res.redirect("/login");
  }
}

export async function getDashboard(req, res) {
  if (!req.session.user) return res.redirect("/login");

  const user = req.session.user;

  if (user.role === "admin") {
    const teacherEmails = await User.find({ role: "teacher" }, "email");
    return res.render("adminDashboard", { user, teacherEmails });
  } 
  
  if (user.role === "teacher") {
  
    const teacher = await User.findOne({ email: user.email });

    const totalLectures = teacher.lectures ? teacher.lectures.length : 0;
    const totalDone = teacher.lectures?.filter(l => l.status === "done").length || 0;
    const totalLeft = totalLectures - totalDone;
     const upcomingAdjustments = [];  
    const adjustmentProposals = [];
const todaysSchedules = [];
    return res.render("teacherDashboard", { 
      user, 
      totalLectures, 
      totalLeft, 
      totalDone ,
       upcomingAdjustments,
    todaysSchedules,
    adjustmentProposals
    });
  }

  res.redirect("/login");
}
