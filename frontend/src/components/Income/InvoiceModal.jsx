import React, { useEffect, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { formatINR, formatDate } from '../../utils/formatters';
import api from '../../api/index.js';
import toast from 'react-hot-toast';

// Invoice modal — shows a printable GST invoice
const InvoiceModal = ({ saleId }) => {
  const [sale, setSale] = useState(null);
  const [shop, setShop] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [saleRes, shopRes] = await Promise.all([
          api.get(`/income/${saleId}`),
          api.get('/shop'),
        ]);
        setSale(saleRes.data.income);
        setShop(shopRes.data.shop);
      } catch (err) {
        toast.error('Failed to load invoice');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [saleId]);

  const handlePrint = () => window.print();

  const handlePDF = async () => {
    const { default: jsPDF } = await import('jspdf');
    const { default: autoTable } = await import('jspdf-autotable');

    const doc = new jsPDF();
    const shopName = shop?.shopName || 'Fruit Shop';

    // Header
    doc.setFontSize(18);
    doc.setTextColor(22, 163, 74);
    doc.text(shopName, 14, 20);

    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`GST: ${shop?.gstNumber || 'N/A'}`, 14, 27);
    doc.text(`${shop?.address?.street || ''}, ${shop?.address?.city || ''}`, 14, 33);
    doc.text(`Contact: ${shop?.contactNumber || ''}`, 14, 39);

    doc.setFontSize(14);
    doc.setTextColor(0);
    doc.text('TAX INVOICE', 150, 20);
    doc.setFontSize(10);
    doc.text(`Invoice #: ${sale.invoiceNumber || 'N/A'}`, 150, 27);
    doc.text(`Date: ${formatDate(sale.date)}`, 150, 33);
    doc.text(`Customer: ${sale.customerName}`, 150, 39);

    // Line
    doc.setDrawColor(200);
    doc.line(14, 45, 196, 45);

    // Items table
    autoTable(doc, {
      startY: 50,
      head: [['Item', 'Qty', 'Unit', 'Rate (₹)', 'Base (₹)', 'CGST', 'SGST', 'Total (₹)']],
      body: sale.items.map((item) => [
        item.itemName,
        item.quantity,
        item.unit,
        formatINR(item.pricePerUnit),
        formatINR(item.baseAmount),
        `${item.gstRate / 2}% = ${formatINR(item.cgst)}`,
        `${item.gstRate / 2}% = ${formatINR(item.sgst)}`,
        formatINR(item.totalAmount),
      ]),
      headStyles: { fillColor: [22, 163, 74] },
    });

    const finalY = doc.lastAutoTable.finalY + 10;

    // Totals
    doc.setFontSize(10);
    doc.text(`Subtotal: ${formatINR(sale.subtotal)}`, 140, finalY);
    doc.text(`CGST: ${formatINR(sale.totalCgst)}`, 140, finalY + 6);
    doc.text(`SGST: ${formatINR(sale.totalSgst)}`, 140, finalY + 12);
    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.text(`Grand Total: ${formatINR(sale.grandTotal)}`, 140, finalY + 20);

    doc.save(`Invoice-${sale.invoiceNumber || saleId}.pdf`);
    toast.success('PDF downloaded!');
  };

  if (loading) return <div className="flex justify-center py-10"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600" /></div>;
  if (!sale) return <p className="text-red-500">Invoice not found</p>;

  return (
    <div>
      {/* Action buttons */}
      <div className="flex gap-3 mb-6 print:hidden">
        <button onClick={handlePDF} className="btn-primary flex items-center gap-2">
          <Download size={16} /> Download PDF
        </button>
        <button onClick={handlePrint} className="btn-secondary flex items-center gap-2">
          <Printer size={16} /> Print
        </button>
      </div>

      {/* Invoice preview */}
      <div id="invoice-content" className="border border-gray-200 rounded-xl p-6 bg-white">
        {/* Shop header */}
        <div className="flex justify-between items-start mb-6">
          <div>
            <h2 className="text-2xl font-bold text-green-700">{shop?.shopName || 'Fruit Shop'}</h2>
            <p className="text-sm text-gray-500">GST: {shop?.gstNumber || 'N/A'}</p>
            <p className="text-sm text-gray-500">
              {shop?.address?.street}, {shop?.address?.city} - {shop?.address?.pincode}
            </p>
            <p className="text-sm text-gray-500">📞 {shop?.contactNumber}</p>
          </div>
          <div className="text-right">
            <h3 className="text-xl font-bold text-gray-800">TAX INVOICE</h3>
            <p className="text-sm text-gray-600">Invoice #: <span className="font-medium">{sale.invoiceNumber || 'N/A'}</span></p>
            <p className="text-sm text-gray-600">Date: {formatDate(sale.date)}</p>
            <p className="text-sm text-gray-600">Payment: {sale.paymentMode?.toUpperCase()}</p>
          </div>
        </div>

        <div className="border-t border-gray-200 pt-4 mb-4">
          <p className="text-sm font-medium text-gray-700">Bill To: <span className="text-gray-900">{sale.customerName}</span></p>
        </div>

        {/* Items table */}
        <table className="w-full text-sm mb-6">
          <thead>
            <tr className="bg-green-600 text-white">
              <th className="px-3 py-2 text-left">#</th>
              <th className="px-3 py-2 text-left">Item</th>
              <th className="px-3 py-2 text-right">Qty</th>
              <th className="px-3 py-2 text-right">Rate</th>
              <th className="px-3 py-2 text-right">Base Amt</th>
              <th className="px-3 py-2 text-right">CGST</th>
              <th className="px-3 py-2 text-right">SGST</th>
              <th className="px-3 py-2 text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {sale.items.map((item, i) => (
              <tr key={i} className="border-b border-gray-100">
                <td className="px-3 py-2 text-gray-500">{i + 1}</td>
                <td className="px-3 py-2 font-medium">{item.itemName}</td>
                <td className="px-3 py-2 text-right">{item.quantity} {item.unit}</td>
                <td className="px-3 py-2 text-right">{formatINR(item.pricePerUnit)}</td>
                <td className="px-3 py-2 text-right">{formatINR(item.baseAmount)}</td>
                <td className="px-3 py-2 text-right text-orange-600">{item.gstRate / 2}% = {formatINR(item.cgst)}</td>
                <td className="px-3 py-2 text-right text-orange-600">{item.gstRate / 2}% = {formatINR(item.sgst)}</td>
                <td className="px-3 py-2 text-right font-semibold">{formatINR(item.totalAmount)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Totals */}
        <div className="flex justify-end">
          <div className="w-64 space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-gray-500">Subtotal:</span><span>{formatINR(sale.subtotal)}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">CGST:</span><span className="text-orange-600">{formatINR(sale.totalCgst)}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">SGST:</span><span className="text-orange-600">{formatINR(sale.totalSgst)}</span></div>
            <div className="flex justify-between border-t border-gray-200 pt-2 text-base font-bold">
              <span>Grand Total:</span>
              <span className="text-green-700">{formatINR(sale.grandTotal)}</span>
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-gray-400 mt-8">
          Thank you for your business! 🍎 This is a computer-generated invoice.
        </p>
      </div>
    </div>
  );
};

export default InvoiceModal;
