import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Search, Filter, AlertTriangle, TrendingDown, TrendingUp, PackageOpen, Download, X, ClipboardList } from 'lucide-react';
import { API_BASE_URL } from '../config/api';
import { fetchWithAdminAuth as fetch, fetchAdminJson, getAdminRequestErrorMessage } from '../config/adminFetch';
import { calculateInventoryMetrics } from '../utils/inventoryMetrics';

export default function StockManagementTab({ products, orders = [], onUpdateStock }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [stockModalProduct, setStockModalProduct] = useState(null);
  const [purchaseOrderProduct, setPurchaseOrderProduct] = useState(null);
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [supplierId, setSupplierId] = useState('');
  const [purchaseQuantity, setPurchaseQuantity] = useState('1');
  const [unitCost, setUnitCost] = useState('');
  const [isLoadingPurchaseOrders, setIsLoadingPurchaseOrders] = useState(true);
  const [isLoadingSuppliers, setIsLoadingSuppliers] = useState(true);
  const [isCreatingPurchaseOrder, setIsCreatingPurchaseOrder] = useState(false);
  const [receivingPurchaseOrderId, setReceivingPurchaseOrderId] = useState(null);
  const [purchaseOrderError, setPurchaseOrderError] = useState(null);
  const [supplierLoadError, setSupplierLoadError] = useState(null);
  const [purchaseOrderNotice, setPurchaseOrderNotice] = useState(null);
  const [newStockValue, setNewStockValue] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  const loadPurchaseOrders = useCallback(async () => {
    try {
      setPurchaseOrders(await fetchAdminJson(`${API_BASE_URL}/purchase-orders`, 'load purchase orders'));
      setPurchaseOrderError(null);
    } catch (error) {
      console.error('Unable to load purchase orders.', error);
      setPurchaseOrderError(error.message || 'Could not connect to the server.');
    } finally {
      setIsLoadingPurchaseOrders(false);
    }
  }, []);

  const loadSuppliers = useCallback(async () => {
    setIsLoadingSuppliers(true);
    try {
      setSuppliers(await fetchAdminJson(`${API_BASE_URL}/suppliers`, 'load suppliers'));
      setSupplierLoadError(null);
    } catch (error) {
      console.error('Unable to load suppliers for purchase orders.', error);
      setSupplierLoadError(error.message || 'Could not connect to the server.');
    } finally {
      setIsLoadingSuppliers(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchAdminJson(`${API_BASE_URL}/purchase-orders`, 'load purchase orders')
      .then((data) => {
        if (active) {
          setPurchaseOrders(data);
          setPurchaseOrderError(null);
        }
      })
      .catch((error) => {
        console.error('Unable to load purchase orders.', error);
        if (active) setPurchaseOrderError(error.message || 'Could not connect to the server.');
      })
      .finally(() => {
        if (active) setIsLoadingPurchaseOrders(false);
      });
    fetchAdminJson(`${API_BASE_URL}/suppliers`, 'load suppliers')
      .then((data) => {
        if (active) {
          setSuppliers(data);
          setSupplierLoadError(null);
        }
      })
      .catch((error) => {
        console.error('Unable to load suppliers for purchase orders.', error);
        if (active) setSupplierLoadError(error.message || 'Could not connect to the server.');
      })
      .finally(() => {
        if (active) setIsLoadingSuppliers(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const enhancedProducts = useMemo(() => {
    return products.map((product) => ({
      ...product,
      metrics: calculateInventoryMetrics(product, orders, purchaseOrders)
    }));
  }, [products, orders, purchaseOrders]);
  const stockModalMetrics = stockModalProduct
    ? enhancedProducts.find((product) => String(product.id) === String(stockModalProduct.id))?.metrics
      || stockModalProduct.metrics
    : null;

  const filteredProducts = enhancedProducts.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          p.id.toString().toLowerCase().includes(searchTerm.toLowerCase());
    if (!matchesSearch) return false;
    
    if (filterStatus === 'OOS') return p.metrics.healthStatus === 'Out of Stock';
    if (filterStatus === 'REORDER') return p.metrics.healthStatus === 'Reorder Now';
    if (filterStatus === 'OVERSTOCKED') return p.metrics.healthStatus === 'Overstocked';
    if (filterStatus === 'NO_DEMAND') return p.metrics.healthStatus === 'No Recent Demand';
    return true;
  });

  const handleManualRestock = (product) => {
    setStockModalProduct(product);
    setNewStockValue(product.metrics.onHandStock.toString());
  };

  const openPurchaseOrderModal = (product) => {
    setPurchaseOrderProduct(product);
    setSupplierId('');
    setPurchaseQuantity('1');
    setUnitCost('');
    setPurchaseOrderError(null);
    setPurchaseOrderNotice(null);
  };

  const submitPurchaseOrder = async (event) => {
    event.preventDefault();
    if (!purchaseOrderProduct || !supplierId) return;

    setIsCreatingPurchaseOrder(true);
    setPurchaseOrderError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/purchase-orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          supplierId: Number(supplierId),
          productId: purchaseOrderProduct.id,
          quantity: Number(purchaseQuantity),
          unitCost: Number(unitCost)
        })
      });
      if (!response.ok) {
        setPurchaseOrderError(getAdminRequestErrorMessage(response, 'create purchase order'));
        return;
      }
      const savedPurchaseOrder = await response.json();
      setPurchaseOrderProduct(null);
      setPurchaseOrderNotice(null);
      setIsLoadingPurchaseOrders(true);
      await loadPurchaseOrders();

      try {
        const notificationResponse = await fetch(
          `${API_BASE_URL}/purchase-orders/${savedPurchaseOrder.id}/notify-supplier`,
          { method: 'POST' }
        );
        if (!notificationResponse.ok) {
          setPurchaseOrderError(
            `Draft PO-${savedPurchaseOrder.id} was saved, but supplier SMS could not be sent. `
            + getAdminRequestErrorMessage(notificationResponse, 'send supplier SMS')
          );
          return;
        }

        const notification = await notificationResponse.json();
        if (notification.sent) {
          setPurchaseOrderNotice(
            `Draft PO-${savedPurchaseOrder.id} saved. ${notification.message} Stock will increase only after it is marked received.`
          );
        } else {
          setPurchaseOrderError(
            `Draft PO-${savedPurchaseOrder.id} was saved, but supplier SMS was not sent: ${notification.message}`
          );
        }
      } catch (notificationError) {
        console.error('Purchase order saved, but supplier SMS could not be confirmed.', notificationError);
        setPurchaseOrderError(
          `Draft PO-${savedPurchaseOrder.id} was saved, but the SMS result could not be confirmed. `
          + 'Check the PO list before retrying.'
        );
      }
    } catch (error) {
      console.error('Could not confirm purchase order creation.', error);
      setPurchaseOrderError('Could not confirm whether the PO was saved. Refresh the PO list before retrying.');
    } finally {
      setIsCreatingPurchaseOrder(false);
    }
  };

  const receivePurchaseOrder = async (purchaseOrderId) => {
    setReceivingPurchaseOrderId(purchaseOrderId);
    setPurchaseOrderError(null);
    setPurchaseOrderNotice(null);
    try {
      const response = await fetch(`${API_BASE_URL}/purchase-orders/${purchaseOrderId}/receive`, {
        method: 'PATCH'
      });
      if (!response.ok) {
        setPurchaseOrderError(getAdminRequestErrorMessage(response, 'mark purchase order received'));
        return;
      }
      setIsLoadingPurchaseOrders(true);
      await Promise.all([loadPurchaseOrders(), onUpdateStock()]);
      setPurchaseOrderNotice('Purchase order marked received and product stock updated.');
    } catch (error) {
      console.error('Unable to receive purchase order.', error);
      setPurchaseOrderError('Could not connect to the server. Check your connection and try again.');
    } finally {
      setReceivingPurchaseOrderId(null);
    }
  };

  const submitStockUpdate = async (e) => {
    e.preventDefault();
    if (!stockModalProduct) return;
    
    const physicalStock = parseInt(newStockValue, 10);
    const reservedStock = stockModalMetrics?.reservedStock ?? 0;
    if (isNaN(physicalStock) || physicalStock < 0) {
      alert('Please enter a valid physical stock number.');
      return;
    }
    if (physicalStock < reservedStock) {
      alert(`Physical stock must be at least the ${reservedStock} units currently reserved for orders.`);
      return;
    }
    const availableStock = physicalStock - reservedStock;
    
    setIsUpdating(true);
    try {
      const res = await fetch(`${API_BASE_URL}/products/${stockModalProduct.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...stockModalProduct, stock: availableStock })
      });
      if (res.ok) {
        onUpdateStock();
        setStockModalProduct(null);
      } else {
        alert("Failed to update stock.");
      }
    } catch (e) {
      console.error('Unable to update product stock.', e);
      alert("Server error.");
    } finally {
      setIsUpdating(false);
    }
  };

  const totalValue = enhancedProducts.reduce((sum, p) => sum + (p.metrics.inventoryValue || 0), 0);
  const productsWithCostData = enhancedProducts.filter((p) => p.metrics.inventoryValue !== null).length;
  const outOfStockCount = enhancedProducts.filter(p => p.metrics.healthStatus === 'Out of Stock').length;
  const reorderCount = enhancedProducts.filter(p => p.metrics.healthStatus === 'Reorder Now').length;
  const healthyCount = enhancedProducts.filter(p => p.metrics.healthStatus === 'Healthy').length;

  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="font-bold text-slate-900 text-base">Advanced Inventory & Replenishment</h3>
          <p className="text-xs text-slate-500 mt-1">Available and reserved quantities follow order history; cost and lead time use received purchase orders.</p>
        </div>
        <div className="flex gap-2">
          <button className="px-4 py-2 border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl font-bold text-xs flex items-center gap-2 transition-all">
            <Download className="w-4 h-4" /> Export Report
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Inventory Value (known costs)</p>
          <div className="text-xl font-black text-slate-900">
            {productsWithCostData > 0
              ? `LKR ${totalValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}`
              : 'N/A'}
          </div>
          <p className="text-[10px] text-slate-500 mt-1">{productsWithCostData} of {enhancedProducts.length} products have received-cost data</p>
        </div>
        <div className="bg-red-50 rounded-2xl p-4 border border-red-100">
          <p className="text-xs font-bold text-red-600 uppercase tracking-wider mb-1">Out of Stock</p>
          <div className="text-xl font-black text-red-900">{outOfStockCount} Items</div>
        </div>
        <div className="bg-amber-50 rounded-2xl p-4 border border-amber-100">
          <p className="text-xs font-bold text-amber-700 uppercase tracking-wider mb-1">Reorder Required</p>
          <div className="text-xl font-black text-amber-900">{reorderCount} Items</div>
        </div>
        <div className="bg-emerald-50 rounded-2xl p-4 border border-emerald-100">
          <p className="text-xs font-bold text-emerald-700 uppercase tracking-wider mb-1">Healthy SKUs</p>
          <div className="text-xl font-black text-emerald-900">
            {healthyCount} Items
          </div>
        </div>
      </div>

      <details className="rounded-xl border border-blue-100 bg-blue-50/60 px-4 py-3 text-xs text-slate-700">
        <summary className="cursor-pointer font-bold text-blue-800">How these figures are calculated</summary>
        <ul className="mt-2 space-y-1 list-disc pl-5">
          <li>Weekly run-rate is non-cancelled, non-failed order units from the last 28 days divided by 4.</li>
          <li>Lead time is the average days between received purchase-order creation and receipt; it defaults to 14 days until receipts exist.</li>
          <li>Safety stock is half of one week&apos;s run-rate. Reorder point = daily run-rate × lead time + safety stock.</li>
          <li>Overstocked means projected stock coverage is more than 90 days.</li>
          <li>Stock available excludes reserved units. Orders remain reserved until delivered or cancelled; cancelled orders release their stock.</li>
          <li>On-hand inventory value = (available + reserved units) × weighted purchase cost from received purchase orders. Products without cost history show N/A.</li>
          <li>Runout projection uses available stock because reserved units cannot fulfill new orders.</li>
          <li>Returns are not tracked in the order data, so no return-rate estimate is shown.</li>
        </ul>
      </details>

      <div className="flex flex-col sm:flex-row gap-4 items-center">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search by SKU, Product Name or Brand..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 text-sm font-medium"
          />
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <select 
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-slate-50 border border-slate-200 text-slate-700 text-xs rounded-xl focus:ring-blue-500 focus:border-blue-500 block p-2 font-bold w-full"
          >
            <option value="ALL">All Statuses</option>
            <option value="OOS">Out of Stock</option>
            <option value="REORDER">Reorder Now</option>
            <option value="OVERSTOCKED">Overstocked</option>
            <option value="NO_DEMAND">No Recent Demand</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-100">
        <table className="w-full text-left text-xs whitespace-nowrap">
          <thead className="bg-slate-50">
            <tr className="border-b border-slate-100 text-slate-500">
              <th className="px-4 py-3 font-bold uppercase tracking-wider">Product / SKU</th>
              <th className="px-4 py-3 font-bold uppercase tracking-wider">Stock Available</th>
              <th className="px-4 py-3 font-bold uppercase tracking-wider">Reserved</th>
              <th className="px-4 py-3 font-bold uppercase tracking-wider">Physical On-hand</th>
              <th className="px-4 py-3 font-bold uppercase tracking-wider">Weekly Run-Rate</th>
              <th className="px-4 py-3 font-bold uppercase tracking-wider">Runout Projection</th>
              <th className="px-4 py-3 font-bold uppercase tracking-wider">Reorder Status</th>
              <th className="px-4 py-3 font-bold uppercase tracking-wider">Inventory Value</th>
              <th className="px-4 py-3 font-bold uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {filteredProducts.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50/60 transition-colors">
                <td className="px-4 py-3">
                  <div className="font-bold text-slate-900 truncate max-w-[200px]">{p.name}</div>
                  <div className="text-[10px] text-slate-500 font-mono mt-0.5">SKU: {p.id.toString().substring(0,8).toUpperCase()}</div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    <span className="font-black text-slate-900 text-sm">{p.metrics.availableStock}</span>
                    <span className="text-slate-500">units</span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className="font-bold text-amber-700">{p.metrics.reservedStock}</span>
                  <span className="text-slate-500"> units</span>
                </td>
                <td className="px-4 py-3">
                  <span className="font-black text-slate-900">{p.metrics.onHandStock}</span>
                  <span className="text-slate-500"> units</span>
                </td>
                <td className="px-4 py-3">
                  <div className="font-bold text-slate-700">{p.metrics.weeklyRunRate.toFixed(1)} units/wk</div>
                  <div className="text-[10px] text-slate-500 mt-0.5">
                    {p.metrics.unitsOrderedLast28Days} units in 28 days · {p.metrics.safetyStock} safety stock
                  </div>
                </td>
                <td className="px-4 py-3">
                  {p.metrics.runoutDays !== null ? (
                    <>
                      <div className={`font-bold ${p.metrics.runoutDays < p.metrics.leadTimeDays ? 'text-red-600' : 'text-slate-700'}`}>
                        {p.metrics.runoutDays} Days Left
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5">
                        Lead time: {p.metrics.leadTimeDays}d{p.metrics.leadTimeSource === 'default' ? ' (default)' : ''}
                      </div>
                    </>
                  ) : (
                    <div className="text-slate-400">
                      N/A
                      <div className="text-[10px]">No recent demand</div>
                    </div>
                  )}
                </td>
                <td className="px-4 py-3">
                  <span className={`px-2.5 py-1 rounded-lg font-bold text-[10px] border ${p.metrics.healthColor} inline-flex items-center gap-1`}>
                    {p.metrics.healthStatus === 'Out of Stock' && <AlertTriangle className="w-3 h-3" />}
                    {p.metrics.healthStatus === 'Reorder Now' && <TrendingDown className="w-3 h-3" />}
                    {p.metrics.healthStatus === 'Healthy' && <TrendingUp className="w-3 h-3" />}
                    {p.metrics.healthStatus === 'Overstocked' && <PackageOpen className="w-3 h-3" />}
                    {p.metrics.healthStatus === 'No Recent Demand' && <PackageOpen className="w-3 h-3" />}
                    {p.metrics.healthStatus}
                  </span>
                  <div className="text-[10px] text-slate-500 mt-1">
                    Reorder point: {p.metrics.reorderPoint}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="font-bold text-slate-900">
                    {p.metrics.inventoryValue === null
                      ? 'N/A'
                      : `LKR ${p.metrics.inventoryValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
                  </div>
                  <div className="text-[10px] text-slate-500 font-semibold mt-0.5">
                    {p.metrics.grossMarginPercent === null
                      ? 'Cost unavailable'
                      : `Gross margin: ${p.metrics.grossMarginPercent.toFixed(1)}%`}
                  </div>
                </td>
                <td className="px-4 py-3 text-right">
                  <button 
                    onClick={() => handleManualRestock(p)}
                    className="px-3 py-1.5 bg-white border border-slate-200 text-slate-700 rounded-lg text-[11px] font-bold hover:bg-slate-50 transition-colors shadow-sm"
                  >
                    Adjust Stock
                  </button>
                  <button
                    onClick={() => openPurchaseOrderModal(p)}
                    className={`ml-2 px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors shadow-sm ${
                      p.metrics.healthStatus === 'Out of Stock' || p.metrics.healthStatus === 'Reorder Now'
                        ? 'bg-red-600 border border-red-600 text-white hover:bg-red-700'
                        : 'bg-blue-50 border border-blue-200 text-blue-700 hover:bg-blue-100'
                    }`}
                  >
                    Create PO
                  </button>
                </td>
              </tr>
            ))}
            {filteredProducts.length === 0 && (
              <tr>
                <td colSpan="9" className="px-4 py-12 text-center text-slate-500 font-medium">
                  No products matched your criteria.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <section className="rounded-2xl border border-slate-100 overflow-hidden">
        <div className="flex items-center gap-2 px-4 py-3 bg-slate-50 border-b border-slate-100">
          <ClipboardList className="w-4 h-4 text-slate-500" />
          <h4 className="font-bold text-slate-800 text-sm">Purchase Orders</h4>
        </div>
        {purchaseOrderError && (
          <div role="alert" className="m-4 p-3 bg-red-50 text-red-700 text-sm rounded-xl border border-red-100">
            {purchaseOrderError}
          </div>
        )}
        {purchaseOrderNotice && (
          <div role="status" className="m-4 p-3 bg-emerald-50 text-emerald-700 text-sm rounded-xl border border-emerald-100">
            {purchaseOrderNotice}
          </div>
        )}
        {isLoadingPurchaseOrders ? (
          <p className="p-5 text-sm text-slate-500">Loading purchase orders...</p>
        ) : purchaseOrders.length === 0 ? (
          <p className="p-5 text-sm text-slate-500">No purchase orders created yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[700px]">
              <thead className="text-slate-500 uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Supplier</th>
                  <th className="px-4 py-3">Qty</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Created</th>
                  <th className="px-4 py-3">Status / Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {purchaseOrders.map((purchaseOrder) => (
                  <tr key={purchaseOrder.id}>
                    <td className="px-4 py-3 font-semibold text-slate-800">{purchaseOrder.productName}</td>
                    <td className="px-4 py-3 text-slate-600">{purchaseOrder.supplierName}</td>
                    <td className="px-4 py-3 text-slate-600">{purchaseOrder.quantity}</td>
                    <td className="px-4 py-3 text-slate-600">
                      LKR {Number(purchaseOrder.totalCost).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {new Date(purchaseOrder.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      {purchaseOrder.status === 'RECEIVED' ? (
                        <span className="font-bold text-emerald-700">Received</span>
                      ) : (
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-amber-700">Draft</span>
                          <button
                            onClick={() => receivePurchaseOrder(purchaseOrder.id)}
                            disabled={receivingPurchaseOrderId === purchaseOrder.id}
                            className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg font-bold hover:bg-emerald-700 disabled:opacity-50"
                          >
                            {receivingPurchaseOrderId === purchaseOrder.id ? 'Updating...' : 'Mark received'}
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      
      {/* Update Stock Modal */}
      {stockModalProduct && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-slate-900">Adjust Physical Stock</h3>
              <button onClick={() => setStockModalProduct(null)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
            </div>
            
            <form onSubmit={submitStockUpdate} className="space-y-4">
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1">Product</p>
                <p className="font-semibold text-slate-900 text-sm truncate">{stockModalProduct.name}</p>
                <p className="text-[10px] text-slate-500 font-mono mt-1">SKU: {stockModalProduct.id.toString().substring(0,8).toUpperCase()}</p>
              </div>
              
              <div>
                <p className="text-xs text-slate-500 mb-1.5">{stockModalMetrics?.reservedStock || 0} units are reserved for open orders.</p>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">New Physical Stock Count</label>
                <input 
                  type="number" 
                  min="0"
                  required
                  value={newStockValue}
                  onChange={(e) => setNewStockValue(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-600 text-lg font-bold"
                />
              </div>
              
              <div className="flex gap-2 pt-2">
                <button 
                  type="button" 
                  onClick={() => setStockModalProduct(null)}
                  className="flex-1 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl font-bold hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={isUpdating}
                  className="flex-1 py-2 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-50"
                >
                  {isUpdating ? 'Saving...' : 'Update Stock'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {purchaseOrderProduct && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-slate-900">Create Draft Purchase Order</h3>
              <button onClick={() => setPurchaseOrderProduct(null)} className="text-slate-400 hover:text-slate-600" aria-label="Close">
                <X className="w-5 h-5" />
              </button>
            </div>

            {(purchaseOrderError || supplierLoadError) && (
              <div role="alert" className="p-3 bg-red-50 text-red-700 text-xs rounded-xl mb-4 font-bold border border-red-100">
                {purchaseOrderError || supplierLoadError}
              </div>
            )}

            {isLoadingSuppliers ? (
              <p className="text-sm text-slate-500 py-4">Loading suppliers...</p>
            ) : supplierLoadError ? (
              <button
                type="button"
                onClick={loadSuppliers}
                className="text-sm font-bold text-blue-700 underline py-4"
              >
                Retry loading suppliers
              </button>
            ) : suppliers.length === 0 ? (
              <div className="p-3 bg-amber-50 text-amber-800 text-sm rounded-xl border border-amber-100">
                Add a supplier in Supplier Management before creating a purchase order.
              </div>
            ) : (
              <form onSubmit={submitPurchaseOrder} className="space-y-4">
                <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                  <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1">Product</p>
                  <p className="font-semibold text-slate-900 text-sm">{purchaseOrderProduct.name}</p>
                </div>
                <div>
                  <label htmlFor="po-supplier" className="block text-xs font-bold text-slate-700 mb-1.5">Supplier</label>
                  <select
                    id="po-supplier"
                    value={supplierId}
                    onChange={(event) => setSupplierId(event.target.value)}
                    required
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white text-sm"
                  >
                    <option value="">Select a supplier</option>
                    {suppliers.map((supplier) => (
                      <option key={supplier.id} value={supplier.id}>{supplier.company} — {supplier.name}</option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="po-quantity" className="block text-xs font-bold text-slate-700 mb-1.5">Quantity</label>
                    <input
                      id="po-quantity"
                      type="number"
                      min="1"
                      step="1"
                      required
                      value={purchaseQuantity}
                      onChange={(event) => setPurchaseQuantity(event.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="po-unit-cost" className="block text-xs font-bold text-slate-700 mb-1.5">Unit Cost (LKR)</label>
                    <input
                      id="po-unit-cost"
                      type="number"
                      min="0"
                      step="0.01"
                      required
                      value={unitCost}
                      onChange={(event) => setUnitCost(event.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                    />
                  </div>
                </div>
                <p className="text-xs text-slate-500">This draft will not change stock. Stock updates when you mark it received.</p>
                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setPurchaseOrderProduct(null)}
                    className="flex-1 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isCreatingPurchaseOrder}
                    className="flex-1 py-2 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 disabled:opacity-50"
                  >
                    {isCreatingPurchaseOrder ? 'Saving...' : 'Save draft PO'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
