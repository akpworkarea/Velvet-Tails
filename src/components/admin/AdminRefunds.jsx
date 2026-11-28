import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchRefunds, approveRefund, rejectRefund, setFilter, clearError } from '@/features/refundsSlice.js';
import { formatDate, formatPrice } from '@/utils/formatters.js';
import ConfirmModal from '@/components/common/ConfirmModal.jsx';
import { toast } from '@/utils/toast.js';
import { toneCls } from './ui/orderStyles.js';

export default function AdminRefunds() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { refunds, isLoading, error, currentFilter } = useSelector((state) => state.refunds);

    const [showApproveModal, setShowApproveModal] = useState(false);
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [selectedRefund, setSelectedRefund] = useState(null);
    const [rejectReason, setRejectReason] = useState('');

    useEffect(() => {
        dispatch(fetchRefunds({ status: currentFilter }));
    }, [dispatch, currentFilter]);

    const handleFilterChange = (status) => {
        dispatch(setFilter(status));
        dispatch(fetchRefunds({ status }));
    };

    const handleApproveClick = (refund) => {
        setSelectedRefund(refund);
        setShowApproveModal(true);
    };

    const handleRejectClick = (refund) => {
        setSelectedRefund(refund);
        setShowRejectModal(true);
        setRejectReason('');
    };

    const confirmApprove = async () => {
        try {
            await dispatch(approveRefund(selectedRefund._id)).unwrap();
            toast.success('Refund approved and sent to PayU.');
            setShowApproveModal(false);
            setSelectedRefund(null);
        } catch (err) {
            setShowApproveModal(false);
            toast.error(typeof err === 'string' ? err : 'Failed to approve refund');
        }
    };

    const confirmReject = async () => {
        if (!rejectReason.trim()) {
            toast.error('Please provide a rejection reason');
            return;
        }

        try {
            await dispatch(rejectRefund({ orderId: selectedRefund._id, reason: rejectReason })).unwrap();
            toast.success('Refund request rejected.');
            setShowRejectModal(false);
            setSelectedRefund(null);
            setRejectReason('');
        } catch (err) {
            toast.error(typeof err === 'string' ? err : 'Failed to reject refund');
        }
    };

    const getStatusColor = (status) => {
        const colors = {
            requested: 'yellow',
            processing: 'blue',
            refunded: 'green',
            failed: 'red'
        };
        return colors[status] || 'gray';
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="mb-6">
                <h1 className="font-display text-3xl font-bold text-velvet-ink">Refund Requests</h1>
                <p className="text-velvet-muted mt-2">Manage customer refund requests</p>
            </div>

            {error && (
                <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-md flex justify-between items-center">
                    <span className="text-red-800">{error}</span>
                    <button onClick={() => dispatch(clearError())} className="text-red-600 hover:text-red-800">
                        ✕
                    </button>
                </div>
            )}

            {/* Status Filter Tabs */}
            <div className="mb-6 border-b border-velvet-line">
                <nav className="-mb-px flex space-x-8">
                    {['requested', 'processing', 'refunded', 'failed'].map((status) => (
                        <button
                            key={status}
                            onClick={() => handleFilterChange(status)}
                            className={`${currentFilter === status
                                ? 'border-velvet-purple text-velvet-purple'
                                : 'border-transparent text-velvet-muted hover:text-velvet-ink hover:border-velvet-line'
                                } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm capitalize`}
                        >
                            {status}
                        </button>
                    ))}
                </nav>
            </div>

            {/* Refunds List */}
            {isLoading ? (
                <div className="flex justify-center items-center h-64">
                    <div className="text-velvet-muted">Loading refunds...</div>
                </div>
            ) : refunds.length === 0 ? (
                <div className="text-center py-12 bg-velvet-lavender/40 rounded-lg">
                    <p className="text-velvet-muted">No {currentFilter} refunds found</p>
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
                                            Amount
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-velvet-muted uppercase tracking-wider">
                                            Reason
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-velvet-muted uppercase tracking-wider">
                                            Requested
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-velvet-muted uppercase tracking-wider">
                                            Status
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-velvet-muted uppercase tracking-wider">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-velvet-line">
                                    {refunds.map((refund) => (
                                        <tr key={refund._id} className="hover:bg-velvet-lavender/40">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-medium text-velvet-ink">
                                                    {refund.orderNumber}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-velvet-ink">{refund.userId?.name || 'N/A'}</div>
                                                <div className="text-sm text-velvet-muted">{refund.userId?.email}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-medium text-velvet-ink">
                                                    {formatPrice(refund.amount)}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-sm text-velvet-ink max-w-xs truncate">
                                                    {refund.refundReason || 'No reason provided'}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-velvet-muted">
                                                    {formatDate(refund.refundRequestedAt)}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${toneCls(getStatusColor(refund.refundStatus))}`}>
                                                    {refund.refundStatus}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                                                <button
                                                    onClick={() => navigate(`/admin/orders/${refund._id}`)}
                                                    className="text-velvet-purple hover:text-velvet-purple-dark"
                                                >
                                                    View
                                                </button>
                                                {refund.refundStatus === 'requested' && (
                                                    <>
                                                        <button
                                                            onClick={() => handleApproveClick(refund)}
                                                            className="text-green-600 hover:text-green-900"
                                                        >
                                                            Approve
                                                        </button>
                                                        <button
                                                            onClick={() => handleRejectClick(refund)}
                                                            className="text-red-600 hover:text-red-900"
                                                        >
                                                            Reject
                                                        </button>
                                                    </>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Mobile Card Layout - Shown only on mobile */}
                    <div className="md:hidden space-y-4">
                        {refunds.map((refund) => (
                            <div key={refund._id} className="bg-white border border-velvet-line shadow-card rounded-2xl p-4">
                                {/* Header: Order & Amount */}
                                <div className="flex justify-between items-start mb-3">
                                    <div>
                                        <div className="text-sm font-bold text-velvet-ink">
                                            {refund.orderNumber}
                                        </div>
                                        <span className={`mt-1 px-2 py-0.5 inline-flex text-xs font-semibold rounded-full ${toneCls(getStatusColor(refund.refundStatus))}`}>
                                            {refund.refundStatus}
                                        </span>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-lg font-bold text-velvet-ink">
                                            {formatPrice(refund.amount)}
                                        </div>
                                    </div>
                                </div>

                                {/* Customer Info */}
                                <div className="text-sm text-velvet-muted mb-2">
                                    <div className="font-medium">{refund.userId?.name || 'N/A'}</div>
                                    <div className="text-xs text-velvet-muted truncate">{refund.userId?.email}</div>
                                </div>

                                {/* Reason */}
                                <div className="text-sm text-velvet-muted mb-2">
                                    <span className="font-medium text-velvet-ink">Reason: </span>
                                    <span className="text-velvet-muted">{refund.refundReason || 'No reason provided'}</span>
                                </div>

                                {/* Date */}
                                <div className="text-xs text-velvet-muted mb-3">
                                    Requested: {formatDate(refund.refundRequestedAt)}
                                </div>

                                {/* Action Buttons */}
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => navigate(`/admin/orders/${refund._id}`)}
                                        className="flex-1 py-2 px-3 bg-velvet-purple hover:bg-velvet-purple-dark text-white text-sm font-medium rounded-lg transition-colors"
                                    >
                                        View
                                    </button>
                                    {refund.refundStatus === 'requested' && (
                                        <>
                                            <button
                                                onClick={() => handleApproveClick(refund)}
                                                className="flex-1 py-2 px-3 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition-colors"
                                            >
                                                Approve
                                            </button>
                                            <button
                                                onClick={() => handleRejectClick(refund)}
                                                className="flex-1 py-2 px-3 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-colors"
                                            >
                                                Reject
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            )}

            {/* Approve Modal */}
            {selectedRefund && (
                <ConfirmModal
                    isOpen={showApproveModal}
                    onClose={() => setShowApproveModal(false)}
                    onConfirm={confirmApprove}
                    title="Approve Refund?"
                    message={`Are you sure you want to approve this refund?\n\nOrder: ${selectedRefund.orderNumber}\nAmount: ${formatPrice(selectedRefund.amount)}\nReason: ${selectedRefund.refundReason}\n\nThis will initiate a PayU refund and credit the customer's account.`}
                    confirmText="Approve Refund"
                    cancelText="Cancel"
                    type="primary"
                />
            )}

            {/* Reject Modal */}
            {selectedRefund && showRejectModal && (
                <div className="fixed inset-0 z-50 overflow-y-auto">
                    <div className="fixed inset-0 bg-black bg-opacity-50 transition-opacity" onClick={() => setShowRejectModal(false)}></div>

                    <div className="flex min-h-full items-center justify-center p-4">
                        <div className="relative bg-white rounded-lg shadow-xl max-w-md w-full p-6">
                            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
                                <svg className="h-6 w-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </div>

                            <h3 className="text-lg font-semibold text-velvet-ink text-center mb-2">
                                Reject Refund?
                            </h3>

                            <div className="mb-4 text-sm text-velvet-muted">
                                <p><strong>Order:</strong> {selectedRefund.orderNumber}</p>
                                <p><strong>Amount:</strong> {formatPrice(selectedRefund.amount)}</p>
                            </div>

                            <div className="mb-4">
                                <label htmlFor="rejectReason" className="block text-sm font-medium text-velvet-ink mb-2">
                                    Rejection Reason *
                                </label>
                                <textarea
                                    id="rejectReason"
                                    rows={3}
                                    value={rejectReason}
                                    onChange={(e) => setRejectReason(e.target.value)}
                                    className="block w-full px-3 py-2 border border-velvet-line rounded-md focus:outline-none focus:ring-velvet-purple focus:border-velvet-purple"
                                    placeholder="Explain why this refund is being rejected..."
                                />
                            </div>

                            <div className="flex space-x-3">
                                <button
                                    onClick={() => setShowRejectModal(false)}
                                    className="flex-1 px-4 py-2 border border-velvet-line rounded-md text-velvet-ink hover:bg-velvet-lavender/40 focus:outline-none focus:ring-2 focus:ring-velvet-line focus:ring-offset-2"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={confirmReject}
                                    className="flex-1 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                                >
                                    Reject Refund
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
