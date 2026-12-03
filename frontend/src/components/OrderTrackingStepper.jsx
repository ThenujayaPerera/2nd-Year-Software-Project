import { PackageCheck, RefreshCw, Truck, CheckCircle2, Check, XCircle, AlertCircle } from 'lucide-react';

const STEPS = [
  {
    key: 'PLACED',
    title: 'Order Placed',
    activeSubtext: 'Order Received & Verified',
    completedSubtext: 'Order Confirmed',
    upcomingSubtext: 'Step 1 of 4',
    icon: PackageCheck,
  },
  {
    key: 'PROCESSING',
    title: 'Processing',
    activeSubtext: 'Quality & Pack Check',
    completedSubtext: 'Packed & Inspected',
    upcomingSubtext: 'Awaiting Preparation',
    icon: RefreshCw,
    iconSpin: true,
  },
  {
    key: 'SHIPPED',
    title: 'Shipped',
    activeSubtext: 'In Transit with Courier',
    completedSubtext: 'Handed to Courier',
    upcomingSubtext: 'Express Delivery',
    icon: Truck,
  },
  {
    key: 'DELIVERED',
    title: 'Delivered',
    activeSubtext: 'Out for Final Delivery',
    completedSubtext: 'Successfully Delivered',
    upcomingSubtext: 'Customer Handover',
    icon: CheckCircle2,
  },
];

function getStepIndex(rawStatus) {
  const s = (rawStatus || '').toUpperCase();
  switch (s) {
    case 'PENDING':
    case 'PLACED':
      return 0;
    case 'PROCESSING':
      return 1;
    case 'SHIPPED':
      return 2;
    case 'DELIVERED':
      return 3;
    default:
      return 0;
  }
}

function getStatusDetails(status, courier) {
  const s = (status || '').toUpperCase();
  switch (s) {
    case 'PENDING':
      return {
        label: 'Awaiting Store Confirmation',
        badge: 'Pending Review',
        badgeColor: 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800',
        note: 'Order submitted successfully. Store team will confirm and dispatch promptly.',
      };
    case 'PLACED':
      return {
        label: 'Order Confirmed & Placed',
        badge: 'Confirmed',
        badgeColor: 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800',
        note: 'Order has been accepted by NVSHOP.LK and queued for packaging.',
      };
    case 'PROCESSING':
      return {
        label: 'In Processing & Quality Check',
        badge: 'Processing',
        badgeColor: 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800',
        note: 'Products are being inspected, serial numbers verified, and warranty logged.',
      };
    case 'SHIPPED':
      return {
        label: courier ? `In Transit with ${courier}` : 'Package On The Way (In Transit)',
        badge: 'Shipped',
        badgeColor: 'bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-400 border-purple-200 dark:border-purple-800',
        note: 'Your package is with the island-wide courier. Follow your tracking updates for the latest delivery information.',
      };
    case 'DELIVERED':
      return {
        label: 'Delivered to Destination',
        badge: 'Delivered',
        badgeColor: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800',
        note: 'Package received by customer. 100% genuine warranty is now active.',
      };
    default:
      return {
        label: `Status: ${status}`,
        badge: status,
        badgeColor: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700',
        note: '',
      };
  }
}

export default function OrderTrackingStepper({
  status,
  orderNumber,
  createdAt,
  courier,
  showHeader = true,
  className = '',
}) {
  const normStatus = (status || '').toUpperCase();
  const isCancelled = normStatus === 'CANCELLED';

  if (isCancelled) {
    return (
      <div
        className={`bg-rose-50/80 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-rose-900 dark:text-rose-200 transition-colors ${className}`}
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-900/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
            <XCircle className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-rose-950 dark:text-rose-100">Order Cancelled</span>
              <span className="text-[10px] bg-rose-200/80 dark:bg-rose-800/60 text-rose-800 dark:text-rose-200 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                Voided
              </span>
            </div>
            <p className="text-xs text-rose-700 dark:text-rose-300 mt-0.5">
              This order has been cancelled and will not be dispatched. If payment was authorized, refunds are processed according to bank terms.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const currentStepIndex = getStepIndex(normStatus);
  const isDelivered = normStatus === 'DELIVERED';
  const statusInfo = getStatusDetails(normStatus, courier);

  // Calculate percentage width for connecting progress bar
  let progressPercentage = 0;
  if (isDelivered) {
    progressPercentage = 100;
  } else if (currentStepIndex === 2) {
    progressPercentage = 66.6;
  } else if (currentStepIndex === 1) {
    progressPercentage = 33.3;
  } else {
    progressPercentage = 0;
  }

  return (
    <div
      className={`bg-slate-50/80 dark:bg-slate-800/60 rounded-2xl p-4 sm:p-5 border border-slate-100 dark:border-slate-800 transition-colors space-y-4 ${className}`}
    >
      {/* Header Info */}
      {showHeader && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs gap-1.5 pb-2 border-b border-slate-200/60 dark:border-slate-700/60">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-bold text-slate-800 dark:text-slate-100 text-xs sm:text-sm">
              {statusInfo.label}
            </span>
            <span
              className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${statusInfo.badgeColor}`}
            >
              {statusInfo.badge}
            </span>
          </div>
          {statusInfo.note && (
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {statusInfo.note}
            </p>
          )}
        </div>
      )}

      {/* Stepper Visual Timeline */}
      <div className="relative pt-2 pb-1">
        {/* Background track line (from center of col 1 to center of col 4) */}
        <div className="absolute top-5 sm:top-5.5 left-[12.5%] right-[12.5%] h-1 sm:h-1.5 bg-slate-200 dark:bg-slate-700/80 -translate-y-1/2 rounded-full overflow-hidden z-0">
          <div
            className="h-full bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-500 transition-all duration-700 ease-in-out rounded-full"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>

        {/* 4 Step Milestones */}
        <div className="grid grid-cols-4 relative z-10">
          {STEPS.map((step, idx) => {
            const isCompleted = isDelivered || idx < currentStepIndex;
            const isCurrent = idx === currentStepIndex && !isDelivered;
            const isUpcoming = !isCompleted && !isCurrent;

            return (
              <div key={step.key} className="flex flex-col items-center text-center px-1">
                {/* Circle Badge */}
                {isCompleted ? (
                  <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-emerald-500 dark:bg-emerald-600 text-white flex items-center justify-center shadow-md shadow-emerald-500/20 ring-4 ring-emerald-50 dark:ring-emerald-950/60 transition-all duration-300">
                    <Check className="w-4 h-4 stroke-[3]" />
                  </div>
                ) : isCurrent ? (
                  <div className="relative flex items-center justify-center">
                    <span className="absolute -inset-1 sm:-inset-1.5 rounded-full bg-blue-500/30 dark:bg-blue-400/25 animate-ping opacity-75" />
                    <div className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-lg shadow-blue-500/30 ring-4 ring-blue-100 dark:ring-blue-950 transition-all duration-300">
                      <step.icon
                        className={`w-4 h-4 ${step.iconSpin ? 'animate-spin' : ''}`}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-700 text-slate-400 dark:text-slate-500 flex items-center justify-center transition-all duration-300">
                    <step.icon className="w-4 h-4 opacity-75" />
                  </div>
                )}

                {/* Step Title */}
                <span
                  className={`text-[11px] sm:text-xs font-bold leading-tight mt-2 text-center transition-colors ${
                    isCompleted
                      ? 'text-slate-900 dark:text-slate-100'
                      : isCurrent
                      ? 'text-blue-600 dark:text-blue-400 font-black'
                      : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  {step.title}
                </span>

                {/* Subtext description (compact on mobile) */}
                <span
                  className={`text-[9px] sm:text-[10px] text-center mt-0.5 leading-tight transition-colors hidden xs:block sm:block ${
                    isCompleted
                      ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                      : isCurrent
                      ? 'text-blue-500 dark:text-blue-300 font-medium'
                      : 'text-slate-400/80 dark:text-slate-600'
                  }`}
                >
                  {isCompleted
                    ? step.completedSubtext
                    : isCurrent
                    ? step.activeSubtext
                    : step.upcomingSubtext}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
