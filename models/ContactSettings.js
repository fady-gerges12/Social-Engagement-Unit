const mongoose = require('mongoose');

const socialLinkSchema = new mongoose.Schema(
  {
    platform: {
      type: String,
      required: [true, 'اسم المنصة مطلوب'],
      trim: true,
      maxlength: [60, 'اسم المنصة طويل جدًا']
    },
    url: {
      type: String,
      required: [true, 'رابط المنصة مطلوب'],
      trim: true,
      maxlength: [500, 'الرابط طويل جدًا']
    }
  },
  { _id: false }
);

const contactSettingsSchema = new mongoose.Schema(
  {
    phoneNumbers: {
      type: [String],
      default: []
    },
    whatsappNumbers: {
      type: [String],
      default: []
    },
    emailAddresses: {
      type: [String],
      default: []
    },
    socialLinks: {
      type: [socialLinkSchema],
      default: []
    }
  },
  {
    timestamps: { createdAt: false, updatedAt: true }
  }
);

module.exports = mongoose.model('ContactSettings', contactSettingsSchema);
