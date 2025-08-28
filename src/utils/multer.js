import multer from "multer";

export const fileStorageCourse = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "public/uploads/courses");
  },
  filename: (req, file, cb) => {
    const ext = file.originalname.split(".")[1];
    const uniqId = `${Date.now()}-${Math.random() * 1e9}`;
    cb(null, `${file.fieldname}-${uniqId}.${ext}`);
  },
});

export const fileStorageStudent = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "public/uploads/students");
  },
  filename: (req, file, cb) => {
    const ext = file.originalname.split(".")[1];
    const uniqId = `${Date.now()}-${Math.random() * 1e9}`;
    cb(null, `${file.fieldname}-${uniqId}.${ext}`);
  },
});

export const fileFilter = (req, file, cb) => {
  if (["image/jpeg", "image/png"].includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Only .jpg, .jpeg, and .png files are allowed!"), false);
  }
};
