const mongoose = require('mongoose');

const siteContentSchema = new mongoose.Schema(
  {
    section: {
      type: String,
      required: [true, 'معرّف القسم مطلوب'],
      unique: true,
      trim: true,
      maxlength: [100, 'معرّف القسم طويل جدًا']
    },
    title: {
      type: String,
      required: [true, 'عنوان المحتوى مطلوب'],
      trim: true,
      minlength: [2, 'العنوان قصير جدًا'],
      maxlength: [200, 'العنوان طويل جدًا']
    },
    description: {
      type: String,
      required: [true, 'نص المحتوى مطلوب'],
      trim: true,
      minlength: [5, 'النص قصير جدًا'],
      maxlength: [3000, 'النص طويل جدًا']
    }
  },
  {
    timestamps: { createdAt: false, updatedAt: true }
  }
);

module.exports = mongoose.model('SiteContent', siteContentSchema);
