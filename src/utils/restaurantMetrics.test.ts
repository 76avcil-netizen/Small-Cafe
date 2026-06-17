import { describe, expect, it } from 'vitest';
import type { Order, Product } from '../types';
import {
  buildDeliveryOrdersFromOrders,
  buildTablesFromOrders,
  getCategorySales,
  getOperationalSummary,
  getOrderTotal,
  getRevenueByChannel,
  getTopProductsFromOrders,
  sumOrderTotals,
} from './restaurantMetrics';

const products: Product[] = [
  {
    id: 'p-burger',
    name: 'Burger',
    description: '',
    price: 250,
    category: 'Ana Yemek',
    isAvailable: true,
    soldCount: 0,
    createdAt: '2026-06-08T09:00:00.000Z',
    updatedAt: '2026-06-08T09:00:00.000Z',
  },
  {
    id: 'p-ayran',
    name: 'Ayran',
    description: '',
    price: 50,
    category: 'Icecek',
    isAvailable: false,
    soldCount: 0,
    createdAt: '2026-06-08T09:00:00.000Z',
    updatedAt: '2026-06-08T09:00:00.000Z',
  },
];

const orders: Order[] = [
  {
    id: 'o-paid-table',
    orderNumber: 'RY-1001',
    customerName: 'Masa 4',
    tableNumber: 4,
    type: 'table',
    status: 'delivered',
    paymentStatus: 'paid',
    paymentMethod: 'cash',
    items: [
      { productId: 'p-burger', productName: 'Burger', quantity: 2, unitPrice: 250, totalPrice: 500 },
      { productId: 'p-ayran', productName: 'Ayran', quantity: 2, unitPrice: 50, totalPrice: 100 },
    ],
    subtotal: 600,
    total: 600,
    createdAt: '2026-06-08T10:00:00.000Z',
  },
  {
    id: 'o-active-delivery',
    orderNumber: 'RY-1002',
    customerName: 'Ada Mutfak',
    customerPhone: '5551112233',
    deliveryAddress: 'Liman yolu 12',
    type: 'delivery',
    status: 'ready',
    paymentStatus: 'unpaid',
    paymentMethod: null,
    items: [{ productId: 'p-burger', productName: 'Burger', quantity: 1, unitPrice: 250, totalPrice: 250 }],
    subtotal: 250,
    total: 250,
    createdAt: '2026-06-08T11:00:00.000Z',
  },
  {
    id: 'o-cancelled',
    orderNumber: 'RY-1003',
    customerName: 'Iptal Musteri',
    type: 'takeaway',
    status: 'cancelled',
    paymentStatus: 'paid',
    paymentMethod: 'card',
    items: [{ productId: 'p-burger', productName: 'Burger', quantity: 10, unitPrice: 250, totalPrice: 2500 }],
    subtotal: 2500,
    total: 2500,
    createdAt: '2026-06-08T12:00:00.000Z',
  },
  {
    id: 'o-item-fallback',
    orderNumber: 'RY-1004',
    customerName: 'Gel Al',
    type: 'takeaway',
    status: 'delivered',
    paymentStatus: 'paid',
    paymentMethod: 'online',
    items: [{ productId: 'p-burger', productName: 'Burger', quantity: 1, unitPrice: 250, totalPrice: 250 }],
    subtotal: 250,
    total: 0,
    createdAt: '2026-06-08T13:00:00.000Z',
  },
];

describe('restaurantMetrics', () => {
  it('falls back to item totals when an order total is missing', () => {
    expect(getOrderTotal(orders[3])).toBe(250);
    expect(sumOrderTotals([orders[0], orders[3]])).toBe(850);
  });

  it('counts revenue only from paid, non-cancelled orders', () => {
    const summary = getOperationalSummary(orders, products);

    expect(summary.revenue).toBe(850);
    expect(summary.activeOrders).toBe(1);
    expect(summary.readyOrders).toBe(1);
    expect(summary.availableProducts).toBe(1);
  });

  it('splits channel revenue without cancelled orders', () => {
    expect(getRevenueByChannel(orders)).toEqual({
      table: 600,
      delivery: 0,
      takeaway: 250,
    });
  });

  it('builds table and delivery views from active operational orders', () => {
    const tables = buildTablesFromOrders(orders, 6);
    const deliveries = buildDeliveryOrdersFromOrders(orders);

    expect(tables[3].status).toBe('Boş');
    expect(deliveries).toHaveLength(1);
    expect(deliveries[0]).toMatchObject({
      id: 'o-active-delivery',
      phone: '5551112233',
      address: 'Liman yolu 12',
      totalAmount: 250,
      status: 'Kurye Bekliyor',
    });
  });

  it('excludes cancelled orders from product and category sales', () => {
    expect(getTopProductsFromOrders(orders)[0]).toEqual({ label: 'Burger', value: 4 });
    expect(getCategorySales(orders, products)).toEqual([
      { label: 'Ana Yemek', value: 1000 },
      { label: 'Icecek', value: 100 },
    ]);
  });
});
