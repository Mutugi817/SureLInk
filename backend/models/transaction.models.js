import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema({
      userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
      },
      phone: String,
      amount: Number,
      mpesaReceiptNumber: String,
      checkoutRequestID: String,
      status: {
            type: String,
            default: 'PENDING', // PENDING, COMPLETED, FAILED
      },
      packageType: String,
      timestamp: {
            type: Date,
            default: Date.now
      }
}, {timestamps: true});

const Transaction = mongoose.model('Transaction', transactionSchema);

export default Transaction;