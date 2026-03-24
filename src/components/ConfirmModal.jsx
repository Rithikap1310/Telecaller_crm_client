export default function ConfirmModal({ open, onConfirm, onCancel }) {

    if (!open) return null;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center">

            <div className="bg-s1 p-6 rounded-xl w-80">

                <h2 className="text-lg font-bold mb-3">
                    Delete User?
                </h2>

                <p className="text-sm text-slate-400 mb-4">
                    Are you sure you want to delete this user?
                </p>

                <div className="flex justify-end gap-2">

                    <button
                        onClick={onCancel}
                        className="btn-secondary"
                    >
                        Cancel
                    </button>

                    <button
                        onClick={onConfirm}
                        className="btn-danger"
                    >
                        Delete
                    </button>

                </div>

            </div>

        </div>
    );
}