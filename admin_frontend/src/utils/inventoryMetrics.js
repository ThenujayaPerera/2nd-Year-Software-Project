export const DEFAULT_LEAD_TIME_DAYS = 14;
export const INVENTORY_LOOKBACK_DAYS = 28;

const DAY_IN_MS = 24 * 60 * 60 * 1000;

function parseDate(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function calculateInventoryMetrics(product, orders = [], purchaseOrders = [], now = new Date()) {
  const productId = String(product.id);
  const startDate = new Date(now.getTime() - INVENTORY_LOOKBACK_DAYS * DAY_IN_MS);
  let unitsOrderedLast28Days = 0;
  let reservedStock = 0;

  for (const order of orders) {
    const createdAt = parseDate(order.createdAt);
    const status = String(order.status || '').toUpperCase();
    const paymentStatus = String(order.paymentStatus || '').toUpperCase();
    const countsForDemand = createdAt &&
      createdAt >= startDate &&
      createdAt <= now &&
      status !== 'CANCELLED' &&
      paymentStatus !== 'FAILED';
    const reservesStock = status !== 'CANCELLED' && status !== 'DELIVERED';

    for (const item of order.items || []) {
      const quantity = Number(item.quantity);
      if (String(item.productId) === productId && Number.isFinite(quantity) && quantity > 0) {
        if (countsForDemand) unitsOrderedLast28Days += quantity;
        if (reservesStock) reservedStock += quantity;
      }
    }
  }

  const weeklyRunRate = unitsOrderedLast28Days / (INVENTORY_LOOKBACK_DAYS / 7);
  const safetyStock = Math.ceil(weeklyRunRate * 0.5);
  const receivedOrders = purchaseOrders.filter((purchaseOrder) =>
    String(purchaseOrder.productId) === productId &&
    String(purchaseOrder.status || '').toUpperCase() === 'RECEIVED'
  );

  let weightedPurchaseCost = 0;
  let receivedQuantity = 0;
  let leadTimeTotalDays = 0;
  let leadTimeSamples = 0;

  for (const purchaseOrder of receivedOrders) {
    const quantity = Number(purchaseOrder.quantity);
    const unitCost = Number(purchaseOrder.unitCost);
    if (Number.isFinite(quantity) && quantity > 0 && Number.isFinite(unitCost) && unitCost >= 0) {
      weightedPurchaseCost += quantity * unitCost;
      receivedQuantity += quantity;
    }

    const createdAt = parseDate(purchaseOrder.createdAt);
    const receivedAt = parseDate(purchaseOrder.receivedAt);
    if (createdAt && receivedAt && receivedAt >= createdAt) {
      leadTimeTotalDays += Math.max(1, Math.ceil((receivedAt - createdAt) / DAY_IN_MS));
      leadTimeSamples += 1;
    }
  }

  const leadTimeDays = leadTimeSamples > 0
    ? Math.ceil(leadTimeTotalDays / leadTimeSamples)
    : DEFAULT_LEAD_TIME_DAYS;
  const reorderPoint = Math.ceil((weeklyRunRate / 7) * leadTimeDays) + safetyStock;
  const availableStock = Math.max(0, Number(product.stock) || 0);
  const onHandStock = availableStock + reservedStock;
  const dailyRunRate = weeklyRunRate / 7;
  const runoutDays = dailyRunRate > 0 ? Math.floor(availableStock / dailyRunRate) : null;
  const averageUnitCost = receivedQuantity > 0 ? weightedPurchaseCost / receivedQuantity : null;
  const inventoryValue = averageUnitCost === null ? null : onHandStock * averageUnitCost;
  const price = Number(product.price);
  const grossMarginPercent = averageUnitCost !== null && price > 0
    ? ((price - averageUnitCost) / price) * 100
    : null;

  let healthStatus = 'Healthy';
  let healthColor = 'text-emerald-700 bg-emerald-50 border-emerald-200';
  if (availableStock === 0) {
    healthStatus = 'Out of Stock';
    healthColor = 'text-red-700 bg-red-50 border-red-200';
  } else if (unitsOrderedLast28Days === 0) {
    healthStatus = 'No Recent Demand';
    healthColor = 'text-slate-600 bg-slate-100 border-slate-200';
  } else if (availableStock <= reorderPoint) {
    healthStatus = 'Reorder Now';
    healthColor = 'text-amber-700 bg-amber-50 border-amber-200';
  } else if (runoutDays > 90) {
    healthStatus = 'Overstocked';
    healthColor = 'text-blue-700 bg-blue-50 border-blue-200';
  }

  return {
    unitsOrderedLast28Days,
    weeklyRunRate,
    safetyStock,
    leadTimeDays,
    leadTimeSource: leadTimeSamples > 0 ? 'historical' : 'default',
    reorderPoint,
    availableStock,
    reservedStock,
    onHandStock,
    runoutDays,
    averageUnitCost,
    inventoryValue,
    grossMarginPercent,
    healthStatus,
    healthColor
  };
}
