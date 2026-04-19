import React from 'react';
import { formatINR } from '../../utils/formatters';
import { Download } from 'lucide-react';
import toast from 'react-hot-toast';

// Monthly GST report component used inside the Reports page
const GSTReport = ({ data, month, year }) => {
  if (!data) return null;

  const { outputTax, inputTax, summary, rateWiseBreakdown } = data;

  const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  const handleExportPDF = async () => {
    try {
      const { default: jsPDF } = await import('jspdf');
      const { default: autoTable } = await import('jspdf-autotable');
      const doc = new jsPDF();

      doc.setFontSize(16);
      doc.setTextColor(22, 163, 74);
      doc.text('GST REPORT', 14, 20);

      doc.setFontSize(11);
      doc.setTextColor(80);
      doc.text(`Period: ${MONTHS[month - 1]} ${year}`, 14, 30);

      // Output Tax Summary
      doc.setFontSize(12);
      doc.setTextColor(0);
      doc.text('OUTPUT TAX (GST Collected on Sales)', 14, 45);
      autoTable(doc, {
        startY: 50,
        head: [['Description', 'Amount (₹)']],
        body: [
          ['Taxable Value (Subtotal)', formatINR(outputTax.taxableValue)],
          ['CGST Collected', formatINR(outputTax.totalCgst)],
          ['SGST Collected', formatINR(outputTax.totalSgst)],
          ['Total GST Collected', formatINR(outputTax.totalGst)],
        ],
        headStyles: { fillColor: [22, 163, 74] },
      });

      // Input Tax Summary
      doc.text('INPUT TAX CREDIT (GST Paid on Purchases)', 14, doc.lastAutoTable.finalY + 15);
      autoTable(doc, {
        startY: doc.lastAutoTable.finalY + 20,
        head: [['Description', 'Amount (₹)']],
        body: [
          ['Total Purchases', formatINR(inputTax.totalPurchases)],
          ['GST Paid on Purchases', formatINR(inputTax.totalGstPaid)],
        ],
        headStyles: { fillColor: [59, 130, 246] },
      });

      // Net Payable
      autoTable(doc, {
        startY: doc.lastAutoTable.finalY + 10,
        head: [['GST Payable Summary', 'Amount (₹)']],
        body: [
          ['Total Output GST', formatINR(summary.totalOutputGst)],
          ['Less: Input Tax Credit', formatINR(summary.totalInputCredit)],
          ['Net GST Payable (GSTR-3B)', formatINR(summary.netPayable)],
        ],
        headStyles: { fillColor: [234, 88, 12] },
      });

      doc.save(`GST-Report-${MONTHS[month - 1]}-${year}.pdf`);
      toast.success('GST Report PDF downloaded!');
    } catch (err) {
      toast.error('PDF export failed');
    }
  };

  return (
    <div className="space-y-6">
      {/* Period header */}
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-800">
          GST Report — {MONTHS[month - 1]} {year}
        </h3>
        <button onClick={handleExportPDF} className="btn-primary flex items-center gap-2 text-sm">
          <Download size={15} /> Download PDF
        </button>
      </div>

      {/* Output tax — GST collected */}
      <div className="bg-green-50 border border-green-200 rounded-xl p-5">
        <h4 className="font-semibold text-green-800 mb-4 flex items-center gap-2">
          📈 Output Tax — GST Collected on Sales
        </h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Sales', value: outputTax.totalSales },
            { label: 'Taxable Value', value: outputTax.taxableValue },
            { label: 'CGST Collected', value: outputTax.totalCgst },
            { label: 'SGST Collected', value: outputTax.totalSgst },
          ].map((item) => (
            <div key={item.label} className="bg-white rounded-lg p-3">
              <p className="text-xs text-gray-500 mb-1">{item.label}</p>
              <p className="font-bold text-green-700">{formatINR(item.value)}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Input tax — GST paid */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-5">
        <h4 className="font-semibold text-blue-800 mb-4 flex items-center gap-2">
          📉 Input Tax Credit — GST Paid on Purchases
        </h4>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white rounded-lg p-3">
            <p className="text-xs text-gray-500 mb-1">Total Purchases</p>
            <p className="font-bold text-blue-700">{formatINR(inputTax.totalPurchases)}</p>
          </div>
          <div className="bg-white rounded-lg p-3">
            <p className="text-xs text-gray-500 mb-1">GST Paid (Claimable)</p>
            <p className="font-bold text-blue-700">{formatINR(inputTax.totalGstPaid)}</p>
          </div>
        </div>
      </div>

      {/* GST rate-wise breakdown */}
      {rateWiseBreakdown.length > 0 && (
        <div className="card">
          <h4 className="font-semibold text-gray-700 mb-3">Rate-wise GST Breakdown (Sales)</h4>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="table-header">GST Rate</th>
                  <th className="table-header text-right">Taxable Value</th>
                  <th className="table-header text-right">CGST</th>
                  <th className="table-header text-right">SGST</th>
                  <th className="table-header text-right">Total GST</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {rateWiseBreakdown.map((row) => (
                  <tr key={row._id} className="hover:bg-gray-50">
                    <td className="table-cell font-medium">{row._id}%</td>
                    <td className="table-cell text-right">{formatINR(row.taxableValue)}</td>
                    <td className="table-cell text-right text-orange-600">{formatINR(row.cgst)}</td>
                    <td className="table-cell text-right text-orange-600">{formatINR(row.sgst)}</td>
                    <td className="table-cell text-right font-semibold">{formatINR(row.cgst + row.sgst)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Net payable summary */}
      <div className="bg-orange-50 border border-orange-300 rounded-xl p-5">
        <h4 className="font-semibold text-orange-800 mb-4">🧾 GSTR-3B Summary — Net GST Payable</h4>
        <div className="space-y-2 text-sm max-w-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">Total Output GST</span>
            <span className="font-semibold">{formatINR(summary.totalOutputGst)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Less: Input Tax Credit</span>
            <span className="font-semibold text-blue-600">— {formatINR(summary.totalInputCredit)}</span>
          </div>
          <div className="border-t border-orange-200 pt-2 flex justify-between text-base font-bold">
            <span className="text-orange-800">Net GST Payable</span>
            <span className="text-orange-700">{formatINR(summary.netPayable)}</span>
          </div>
          {summary.netRefund > 0 && (
            <div className="flex justify-between text-green-700 font-bold">
              <span>Refund Due</span>
              <span>{formatINR(summary.netRefund)}</span>
            </div>
          )}
        </div>
        <p className="text-xs text-orange-600 mt-4">
          ⚠️ GSTR-1 is due on the 11th and GSTR-3B is due on the 20th of the following month.
          Consult your CA for final filing.
        </p>
      </div>
    </div>
  );
};

export default GSTReport;
