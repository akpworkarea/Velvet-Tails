import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchReturns, approveReturn, rejectReturn, completeReturn, clearError, clearSuccess } from '@/features/returnsSlice.js';
import { formatDate, formatPrice } from '@/utils/formatters.js';
import { toast } from '@/utils/toast.js';

export default function AdminReturns() {
    const dispatch = useDispatch();
    const { returns, isLoading, error, success } = useSelector((state) => state.returns);
    const [statusFilter, setStatusFilter] = useState('');
    const [selectedReturn, setSelectedReturn] = useState(null);
    const [adminNotes, setAdminNotes] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [modalAction, setModalAction] = useState(null);

    useEffect(() => {
        dispatch(fetchReturns({ status: statusFilter || undefined }));
    }, [dispatch, statusFilter]);

    useEffect(() => {
        if (success) {
            setTimeout(() => dispatch(clearSuccess()), 3000);
        }
    }, [success, dispatch]);

    const handleAction = (returnOrder, action) => {
        setSelectedReturn(returnOrder);
        setModalAction(action);
        setAdminNotes('');
        setShowModal(true);
    };

    const confirmAction = async () => {
        if (!selectedReturn) return;

        try {
            if (modalAction === 'approve') {
                await dispatch(approveReturn({ orderId: selectedReturn._id, adminNotes })).unwrap();
            } else if (modalAction === 'reject') {
                await dispatch(rejectReturn({ orderId: selectedReturn._id, adminNotes })).unwrap();
            } else if (modalAction === 'complete') {
                await dispatch(completeReturn({ orderId: selectedReturn._id })).unwrap();
            }
            setShowModal(false);
            dispatch(fetchReturns({ status: statusFilter || undefined }));
        } catch (err) {
            toast.error(typeof err === 'string' ? err : 'Action failed');
        }
    };

    const getStatusBadge = (status) => {
        const styles = {
            requested: 'bg-yellow-100 text-yellow-800',
            approved: 'bg-velvet-lavender text-velvet-purple',
            pickup_scheduled: 'bg-velvet-lavender-deep text-velvet-purple-dark',
            picked_up: 'bg-purple-100 text-purple-800',
            completed: 'bg-green-100 text-green-800',
            rejected: 'bg-red-100 text-red-800'
        };
        return styles[status] || 'bg-velvet-lavender/60 text-velvet-muted';
    };

    return (
        <div className="p-6">
            <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <h1 className="font-display text-2xl font-bold text-velvet-ink">Return Requests</h1>
                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-4 py-2 border border-velvet-line rounded-lg focus:ring-2 focus:ring-velvet-purple focus:border-transparent"
                >
                    <option value="">All Returns</option>
                    <option value="requested">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="pickup_scheduled">Pickup Scheduled</option>
                    <option value="picked_up">Picked Up</option>
                    <option value="completed">Completed</option>
                    <option value="rejected">Rejected</option>
                </select>
            </div>

            {error && (
                <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex justify-between items-center">
                    <span className="text-red-800">{error}</span>
                    <button onClick={() => dispatch(clearError())} className="text-red-600 hover:text-red-800">×</button>
                </div>
            )}

            {success && (
                <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                    <span className="text-green-800">{success}</span>
                </div>
            )}

            {isLoading ? (
                <div className="text-center py-8 text-velvet-muted">Loading return requests...</div>
            ) : returns.length === 0 ? (
                <div className="text-center py-12 bg-velvet-lavender/40 rounded-lg">
                    <p className="text-velvet-muted">No return requests found</p>
                </div>
            ) : (
                <>
                    {/* Desktop Table - Hidden on mobile */}
                    <div className="hidden md:block overflow-x-auto bg-white rounded-2xl shadow-card">
                        <table className="min-w-full divide-y divide-velvet-line">
                            <thead className="bg-velvet-lavender/40">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-velvet-muted uppercase tracking-wider">Order</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-velvet-muted uppercase tracking-wider">Customer</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-velvet-muted uppercase tracking-wider">Reason</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-velvet-muted uppercase tracking-wider">Status</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-velvet-muted uppercase tracking-wider">Requested</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-velvet-muted uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-velvet-line">
                                {returns.map((ret) => (
                                    <tr key={ret._id} className="hover:bg-velvet-lavender/40">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-velvet-ink">{ret.orderNumber}</div>
                                            <div className="text-sm text-velvet-muted">{formatPrice(ret.amount)}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-velvet-ink">{ret.userId?.name || 'N/A'}</div>
                                            <div className="text-sm text-velvet-muted">{ret.userId?.email}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm text-velvet-ink max-w-xs truncate" title={ret.returnRequest?.reason}>
                                                {ret.returnRequest?.reason}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusBadge(ret.returnRequest?.status)}`}>
                                                {ret.returnRequest?.status?.replace('_', ' ')}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-velvet-muted">
                                            {formatDate(ret.returnRequest?.requestedAt)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                                            <div className="flex gap-2">
                                                {ret.returnRequest?.status === 'requested' && (
                                                    <>
                                                        <button
                                                            onClick={() => handleAction(ret, 'approve')}
                                                            className="px-3 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700"
                                                        >
                                                            Approve
                                                        </button>
                                                        <button
                                                            onClick={() => handleAction(ret, 'reject')}
                                                            className="px-3 py-1 bg-red-600 text-white text-xs rounded hover:bg-red-700"
                                                        >
                                                            Reject
                                                        </button>
                                                    </>
                                                )}
                                                {['approved', 'pickup_scheduled', 'picked_up'].includes(ret.returnRequest?.status) && (
                                                    <button
                                                        onClick={() => handleAction(ret, 'complete')}
                                                        className="px-3 py-1 bg-velvet-purple text-white text-xs rounded hover:bg-velvet-purple-dark"
                                                    >
                                                        Mark Complete
                                                    </button>
                                                )}
                                                {ret.returnRequest?.status === 'completed' && (
                                                    <span className="text-green-600 text-xs">✓ Completed</span>
                                                )}
                                                {ret.returnRequest?.status === 'rejected' && (
                                                    <span className="text-red-600 text-xs">✗ Rejected</span>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile Card Layout - Shown only on mobile */}
                    <div className="md:hidden space-y-4">
                        {returns.map((ret) => (
                            <div key={ret._id} className="bg-white border border-velvet-line shadow-card rounded-2xl p-4">
                                {/* Header: Order & Amount */}
                                <div className="flex justify-between items-start mb-3">
                                    <div>
                                        <div className="text-sm font-bold text-velvet-ink">{ret.orderNumber}</div>
                                        <span className={`mt-1 px-2 py-0.5 inline-flex text-xs font-medium rounded-full ${getStatusBadge(ret.returnRequest?.status)}`}>
                                            {ret.returnRequest?.status?.replace('_', ' ')}
                                        </span>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-lg font-bold text-velvet-ink">{formatPrice(ret.amount)}</div>
                                    </div>
                                </div>

                                {/* Customer Info */}
                                <div className="text-sm text-velvet-muted mb-2">
                                    <div className="font-medium">{ret.userId?.name || 'N/A'}</div>
                                    <div className="text-xs text-velvet-muted truncate">{ret.userId?.email}</div>
                                </div>

                                {/* Reason */}
                                <div className="text-sm text-velvet-muted mb-2">
                                    <span className="font-medium text-velvet-ink">Reason: </span>
                                    <span className="text-velvet-muted">{ret.returnRequest?.reason || 'No reason provided'}</span>
                                </div>

                                {/* Date */}
                                <div className="text-xs text-velvet-muted mb-3">
                                    Requested: {formatDate(ret.returnRequest?.requestedAt)}
                                </div>

                                {/* Action Buttons */}
                                <div className="flex gap-2">
                                    {ret.returnRequest?.status === 'requested' && (
                                        <>
                                            <button
                                                onClick={() => handleAction(ret, 'approve')}
                                                className="flex-1 py-2 px-3 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition-colors"
                                            >
                                                Approve
                                            </button>
                                            <button
                                                onClick={() => handleAction(ret, 'reject')}
                                                className="flex-1 py-2 px-3 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-colors"
                                            >
                                                Reject
                                            </button>
                                        </>
                                    )}
                                    {['approved', 'pickup_scheduled', 'picked_up'].includes(ret.returnRequest?.status) && (
                                        <button
                                            onClick={() => handleAction(ret, 'complete')}
                                            className="flex-1 py-2 px-3 bg-velvet-purple hover:bg-velvet-purple-dark text-white text-sm font-medium rounded-lg transition-colors"
                                        >
                                            Mark Complete
                                        </button>
                                    )}
                                    {ret.returnRequest?.status === 'completed' && (
                                        <div className="flex-1 py-2 px-3 bg-green-100 text-green-800 text-sm font-medium rounded-lg text-center">
                                            ✓ Completed
                                        </div>
                                    )}
                                    {ret.returnRequest?.status === 'rejected' && (
                                        <div className="flex-1 py-2 px-3 bg-red-100 text-red-800 text-sm font-medium rounded-lg text-center">
                                            ✗ Rejected
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            )}

            {/* Action Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 overflow-y-auto">
                    <div className="flex items-center justify-center min-h-screen px-4">
                        <div className="fixed inset-0 bg-black bg-opacity-50" onClick={() => setShowModal(false)} />
                        <div className="relative bg-white rounded-lg shadow-xl max-w-md w-full p-6">
                            <h3 className="text-lg font-semibold text-velvet-ink mb-4">
                                {modalAction === 'approve' && 'Approve Return'}
                                {modalAction === 'reject' && 'Reject Return'}
                                {modalAction === 'complete' && 'Complete Return'}
                            </h3>

                            <div className="mb-4">
                                <p className="text-sm text-velvet-muted">
                                    Order: <span className="font-medium">{selectedReturn?.orderNumber}</span>
                                </p>
                                <p className="text-sm text-velvet-muted">
                                    Return reason: <span className="font-medium">{selectedReturn?.returnRequest?.reason}</span>
                                </p>
                            </div>

                            {modalAction !== 'complete' && (
                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-velvet-ink mb-1">
                                        Admin Notes {modalAction === 'reject' && '(Reason)'}
                                    </label>
                                    <textarea
                                        value={adminNotes}
                                        onChange={(e) => setAdminNotes(e.target.value)}
                                        rows={3}
                                        className="w-full px-3 py-2 border border-velvet-line rounded-md focus:ring-2 focus:ring-velvet-purple"
                                        placeholder={modalAction === 'reject' ? 'Reason for rejection...' : 'Optional notes...'}
                                    />
                                </div>
                            )}

                            {modalAction === 'complete' && (
                                <p className="text-sm text-amber-600 mb-4">
                                    This will create a refund request for this order.
                                </p>
                            )}

                            <div className="flex justify-end gap-3">
                                <button
                                    onClick={() => setShowModal(false)}
                                    className="px-4 py-2 border border-velvet-line rounded-md text-velvet-ink hover:bg-velvet-lavender/40"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={confirmAction}
                                    disabled={isLoading}
                                    className={`px-4 py-2 text-white rounded-md disabled:opacity-50 ${modalAction === 'reject' ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'
                                        }`}
                                >
                                    {isLoading ? 'Processing...' : 'Confirm'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
