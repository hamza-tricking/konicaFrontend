'use client';

interface NotificationModalProps {
  show: boolean;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  onClose: () => void;
  onConfirm?: () => void;
  confirmText?: string;
  cancelText?: string;
}

const NotificationModal: React.FC<NotificationModalProps> = ({
  show,
  type,
  title,
  message,
  onClose,
  onConfirm,
  confirmText = 'تأكيد',
  cancelText = 'إلغاء'
}) => {
  if (!show) return null;

  const getTypeStyles = () => {
    switch (type) {
      case 'success':
        return {
          bgGradient: 'from-green-500 to-emerald-500',
          iconBg: 'bg-green-100',
          iconColor: 'text-green-600',
          buttonBg: 'bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700'
        };
      case 'error':
        return {
          bgGradient: 'from-red-500 to-pink-500',
          iconBg: 'bg-red-100',
          iconColor: 'text-red-600',
          buttonBg: 'bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700'
        };
      case 'warning':
        return {
          bgGradient: 'from-yellow-500 to-orange-500',
          iconBg: 'bg-yellow-100',
          iconColor: 'text-yellow-600',
          buttonBg: 'bg-gradient-to-r from-yellow-600 to-orange-600 hover:from-yellow-700 hover:to-orange-700'
        };
      default:
        return {
          bgGradient: 'from-blue-500 to-indigo-500',
          iconBg: 'bg-blue-100',
          iconColor: 'text-blue-600',
          buttonBg: 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700'
        };
    }
  };

  const styles = getTypeStyles();

  const getIcon = () => {
    switch (type) {
      case 'success':
        return (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        );
      case 'error':
        return (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        );
      case 'warning':
        return (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        );
      default:
        return (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[999999999] flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl transform transition-all duration-300 scale-100 animate-slide-up relative z-[1000000000] border border-gray-200">
        {/* Icon */}
        <div className="flex justify-center mb-6">
          <div className={`w-16 h-16 ${styles.iconBg} rounded-full flex items-center justify-center`}>
            <div className={styles.iconColor}>
              {getIcon()}
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="text-center mb-8">
          <h3 className={`text-2xl font-bold bg-gradient-to-r ${styles.bgGradient} bg-clip-text text-transparent mb-4`}>
            {title}
          </h3>
          <p className="text-gray-600 text-lg">
            {message}
          </p>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          {onConfirm ? (
            <>
              <button
                onClick={() => {
                  onConfirm();
                  onClose();
                }}
                className={`flex-1 text-white py-3 rounded-xl transition-all duration-200 transform hover:scale-[1.02] shadow-lg font-semibold ${styles.buttonBg}`}
              >
                {confirmText}
              </button>
              <button
                onClick={onClose}
                className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl hover:bg-gray-200 transition-all duration-200 transform hover:scale-[1.02] font-semibold"
              >
                {cancelText}
              </button>
            </>
          ) : (
            <button
              onClick={onClose}
              className={`w-full text-white py-3 rounded-xl transition-all duration-200 transform hover:scale-[1.02] shadow-lg font-semibold ${styles.buttonBg}`}
            >
              حسناً
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default NotificationModal;
