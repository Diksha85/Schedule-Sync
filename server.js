import express from "express";
import session from "express-session";
import bodyParser from "body-parser";
import path from "path";
import { fileURLToPath } from "url";

import authRoutes from "./routes/authRoutes.js";
import timetableRoutes from "./routes/timetableRoutes.js";
import leaveRoutes from "./routes/leaveRoutes.js"; 
import connectDB from "./db.js";
import http from "http";
import { Server } from "socket.io";
import adminRoutes from "./routes/adminRoutes.js";
import adjustmentRoutes from "./routes/adjustmentRoutes.js";
import teacherRoutes from "./routes/teacherRoutes.js";

const app = express();
const PORT = 3000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

connectDB();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "public")));

app.use(express.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.use(
  session({
    secret: "secretKey",
    resave: false,
    saveUninitialized: true,
  })
);

const server = http.createServer(app);
export const io = new Server(server, {
  cors: { origin: "*" },
});

io.on("connection", (socket) => {
  console.log("✅ New client connected:", socket.id);

  socket.on("disconnect", () => {
    console.log("❌ Client disconnected:", socket.id);
  });
});


app.use("/", authRoutes);               
app.use("/timetable", timetableRoutes);  
app.use("/teacher", leaveRoutes); 

app.use("/adjustment", adjustmentRoutes); 

app.use("/teacher", teacherRoutes);

app.use("/admin", adminRoutes);
server.listen(PORT, () =>
  console.log(`✅ Server running at http://localhost:${PORT}`)
);
