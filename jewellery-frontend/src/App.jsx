import { useState, useEffect } from "react";
import axios from "axios";
import { io } from "socket.io-client";
import BillingTab from "./BillingTab";
import HistoryTab from "./HistoryTab";
import ReportTab from "./ReportTab";
import "./App.css";

const API_URL = "http://localhost:5000/api";
const socket = io("http://localhost:5000");

function App() {
  const [activeTab, setActiveTab] = useState("billing");
  const [rates, setRates] = useState({
    gold24k: 7800,
    gold22k: 7150,
    gold18k: 5850,
    silver: 92,
  });
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [oldGoldDeduction, setOldGoldDeduction] = useState(0);
  const [items, setItems] = useState([
    {
      itemName: "",
      huid: "",
      purity: "22K",
      netWeight: "",
      makingChargePercent: 10,
    },
  ]);
  const [savedInvoice, setSavedInvoice] = useState(null);
  const [invoicesList, setInvoicesList] = useState([]);

  const fetchInvoices = async () => {
    try {
      const res = await axios.get(`${API_URL}/invoices`);
      setInvoicesList(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    axios
      .get(`${API_URL}/rates`)
      .then((res) => setRates(res.data))
      .catch(console.error);
    fetchInvoices();
    socket.on("rateUpdated", (newRates) => setRates(newRates));
    return () => socket.off("rateUpdated");
  }, []);

  const getRateByPurity = (purity) => {
    if (purity === "24K") return rates.gold24k;
    if (purity === "22K") return rates.gold22k;
    if (purity === "18K") return rates.gold18k;
    if (purity === "Silver") return rates.silver;
    return 0;
  };

  const handleItemChange = (index, field, value) => {
    const updated = [...items];
    updated[index][field] = value;
    setItems(updated);
  };

  const removeItemRow = (index) => {
    if (items.length > 1) setItems(items.filter((_, i) => i !== index));
  };

  const calculatedItems = items.map((item) => {
    const rate = getRateByPurity(item.purity);
    const weight = parseFloat(item.netWeight) || 0;
    const makingPct = parseFloat(item.makingChargePercent) || 0;
    const goldCost = weight * rate;
    const itemTotal = Math.round(goldCost + (goldCost * makingPct) / 100);
    return { ...item, ratePerGram: rate, itemTotal };
  });

  const subTotal = calculatedItems.reduce(
    (sum, item) => sum + item.itemTotal,
    0,
  );
  const cgst = Math.round(subTotal * 0.015);
  const sgst = Math.round(subTotal * 0.015);
  const grandTotal =
    subTotal + cgst + sgst - (parseFloat(oldGoldDeduction) || 0);

  const handleRateSave = async (e) => {
    e.preventDefault();
    const res = await axios.post(`${API_URL}/rates/adjust`, rates);
    setRates(res.data);
    alert("Today Rates Updated Successfully!");
  };

  const handleGenerateBill = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        customerName,
        customerPhone,
        items: calculatedItems.map((i) => ({
          itemName: i.itemName || "Gold Jewellery",
          huid: i.huid,
          purity: i.purity,
          netWeight: parseFloat(i.netWeight) || 0,
          ratePerGram: i.ratePerGram,
          makingChargePercent: parseFloat(i.makingChargePercent) || 0,
        })),
        oldGoldDeduction: parseFloat(oldGoldDeduction) || 0,
      };
      const res = await axios.post(`${API_URL}/invoices`, payload);
      setSavedInvoice(res.data);
      fetchInvoices();
      alert(`Bill Saved! Invoice No: ${res.data.invoiceNumber}`);
    } catch (err) {
      alert("Error: " + err.message);
    }
  };

  const handleNewBill = () => {
    setCustomerName("");
    setCustomerPhone("");
    setOldGoldDeduction(0);
    setItems([
      {
        itemName: "",
        huid: "",
        purity: "22K",
        netWeight: "",
        makingChargePercent: 10,
      },
    ]);
    setSavedInvoice(null);
    setActiveTab("billing");
  };

  const handleSelectInvoice = (inv) => {
    setCustomerName(inv.customerName);
    setCustomerPhone(inv.customerPhone);
    setOldGoldDeduction(inv.oldGoldDeduction || 0);
    setItems(
      inv.items.map((it) => ({
        itemName: it.itemName,
        huid: it.huid || "",
        purity: it.purity,
        netWeight: it.netWeight,
        makingChargePercent: it.makingChargePercent,
      })),
    );
    setSavedInvoice(inv);
    setActiveTab("billing");
  };

  return (
    <div className="container">
      <header className="rate-banner no-print">
        <div className="top-nav">
          <h1>Maa Vindhyavasini Jewellers - GST Billing</h1>
          <div className="nav-tabs">
            <button
              type="button"
              className={activeTab === "billing" ? "tab-btn active" : "tab-btn"}
              onClick={handleNewBill}
            >
              + Billing
            </button>
            <button
              type="button"
              className={activeTab === "history" ? "tab-btn active" : "tab-btn"}
              onClick={() => {
                setActiveTab("history");
                fetchInvoices();
              }}
            >
              Saved Bills ({invoicesList.length})
            </button>
            <button
              type="button"
              className={activeTab === "report" ? "tab-btn active" : "tab-btn"}
              onClick={() => {
                setActiveTab("report");
                fetchInvoices();
              }}
            >
              Sales Report
            </button>
          </div>
        </div>

        <form className="rate-inputs" onSubmit={handleRateSave}>
          <div>
            <label>24K (1g): ₹</label>
            <input
              type="number"
              value={rates.gold24k}
              onChange={(e) =>
                setRates({ ...rates, gold24k: Number(e.target.value) })
              }
            />
          </div>
          <div>
            <label>22K (1g): ₹</label>
            <input
              type="number"
              value={rates.gold22k}
              onChange={(e) =>
                setRates({ ...rates, gold22k: Number(e.target.value) })
              }
            />
          </div>
          <div>
            <label>18K (1g): ₹</label>
            <input
              type="number"
              value={rates.gold18k}
              onChange={(e) =>
                setRates({ ...rates, gold18k: Number(e.target.value) })
              }
            />
          </div>
          <div>
            <label>Silver (1g): ₹</label>
            <input
              type="number"
              value={rates.silver}
              onChange={(e) =>
                setRates({ ...rates, silver: Number(e.target.value) })
              }
            />
          </div>
          <button type="submit" className="btn-update">
            Update Rate
          </button>
        </form>
      </header>

      {activeTab === "billing" && (
        <BillingTab
          customerName={customerName}
          setCustomerName={setCustomerName}
          customerPhone={customerPhone}
          setCustomerPhone={setCustomerPhone}
          items={items}
          setItems={setItems}
          calculatedItems={calculatedItems}
          handleItemChange={handleItemChange}
          removeItemRow={removeItemRow}
          oldGoldDeduction={oldGoldDeduction}
          setOldGoldDeduction={setOldGoldDeduction}
          subTotal={subTotal}
          cgst={cgst}
          sgst={sgst}
          grandTotal={grandTotal}
          savedInvoice={savedInvoice}
          handleGenerateBill={handleGenerateBill}
          handleNewBill={handleNewBill}
        />
      )}

      {activeTab === "history" && (
        <HistoryTab
          invoicesList={invoicesList}
          onSelectInvoice={handleSelectInvoice}
        />
      )}

      {activeTab === "report" && <ReportTab invoicesList={invoicesList} />}
    </div>
  );
}

export default App;
