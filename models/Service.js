const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'عنوان الخدمة مطلوب'],
      trim: true,
      minlength: [2, 'عنوان الخدمة قصير جدًا'],
      maxlength: [150, 'عنوان الخدمة طويل جدًا']
    },
    description: {
      type: String,
      required: [true, 'وصف الخدمة مطلوب'],
      trim: true,
      minlength: [5, 'وصف الخدمة قصير جدًا'],
      maxlength: [2000, 'وصف الخدمة طويل جدًا']
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Service', serviceSchema);
