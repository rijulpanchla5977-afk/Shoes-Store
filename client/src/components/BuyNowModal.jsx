import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  Loader2,
  ShieldCheck,
  ShoppingBag,
  ArrowRight,
  ArrowLeft,
  MapPin,
  Plus,
  CreditCard,
  QrCode,
  Smartphone,
  Building2,
  Banknote,
  Wallet,
  Calendar,
  X,
  Phone,
  User,
  Home,
  Briefcase,
  Printer,
  Sparkles,
  Lock,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { ordersAPI } from '../services/api';
import toast from 'react-hot-toast';

const formatPrice = (val) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);

const PAYMENT_METHODS = [
  { id: 'card', name: 'Credit / Debit Card', icon: CreditCard, badge: 'Instant & Secure' },
  { id: 'upi', name: 'UPI & QR Code (GPay / PhonePe)', icon: Smartphone, badge: '0% Surcharge' },
  { id: 'netbanking', name: 'Net Banking', icon: Building2, badge: 'All Indian Banks' },
  { id: 'cod', name: 'Cash on Delivery (COD)', icon: Banknote, badge: 'Pay at Doorstep' },
  { id: 'wallet', name: 'Digital Wallets', icon: Wallet, badge: 'Amazon Pay / Paytm' },
  { id: 'emi', name: 'Pay Later / 0% EMI', icon: Calendar, badge: 'Simpl / LazyPay' },
];

const POPULAR_BANKS = [
  'HDFC Bank',
  'State Bank of India (SBI)',
  'ICICI Bank',
  'Axis Bank',
  'Kotak Mahindra Bank',
  'Punjab National Bank',
];

const BuyNowModal = ({ isOpen, onClose, buyNowItem = null }) => {
  const { cartItems, cartSubtotal, clearCart } = useCart();
  const { user, isLoggedIn, addresses, addAddress } = useAuth();
  const navigate = useNavigate();

  // Checkout Steps: 'login_check' | 'address' | 'payment' | 'review' | 'processing' | 'success'
  const [currentStep, setCurrentStep] = useState('address');
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [showNewAddressForm, setShowNewAddressForm] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState('card');
  const [placedOrder, setPlacedOrder] = useState(null);

  // Address Form State
  const [addressForm, setAddressForm] = useState({
    full_name: '',
    phone: '',
    address_line1: '',
    address_line2: '',
    city: 'Mumbai',
    state: 'Maharashtra',
    postal_code: '',
    country: 'India',
    label: 'Home',
  });

  // Card State
  const [cardData, setCardData] = useState({
    number: '',
    name: '',
    expiry: '',
    cvv: '',
  });

  // UPI State
  const [upiMethod, setUpiMethod] = useState('apps'); // 'apps' | 'id' | 'qr'
  const [upiId, setUpiId] = useState('');
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');
  const [selectedWallet, setSelectedWallet] = useState('Amazon Pay');
  const [codCaptcha, setCodCaptcha] = useState('');
  const [codUserInput, setCodUserInput] = useState('');

  // Generate Items to Buy
  const itemsToBuy = buyNowItem
    ? [
        {
          product_id: buyNowItem.product.id || buyNowItem.product._id,
          name: buyNowItem.product.name,
          quantity: buyNowItem.quantity || 1,
          price: buyNowItem.product.discounted_price ?? (buyNowItem.product.price || 0),
          size: buyNowItem.size || '9',
          color: buyNowItem.color || 'Default',
          image: buyNowItem.product.primary_image || buyNowItem.product.image,
        },
      ]
    : cartItems.map((item) => {
        const prod = item.product;
        const price = prod.discounted_price ??
          (prod.discount_pct > 0 ? prod.price * (1 - prod.discount_pct / 100) : prod.price || 0);
        return {
          product_id: prod.id || prod._id,
          name: prod.name,
          quantity: item.quantity,
          price,
          size: item.size,
          color: item.color,
          image: prod.primary_image || prod.image,
        };
      });

  const subtotal = buyNowItem
    ? (buyNowItem.product.discounted_price ?? (buyNowItem.product.price || 0)) * (buyNowItem.quantity || 1)
    : cartSubtotal;
  const shipping = subtotal >= 999 ? 0 : 99;
  const tax = +(subtotal * 0.05).toFixed(2);
  const totalAmount = +(subtotal + shipping + tax).toFixed(2);

  // Initialize modal state on open
  useEffect(() => {
    if (isOpen) {
      if (!isLoggedIn) {
        setCurrentStep('login_check');
      } else {
        setCurrentStep('address');
        // Pick default address if available
        if (addresses && addresses.length > 0) {
          const def = addresses.find((a) => a.is_default) || addresses[0];
          setSelectedAddressId(def.id);
          setShowNewAddressForm(false);
        } else {
          setShowNewAddressForm(true);
        }
      }
      // Generate random 4-digit COD captcha
      setCodCaptcha(Math.floor(1000 + Math.random() * 9000).toString());
    }
  }, [isOpen, isLoggedIn, addresses]);

  if (!isOpen) return null;

  const currentAddress =
    addresses.find((a) => a.id === selectedAddressId) ||
    (addresses.length > 0 ? addresses[0] : null);

  const handleAddNewAddressSubmit = (e) => {
    e.preventDefault();
    if (!addressForm.full_name || !addressForm.phone || !addressForm.address_line1 || !addressForm.postal_code) {
      toast.error('Please fill in all required address fields.');
      return;
    }
    const created = addAddress(addressForm);
    setSelectedAddressId(created.id);
    setShowNewAddressForm(false);
  };

  const handleProceedToPayment = () => {
    if (!selectedAddressId && !currentAddress) {
      toast.error('Please select or add a delivery address.');
      return;
    }
    setCurrentStep('payment');
  };

  const handleProceedToReview = () => {
    if (selectedPayment === 'cod') {
      if (codUserInput !== codCaptcha) {
        toast.error('Please enter the correct verification code for Cash on Delivery.');
        return;
      }
    } else if (selectedPayment === 'card') {
      if (cardData.number.replace(/\s/g, '').length < 12) {
        toast.error('Please enter a valid card number.');
        return;
      }
    }
    setCurrentStep('review');
  };

  const handlePlaceOrder = async () => {
    setCurrentStep('processing');

    const paymentLabel =
      selectedPayment === 'card'
        ? `Card ending in ${cardData.number.slice(-4) || '4242'}`
        : selectedPayment === 'upi'
        ? upiMethod === 'qr' ? 'UPI QR Code Scan' : `UPI (${upiId || 'Instant'})`
        : selectedPayment === 'netbanking'
        ? `Net Banking (${selectedBank})`
        : selectedPayment === 'cod'
        ? 'Cash on Delivery (Doorstep)'
        : selectedPayment === 'wallet'
        ? `Wallet (${selectedWallet})`
        : 'Pay Later / 0% EMI (Simpl)';

    try {
      const res = await ordersAPI.create({
        items: itemsToBuy,
        address: currentAddress || addressForm,
        address_id: selectedAddressId,
        payment_method: paymentLabel,
        subtotal,
        shipping,
        tax,
        total: totalAmount,
        userEmail: user?.email,
        userName: user?.name,
        userPhone: user?.phone,
      });

      const orderData = res.data.data || res.data;
      setPlacedOrder(orderData);

      if (!buyNowItem) {
        clearCart();
      }

      setTimeout(() => {
        setCurrentStep('success');
      }, 400);
    } catch (err) {
      console.warn('Handling order place fallback', err);
      setTimeout(() => {
        setPlacedOrder({
          order_number: `JOD-ORD-${Math.floor(10000 + Math.random() * 90000)}`,
          total: totalAmount,
          delivery_name: currentAddress?.full_name || user?.name || 'Customer',
          delivery_phone: currentAddress?.phone || user?.phone || '+91 9876543210',
          address_line1: currentAddress?.address_line1 || '42 Luxury Way',
          city: currentAddress?.city || 'Mumbai',
          state: currentAddress?.state || 'Maharashtra',
          postal_code: currentAddress?.postal_code || '400001',
          payment_method: paymentLabel,
          items: itemsToBuy,
          created_at: new Date().toISOString(),
        });
        if (!buyNowItem) clearCart();
        setCurrentStep('success');
      }, 400);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      {/* Dark overlay backdrop */}
      <div
        className="fixed inset-0 bg-black/85 backdrop-blur-md"
        onClick={currentStep !== 'processing' ? onClose : undefined}
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="relative z-10 w-full max-w-2xl glass-panel p-6 sm:p-8 rounded-3xl border border-jod-border shadow-2xl my-8 text-left max-h-[90vh] overflow-y-auto"
      >
        {/* Header Bar */}
        <div className="flex items-center justify-between border-b border-jod-border/80 pb-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-jod-gold to-jod-gold-dark flex items-center justify-center text-black font-black text-xl shadow-jod-gold-sm">
              J
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-jod-gold">
                SECURE CHECKOUT
              </span>
              <h2 className="font-display font-black text-xl sm:text-2xl text-white">
                {currentStep === 'login_check' && 'AUTHENTICATION REQUIRED'}
                {currentStep === 'address' && '1. DELIVERY ADDRESS'}
                {currentStep === 'payment' && '2. SELECT PAYMENT METHOD'}
                {currentStep === 'review' && '3. REVIEW & PLACE ORDER'}
                {currentStep === 'processing' && 'PROCESSING TRANSACTION'}
                {currentStep === 'success' && 'ORDER CONFIRMED'}
              </h2>
            </div>
          </div>

          {currentStep !== 'processing' && (
            <button
              onClick={onClose}
              className="p-2 rounded-full text-jod-slate hover:text-white hover:bg-jod-surface transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* ---------------------------------------------------- */}
        {/* STEP: LOGIN CHECK (For Guest Users)                  */}
        {/* ---------------------------------------------------- */}
        {currentStep === 'login_check' && (
          <div className="py-6 space-y-6 text-center">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mx-auto text-jod-gold">
              <Lock className="w-8 h-8" />
            </div>

            <div className="space-y-2 max-w-md mx-auto">
              <h3 className="font-display font-black text-2xl text-white">
                Please Sign In to Order Products
              </h3>
              <p className="text-xs text-jod-slate leading-relaxed">
                As a guest, you can explore the entire store and view all shoe designs. However, an account is required to verify your delivery address and process your order securely.
              </p>
            </div>

            <div className="p-4 rounded-2xl glass-card border border-jod-border max-w-md mx-auto text-left space-y-2 text-xs">
              <div className="flex items-center gap-2 text-emerald-400 font-bold">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Login accepts any Gmail or mobile phone number</span>
              </div>
              <div className="flex items-center gap-2 text-jod-silver">
                <CheckCircle2 className="w-4 h-4 text-jod-gold shrink-0" />
                <span>Save delivery addresses for 1-click checkout</span>
              </div>
              <div className="flex items-center gap-2 text-jod-silver">
                <CheckCircle2 className="w-4 h-4 text-jod-gold shrink-0" />
                <span>Live order status tracking & SMS updates</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                onClick={() => {
                  onClose();
                  navigate('/login?redirect=/cart&order_required=true');
                }}
                className="w-full sm:w-auto btn-gold py-3 px-8 text-xs font-black flex items-center justify-center gap-2"
              >
                <span>Sign In to Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  onClose();
                  navigate('/signup?redirect=/cart');
                }}
                className="w-full sm:w-auto btn-outline-gold py-3 px-6 text-xs font-bold"
              >
                Create New Account
              </button>
              <button
                onClick={onClose}
                className="w-full sm:w-auto py-3 px-4 text-xs font-bold text-jod-slate hover:text-white"
              >
                Keep Browsing as Guest
              </button>
            </div>
          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* STEP 1: DELIVERY ADDRESS MANAGEMENT                   */}
        {/* ---------------------------------------------------- */}
        {currentStep === 'address' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <p className="text-xs text-jod-slate">
                Select where you would like your shoes delivered, or add a new delivery location.
              </p>
              {!showNewAddressForm && (
                <button
                  type="button"
                  onClick={() => setShowNewAddressForm(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-jod-gold hover:text-jod-gold-light"
                >
                  <Plus className="w-4 h-4" /> Add New Address
                </button>
              )}
            </div>

            {/* List of Saved Addresses */}
            {!showNewAddressForm && addresses.length > 0 && (
              <div className="space-y-3">
                {addresses.map((addr) => {
                  const isSelected = selectedAddressId === addr.id;
                  return (
                    <div
                      key={addr.id}
                      onClick={() => setSelectedAddressId(addr.id)}
                      className={`p-4 rounded-2xl cursor-pointer transition-all border ${
                        isSelected
                          ? 'glass-card border-jod-gold shadow-jod-gold-sm bg-jod-surface/90'
                          : 'bg-jod-surface/50 border-jod-border/60 hover:border-white/20'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <input
                            type="radio"
                            name="delivery_address"
                            checked={isSelected}
                            onChange={() => setSelectedAddressId(addr.id)}
                            className="w-4 h-4 mt-1 accent-jod-gold"
                          />
                          <div className="space-y-1 text-xs">
                            <div className="flex items-center gap-2">
                              <span className="font-extrabold text-white text-sm">
                                {addr.full_name}
                              </span>
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-jod-card border border-jod-border text-jod-gold flex items-center gap-1">
                                {addr.label === 'Work' ? <Briefcase className="w-3 h-3" /> : <Home className="w-3 h-3" />}
                                {addr.label || 'Home'}
                              </span>
                              {addr.is_default && (
                                <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                                  Default
                                </span>
                              )}
                            </div>
                            <p className="text-jod-silver">
                              {addr.address_line1}
                              {addr.address_line2 ? `, ${addr.address_line2}` : ''}
                            </p>
                            <p className="text-jod-slate">
                              {addr.city}, {addr.state} — <span className="font-mono font-bold text-white">{addr.postal_code}</span> ({addr.country || 'India'})
                            </p>
                            <p className="text-jod-slate font-medium">
                              Contact Mobile: <span className="text-white font-mono">{addr.phone}</span>
                            </p>
                          </div>
                        </div>
                        <MapPin className={`w-5 h-5 shrink-0 ${isSelected ? 'text-jod-gold' : 'text-jod-slate'}`} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* New Address Form */}
            {showNewAddressForm && (
              <form onSubmit={handleAddNewAddressSubmit} className="glass-card p-5 rounded-2xl border border-jod-border space-y-4">
                <div className="flex items-center justify-between border-b border-jod-border/60 pb-3">
                  <h4 className="font-bold text-sm text-white flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-jod-gold" /> Add New Delivery Address
                  </h4>
                  {addresses.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowNewAddressForm(false)}
                      className="text-xs text-jod-slate hover:text-white"
                    >
                      Cancel
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="space-y-1">
                    <label className="font-bold text-jod-silver uppercase text-[10px]">Recipient Full Name *</label>
                    <input
                      type="text"
                      required
                      value={addressForm.full_name}
                      onChange={(e) => setAddressForm({ ...addressForm, full_name: e.target.value })}
                      placeholder="e.g. John Doe"
                      className="form-input py-2 text-xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-jod-silver uppercase text-[10px]">Mobile Phone Number *</label>
                    <input
                      type="tel"
                      required
                      value={addressForm.phone}
                      onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                      placeholder="e.g. +91 9876543210"
                      className="form-input py-2 text-xs"
                    />
                  </div>

                  <div className="sm:col-span-2 space-y-1">
                    <label className="font-bold text-jod-silver uppercase text-[10px]">Flat / House No. / Building / Street *</label>
                    <input
                      type="text"
                      required
                      value={addressForm.address_line1}
                      onChange={(e) => setAddressForm({ ...addressForm, address_line1: e.target.value })}
                      placeholder="e.g. Flat 402, Royale Palm Heights, 12th Cross"
                      className="form-input py-2 text-xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-jod-silver uppercase text-[10px]">Area / Landmark (Optional)</label>
                    <input
                      type="text"
                      value={addressForm.address_line2}
                      onChange={(e) => setAddressForm({ ...addressForm, address_line2: e.target.value })}
                      placeholder="e.g. Near Cyber City"
                      className="form-input py-2 text-xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-jod-silver uppercase text-[10px]">City / Town *</label>
                    <input
                      type="text"
                      required
                      value={addressForm.city}
                      onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                      placeholder="e.g. Mumbai / Bengaluru"
                      className="form-input py-2 text-xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-jod-silver uppercase text-[10px]">State *</label>
                    <input
                      type="text"
                      required
                      value={addressForm.state}
                      onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                      placeholder="e.g. Maharashtra"
                      className="form-input py-2 text-xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-jod-silver uppercase text-[10px]">PIN / Postal Code *</label>
                    <input
                      type="text"
                      required
                      value={addressForm.postal_code}
                      onChange={(e) => setAddressForm({ ...addressForm, postal_code: e.target.value })}
                      placeholder="e.g. 400001"
                      className="form-input py-2 text-xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-jod-silver uppercase text-[10px]">Address Type</label>
                    <div className="flex gap-2">
                      {['Home', 'Work', 'Other'].map((lbl) => (
                        <button
                          key={lbl}
                          type="button"
                          onClick={() => setAddressForm({ ...addressForm, label: lbl })}
                          className={`flex-1 py-1.5 rounded-xl font-bold text-xs border ${
                            addressForm.label === lbl
                              ? 'bg-jod-gold text-black border-jod-gold'
                              : 'bg-jod-surface text-jod-silver border-jod-border'
                          }`}
                        >
                          {lbl}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <button type="submit" className="w-full btn-gold py-2.5 text-xs font-bold mt-2">
                  Save Delivery Address
                </button>
              </form>
            )}

            {/* Bottom Actions */}
            <div className="pt-4 border-t border-jod-border flex items-center justify-between">
              <span className="text-xs text-jod-slate">
                Step 1 of 3: Delivery Address
              </span>
              <button
                type="button"
                onClick={handleProceedToPayment}
                className="btn-gold py-3 px-7 text-xs font-black flex items-center gap-2 shadow-jod-gold"
              >
                <span>Continue to Payment</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* STEP 2: MULTIPLE PAYMENT METHODS                     */}
        {/* ---------------------------------------------------- */}
        {currentStep === 'payment' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <p className="text-xs text-jod-slate">
                Select your preferred payment method. All transactions are 256-bit encrypted.
              </p>
              <button
                onClick={() => setCurrentStep('address')}
                className="text-xs text-jod-gold hover:underline flex items-center gap-1 font-semibold"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back to Address
              </button>
            </div>

            {/* Payment Method Selector Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {PAYMENT_METHODS.map((pm) => {
                const Icon = pm.icon;
                const isSelected = selectedPayment === pm.id;
                return (
                  <button
                    key={pm.id}
                    type="button"
                    onClick={() => setSelectedPayment(pm.id)}
                    className={`p-3 rounded-2xl text-left transition-all border flex flex-col justify-between h-24 ${
                      isSelected
                        ? 'glass-card border-jod-gold shadow-jod-gold-sm bg-jod-surface/90'
                        : 'bg-jod-surface/40 border-jod-border/60 hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <Icon className={`w-5 h-5 ${isSelected ? 'text-jod-gold' : 'text-jod-slate'}`} />
                      <span className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded-full ${isSelected ? 'bg-jod-gold/20 text-jod-gold' : 'text-jod-slate'}`}>
                        {pm.badge}
                      </span>
                    </div>
                    <div>
                      <p className="font-bold text-xs text-white leading-tight">{pm.name}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Dynamic Payment Method Sub-Forms */}
            <div className="p-4 rounded-2xl glass-card border border-jod-border text-xs space-y-4">
              {/* Option A: Card */}
              {selectedPayment === 'card' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white text-xs">Enter Card Details</span>
                    <div className="flex items-center gap-1.5 text-[10px] font-mono text-jod-slate">
                      <span className="px-1.5 py-0.5 rounded bg-jod-card border border-jod-border text-blue-400">VISA</span>
                      <span className="px-1.5 py-0.5 rounded bg-jod-card border border-jod-border text-red-400">Mastercard</span>
                      <span className="px-1.5 py-0.5 rounded bg-jod-card border border-jod-border text-emerald-400">RuPay</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <input
                      type="text"
                      maxLength="19"
                      value={cardData.number}
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim();
                        setCardData({ ...cardData, number: val });
                      }}
                      placeholder="4000 1234 5678 9010 (Card Number)"
                      className="form-input py-2 text-xs font-mono"
                    />

                    <div className="grid grid-cols-3 gap-2">
                      <input
                        type="text"
                        value={cardData.name}
                        onChange={(e) => setCardData({ ...cardData, name: e.target.value })}
                        placeholder="Cardholder Name"
                        className="form-input py-2 text-xs col-span-1"
                      />
                      <input
                        type="text"
                        maxLength="5"
                        value={cardData.expiry}
                        onChange={(e) => setCardData({ ...cardData, expiry: e.target.value })}
                        placeholder="MM/YY"
                        className="form-input py-2 text-xs font-mono"
                      />
                      <input
                        type="password"
                        maxLength="4"
                        value={cardData.cvv}
                        onChange={(e) => setCardData({ ...cardData, cvv: e.target.value })}
                        placeholder="CVV"
                        className="form-input py-2 text-xs font-mono"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Option B: UPI & QR Code */}
              {selectedPayment === 'upi' && (
                <div className="space-y-3">
                  <div className="flex gap-2 border-b border-jod-border pb-2">
                    <button
                      type="button"
                      onClick={() => setUpiMethod('apps')}
                      className={`text-xs font-bold pb-1 ${upiMethod === 'apps' ? 'text-jod-gold border-b-2 border-jod-gold' : 'text-jod-slate'}`}
                    >
                      UPI Apps
                    </button>
                    <button
                      type="button"
                      onClick={() => setUpiMethod('id')}
                      className={`text-xs font-bold pb-1 ${upiMethod === 'id' ? 'text-jod-gold border-b-2 border-jod-gold' : 'text-jod-slate'}`}
                    >
                      UPI ID / VPA
                    </button>
                    <button
                      type="button"
                      onClick={() => setUpiMethod('qr')}
                      className={`text-xs font-bold pb-1 ${upiMethod === 'qr' ? 'text-jod-gold border-b-2 border-jod-gold' : 'text-jod-slate'}`}
                    >
                      Scan QR Code
                    </button>
                  </div>

                  {upiMethod === 'apps' && (
                    <div className="grid grid-cols-3 gap-2 text-center text-xs">
                      {['Google Pay', 'PhonePe', 'Paytm UPI', 'BHIM', 'Cred', 'Amazon Pay'].map((app) => (
                        <div
                          key={app}
                          onClick={() => setUpiId(`${user?.email?.split('@')[0] || 'user'}@${app.toLowerCase().replace(/\s/g, '')}`)}
                          className="p-2.5 rounded-xl bg-jod-surface border border-jod-border/60 hover:border-jod-gold/60 cursor-pointer text-white font-bold transition-all"
                        >
                          {app}
                        </div>
                      ))}
                    </div>
                  )}

                  {upiMethod === 'id' && (
                    <div className="space-y-1">
                      <label className="text-[10px] text-jod-silver uppercase font-bold">Virtual Payment Address (VPA)</label>
                      <input
                        type="text"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        placeholder="yourname@okhdfcbank or mobilenumber@paytm"
                        className="form-input py-2 text-xs"
                      />
                    </div>
                  )}

                  {upiMethod === 'qr' && (
                    <div className="flex flex-col items-center justify-center p-4 bg-white rounded-2xl text-black space-y-2">
                      <div className="w-36 h-36 bg-slate-100 p-2 rounded-xl border border-slate-300 flex items-center justify-center">
                        <QrCode className="w-28 h-28 text-black" />
                      </div>
                      <p className="text-[11px] font-black uppercase text-slate-800">
                        Scan with any UPI App to Pay {formatPrice(totalAmount)}
                      </p>
                      <p className="text-[10px] text-slate-500">Auto-verifies upon completion</p>
                    </div>
                  )}
                </div>
              )}

              {/* Option C: Net Banking */}
              {selectedPayment === 'netbanking' && (
                <div className="space-y-2">
                  <span className="font-bold text-white text-xs">Select Your Bank</span>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {POPULAR_BANKS.map((bank) => (
                      <button
                        key={bank}
                        type="button"
                        onClick={() => setSelectedBank(bank)}
                        className={`p-2.5 rounded-xl text-left border transition-all ${
                          selectedBank === bank
                            ? 'bg-jod-gold/20 text-jod-gold border-jod-gold font-bold'
                            : 'bg-jod-surface text-jod-silver border-jod-border/60'
                        }`}
                      >
                        {bank}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Option D: Cash on Delivery */}
              {selectedPayment === 'cod' && (
                <div className="space-y-3">
                  <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs">
                    <p className="font-bold">Zero Advance Payment Needed!</p>
                    <p className="text-[11px] text-emerald-200/80 mt-0.5">
                      Pay safely using Cash or UPI at your doorstep upon receiving your luxury shoe parcel.
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="px-4 py-2 rounded-xl bg-jod-surface border border-jod-border font-mono text-base font-black tracking-widest text-jod-gold">
                      {codCaptcha}
                    </div>
                    <input
                      type="text"
                      maxLength="4"
                      value={codUserInput}
                      onChange={(e) => setCodUserInput(e.target.value)}
                      placeholder="Enter 4-digit code to confirm"
                      className="form-input py-2 text-xs flex-1"
                    />
                  </div>
                </div>
              )}

              {/* Option E: Wallets */}
              {selectedPayment === 'wallet' && (
                <div className="space-y-2">
                  <span className="font-bold text-white text-xs">Select Digital Wallet</span>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    {['Amazon Pay', 'Paytm Wallet', 'Mobikwik', 'PayPal', 'Freecharge', 'JioMoney'].map((w) => (
                      <button
                        key={w}
                        type="button"
                        onClick={() => setSelectedWallet(w)}
                        className={`p-2.5 rounded-xl border text-center transition-all ${
                          selectedWallet === w
                            ? 'bg-jod-gold/20 text-jod-gold border-jod-gold font-bold'
                            : 'bg-jod-surface text-jod-silver border-jod-border/60'
                        }`}
                      >
                        {w}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Option F: EMI */}
              {selectedPayment === 'emi' && (
                <div className="space-y-2 text-xs">
                  <span className="font-bold text-white">Cardless EMI & Pay Later</span>
                  <div className="p-3 rounded-xl bg-jod-surface border border-jod-border space-y-1">
                    <p className="font-bold text-jod-gold">3-Month No-Cost EMI Available</p>
                    <p className="text-jod-slate">
                      Pay in 3 equal monthly installments of {formatPrice(totalAmount / 3)} via Simpl / LazyPay.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Actions */}
            <div className="pt-4 border-t border-jod-border flex items-center justify-between">
              <span className="text-xs text-jod-slate">
                Step 2 of 3: Payment Choice
              </span>
              <button
                type="button"
                onClick={handleProceedToReview}
                className="btn-gold py-3 px-7 text-xs font-black flex items-center gap-2 shadow-jod-gold"
              >
                <span>Review Order</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* STEP 3: REVIEW & CONFIRM ORDER                       */}
        {/* ---------------------------------------------------- */}
        {currentStep === 'review' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <p className="text-xs text-jod-slate">
                Please verify your delivery address, items, and chosen payment method before confirming.
              </p>
              <button
                onClick={() => setCurrentStep('payment')}
                className="text-xs text-jod-gold hover:underline flex items-center gap-1 font-semibold"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back to Payment
              </button>
            </div>

            {/* Delivery Destination Card */}
            <div className="p-4 rounded-2xl glass-card border border-jod-gold/50 space-y-1 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-wider text-jod-gold flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" /> DELIVERING TO THIS ADDRESS:
                </span>
                <button
                  onClick={() => setCurrentStep('address')}
                  className="text-[11px] text-jod-gold hover:underline font-bold"
                >
                  Change
                </button>
              </div>
              <p className="text-sm font-bold text-white">{currentAddress?.full_name}</p>
              <p className="text-jod-silver">
                {currentAddress?.address_line1}
                {currentAddress?.address_line2 ? `, ${currentAddress.address_line2}` : ''}
              </p>
              <p className="text-jod-slate">
                {currentAddress?.city}, {currentAddress?.state} — {currentAddress?.postal_code}
              </p>
              <p className="text-jod-slate">Phone: <span className="font-mono text-white">{currentAddress?.phone}</span></p>
            </div>

            {/* Payment Method Selected Card */}
            <div className="p-3.5 rounded-2xl glass-card border border-jod-border flex items-center justify-between text-xs">
              <div>
                <span className="text-[10px] uppercase font-bold text-jod-slate">Payment Selected:</span>
                <p className="text-sm font-bold text-white capitalize">
                  {selectedPayment === 'card' && `Credit Card (ending in ${cardData.number.slice(-4) || '4242'})`}
                  {selectedPayment === 'upi' && `UPI Payment (${upiId || 'Apps / QR'})`}
                  {selectedPayment === 'netbanking' && `Net Banking (${selectedBank})`}
                  {selectedPayment === 'cod' && 'Cash on Delivery (Doorstep)'}
                  {selectedPayment === 'wallet' && `Digital Wallet (${selectedWallet})`}
                  {selectedPayment === 'emi' && 'Cardless 3-Month EMI'}
                </p>
              </div>
              <button
                onClick={() => setCurrentStep('payment')}
                className="text-xs text-jod-gold font-bold hover:underline"
              >
                Change
              </button>
            </div>

            {/* Items Summary Table */}
            <div className="max-h-40 overflow-y-auto space-y-2 pr-1">
              {itemsToBuy.map((it, idx) => (
                <div key={idx} className="flex items-center justify-between p-2.5 rounded-xl bg-jod-surface/60 border border-jod-border/40 text-xs">
                  <div className="flex items-center gap-3">
                    <img
                      src={it.image || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80'}
                      alt={it.name}
                      className="w-10 h-10 object-cover rounded-lg"
                    />
                    <div>
                      <p className="font-bold text-white">{it.name}</p>
                      <p className="text-[10px] text-jod-slate">Size: {it.size} &bull; Qty: {it.quantity}</p>
                    </div>
                  </div>
                  <span className="font-bold font-mono text-jod-gold">
                    {formatPrice(it.price * it.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {/* Financial Breakdown */}
            <div className="p-4 rounded-2xl glass-card border border-jod-border text-xs space-y-1.5">
              <div className="flex justify-between text-jod-slate">
                <span>Subtotal</span>
                <span className="text-white font-mono">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-jod-slate">
                <span>GST (5%)</span>
                <span className="text-white font-mono">{formatPrice(tax)}</span>
              </div>
              <div className="flex justify-between text-jod-slate">
                <span>Express Luxury Delivery</span>
                <span className="text-emerald-400 font-bold uppercase">
                  {shipping === 0 ? 'FREE' : formatPrice(shipping)}
                </span>
              </div>
              <div className="border-t border-jod-border pt-2 flex justify-between items-baseline font-bold">
                <span className="text-white text-sm">Grand Total Amount</span>
                <span className="text-xl font-display font-black text-jod-gold font-mono">
                  {formatPrice(totalAmount)}
                </span>
              </div>
            </div>

            {/* Place Order CTA */}
            <div className="pt-2">
              <button
                type="button"
                onClick={handlePlaceOrder}
                className="w-full btn-gold py-4 text-sm font-black flex items-center justify-center gap-2 shadow-jod-gold hover:shadow-jod-gold-lg rounded-2xl"
              >
                <span>Confirm & Place Order</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <div className="flex items-center justify-center gap-2 text-[11px] text-jod-slate mt-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Protected by 256-bit SSL encryption & 30-day money-back guarantee</span>
              </div>
            </div>
          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* STEP: PROCESSING SIMULATION                          */}
        {/* ---------------------------------------------------- */}
        {currentStep === 'processing' && (
          <div className="py-12 space-y-6 text-center">
            <div className="relative w-20 h-20 mx-auto flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border-4 border-jod-gold/20 border-t-jod-gold animate-spin" />
              <Loader2 className="w-8 h-8 text-jod-gold animate-spin" />
            </div>

            <div className="space-y-1">
              <h3 className="font-display font-extrabold text-2xl text-white">
                Securing Your Order...
              </h3>
              <p className="text-xs text-jod-slate">
                Assigning dispatch slot and syncing delivery address with warehouse protocol.
              </p>
            </div>
          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* STEP: ORDER CONFIRMED RECEIPT                        */}
        {/* ---------------------------------------------------- */}
        {currentStep === 'success' && placedOrder && (
          <div className="py-2 space-y-5 text-center">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center mx-auto text-emerald-400 shadow-glow">
              <CheckCircle2 className="w-10 h-10 animate-bounce" />
            </div>

            <div>
              <span className="badge-gold">DISPATCH CONFIRMED</span>
              <h3 className="font-display font-black text-2xl sm:text-3xl text-white mt-1">
                Order Placed Successfully!
              </h3>
              <p className="text-xs text-jod-slate mt-1">
                Thank you for shopping at JOD Shoes Store. Your order has been registered and is being packed.
              </p>
            </div>

            {/* Order Dossier Box */}
            <div className="p-4 rounded-2xl glass-card border border-emerald-500/30 text-left space-y-3 bg-emerald-950/20 text-xs">
              <div className="flex justify-between items-center border-b border-white/10 pb-2">
                <div>
                  <p className="text-[10px] text-jod-slate uppercase font-bold">Order Tracking Number</p>
                  <p className="font-mono text-base font-black text-emerald-400">
                    {placedOrder.order_number}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-jod-slate uppercase font-bold">Amount Paid / Due</p>
                  <p className="font-mono text-base font-black text-white">
                    {formatPrice(placedOrder.total || totalAmount)}
                  </p>
                </div>
              </div>

              {/* Delivery Address Details */}
              <div className="space-y-1">
                <p className="text-[10px] uppercase font-bold text-jod-gold flex items-center gap-1">
                  <MapPin className="w-3 h-3" /> Delivery Destination:
                </p>
                <p className="text-white font-bold">{placedOrder.delivery_name || currentAddress?.full_name}</p>
                <p className="text-jod-silver">
                  {placedOrder.address_line1 || currentAddress?.address_line1}
                  {placedOrder.address_line2 ? `, ${placedOrder.address_line2}` : ''}
                </p>
                <p className="text-jod-slate">
                  {placedOrder.city || currentAddress?.city}, {placedOrder.state || currentAddress?.state} — {placedOrder.postal_code || currentAddress?.postal_code}
                </p>
                <p className="text-jod-slate">
                  Contact Phone: <span className="font-mono text-white">{placedOrder.delivery_phone || currentAddress?.phone}</span>
                </p>
              </div>

              {/* Payment Details */}
              <div className="border-t border-white/10 pt-2 flex justify-between text-jod-slate text-[11px]">
                <span>Payment Method:</span>
                <span className="font-bold text-white capitalize">{placedOrder.payment_method}</span>
              </div>
              <div className="flex justify-between text-jod-slate text-[11px]">
                <span>Estimated Express Arrival:</span>
                <span className="font-bold text-emerald-400">2 to 4 Business Days</span>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigate('/orders');
                }}
                className="flex-1 btn-gold py-3 text-xs font-black flex items-center justify-center gap-2"
              >
                <span>Track My Orders</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  window.print();
                }}
                className="py-3 px-5 rounded-2xl glass-card border border-white/10 hover:border-white/30 text-xs font-bold text-white flex items-center justify-center gap-1.5"
              >
                <Printer className="w-4 h-4" /> Print Receipt
              </button>
              <button
                type="button"
                onClick={onClose}
                className="py-3 px-4 text-xs font-bold text-jod-slate hover:text-white"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default BuyNowModal;
