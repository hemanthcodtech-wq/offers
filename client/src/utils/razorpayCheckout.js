/**
 * Opens Razorpay Checkout using the native Android SDK inside Capacitor APKs
 * (so GPay / PhonePe / Paytm UPI apps launch properly) and falls back to
 * window.Razorpay on web browsers.
 */
export async function openRazorpayCheckout({ options, onSuccess, onFailure, onDismiss }) {
  const nativeRazorpay = window.Capacitor?.isNativePlatform?.()
    ? window.Capacitor?.Plugins?.NativeRazorpay
    : null;

  if (nativeRazorpay?.open) {
    try {
      const nativeOptions = {
        key: options.key,
        amount: options.amount,
        currency: options.currency || 'INR',
        name: options.name,
        description: options.description,
        order_id: options.order_id,
        prefill: options.prefill || {},
        theme: options.theme || { color: '#ffd700' }
      };
      const result = await nativeRazorpay.open({ options: nativeOptions });
      if (result?.success || result?.razorpay_payment_id) {
        await onSuccess(result);
      } else {
        onFailure?.(result?.description || 'Payment failed');
      }
    } catch (err) {
      const msg = err?.message || err?.description || 'Payment cancelled or failed';
      if (msg.toLowerCase().includes('cancel')) {
        onDismiss?.();
      } else {
        onFailure?.(msg);
      }
    }
    return;
  }

  const rzp = new window.Razorpay({
    ...options,
    handler: onSuccess,
    modal: {
      ondismiss: onDismiss
    }
  });
  rzp.on('payment.failed', (response) => {
    onFailure?.(response?.error?.description || 'Payment Failed');
  });
  rzp.open();
}
