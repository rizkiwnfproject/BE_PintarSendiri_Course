import express from "express";
import {
  deleteContentCourse,
  deleteCourse,
  deleteStudentsToCourse,
  getCourseById,
  getCourses,
  getDetailContentCourse,
  getStudentsByCourseId,
  postContentCourse,
  postCourse,
  postStudentsToCourse,
  updateContentCourse,
  updateCourse,
} from "../controllers/courseController.js";
import { verifyToken } from "../middlewares/verifyToken.js";
import multer from "multer";
import { fileStorageCourse, fileFilter } from "../utils/multer.js";
import { getCategories } from "../controllers/categoryController.js";
import { validateRequest } from "../middlewares/validateRequest.js";
import {
  addStudentCourseSchema,
  mutateContentSchema,
} from "../utils/schema.js";

const courseRoutes = express.Router();

const upload = multer({
  storage: fileStorageCourse,
  fileFilter,
});

courseRoutes.get("/courses", verifyToken, getCourses);
courseRoutes.get("/courses/:id", verifyToken, getCourseById);
courseRoutes.post(
  "/courses",
  verifyToken,
  upload.single("thumbnail"),
  postCourse
);
courseRoutes.put(
  "/courses/:id",
  verifyToken,
  upload.single("thumbnail"),
  updateCourse
);
courseRoutes.delete("/courses/:id", verifyToken, deleteCourse);

courseRoutes.post(
  "/courses/content",
  verifyToken,
  validateRequest(mutateContentSchema),
  postContentCourse
);
courseRoutes.put(
  "/courses/content/:id",
  verifyToken,
  validateRequest(mutateContentSchema),
  updateContentCourse
);
courseRoutes.delete("/courses/content/:id", verifyToken, deleteContentCourse);
courseRoutes.get("/courses/content/:id", verifyToken, getDetailContentCourse);

courseRoutes.get("/categories", verifyToken, getCategories);

courseRoutes.get("/courses/students/:id", verifyToken, getStudentsByCourseId);
courseRoutes.post(
  "/courses/students/:id",
  verifyToken,
  validateRequest(addStudentCourseSchema),
  postStudentsToCourse
);
courseRoutes.put(
  "/courses/students/:id",
  verifyToken,
  validateRequest(addStudentCourseSchema),
  deleteStudentsToCourse
);

export default courseRoutes;
