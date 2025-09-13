import mongoose from "mongoose";

const lectureSchema = new mongoose.Schema({
  day: String,    
  date:String,           
  lectureNumber: String,
  subjectName: String,
  startTime: String,
  endTime: String,
  roomNumber: String
});

const messageSchema = new mongoose.Schema({
  message: String,
  read: { type: Boolean, default: false },
  timestamp: { type: Date, default: Date.now }
});
const userSchema = new mongoose.Schema({
  firstName: String,
  lastName: String,
  role: { type: String, enum: ["teacher", "admin"] },
  email: { type: String, unique: true },
  password: String,
  profilePic: String,
  lectures: [lectureSchema],
    inbox: { type: [messageSchema], default: [] } 
});

const User = mongoose.model("User", userSchema);
export default User;
