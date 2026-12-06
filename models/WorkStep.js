const mongoose = require('mongoose');

const workStepSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'عنوان الخطوة مطلوب'],
      trim: true,
      minlength: [2, 'عنوان الخطوة قصير جدًا'],
      maxlength: [150, 'عنوان الخطوة طويل جدًا']
    },
    description: {
      type: String,
      required: [true, 'وصف الخطوة مطلوب'],
      trim: true,
      minlength: [5, 'وصف الخطوة قصير جدًا'],
      maxlength: [2000, 'وصف الخطوة طويل جدًا']
    },
    order: {
      type: Number,
      required: [true, 'ترتيب الخطوة مطلوب'],
      min: [1, 'الترتيب يجب أن يبدأ من 1']
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('WorkStep', workStepSchema);
