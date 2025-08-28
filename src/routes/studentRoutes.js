import express from "express";
import { verifyToken } from "../middlewares/verifyToken.js";
import {
  deleteStudent,
  getCoursesByStudentId,
  getStudents,
  getStudentsById,
  postStudent,
  updateStudent,
} from "../controllers/studentController.js";
import multer from "multer";
import { fileStorageStudent, fileFilter } from "../utils/multer.js";

const studentRoutes = express.Router();

const upload = multer({
  storage: fileStorageStudent,
  fileFilter,
});

studentRoutes.get("/students", verifyToken, getStudents);
studentRoutes.get("/students/:id", verifyToken, getStudentsById);
studentRoutes.post(
  "/students",
  verifyToken,
  upload.single("photo"),
  postStudent
);
studentRoutes.put(
  "/students/:id",
  verifyToken,
  upload.single("photo"),
  updateStudent
);
studentRoutes.delete("/students/:id", verifyToken, deleteStudent);


studentRoutes.get('/students-courses', verifyToken, getCoursesByStudentId)


export default studentRoutes;
