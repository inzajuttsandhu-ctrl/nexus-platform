import { useState } from 'react';
import API from '../services/api';

function PaymentButton({ amount, onSuccess }) {
  const [loading, setLoading] = useState(false);

  const handlePayment = async () => {
    setLoading(true);
    try {
      const res = await API.post('/payments/create-intent', { amount });
      if (res.data.success) {
        onSuccess();
        alert('✅ Payment of $' + amount + ' completed successfully!');
      }
    } catch (err) {
      alert('Payment failed: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handlePayment}
      disabled={loading}
      style={{
        background: loading ? 'rgba(255,255,255,0.3)' : 'white',
        color: loading ? 'rgba(255,255,255,0.7)' : '#dc2626',
        border: 'none',
        padding: '12px 24px',
        borderRadius: '10px',
        fontWeight: '700',
        fontSize: '15px',
        cursor: loading ? 'not-allowed' : 'pointer',
        width: '100%',
        transition: 'all 0.3s'
      }}
    >
      {loading ? 'Processing...' : `💳 Pay $${amount}`}
    </button>
  );
}

export default PaymentButton;
