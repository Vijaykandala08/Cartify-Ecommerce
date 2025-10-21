import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Skeleton, Alert, AlertTitle } from '@mui/material';
import { createRazorpayOrder } from '../../store/actions';

const RazorpayPayment = () => {
  const dispatch = useDispatch();
  const { razorpayOrderId, amount } = useSelector((state) => state.auth);
  const { isLoading, errorMessage } = useSelector((state) => state.errors);
  const {totalPrice} = useSelector((state)=>state.carts);
  const { user, selectedUserCheckoutAddress } = useSelector((state) => state.auth);

  useEffect(() => {
    if (!razorpayOrderId && totalPrice > 0) {
      const sendData = {
        amount: Number(totalPrice),
        currency: 'INR',
        receipt: `receipt_${Date.now()}`,
        notes: {
          email: user.email,
          name: user.username,
          address: JSON.stringify(selectedUserCheckoutAddress)
        }
      };
      dispatch(createRazorpayOrder(sendData));
    }
  }, [razorpayOrderId]);

  const openRazorpay = () => {
    const options = {
      key: import.meta.env.VITE_RAZORPAY_KEY_ID,
      amount: amount * 100,
      currency: 'INR',
      name: 'Cartify',
      description: `Order for ${user.email}`,
      order_id: razorpayOrderId,
      prefill: {
        name: user.username,
        email: user.email
      },
      handler: function (response) {
        window.location.href = `${import.meta.env.VITE_FRONTEND_URL}/order-confirm?payment_id=${response.razorpay_payment_id}&order_id=${response.razorpay_order_id}&signature=${response.razorpay_signature}`;
      },
      theme: {
        color: '#3399cc'
      }
    };

    const razorpay = new window.Razorpay(options);
    razorpay.open();
  };

  if (isLoading) {
    return (
      <div className="max-w-lg mx-auto">
        <Skeleton />
      </div>
    );
  }

  if (errorMessage) {
    return (
      <div className="max-w-lg mx-auto">
        <Alert severity="error">
          <AlertTitle>Payment Error</AlertTitle>
          {errorMessage}
        </Alert>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto p-4">
      <button
        onClick={openRazorpay}
        className="text-white w-full px-5 py-[10px] bg-black mt-2 rounded-md font-bold"
      >
        Pay ₹{Number(amount).toFixed(2)}
      </button>
    </div>
  );
};

export default RazorpayPayment;
