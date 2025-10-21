import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation } from 'react-router-dom';
import { FaCheckCircle } from 'react-icons/fa';
import { Skeleton } from '@mui/material';
import toast from 'react-hot-toast';
import { razorpayPaymentConfirmation } from '../../store/actions';

const RazorpayConfirmation = () => {
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const dispatch = useDispatch();
  const [errorMessage, setErrorMessage] = useState('');
  const { cart } = useSelector((state) => state.carts);
  const [loading, setLoading] = useState(false);

  const paymentId = searchParams.get('payment_id');
  const orderId = searchParams.get('order_id');
  const signature = searchParams.get('signature');
  const selectedUserCheckoutAddress = localStorage.getItem('CHECKOUT_ADDRESS')
    ? JSON.parse(localStorage.getItem('CHECKOUT_ADDRESS'))
    : [];

  useEffect(() => {
    console.log("🔥 Selected address from Redux:", selectedUserCheckoutAddress);
  console.log("📦 Cart:", cart);
    if (paymentId && orderId && signature && cart && cart.length > 0) {
      const sendData = {
        addressId: selectedUserCheckoutAddress.addressId,
        pgName: 'Razorpay',
        pgPaymentId: paymentId,
        pgOrderId: orderId,
        pgSignature: signature,
        pgStatus: 'succeeded',
        pgResponseMessage: 'Payment successful'
      };
      console.log(sendData);
      dispatch(razorpayPaymentConfirmation(sendData, setErrorMessage, setLoading, toast));
    }
  }, [paymentId, orderId, signature, cart]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      {loading ? (
        <div className="max-w-xl mx-auto">
          <Skeleton />
        </div>
      ) : errorMessage ? (
        <div className="p-8 rounded-lg shadow-lg text-center max-w-md mx-auto border border-gray-200">
          <h2 className="text-3xl font-bold text-red-600 mb-2">Payment Failed</h2>
          <p className="text-gray-600 mb-6">{errorMessage}</p>
        </div>
      ) : (
        <div className="p-8 rounded-lg shadow-lg text-center max-w-md mx-auto border border-gray-200">
          <div className="text-green-500 mb-4 flex justify-center">
            <FaCheckCircle size={64} />
          </div>
          <h2 className="text-3xl font-bold text-gray-800 mb-2">Payment Successful!</h2>
          <p className="text-gray-600 mb-6">
            Thank you for your purchase! Your payment was successful, and we’re processing your order.
          </p>
        </div>
      )}
    </div>
  );
};

export default RazorpayConfirmation;
