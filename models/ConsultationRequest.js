const mongoose = require('mongoose');

const ALLOWED_STATUSES = ['pending', 'in_progress', 'replied', 'closed'];

const consultationRequestSchema = new mongoose.Schema(
  {
    clientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'معرّف العميل مطلوب']
    },
    companyName: {
      type: String,
      required: [true, 'اسم الشركة مطلوب'],
      trim: true,
      minlength: [2, 'اسم الشركة يجب أن يكون حرفين على الأقل'],
      maxlength: [150, 'اسم الشركة يجب ألا يتجاوز 150 حرفًا']
    },
    businessField: {
      type: String,
      required: [true, 'مجال العمل مطلوب'],
      trim: true,
      minlength: [2, 'مجال العمل يجب أن يكون حرفين على الأقل'],
      maxlength: [150, 'مجال العمل يجب ألا يتجاوز 150 حرفًا']
    },
    problemDescription: {
      type: String,
      required: [true, 'وصف المشكلة مطلوب'],
      trim: true,
      minlength: [10, 'وصف المشكلة يجب أن يكون 10 أحرف على الأقل'],
      maxlength: [3000, 'وصف المشكلة يجب ألا يتجاوز 3000 حرف']
    },
    whatsappNumber: {
      type: String,
      required: [true, 'رقم الواتساب مطلوب'],
      trim: true,
      maxlength: [30, 'رقم الواتساب طويل جدًا']
    },
    status: {
      type: String,
      required: true,
      enum: ALLOWED_STATUSES,
      default: 'pending'
    },
    employeeResponse: {
      type: String,
      trim: true,
      maxlength: [5000, 'الرد يجب ألا يتجاوز 5000 حرف'],
      default: ''
    },
    respondedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('ConsultationRequest', consultationRequestSchema);
module.exports.ALLOWED_STATUSES = ALLOWED_STATUSES;
