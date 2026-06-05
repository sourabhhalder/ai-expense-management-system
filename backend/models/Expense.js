const mongoose = require('mongoose');

const ExpenseSchema = new mongoose.Schema({
  employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  category: { type: String, enum: ['Travel', 'Lodging', 'Meals', 'Software', 'Equipment', 'Others'], required: true },
  date: { type: Date, required: true },
  currency: { type: String, enum: ['INR', 'USD', 'EUR', 'AED'], default: 'INR' },
  baseAmount: { type: Number, required: true },
  taxAmount: { type: Number, required: true },
  totalAmount: { type: Number, required: true }, // baseAmount + taxAmount
  receiptUrl: { type: String },
  status: { type: String, enum: ['Draft', 'Pending_Manager', 'Pending_BU_Head', 'Pending_Finance', 'Approved', 'Rejected'], default: 'Pending_Manager' },
  approvalMatrix: {
    managerApproved: { type: Boolean, default: false },
    buHeadApproved: { type: Boolean, default: false },
    financeApproved: { type: Boolean, default: false }
  },
  isDoubleEntrySynced: { type: Boolean, default: false },
  auditLog: [{ action: String, updatedBy: mongoose.Schema.Types.ObjectId, timestamp: { type: Date, default: Date.now } }]
}, { timestamps: true });

module.exports = mongoose.model('Expense', ExpenseSchema);