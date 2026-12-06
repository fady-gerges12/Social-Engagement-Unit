const mongoose = require('mongoose');

const departmentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'اسم القسم مطلوب'],
      trim: true,
      minlength: [2, 'اسم القسم قصير جدًا'],
      maxlength: [150, 'اسم القسم طويل جدًا']
    },
    description: {
      type: String,
      required: [true, 'وصف القسم مطلوب'],
      trim: true,
      minlength: [5, 'وصف القسم قصير جدًا'],
      maxlength: [2000, 'وصف القسم طويل جدًا']
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Department', departmentSchema);
