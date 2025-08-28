import path from "path";
import fs from "fs";
import courseModel from "../models/courseModel.js";
import userModel from "../models/userModel.js";
import { mutateStudentSchema } from "../utils/schema.js";
import bcrypt from "bcrypt";

export const getStudents = async (req, res) => {
  try {
    const imageUrl = process.env.APP_URL + "uploads/students/";

    const students = await userModel
      .find({
        role: "student",
        manager: req.user._id,
      })
      .select("name courses photo email");

    const response = students.map((item) => {
      return {
        ...item.toObject(),
        photo_url: imageUrl + item.photo,
      };
    });

    return res.json({
      message: "get course detail success",
      data: response,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "internal server error",
    });
  }
};

export const getStudentsById = async (req, res) => {
  try {
    const { id } = req.params;
    const students = await userModel.findById(id).select("name email");
    return res.json({
      message: "get students detail success",
      data: students,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "internal server error",
    });
  }
};

export const postStudent = async (req, res) => {
  try {
    const body = req.body;
    const parse = mutateStudentSchema.safeParse(body);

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

    const hashPassword = bcrypt.hashSync(body.password, 12);
    const student = new userModel({
      name: parse.data.name,
      photo: req.file?.filename,
      email: parse.data.email,
      password: hashPassword,
      manager: req.user?._id,
      role: "student",
    });

    await student.save();
    return res.json({
      message: "Create Student Success",
      data: student,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "internal server error",
    });
  }
};

export const updateStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const body = req.body;
    const parse = mutateStudentSchema
      .partial({ password: true })
      .safeParse(body);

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

    const hashPassword = parse.data?.password
      ? bcrypt.hashSync(parse.data?.password, 12)
      : student.password;

    const student = await userModel.findById(id);

    await userModel.findByIdAndUpdate(id, {
      name: parse.data.name,
      photo: req?.file ? req.file?.filename : student.photo,
      email: parse.data.email,
      password: hashPassword,
    });

    return res.json({
      message: "Update Student Success",
      data: student,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "internal server error",
    });
  }
};

export const deleteStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const student = await userModel.findById(id);
    await courseModel.findOneAndUpdate(
      {
        students: id,
      },
      {
        $pull: {
          students: id,
        },
      }
    );

    const dirname = path.resolve();

    const filePath = path.join(
      dirname,
      "public/uploads/students",
      student.photo
    );
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await userModel.findByIdAndDelete(id);
    return res.json({
      message: "Delete Success",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "internal server error",
    });
  }
};

export const getCoursesByStudentId = async (req, res) => {
  try {
    const user = await userModel.findById(req.user._id).populate({
      path: "courses",
      select: "name category thumbnail",
      populate: {
				path: 'category',
				select: 'name'
			}
    });

    const thumbnailUrl = process.env.APP_URL + "uploads/courses/";

    const response = user?.courses.map((item) => {
      return {
        ...item.toObject(),
        thumbnail_url : thumbnailUrl + item.thumbnail
      };
    });

    return res.json({
      message: 'success get course student by login student',
      data: response
    })
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "internal server error",
    });
  }
};
