const mongoose = require('mongoose');

const successStorySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'عنوان قصة النجاح مطلوب'],
      trim: true,
      minlength: [2, 'عنوان القصة قصير جدًا'],
      maxlength: [200, 'عنوان القصة طويل جدًا']
    },
    description: {
      type: String,
      required: [true, 'تفاصيل قصة النجاح مطلوبة'],
      trim: true,
      minlength: [10, 'تفاصيل القصة قصيرة جدًا'],
      maxlength: [3000, 'تفاصيل القصة طويلة جدًا']
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('SuccessStory', successStorySchema);
