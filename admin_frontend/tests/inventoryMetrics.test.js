import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateInventoryMetrics, DEFAULT_LEAD_TIME_DAYS } from '../src/utils/inventoryMetrics.js';

const now = new Date('2026-12-08T12:00:00Z');

test('calculates demand, reorder point, lead time and cost from real order records', () => {
  const orders = [
    {
      createdAt: '2026-12-07T12:00:00Z',
      status: 'DELIVERED',
      paymentStatus: 'SUCCESS',
      items: [{ productId: 7, quantity: 8 }]
    },
    {
      createdAt: '2026-12-07T12:00:00Z',
      status: 'CANCELLED',
      items: [{ productId: 7, quantity: 20 }]
    },
    {
      createdAt: '2026-12-07T12:00:00Z',
      status: 'PENDING',
      paymentStatus: 'FAILED',
      items: [{ productId: 7, quantity: 5 }]
    },
    {
      createdAt: '2026-11-09T12:00:00Z',
      status: 'DELIVERED',
      items: [{ productId: 7, quantity: 100 }]
    }
  ];
  const purchaseOrders = [
    {
      productId: 7,
      status: 'RECEIVED',
      quantity: 4,
      unitCost: 50,
      createdAt: '2026-11-01T12:00:00Z',
      receivedAt: '2026-11-11T12:00:00Z'
    },
    {
      productId: 7,
      status: 'RECEIVED',
      quantity: 6,
      unitCost: 70,
      createdAt: '2026-11-01T12:00:00Z',
      receivedAt: '2026-11-21T12:00:00Z'
    },
    {
      productId: 7,
      status: 'DRAFT',
      quantity: 100,
      unitCost: 1
    }
  ];

  const metrics = calculateInventoryMetrics(
    { id: 7, stock: 20, price: 100 },
    orders,
    purchaseOrders,
    now
  );

  assert.equal(metrics.unitsOrderedLast28Days, 8);
  assert.equal(metrics.weeklyRunRate, 2);
  assert.equal(metrics.safetyStock, 1);
  assert.equal(metrics.leadTimeDays, 15);
  assert.equal(metrics.leadTimeSource, 'historical');
  assert.equal(metrics.reorderPoint, 6);
  assert.equal(metrics.runoutDays, 70);
  assert.equal(metrics.averageUnitCost, 62);
  assert.equal(metrics.reservedStock, 5);
  assert.equal(metrics.onHandStock, 25);
  assert.equal(metrics.inventoryValue, 1550);
  assert.equal(metrics.grossMarginPercent, 38);
  assert.equal(metrics.healthStatus, 'Healthy');
});

test('uses a disclosed lead-time default and reports unknown cost when there is no history', () => {
  const metrics = calculateInventoryMetrics(
    { id: 11, stock: 10, price: 100 },
    [],
    [],
    now
  );

  assert.equal(metrics.weeklyRunRate, 0);
  assert.equal(metrics.leadTimeDays, DEFAULT_LEAD_TIME_DAYS);
  assert.equal(metrics.leadTimeSource, 'default');
  assert.equal(metrics.reorderPoint, 0);
  assert.equal(metrics.runoutDays, null);
  assert.equal(metrics.inventoryValue, null);
  assert.equal(metrics.grossMarginPercent, null);
  assert.equal(metrics.healthStatus, 'No Recent Demand');
});

test('keeps open orders reserved until delivery and includes reserved units in on-hand value', () => {
  const orders = [
    {
      createdAt: '2026-09-01T12:00:00Z',
      status: 'PROCESSING',
      items: [{ productId: 7, quantity: 3 }]
    },
    {
      createdAt: '2026-12-07T12:00:00Z',
      status: 'SHIPPED',
      items: [{ productId: 7, quantity: 2 }]
    },
    {
      createdAt: '2026-12-07T12:00:00Z',
      status: 'DELIVERED',
      items: [{ productId: 7, quantity: 4 }]
    },
    {
      createdAt: '2026-12-07T12:00:00Z',
      status: 'CANCELLED',
      items: [{ productId: 7, quantity: 5 }]
    }
  ];
  const purchaseOrders = [{
    productId: 7,
    status: 'RECEIVED',
    quantity: 2,
    unitCost: 50
  }];

  const metrics = calculateInventoryMetrics(
    { id: 7, stock: 10, price: 100 },
    orders,
    purchaseOrders,
    now
  );

  assert.equal(metrics.availableStock, 10);
  assert.equal(metrics.reservedStock, 5);
  assert.equal(metrics.onHandStock, 15);
  assert.equal(metrics.inventoryValue, 750);
  assert.equal(metrics.unitsOrderedLast28Days, 6);
});
