import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import axios from "axios";
import Navbar from "../Components/Navbar";
import Footer from "../Components/Footer";
import { useCart } from "../context/CartContext";
import API_BASE_URL from "../config";

const publishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;
const stripePromise = publishableKey ? loadStripe(publishableKey) : null;

function CheckoutForm({ clientSecret, orderData }) {
  const stripe = useStripe();
  const elements = useElements();
  const navigate = useNavigate();
  const { clearCart } = useCart();
  const [searchParams] = useSearchParams();
  const [message, setMessage] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);
  const completionStarted = useRef(false);

  const createOrder = useCallback(async (paymentIntent) => {
    if (completionStarted.current) return;
    completionStarted.current = true;
    setIsCompleting(true);
    setMessage("");
    try {
      const { data } = await axios.post(
        `${API_BASE_URL}/api/orders`,
        { ...orderData, paymentInfo: { id: paymentIntent.id } },
        { withCredentials: true }
      );
      if (!data.success) throw new Error("The payment succeeded, but the order could not be created.");
      localStorage.setItem("minix-last-order", JSON.stringify(data.order));
      sessionStorage.removeItem("minix-payment-order");
      clearCart();
      navigate("/order-success");
    } catch (error) {
      completionStarted.current = false;
      setMessage(error.response?.data?.message || error.message || "Could not finish your order.");
    } finally {
      setIsCompleting(false);
      setIsProcessing(false);
    }
  }, [clearCart, navigate, orderData]);

  // Stripe returns here after any required bank or card authentication.
  useEffect(() => {
    const returnedFromStripe = searchParams.get("return") === "1";
    if (!returnedFromStripe || !stripe || !clientSecret) return;

    let cancelled = false;
    setIsProcessing(true);
    stripe.retrievePaymentIntent(clientSecret).then(({ paymentIntent, error }) => {
      if (cancelled) return;
      if (error || paymentIntent?.status !== "succeeded") {
        setMessage(error?.message || "Payment was not completed. Please try again.");
        setIsProcessing(false);
        return;
      }
      createOrder(paymentIntent);
    }).catch((error) => {
      if (cancelled) return;
      setMessage(error.message || "Could not confirm payment status.");
      setIsProcessing(false);
    });

    return () => { cancelled = true; };
  }, [clientSecret, createOrder, searchParams, stripe]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!stripe || !elements || isProcessing) return;
    setIsProcessing(true);
    setMessage("");

    try {
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: { return_url: `${window.location.origin}/payment?return=1` },
        redirect: "if_required",
      });

      if (error) {
        setMessage(error.message || "Payment failed. Please try another payment method.");
        setIsProcessing(false);
      } else if (paymentIntent?.status === "succeeded") {
        await createOrder(paymentIntent);
      }
    } catch (error) {
      setMessage(error.message || "Payment failed. Please try again.");
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PaymentElement id="payment-element" />
      {message && <p role="alert" className="p-3 bg-red-500/10 border border-red-500/20 text-red-300 rounded-lg text-sm">{message}</p>}
      <button
        type="submit"
        disabled={!stripe || !elements || isProcessing || isCompleting}
        className="w-full bg-white text-black font-bold py-4 rounded-xl hover:bg-gray-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isProcessing || isCompleting ? "Processing..." : `Pay $${orderData.totalPrice.toFixed(2)}`}
      </button>
    </form>
  );
}

export default function Payment() {
  const [clientSecret, setClientSecret] = useState(() =>
    new URLSearchParams(window.location.search).get("payment_intent_client_secret") || ""
  );
  const [intentError, setIntentError] = useState("");
  const location = useLocation();
  const navigate = useNavigate();

  const savedOrder = useMemo(() => {
    try {
      return JSON.parse(sessionStorage.getItem("minix-payment-order") || "null");
    } catch {
      return null;
    }
  }, []);
  const orderData = location.state?.orderData || savedOrder;

  useEffect(() => {
    if (!orderData) {
      navigate("/cart", { replace: true });
      return;
    }

    // The return URL carries the existing secret, so do not create a second intent.
    if (new URLSearchParams(window.location.search).get("payment_intent_client_secret")) return;
    if (!publishableKey) return;

    let cancelled = false;
    axios.post(
      `${API_BASE_URL}/api/payments/create-payment-intent`,
      { items: orderData.items, currency: "usd" },
      { withCredentials: true }
    ).then(({ data }) => {
      if (!cancelled) setClientSecret(data.clientSecret || "");
      if (!data.clientSecret && !cancelled) setIntentError("Payment could not be initialized. Please try again.");
    }).catch((error) => {
      if (cancelled) return;
      setIntentError(error.response?.data?.message || "Could not connect to the payment service.");
    });

    return () => { cancelled = true; };
  }, [navigate, orderData]);

  return (
    <div className="min-h-screen bg-black text-white font-inter">
      <Navbar />
      <main className="pt-32 pb-20 px-4 max-w-lg mx-auto">
        <h1 className="text-3xl font-bold mb-8 text-center">Secure Payment</h1>
        <div className="bg-white/5 border border-white/10 p-8 rounded-3xl backdrop-blur-xl">
          <div className="mb-8">
            <p className="text-gray-400 text-sm mb-1">Total Amount</p>
            <p className="text-4xl font-bold">${Number(orderData?.totalPrice || 0).toFixed(2)}</p>
          </div>

          {!publishableKey ? (
            <p role="alert" className="text-amber-300 text-sm">Online payment is not configured. Please choose Cash on Delivery or contact the store owner.</p>
          ) : intentError ? (
            <p role="alert" className="text-red-300 text-sm">{intentError}</p>
          ) : clientSecret && stripePromise ? (
            <Elements stripe={stripePromise} options={{ clientSecret, appearance: { theme: "night", variables: { colorPrimary: "#ffffff", colorBackground: "#1a1a1a", colorText: "#ffffff" } } }}>
              <CheckoutForm clientSecret={clientSecret} orderData={orderData} />
            </Elements>
          ) : (
            <p className="text-center text-gray-400">Loading payment options...</p>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
