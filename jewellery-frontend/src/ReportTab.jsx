export default function ReportTab({ invoicesList = [] }) {
  const totalRevenue = invoicesList.reduce(
    (acc, inv) => acc + Number(inv.grandTotal || 0),
    0,
  );
  const totalGST = invoicesList.reduce(
    (acc, inv) => acc + Number(inv.cgst || 0) + Number(inv.sgst || 0),
    0,
  );
  const totalGoldWt = invoicesList.reduce(
    (acc, inv) =>
      acc +
      (inv.items || [])
        .filter((i) => i.purity !== "Silver")
        .reduce((wSum, i) => wSum + Number(i.netWeight || 0), 0),
    0,
  );

  return (
    <div className="billing-box">
      <div className="invoice-header">
        <h2>SALES &amp; GST SUMMARY REPORT</h2>
      </div>

      <div className="report-grid">
        <div className="report-card">
          <h4>Total Bills Generated</h4>
          <h2>{invoicesList.length}</h2>
        </div>
        <div className="report-card">
          <h4>Total Sales Revenue</h4>
          <h2>₹{totalRevenue.toLocaleString("en-IN")}</h2>
        </div>
        <div className="report-card">
          <h4>Total Gold Sold (Net Wt)</h4>
          <h2>{Number(totalGoldWt).toFixed(3)} g</h2>
        </div>
        <div className="report-card">
          <h4>Total GST Collected (3%)</h4>
          <h2>₹{totalGST.toLocaleString("en-IN")}</h2>
        </div>
      </div>
    </div>
  );
}
