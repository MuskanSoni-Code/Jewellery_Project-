import { useState } from "react";

export default function HistoryTab({ invoicesList, onSelectInvoice }) {
  const [searchQuery, setSearchQuery] = useState("");

  const filtered = invoicesList.filter(
    (inv) =>
      inv.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.customerPhone.includes(searchQuery) ||
      inv.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <div className="billing-box">
      <div className="invoice-header">
        <h2>SAVED INVOICES HISTORY</h2>
        <input
          type="text"
          className="search-input"
          placeholder="Search Name, Mobile, Invoice No..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <table className="items-table">
        <thead>
          <tr>
            <th>Invoice No</th>
            <th>Date</th>
            <th>Customer Name</th>
            <th>Mobile</th>
            <th>Items</th>
            <th>Grand Total</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {filtered.length === 0 ? (
            <tr>
              <td colSpan="7" style={{ textAlign: "center", padding: "20px" }}>
                No saved bills found.
              </td>
            </tr>
          ) : (
            filtered.map((inv) => (
              <tr key={inv._id}>
                <td>
                  <strong>{inv.invoiceNumber}</strong>
                </td>
                <td>{new Date(inv.createdAt).toLocaleDateString("en-IN")}</td>
                <td>{inv.customerName}</td>
                <td>{inv.customerPhone}</td>
                <td>{inv.items.length} item(s)</td>
                <td>
                  <strong>₹{inv.grandTotal.toLocaleString("en-IN")}</strong>
                </td>
                <td>
                  <button
                    type="button"
                    className="btn-add"
                    style={{ margin: 0, padding: "5px 10px" }}
                    onClick={() => onSelectInvoice(inv)}
                  >
                    View / Print
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
