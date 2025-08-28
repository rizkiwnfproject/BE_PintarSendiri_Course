import categoryModel from "../models/categoryModel.js";
import courseDetailModel from "../models/courseDetailModel.js";
import courseModel from "../models/courseModel.js";
import userModel from "../models/userModel.js";
import { mutateCourseSchema } from "../utils/schema.js";
import fs from "fs";
import path from "path";

export const getCourses = async (req, res) => {
  try {
    const courses = await courseModel
      .find({
        manager: req.user?._id,
      })
      .select("name thumbnail")
      .populate({
        path: "category",
        select: "name -_id",
      })
      .populate({
        path: "students",
        select: "name",
      });

    const imageUrl = process.env.APP_URL + "uploads/courses/";

    const response = courses.map((item) => {
      return {
        ...item.toObject(),
        thumbnail_url: imageUrl + item.thumbnail,
        total_students: item.students.length,
      };
    });

    return res.json({
      message: "Get courses success",
      data: response,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "internal server error",
    });
  }
};

export const getCourseById = async (req, res) => {
  try {
    const { id } = req.params;
    const { preview } = req.query;
    const imageUrl = process.env.APP_URL + "uploads/courses/";

    const course = await courseModel
      .findById(id)
      .populate("category", "name")
      .populate({
        path: "details",
        select: preview === "true" ? "title type youtubeId text" : "title type",
      });
    return res.json({
      message: "get course detail success",
      data: {
        ...course.toObject(),
        thumbnail_url: imageUrl + course.thumbnail,
      },
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "internal server error",
    });
  }
};

export const postCourse = async (req, res) => {
  try {
    const body = req.body;
    const parse = mutateCourseSchema.safeParse(body);
    if (!parse.success) {
      const errorMessage = parse.error.issues.map((err) => err.message);
      if (req?.file?.path && fs.existsSync(req?.file?.path)) {
        fs.unlink(req?.file?.path);
      }
      return res.status(500).json({
        message: "error validation",
        data: null,
        errors: errorMessage,
      });
    }

    const category = await categoryModel.findById(parse.data.categoryId);

    if (!category) {
      return res.status(500).json({
        message: "Category ID not found",
      });
    }

    const course = await courseModel({
      name: parse.data.name,
      category: category._id,
      description: parse.data.description,
      tagline: parse.data.tagline,
      thumbnail: req.file?.filename,
      manager: req.user._id,
    });

    await course.save();
    await categoryModel.findByIdAndUpdate(
      category._id,
      {
        $push: {
          courses: course._id,
        },
      },
      { new: true }
    );

    await userModel.findByIdAndUpdate(
      req.user?._id,
      {
        $push: {
          courses: course._id,
        },
      },
      { new: true }
    );

    return res.json({
      message: "create course success",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "internal server error",
    });
  }
};

export const updateCourse = async (req, res) => {
  try {
    const body = req.body;
    const courseId = req.params.id;
    const parse = mutateCourseSchema.safeParse(body);
    if (!parse.success) {
      const errorMessage = parse.error.issues.map((err) => err.message);
      if (req?.file?.path && fs.existsSync(req?.file?.path)) {
        fs.unlink(req?.file?.path);
      }
      return res.status(500).json({
        message: "error validation",
        data: null,
        errors: errorMessage,
      });
    }

    const category = await categoryModel.findById(parse.data.categoryId);
    const oldCourse = await courseModel.findById(courseId);

    if (!category) {
      return res.status(500).json({
        message: "Category ID not found",
      });
    }

    await courseModel.findByIdAndUpdate(courseId, {
      name: parse.data.name,
      category: category._id,
      description: parse.data.description,
      tagline: parse.data.tagline,
      thumbnail: req?.file ? req.file?.filename : oldCourse.thumbnail,
      manager: req.user._id,
    });

    return res.json({
      message: "update course success",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "internal server error",
    });
  }
};

export const deleteCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const course = await courseModel.findById(id);
    const dirname = path.resolve();

    const filePath = path.join(
      dirname,
      "public/uploads/courses",
      course.thumbnail
    );
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    await courseModel.findByIdAndDelete(id);
    return res.json({
      message: "delete course success",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "internal server error",
    });
  }
};

export const postContentCourse = async (req, res) => {
  try {
    const body = req.body;
    const course = await courseModel.findById(body.courseId);
    const content = new courseDetailModel({
      title: body.title,
      type: body.type,
      text: body.text,
      youtubeId: body.youtubeId,
      course: course._id,
    });

    await content.save();

    await courseModel.findByIdAndUpdate(
      course._id,
      {
        $push: {
          details: content._id,
        },
      },
      { new: true }
    );

    return res.json({
      message: "create content success",
      data: content,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "internal server error",
    });
  }
};

export const updateContentCourse = async (req, res) => {
  try {
    const id = req.params.id;
    const body = req.body;

    const course = await courseModel.findById(body.courseId);
    const contentUpdate = await courseDetailModel.findByIdAndUpdate(
      id,
      {
        title: body.title,
        type: body.type,
        text: body.text,
        youtubeId: body.youtubeId,
        course: course._id,
      },
      { new: true }
    );
    return res.json({
      message: "update content success",
      data: contentUpdate,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "internal server error",
    });
  }
};

export const deleteContentCourse = async (req, res) => {
  try {
    const { id } = req.params;
    await courseDetailModel.findByIdAndDelete(id);
    return res.json({
      message: "delete course success",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "internal server error",
    });
  }
};

export const getDetailContentCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const detailContent = await courseDetailModel.findById(id);
    return res.json({
      message: "Get Detail content success",
      data: detailContent,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "internal server error",
    });
  }
};

export const getStudentsByCourseId = async (req, res) => {
  try {
    const { id } = req.params;
    const course = await courseModel.findById(id).select("name").populate({
      path: "students",
      select: "name email photo",
    });

    const photoUrl = process.env.APP_URL + "uploads/students/";

    const studentsMap = course?.students?.map((item) => {
      return {
        ...item.toObject(),
        photo_url: photoUrl + item.photo,
      };
    });

    return res.json({
      message: "get student by course id success",
      data: {
        ...course.toObject(),
        students: studentsMap
      },
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "internal server error",
    });
  }
};

export const postStudentsToCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const body = req.body;
    await userModel.findByIdAndUpdate(body.studentId, {
      $push: {
        courses: id,
      },
    });
    await courseModel.findByIdAndUpdate(id, {
      $push: {
        students: body.studentId,
      },
    });

    return res.json({
      message: "add student to course success",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "internal server error",
    });
  }
};
export const deleteStudentsToCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const body = req.body;
    await userModel.findByIdAndUpdate(body.studentId, {
      $pull: {
        courses: id,
      },
    });
    await courseModel.findByIdAndUpdate(id, {
      $pull: {
        students: body.studentId,
      },
    });

    return res.json({
      message: "delete student to course success",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "internal server error",
    });
  }
};
