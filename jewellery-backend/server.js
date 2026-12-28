import dns from "dns";
dns.setServers(["8.8.8.8", "8.8.4.4"]);
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import "dotenv/config";
import http from "http";
import { Server } from "socket.io";
import axios from "axios";
import cron from "node-cron";

import Rate from "./models/Rate.js";
import Invoice from "./models/Invoice.js";

const app = express();
app.use(cors({ origin: "*" }));
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

// 1. MongoDB Connection

mongoose
  .connect(process.env.MONGO_URI, { family: 4 })
  .then(() => {
    console.log("MongoDB Connected Successfully");
  })
  .catch((err) => {
    console.log("MongoDB Error:", err.message);
  });

// 2. Auto Fetch Gold & Silver Rate Function
const updatedLiveRates = async () => {
  try {
    let currentRate = await Rate.findOne();
    const marginG = currentRate ? currentRate.localMarginGold : 0;
    const marginS = currentRate ? currentRate.localMarginSilver : 0;

    // 1. Live Gold (XAU), Silver (XAG) aur USD-to-INR JSON APIs
    const [goldRes, silverRes, fxRes] = await Promise.all([
      axios.get("https://gold-api.com", { timeout: 5000 }),
      axios.get("https://gold-api.com", { timeout: 5000 }),
      axios.get("https://er-api.com", { timeout: 5000 }),
    ]);

    const usdToInr = fxRes.data.rates.INR;

    // 2. Troy Ounce (31.1035g) ko INR per Gram mein badlein
    const gold24kPerGram = (goldRes.data.price * usdToInr) / 31.1035;
    const silverPerGram = (silverRes.data.price * usdToInr) / 31.1035;

    const newRates = {
      gold24k: Math.round(gold24kPerGram + marginG),
      gold22k: Math.round(gold24kPerGram * 0.916 + marginG),
      gold18k: Math.round(gold24kPerGram * 0.75 + marginG),
      silver: Math.round(silverPerGram + marginS),
      localMarginGold: marginG,
      localMarginSilver: marginS,
      updatedAt: new Date(),
    };

    const savedRate = await Rate.findOneAndUpdate({}, newRates, {
      upsert: true,
      new: true,
    });
    io.emit("rateUpdated", savedRate);
    console.log(
      `Rates Auto-Updated! 22K Gold: ₹${savedRate.gold22k}/g | Silver: ₹${savedRate.silver}/g`,
    );
  } catch (err) {
    console.log(
      "API Fetch skipped/failed (Using last saved DB rate):",
      err.message,
    );
  }
};

// Har 30 minute mein automatic rate update hoga
cron.schedule("*/30 * * * *", updatedLiveRates);

// Server start hote hi turant ek baar chalega
updatedLiveRates();

// 3. API Routes
app.get("/api/rates", async (req, res) => {
  let rate = await Rate.findOne();
  if (!rate) {
    rate = await Rate.create({
      gold24k: 7800,
      gold22k: 7150,
      gold18k: 5850,
      silver: 92,
    });
  }
  res.json(rate);
});

app.post("/api/rates/adjust", async (req, res) => {
  const {
    gold24k,
    gold22k,
    gold18k,
    silver,
    localMarginGold,
    localMarginSilver,
  } = req.body;
  const updated = await Rate.findOneAndUpdate(
    {},
    {
      gold24k,
      gold22k,
      gold18k,
      silver,
      localMarginGold,
      localMarginSilver,
      updatedAt: new Date(),
    },
    { upsert: true, new: true },
  );
  io.emit("rateUpdated", updated);
  res.json(updated);
});

app.post("/api/invoices", async (req, res) => {
  try {
    const {
      customerName,
      customerPhone,
      items,
      oldGoldDeduction = 0,
    } = req.body;

    let subTotal = 0;

    const verifiedItems = items.map((item) => {
      const goldCost = item.netWeight * item.ratePerGram;
      const makingCost = (goldCost * item.makingChargePercent) / 100;
      const itemTotal = Math.round(goldCost + makingCost);

      subTotal += itemTotal;
      return { ...item, itemTotal };
    });

    const cgst = Math.round(subTotal * 0.015);
    const sgst = Math.round(subTotal * 0.015);
    const grandTotal = subTotal + cgst + sgst - oldGoldDeduction;

    const invoiceCount = await Invoice.countDocuments();
    const invoiceNumber = `INV-${new Date().getFullYear()}-${1001 + invoiceCount}`;

    const newInvoice = await Invoice.create({
      invoiceNumber,
      customerName,
      customerPhone,
      item: verifiedItems,
      subTotal,
      cgst,
      sgst,
      oldGoldDeduction,
      grandTotal,
    });

    res.status(201).json(newInvoice);
  } catch (err) {
    res.status(400).json({
      err: err.message,
    });
  }

  app.get("/api/invoices", async (req, res) => {
    const invoices = await Invoice.find().sort({ createdAt: -1 });
    res.json(invoices);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
