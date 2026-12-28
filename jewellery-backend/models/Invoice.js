import mongoose from "mongoose";

const invoiceSchema = new mongoose.Schema({
  invoiceNumber: { type: String, required: true, unique: true },
  customerName: { type: String, required: true },
  customerPhone: { type: Number, required: true },
  items: [
    {
      itemName: String,
      huid: String,
      purity: String,
      netWeight: Number,
      ratePerGram: Number,
      makingChargePercent: Number,
      itemTotal: Number,
    },
  ],
  subTotal: Number,
  cgst: Number,
  sgst: Number,
  oldGoldDeduction: { type: Number, default: 0 },
  grandTotal: Number,
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("Invoice", invoiceSchema);
