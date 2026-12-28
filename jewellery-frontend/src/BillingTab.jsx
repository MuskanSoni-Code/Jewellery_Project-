export default function BillingTab({
  customerName,
  setCustomerName,
  customerPhone,
  setCustomerPhone,
  items,
  setItems,
  calculatedItems,
  handleItemChange,
  removeItemRow,
  oldGoldDeduction,
  setOldGoldDeduction,
  subTotal,
  cgst,
  sgst,
  grandTotal,
  savedInvoice,
  handleGenerateBill,
  handleNewBill,
}) {
  const addNewRow = () => {
    setItems([
      ...items,
      {
        itemName: "",
        huid: "",
        purity: "22K",
        netWeight: "",
        makingChargePercent: 10,
      },
    ]);
  };

  return (
    <form onSubmit={handleGenerateBill} className="billing-box">
      <div className="print-shop-header">
        <h2>MAA VINDHYAVASINI JEWELLERS</h2>
        <p>BIS Hallmarked Gold & Silver Shop | Uttar Pradesh</p>
        <p>
          <strong>Prop:</strong> Manoj Soni | <strong>Mob:</strong>{" "}
          +91-9956462230 | <strong>Address:</strong> Shasepur,Mirzapur |{" "}
          <strong>GSTIN:</strong> 09AAAAA0000A1Z5{" "}
        </p>
      </div>

      <div className="invoice-header">
        <h2>TAX INVOICE</h2>
        {savedInvoice ? (
          <p>
            <strong>Invoice No:</strong> {savedInvoice.invoiceNumber} |{" "}
            <strong>Date:</strong>{" "}
            {new Date(savedInvoice.createdAt).toLocaleDateString("en-IN")}
          </p>
        ) : (
          <p>
            <strong>Date:</strong> {new Date().toLocaleDateString("en-IN")}
          </p>
        )}
      </div>

      <div className="customer-grid">
        <input
          type="text"
          placeholder="Customer Name *"
          value={customerName}
          onChange={(e) => setCustomerName(e.target.value)}
          required
        />
        <input
          type="text"
          placeholder="Mobile Number *"
          value={customerPhone}
          onChange={(e) => setCustomerPhone(e.target.value)}
          required
        />
      </div>

      <table className="items-table">
        <thead>
          <tr>
            <th>Item Description</th>
            <th>HUID</th>
            <th>Purity</th>
            <th>Rate/g</th>
            <th>Net Wt (g)</th>
            <th>Making (%)</th>
            <th>Total (₹)</th>
            <th className="no-print">Action</th>
          </tr>
        </thead>
        <tbody>
          {calculatedItems.map((item, idx) => (
            <tr key={idx}>
              <td>
                <input
                  type="text"
                  placeholder="e.g. Gold Ring"
                  value={item.itemName}
                  onChange={(e) =>
                    handleItemChange(idx, "itemName", e.target.value)
                  }
                  required
                />
              </td>
              <td>
                <input
                  type="text"
                  maxLength={6}
                  placeholder="HUID"
                  value={item.huid}
                  onChange={(e) =>
                    handleItemChange(idx, "huid", e.target.value.toUpperCase())
                  }
                />
              </td>
              <td>
                <select
                  value={item.purity}
                  onChange={(e) =>
                    handleItemChange(idx, "purity", e.target.value)
                  }
                >
                  <option value="22K">22K Gold</option>
                  <option value="18K">18K Gold</option>
                  <option value="24K">24K Gold</option>
                  <option value="Silver">Silver</option>
                </select>
              </td>
              <td>₹{item.ratePerGram}</td>
              <td>
                <input
                  type="number"
                  step="0.001"
                  placeholder="0.000"
                  value={item.netWeight}
                  onChange={(e) =>
                    handleItemChange(idx, "netWeight", e.target.value)
                  }
                  required
                />
              </td>
              <td>
                <input
                  type="number"
                  step="0.1"
                  value={item.makingChargePercent}
                  onChange={(e) =>
                    handleItemChange(idx, "makingChargePercent", e.target.value)
                  }
                />
              </td>
              <td>
                <strong>₹{item.itemTotal.toLocaleString("en-IN")}</strong>
              </td>
              <td className="no-print">
                <button
                  type="button"
                  onClick={() => removeItemRow(idx)}
                  className="btn-del"
                >
                  X
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <button type="button" onClick={addNewRow} className="btn-add no-print">
        + Add Another Item
      </button>

      <div className="summary-section">
        <div className="old-gold">
          <label>Old Gold Exchange Deduction (₹): </label>
          <input
            type="number"
            value={oldGoldDeduction}
            onChange={(e) => setOldGoldDeduction(e.target.value)}
          />
        </div>

        <div className="totals-box">
          <p>
            Sub-Total: <span>₹{subTotal.toLocaleString("en-IN")}</span>
          </p>
          <p>
            CGST (1.5%): <span>₹{cgst.toLocaleString("en-IN")}</span>
          </p>
          <p>
            SGST (1.5%): <span>₹{sgst.toLocaleString("en-IN")}</span>
          </p>
          {oldGoldDeduction > 0 && (
            <p>
              Old Gold Less:{" "}
              <span>- ₹{Number(oldGoldDeduction).toLocaleString("en-IN")}</span>
            </p>
          )}
          <hr />
          <h3>
            Grand Total: <span>₹{grandTotal.toLocaleString("en-IN")}</span>
          </h3>
        </div>
      </div>

      <div className="print-signatures">
        <div>Customer Signature</div>
        <div>For Maa Vindhyavasini Jewellers</div>
      </div>

      <div className="actions no-print">
        <button type="button" onClick={handleNewBill} className="btn-clear">
          Clear / New
        </button>
        <button type="submit" className="btn-save">
          Save Bill to Database
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="btn-print"
        >
          Print Invoice
        </button>
      </div>
    </form>
  );
}
