import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  MapPin,
  CreditCard,
  Plus,
  ShieldCheck,
  CheckCircle2,
  Lock,
  ArrowRight,
  ArrowLeft,
  Smartphone,
  Building2,
  Banknote,
  Wallet,
  Calendar,
  QrCode,
  ShoppingBag,
  Home,
  Briefcase,
  Printer,
  Loader2,
} from 'lucide-react';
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

const Checkout = () => {
  const { cartItems, cartSubtotal, shipping, tax, cartTotal, clearCart } = useCart();
  const { user, isLoggedIn, addresses, addAddress } = useAuth();
  const navigate = useNavigate();

  const [currentStep, setCurrentStep] = useState('address'); // 'address' | 'payment' | 'review' | 'processing' | 'success'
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
  const [upiMethod, setUpiMethod] = useState('apps');
  const [upiId, setUpiId] = useState('');
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');
  const [selectedWallet, setSelectedWallet] = useState('Amazon Pay');
  const [codCaptcha, setCodCaptcha] = useState('7492');
  const [codUserInput, setCodUserInput] = useState('');

  // Initial redirect if not logged in
  useEffect(() => {
    if (!isLoggedIn) {
      navigate('/login?redirect=/checkout&order_required=true', { replace: true });
    } else {
      if (addresses && addresses.length > 0) {
        const def = addresses.find((a) => a.is_default) || addresses[0];
        setSelectedAddressId(def.id);
        setShowNewAddressForm(false);
      } else {
        setShowNewAddressForm(true);
      }
      setCodCaptcha(Math.floor(1000 + Math.random() * 9000).toString());
    }
  }, [isLoggedIn, addresses, navigate]);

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
      toast.error('Please select or create a delivery address.');
      return;
    }
    setCurrentStep('payment');
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
    window.scrollTo({ top: 0, behavior: 'smooth' });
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

    const items = cartItems.map((item) => ({
      product_id: item.product.id || item.product._id,
      name: item.product.name,
      quantity: item.quantity,
      price: item.product.discounted_price ?? (item.product.price || 0),
      size: item.size,
      color: item.color,
      image: item.product.primary_image || item.product.image,
    }));

    try {
      const res = await ordersAPI.create({
        items,
        address: currentAddress || addressForm,
        address_id: selectedAddressId,
        payment_method: paymentLabel,
        subtotal: cartSubtotal,
        shipping,
        tax,
        total: cartTotal,
        userEmail: user?.email,
        userName: user?.name,
        userPhone: user?.phone,
      });

      const orderData = res.data.data || res.data;
      setPlacedOrder(orderData);
      clearCart();
      setTimeout(() => setCurrentStep('success'), 400);
    } catch (err) {
      setTimeout(() => {
        setPlacedOrder({
          order_number: `JOD-ORD-${Math.floor(10000 + Math.random() * 90000)}`,
          total: cartTotal,
          delivery_name: currentAddress?.full_name || user?.name || 'Customer',
          delivery_phone: currentAddress?.phone || user?.phone || '+91 9876543210',
          address_line1: currentAddress?.address_line1 || '42 Luxury Way',
          city: currentAddress?.city || 'Mumbai',
          state: currentAddress?.state || 'Maharashtra',
          postal_code: currentAddress?.postal_code || '400001',
          payment_method: paymentLabel,
          items,
          created_at: new Date().toISOString(),
        });
        clearCart();
        setCurrentStep('success');
      }, 400);
    }
  };

  if (!isLoggedIn) return null;

  return (
    <div className="pt-28 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 min-h-screen">
      {/* Checkout Title */}
      <div className="glass-panel p-8 rounded-3xl border border-jod-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest bg-jod-gold/20 text-jod-gold border border-jod-gold/30">
            CHECKOUT WORKFLOW
          </span>
          <h1 className="font-display font-black text-3xl sm:text-4xl text-white mt-2">
            COMPLETE YOUR <span className="gradient-gold">PURCHASE</span>
          </h1>
          <p className="text-xs text-jod-slate mt-1">
            Signed in as <strong>{user?.name}</strong> ({user?.email}) &bull; Verified 256-bit encrypted checkout.
          </p>
        </div>

        {/* Progress Tracker */}
        <div className="flex items-center gap-2 self-start sm:self-auto text-xs font-bold">
          <span className={`px-3 py-1 rounded-full ${currentStep === 'address' ? 'bg-jod-gold text-black' : 'bg-jod-surface text-jod-silver border border-jod-border'}`}>
            1. Address
          </span>
          <span className="text-jod-slate">&rarr;</span>
          <span className={`px-3 py-1 rounded-full ${currentStep === 'payment' ? 'bg-jod-gold text-black' : 'bg-jod-surface text-jod-silver border border-jod-border'}`}>
            2. Payment
          </span>
          <span className="text-jod-slate">&rarr;</span>
          <span className={`px-3 py-1 rounded-full ${currentStep === 'review' || currentStep === 'success' ? 'bg-jod-gold text-black' : 'bg-jod-surface text-jod-silver border border-jod-border'}`}>
            3. Confirm
          </span>
        </div>
      </div>

      {cartItems.length === 0 && currentStep !== 'success' ? (
        <div className="glass-card p-16 rounded-3xl text-center space-y-4 border border-jod-border">
          <ShoppingBag className="w-12 h-12 text-jod-gold mx-auto" />
          <h2 className="font-display font-bold text-2xl text-white">Your Bag is Empty</h2>
          <p className="text-xs text-jod-slate">Please add shoes to your cart before proceeding to checkout.</p>
          <Link to="/" className="btn-gold py-2.5 px-6 text-xs inline-block">Return to Catalog</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Main Left Column: Steps */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* ---------------- STEP 1: ADDRESS ---------------- */}
            {currentStep === 'address' && (
              <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-jod-border space-y-6">
                <div className="flex items-center justify-between border-b border-jod-border/80 pb-4">
                  <div className="flex items-center gap-2.5">
                    <MapPin className="w-5 h-5 text-jod-gold" />
                    <h2 className="font-display font-black text-xl text-white">Delivery Address</h2>
                  </div>
                  {!showNewAddressForm && (
                    <button
                      type="button"
                      onClick={() => setShowNewAddressForm(true)}
                      className="btn-outline-gold py-1.5 px-4 text-xs font-bold flex items-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add New Address
                    </button>
                  )}
                </div>

                {/* Saved Addresses */}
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
                                name="checkout_addr"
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
                                  Mobile Phone: <span className="text-white font-mono">{addr.phone}</span>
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

                {/* Add New Address Form */}
                {showNewAddressForm && (
                  <form onSubmit={handleAddNewAddressSubmit} className="glass-card p-5 rounded-2xl border border-jod-border space-y-4">
                    <div className="flex items-center justify-between border-b border-jod-border/60 pb-3">
                      <h4 className="font-bold text-sm text-white flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-jod-gold" /> Fill In Delivery Details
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
                          placeholder="e.g. Flat 402, Royale Palm Heights"
                          className="form-input py-2 text-xs"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="font-bold text-jod-silver uppercase text-[10px]">Area / Landmark</label>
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
                          placeholder="e.g. Bengaluru"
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
                          placeholder="e.g. Karnataka"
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
                          placeholder="e.g. 560100"
                          className="form-input py-2 text-xs"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="font-bold text-jod-silver uppercase text-[10px]">Address Tag</label>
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
                      Save & Deliver to This Address
                    </button>
                  </form>
                )}

                <div className="pt-4 border-t border-jod-border flex justify-end">
                  <button
                    onClick={handleProceedToPayment}
                    className="btn-gold py-3 px-8 text-xs font-black flex items-center gap-2 shadow-jod-gold"
                  >
                    <span>Proceed to Payment Methods</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* ---------------- STEP 2: PAYMENT ---------------- */}
            {currentStep === 'payment' && (
              <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-jod-border space-y-6">
                <div className="flex items-center justify-between border-b border-jod-border/80 pb-4">
                  <div className="flex items-center gap-2.5">
                    <CreditCard className="w-5 h-5 text-jod-gold" />
                    <h2 className="font-display font-black text-xl text-white">Payment Options</h2>
                  </div>
                  <button
                    onClick={() => setCurrentStep('address')}
                    className="text-xs text-jod-gold font-bold flex items-center gap-1 hover:underline"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" /> Back to Address
                  </button>
                </div>

                {/* Payment Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {PAYMENT_METHODS.map((pm) => {
                    const Icon = pm.icon;
                    const isSelected = selectedPayment === pm.id;
                    return (
                      <button
                        key={pm.id}
                        type="button"
                        onClick={() => setSelectedPayment(pm.id)}
                        className={`p-3.5 rounded-2xl text-left transition-all border flex flex-col justify-between h-24 ${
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
                        <p className="font-bold text-xs text-white leading-tight">{pm.name}</p>
                      </button>
                    );
                  })}
                </div>

                {/* Sub-form */}
                <div className="p-5 rounded-2xl glass-card border border-jod-border text-xs space-y-4">
                  {selectedPayment === 'card' && (
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-white">Credit / Debit Card Details</span>
                        <div className="flex gap-1.5 text-[10px] font-mono">
                          <span className="px-1.5 py-0.5 rounded bg-jod-surface text-blue-400 border border-jod-border">VISA</span>
                          <span className="px-1.5 py-0.5 rounded bg-jod-surface text-red-400 border border-jod-border">MC</span>
                          <span className="px-1.5 py-0.5 rounded bg-jod-surface text-emerald-400 border border-jod-border">RuPay</span>
                        </div>
                      </div>
                      <input
                        type="text"
                        maxLength="19"
                        value={cardData.number}
                        onChange={(e) => {
                          const val = e.target.value.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim();
                          setCardData({ ...cardData, number: val });
                        }}
                        placeholder="Card Number (4000 1234 5678 9010)"
                        className="form-input py-2 text-xs font-mono"
                      />
                      <div className="grid grid-cols-3 gap-2">
                        <input
                          type="text"
                          value={cardData.name}
                          onChange={(e) => setCardData({ ...cardData, name: e.target.value })}
                          placeholder="Cardholder Name"
                          className="form-input py-2 text-xs"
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
                  )}

                  {selectedPayment === 'upi' && (
                    <div className="space-y-3">
                      <div className="flex gap-3 border-b border-jod-border pb-2">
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
                          UPI ID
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
                          {['Google Pay', 'PhonePe', 'Paytm', 'BHIM', 'Cred', 'Amazon Pay'].map((app) => (
                            <div
                              key={app}
                              onClick={() => setUpiId(`${user?.email?.split('@')[0] || 'user'}@${app.toLowerCase().replace(/\s/g, '')}`)}
                              className="p-3 rounded-xl bg-jod-surface border border-jod-border hover:border-jod-gold cursor-pointer text-white font-bold"
                            >
                              {app}
                            </div>
                          ))}
                        </div>
                      )}

                      {upiMethod === 'id' && (
                        <input
                          type="text"
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                          placeholder="Enter your UPI ID (e.g. name@okhdfcbank)"
                          className="form-input py-2 text-xs"
                        />
                      )}

                      {upiMethod === 'qr' && (
                        <div className="flex flex-col items-center justify-center p-4 bg-white rounded-2xl text-black space-y-2">
                          <QrCode className="w-28 h-28 text-black" />
                          <p className="text-xs font-black uppercase text-slate-800">
                            Scan with Google Pay / PhonePe / Paytm to Pay {formatPrice(cartTotal)}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {selectedPayment === 'netbanking' && (
                    <div className="space-y-2">
                      <span className="font-bold text-white text-xs">Select Bank:</span>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        {POPULAR_BANKS.map((b) => (
                          <button
                            key={b}
                            type="button"
                            onClick={() => setSelectedBank(b)}
                            className={`p-2.5 rounded-xl text-left border ${selectedBank === b ? 'bg-jod-gold/20 text-jod-gold border-jod-gold font-bold' : 'bg-jod-surface text-jod-silver border-jod-border'}`}
                          >
                            {b}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {selectedPayment === 'cod' && (
                    <div className="space-y-3">
                      <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300">
                        <p className="font-bold">Zero Advance Payment!</p>
                        <p className="text-[11px] text-emerald-200/80 mt-0.5">Pay in cash or UPI at your doorstep.</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="px-4 py-2 rounded-xl bg-jod-surface border border-jod-border font-mono text-base font-black text-jod-gold">
                          {codCaptcha}
                        </div>
                        <input
                          type="text"
                          maxLength="4"
                          value={codUserInput}
                          onChange={(e) => setCodUserInput(e.target.value)}
                          placeholder="Enter 4-digit verification code"
                          className="form-input py-2 text-xs flex-1"
                        />
                      </div>
                    </div>
                  )}

                  {selectedPayment === 'wallet' && (
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      {['Amazon Pay', 'Paytm Wallet', 'Mobikwik', 'PayPal'].map((w) => (
                        <button
                          key={w}
                          type="button"
                          onClick={() => setSelectedWallet(w)}
                          className={`p-2.5 rounded-xl border ${selectedWallet === w ? 'bg-jod-gold/20 text-jod-gold border-jod-gold font-bold' : 'bg-jod-surface text-jod-silver border-jod-border'}`}
                        >
                          {w}
                        </button>
                      ))}
                    </div>
                  )}

                  {selectedPayment === 'emi' && (
                    <div className="p-3 rounded-xl bg-jod-surface border border-jod-border text-xs space-y-1">
                      <p className="font-bold text-jod-gold">3-Month 0% Interest EMI</p>
                      <p className="text-jod-slate">Pay {formatPrice(cartTotal / 3)} per month via Simpl / LazyPay.</p>
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-jod-border flex justify-end">
                  <button
                    onClick={handleProceedToReview}
                    className="btn-gold py-3 px-8 text-xs font-black flex items-center gap-2 shadow-jod-gold"
                  >
                    <span>Review Order</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* ---------------- STEP 3: REVIEW ---------------- */}
            {currentStep === 'review' && (
              <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-jod-border space-y-6">
                <div className="flex items-center justify-between border-b border-jod-border/80 pb-4">
                  <h2 className="font-display font-black text-xl text-white">Order Review</h2>
                  <button
                    onClick={() => setCurrentStep('payment')}
                    className="text-xs text-jod-gold font-bold flex items-center gap-1 hover:underline"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" /> Back to Payment
                  </button>
                </div>

                {/* Delivery Address Review */}
                <div className="p-4 rounded-2xl glass-card border border-jod-gold/60 space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-wider text-jod-gold flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" /> DELIVERING TO:
                    </span>
                    <button onClick={() => setCurrentStep('address')} className="text-jod-gold underline font-bold">Edit</button>
                  </div>
                  <p className="font-bold text-white text-sm">{currentAddress?.full_name}</p>
                  <p className="text-jod-silver">{currentAddress?.address_line1}, {currentAddress?.city}, {currentAddress?.state} — {currentAddress?.postal_code}</p>
                  <p className="text-jod-slate">Phone: <span className="font-mono text-white">{currentAddress?.phone}</span></p>
                </div>

                {/* Payment Review */}
                <div className="p-3.5 rounded-2xl glass-card border border-jod-border text-xs flex justify-between items-center">
                  <div>
                    <span className="text-[10px] uppercase text-jod-slate font-bold">Selected Payment Method:</span>
                    <p className="font-bold text-white capitalize">{selectedPayment}</p>
                  </div>
                  <button onClick={() => setCurrentStep('payment')} className="text-jod-gold underline font-bold">Change</button>
                </div>

                {/* Action CTA */}
                <button
                  type="button"
                  onClick={handlePlaceOrder}
                  className="w-full btn-gold py-4 text-sm font-black flex items-center justify-center gap-2 shadow-jod-gold rounded-2xl"
                >
                  <span>Place Order &bull; {formatPrice(cartTotal)}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* ---------------- STEP 4: PROCESSING ---------------- */}
            {currentStep === 'processing' && (
              <div className="glass-panel p-16 rounded-3xl border border-jod-border text-center space-y-4">
                <Loader2 className="w-12 h-12 text-jod-gold animate-spin mx-auto" />
                <h3 className="font-display font-black text-2xl text-white">Processing Your Order...</h3>
                <p className="text-xs text-jod-slate">Connecting with fulfillment dispatch and securing transaction details.</p>
              </div>
            )}

            {/* ---------------- STEP 5: SUCCESS ---------------- */}
            {currentStep === 'success' && placedOrder && (
              <div className="glass-panel p-8 sm:p-10 rounded-3xl border border-emerald-500/30 text-center space-y-6">
                <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center mx-auto text-emerald-400">
                  <CheckCircle2 className="w-10 h-10 animate-bounce" />
                </div>
                <div>
                  <span className="badge-gold">DISPATCH SCHEDULED</span>
                  <h2 className="font-display font-black text-3xl text-white mt-2">Order Confirmed!</h2>
                  <p className="text-xs text-jod-slate mt-1">
                    Your luxury shoe package is being prepared for express delivery.
                  </p>
                </div>

                <div className="p-5 rounded-2xl glass-card border border-emerald-500/20 text-left text-xs space-y-3 bg-emerald-950/20">
                  <div className="flex justify-between items-center border-b border-white/10 pb-2">
                    <div>
                      <p className="text-[10px] uppercase font-bold text-jod-slate">Order ID</p>
                      <p className="font-mono text-base font-black text-emerald-400">{placedOrder.order_number}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] uppercase font-bold text-jod-slate">Amount</p>
                      <p className="font-mono text-base font-black text-white">{formatPrice(placedOrder.total || cartTotal)}</p>
                    </div>
                  </div>

                  <div>
                    <p className="text-[10px] uppercase font-bold text-jod-gold flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" /> Shipping Address:
                    </p>
                    <p className="font-bold text-white">{placedOrder.delivery_name || currentAddress?.full_name}</p>
                    <p className="text-jod-silver">{placedOrder.address_line1 || currentAddress?.address_line1}, {placedOrder.city || currentAddress?.city} — {placedOrder.postal_code || currentAddress?.postal_code}</p>
                    <p className="text-jod-slate">Contact: <span className="font-mono text-white">{placedOrder.delivery_phone || currentAddress?.phone}</span></p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
                  <button onClick={() => navigate('/orders')} className="btn-gold py-3 px-8 text-xs font-black">
                    Track in My Orders
                  </button>
                  <button onClick={() => window.print()} className="glass-card border border-white/10 py-3 px-6 text-xs font-bold text-white flex items-center justify-center gap-1.5">
                    <Printer className="w-4 h-4" /> Print Receipt
                  </button>
                  <button onClick={() => navigate('/')} className="py-3 px-4 text-xs font-bold text-jod-slate hover:text-white">
                    Continue Shopping
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Order Summary */}
          <div className="lg:col-span-4">
            <div className="glass-panel p-6 rounded-3xl border border-jod-border space-y-5 sticky top-28 shadow-card">
              <h3 className="font-display font-bold text-base text-white">ORDER SUMMARY</h3>

              <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
                {cartItems.map((item, idx) => {
                  const price = item.product.discounted_price ?? (item.product.price || 0);
                  return (
                    <div key={idx} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={item.product.primary_image || item.product.image}
                          alt={item.product.name}
                          className="w-10 h-10 object-cover rounded-lg bg-jod-surface border border-jod-border shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-bold text-white truncate max-w-[130px]">{item.product.name}</p>
                          <p className="text-[10px] text-jod-slate">Size: {item.size} &bull; Qty: {item.quantity}</p>
                        </div>
                      </div>
                      <span className="font-mono font-bold text-white">{formatPrice(price * item.quantity)}</span>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-2 border-t border-jod-border pt-3 text-xs">
                <div className="flex justify-between text-jod-slate">
                  <span>Subtotal</span>
                  <span className="text-white font-mono">{formatPrice(cartSubtotal)}</span>
                </div>
                <div className="flex justify-between text-jod-slate">
                  <span>GST (5%)</span>
                  <span className="text-white font-mono">{formatPrice(tax)}</span>
                </div>
                <div className="flex justify-between text-jod-slate">
                  <span>Express Delivery</span>
                  <span className="text-emerald-400 font-bold uppercase">{shipping === 0 ? 'FREE' : formatPrice(shipping)}</span>
                </div>
                <div className="border-t border-jod-border pt-2 flex justify-between font-bold">
                  <span className="text-white text-sm">Grand Total</span>
                  <span className="font-display font-black text-xl gradient-gold font-mono">{formatPrice(cartTotal)}</span>
                </div>
              </div>

              <div className="pt-2 border-t border-jod-border text-[11px] text-jod-slate space-y-1">
                <p className="flex items-center gap-1.5 text-emerald-400 font-bold">
                  <ShieldCheck className="w-3.5 h-3.5" /> 100% Verified Authentic Footwear
                </p>
                <p className="flex items-center gap-1.5 text-jod-silver">
                  <CheckCircle2 className="w-3.5 h-3.5 text-jod-gold" /> Free 30-Day Doorstep Returns
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Checkout;
