import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchAdminOrders, clearError } from '@/features/adminOrdersSlice.js';
import { formatDate, formatPrice } from '@/utils/formatters.js';
import { orderStatusCls, paymentStatusCls, statusLabel } from './ui/orderStyles.js';

export default function AdminOrdersTable() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { orders, pagination, isLoading, error } = useSelector((state) => state.adminOrders);

    const [filters, setFilters] = useState({
        status: '',
        paymentStatus: '',
        page: 1
    });

    useEffect(() => {
        dispatch(fetchAdminOrders(filters));
    }, [dispatch, filters]);

    const handleFilterChange = (key, value) => {
        setFilters({ ...filters, [key]: value, page: 1 });
    };

    const handlePageChange = (newPage) => {
        setFilters({ ...filters, page: newPage });
    };

    const totalPages = Math.ceil(pagination.total / pagination.limit);

    if (isLoading && orders.length === 0) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="text-velvet-muted">Loading orders...</div>
            </div>
        );
    }

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="font-display text-2xl font-bold text-velvet-ink">Order Management</h1>
                    <p className="text-sm text-velvet-muted mt-1">
                        Total: {pagination.total} orders
                    </p>
                </div>
            </div>

            {error && (
                <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-md flex justify-between items-center">
                    <span className="text-red-800">{error}</span>
                    <button
                        onClick={() => dispatch(clearError())}
                        className="text-red-600 hover:text-red-800"
                    >
                        ✕
                    </button>
                </div>
            )}

            {/* Filters */}
            <div className="bg-white border border-velvet-line shadow-card rounded-2xl p-4 mb-6">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                        <label htmlFor="statusFilter" className="block text-sm font-medium text-velvet-ink mb-1">
                            Order Status
                        </label>
                        <select
                            id="statusFilter"
                            value={filters.status}
                            onChange={(e) => handleFilterChange('status', e.target.value)}
                            className="block w-full px-3 py-2 border border-velvet-line rounded-md focus:outline-none focus:ring-velvet-purple focus:border-velvet-purple"
                        >
                            <option value="">All Statuses</option>
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="processing">Processing</option>
                            <option value="shipped">Shipped</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                        </select>
                    </div>

                    <div>
                        <label htmlFor="paymentFilter" className="block text-sm font-medium text-velvet-ink mb-1">
                            Payment Status
                        </label>
                        <select
                            id="paymentFilter"
                            value={filters.paymentStatus}
                            onChange={(e) => handleFilterChange('paymentStatus', e.target.value)}
                            className="block w-full px-3 py-2 border border-velvet-line rounded-md focus:outline-none focus:ring-velvet-purple focus:border-velvet-purple"
                        >
                            <option value="">All Payments</option>
                            <option value="pending">Pending</option>
                            <option value="paid">Paid</option>
                            <option value="failed">Failed</option>
                            <option value="refunded">Refunded</option>
                        </select>
                    </div>

                    <div className="flex items-end">
                        <button
                            onClick={() => setFilters({ status: '', paymentStatus: '', page: 1 })}
                            className="w-full px-4 py-2 border border-velvet-line rounded-md text-velvet-ink hover:bg-velvet-lavender/40"
                        >
                            Clear Filters
                        </button>
                    </div>
                </div>
            </div>

            {/* Orders Table */}
            {orders.length === 0 ? (
                <div className="text-center py-12 bg-velvet-lavender/40 rounded-lg">
                    <p className="text-velvet-muted">No orders found</p>
                </div>
            ) : (
                <>
                    {/* Desktop Table - Hidden on mobile */}
                    <div className="hidden md:block bg-white border border-velvet-line shadow-card rounded-2xl overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-velvet-line">
                                <thead className="bg-velvet-lavender/40">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-velvet-muted uppercase tracking-wider">
                                            Order
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-velvet-muted uppercase tracking-wider">
                                            Customer
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-velvet-muted uppercase tracking-wider">
                                            Date
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-velvet-muted uppercase tracking-wider">
                                            Status
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-velvet-muted uppercase tracking-wider">
                                            Payment
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-velvet-muted uppercase tracking-wider">
                                            Total
                                        </th>
                                        <th className="px-6 py-3 text-right text-xs font-medium text-velvet-muted uppercase tracking-wider">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-velvet-line">
                                    {orders.map((order) => (
                                        <tr key={order._id} className="hover:bg-velvet-lavender/40">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-medium text-velvet-ink">
                                                    #{order.orderNumber || order._id.slice(-8).toUpperCase()}
                                                </div>
                                                <div className="text-sm text-velvet-muted">
                                                    {order.items.length} item{order.items.length > 1 ? 's' : ''}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-velvet-ink">{order.userId?.email || 'N/A'}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-velvet-ink">{formatDate(order.createdAt)}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span
                                                    className={`px-2 py-1 text-xs leading-5 font-semibold ${orderStatusCls(order.status)}`}
                                                >
                                                    {statusLabel(order.status)}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span
                                                    className={`px-2 py-1 text-xs leading-5 font-semibold ${paymentStatusCls(order.payment.status)}`}
                                                >
                                                    {statusLabel(order.payment.status)}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-medium text-velvet-ink">
                                                    {formatPrice(order.amount)}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                <button
                                                    onClick={() => navigate(`/admin/orders/${order._id}`)}
                                                    className="text-velvet-purple hover:text-velvet-purple-dark"
                                                >
                                                    Manage
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Mobile Card Layout - Shown only on mobile */}
                    <div className="md:hidden space-y-4">
                        {orders.map((order) => (
                            <div key={order._id} className="bg-white border border-velvet-line shadow-card rounded-2xl p-4">
                                {/* Order Header */}
                                <div className="flex justify-between items-start mb-3">
                                    <div>
                                        <div className="text-sm font-bold text-velvet-ink">
                                            #{order.orderNumber || order._id.slice(-8).toUpperCase()}
                                        </div>
                                        <div className="text-xs text-velvet-muted">
                                            {order.items.length} item{order.items.length > 1 ? 's' : ''}
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-lg font-bold text-velvet-ink">
                                            {formatPrice(order.amount)}
                                        </div>
                                    </div>
                                </div>

                                {/* Customer & Date */}
                                <div className="text-sm text-velvet-muted mb-3">
                                    <div className="truncate">{order.userId?.email || 'N/A'}</div>
                                    <div className="text-xs text-velvet-muted">{formatDate(order.createdAt)}</div>
                                </div>

                                {/* Status Badges */}
                                <div className="flex flex-wrap gap-2 mb-3">
                                    <span
                                        className={`px-2 py-1 text-xs font-semibold ${orderStatusCls(order.status)}`}
                                    >
                                        {statusLabel(order.status)}
                                    </span>
                                    <span
                                        className={`px-2 py-1 text-xs font-semibold ${paymentStatusCls(order.payment.status)}`}
                                    >
                                        {statusLabel(order.payment.status)}
                                    </span>
                                </div>

                                {/* Manage Button */}
                                <button
                                    onClick={() => navigate(`/admin/orders/${order._id}`)}
                                    className="w-full py-2 px-4 bg-velvet-purple hover:bg-velvet-purple-dark text-white text-sm font-medium rounded-lg transition-colors"
                                >
                                    Manage Order
                                </button>
                            </div>
                        ))}
                    </div>

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-velvet-line sm:px-6 mt-4 rounded-lg">
                            <div className="flex-1 flex justify-between sm:hidden">
                                <button
                                    onClick={() => handlePageChange(filters.page - 1)}
                                    disabled={filters.page === 1}
                                    className="relative inline-flex items-center px-4 py-2 border border-velvet-line text-sm font-medium rounded-md text-velvet-ink bg-white hover:bg-velvet-lavender/40 disabled:bg-velvet-lavender/60 disabled:cursor-not-allowed"
                                >
                                    Previous
                                </button>
                                <button
                                    onClick={() => handlePageChange(filters.page + 1)}
                                    disabled={filters.page === totalPages}
                                    className="ml-3 relative inline-flex items-center px-4 py-2 border border-velvet-line text-sm font-medium rounded-md text-velvet-ink bg-white hover:bg-velvet-lavender/40 disabled:bg-velvet-lavender/60 disabled:cursor-not-allowed"
                                >
                                    Next
                                </button>
                            </div>
                            <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                                <div>
                                    <p className="text-sm text-velvet-ink">
                                        Showing <span className="font-medium">{(filters.page - 1) * pagination.limit + 1}</span> to{' '}
                                        <span className="font-medium">
                                            {Math.min(filters.page * pagination.limit, pagination.total)}
                                        </span>{' '}
                                        of <span className="font-medium">{pagination.total}</span> results
                                    </p>
                                </div>
                                <div>
                                    <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                                        <button
                                            onClick={() => handlePageChange(filters.page - 1)}
                                            disabled={filters.page === 1}
                                            className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-velvet-line bg-white text-sm font-medium text-velvet-muted hover:bg-velvet-lavender/40 disabled:bg-velvet-lavender/60 disabled:cursor-not-allowed"
                                        >
                                            Previous
                                        </button>
                                        {[...Array(totalPages)].map((_, i) => (
                                            <button
                                                key={i + 1}
                                                onClick={() => handlePageChange(i + 1)}
                                                className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${filters.page === i + 1
                                                    ? 'z-10 bg-velvet-lavender border-velvet-purple text-velvet-purple'
                                                    : 'bg-white border-velvet-line text-velvet-muted hover:bg-velvet-lavender/40'
                                                    }`}
                                            >
                                                {i + 1}
                                            </button>
                                        ))}
                                        <button
                                            onClick={() => handlePageChange(filters.page + 1)}
                                            disabled={filters.page === totalPages}
                                            className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-velvet-line bg-white text-sm font-medium text-velvet-muted hover:bg-velvet-lavender/40 disabled:bg-velvet-lavender/60 disabled:cursor-not-allowed"
                                        >
                                            Next
                                        </button>
                                    </nav>
                                </div>
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
