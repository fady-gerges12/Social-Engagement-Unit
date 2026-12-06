const mongoose = require('mongoose');

const teamMemberSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'اسم العضو مطلوب'],
      trim: true,
      minlength: [2, 'اسم العضو قصير جدًا'],
      maxlength: [120, 'اسم العضو طويل جدًا']
    },
    position: {
      type: String,
      required: [true, 'المسمى الوظيفي مطلوب'],
      trim: true,
      minlength: [2, 'المسمى الوظيفي قصير جدًا'],
      maxlength: [120, 'المسمى الوظيفي طويل جدًا']
    },
    departmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: [true, 'القسم مطلوب']
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('TeamMember', teamMemberSchema);
