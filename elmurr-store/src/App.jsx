import React, { useState, useEffect, useRef } from 'react';
import { 
  Menu, X, ShoppingCart, CheckCircle2, Plus, Minus, 
  MessageCircle, Send, AlertCircle, ShieldCheck, ChevronDown, Trash2, Timer as TimerIcon, Lock, Flame, Image as ImageIcon, ShoppingBag, PlusCircle, LayoutDashboard, Ban
} from 'lucide-react';

// --- Firebase Configuration ---
import { initializeApp } from "firebase/app";
import { 
  getFirestore, collection, doc, onSnapshot, 
  updateDoc, writeBatch, setDoc, deleteDoc 
} from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyD_KYzCSeNNafnq7E48sTKNiW-f_QqA_n0",
  authDomain: "elmurr-store.firebaseapp.com",
  projectId: "elmurr-store",
  storageBucket: "elmurr-store.firebasestorage.app",
  messagingSenderId: "519342381",
  appId: "1:519342381:web:0e529d934b577588962ba4",
  measurementId: "G-M72BQGQNQ9"
};

let db = null;
try {
  const app = initializeApp(firebaseConfig);
  db = getFirestore(app);
} catch (e) {
  console.log("Firebase connection bypassed for stability.");
}

const ALL_GOVERNORATES = [
  "Assiut (أسيوط)", "Cairo (القاهرة)", "Giza (الجيزة)", "Alexandria (الإسكندرية)", "Dakahlia (الدقهلية)",
  "Red Sea (البحر الأحمر)", "Beheira (البحيرة)", "Fayoum (الفيوم)", "Gharbia (الغربية)",
  "Ismailia (الإسماعيلية)", "Menofia (المنوفية)", "Minya (المنيا)", "Qaliubiya (القليوبية)",
  "New Valley (الوادي الجديد)", "Suez (السويس)", "Aswan (أسوان)", "Beni Suef (بني سويف)",
  "Port Said (بورسعيد)", "Damietta (دمياط)", "Sharkia (الشرقية)", "South Sinai (جنوب سيناء)",
  "Kafr Al Sheikh (كفر الشيخ)", "Matrouh (مطروح)", "Luxor (الأقصر)", "Qena (قنا)",
  "North Sinai (شمال سيناء)", "Sohag (سوهاج)"
];

const ALL_SIZES = ['M', 'L', 'XL', 'XXL'];
const LOW_STOCK_THRESHOLD = 5; // يظهر التحذير لو الاستوك أقل من أو يساوي 5

const T_SHIRTS = [
  { id: 't1', name: 'Midnight Black', price: 450, oldPrice: 500, stock: 50, unavailableSizes: [], flat:'https://i.postimg.cc/HWhhZjXw/IMG-20260428-211652-469.jpg' },
  { id: 't2', name: 'Dark Brown', price: 450, oldPrice: 500, stock: 50, unavailableSizes: [], flat: 'https://i.postimg.cc/KY3zT1PL/IMG-20260428-211651-994.jpg' },
  { id: 't3', name: 'Deep Burgundy', price: 450, oldPrice: 500, stock: 50, unavailableSizes: [], flat:'https://i.postimg.cc/brBW1wHW/IMG-20260428-211651-933.jpg' },
  { id: 't4', name: 'Warm Cream', price: 450, oldPrice: 500, stock: 50, unavailableSizes: [], flat:  'https://i.postimg.cc/tTPYKs7C/IMG-20260428-211651-917.jpg' },
  { id: 't5', name: 'Pure White', price: 450, oldPrice: 500, stock: 50, unavailableSizes: [], flat: 'https://i.postimg.cc/QM3PQP54/IMG-20260428-211652-510.jpg' },
  { id: 't6', name: 'Classic Gray', price: 450, oldPrice: 500, stock: 50, unavailableSizes: [], flat: 'https://i.postimg.cc/W489M4sW/IMG-20260428-211651-765.jpg' },
];

const PANTS = [
  { id: 'p1', name: 'Black Men', price: 550, oldPrice: 750, stock: 0, unavailableSizes: [], img: 'https://i.postimg.cc/Yhgy8YGs/IMG-20260314-WA0099.jpg' },
  { id: 'p2', name: 'Black Women', price: 550, oldPrice: 750, stock: 0, unavailableSizes: [], img: 'https://i.postimg.cc/KKcqZW9V/IMG-20260314-WA0103.jpg' },
  { id: 'p3', name: 'White Men', price: 550, oldPrice: 750, stock: 0, unavailableSizes: [], img: 'https://i.postimg.cc/LsKW5CGK/IMG-20260314-WA0100.jpg' },
  { id: 'p4', name: 'White Women', price: 550, oldPrice: 750, stock: 0, unavailableSizes: [], img: 'https://i.postimg.cc/MHKNxnNG/IMG-20260314-WA0104.jpg' },
  { id: 'p5', name: 'Gray Men', price: 550, oldPrice: 750, stock: 0, unavailableSizes: [], img: 'https://i.postimg.cc/VvVG8Djy/IMG-20260314-WA0101.jpg' },
  { id: 'p6', name: 'Gray Women', price: 550, oldPrice: 750, stock: 0, unavailableSizes: [], img: 'https://i.postimg.cc/YLLD5mXS/IMG-20260314-WA0105.jpg' },
];

// ═══════════════════════════════════════════════════
// ELMURRSTORE — PREMIUM INTRO
// ═══════════════════════════════════════════════════
function IntroOverlay({ onDone }) {
  const canvasRef = React.useRef(null);
  const rafRef    = React.useRef(null);
  const calledRef = React.useRef(false);
  const cbRef     = React.useRef(onDone);
  cbRef.current   = onDone;

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
    const W = canvas.width;
    const H = canvas.height;

    // ── PHASE TIMINGS (ms) ──────────────────────────
    // 0–1400  : خطوط بتيجي من الحواف وبتتقاطع
    // 1400–2000: النص بيظهر clip reveal
    // 2000–3400: hold — كل حاجة واضحة
    // 3400–4200: fade out كل حاجة
    // 4200    : onDone

    // ── DIAGONAL LINES from edges ───────────────────
    // كل line عندها نقطة بداية على الحافة ونقطة نهاية
    // الخطوط بتتحرك زي scan lines مائلة بتمتلئ الشاشة

    const GOLD   = '#C9A96E';
    const WHITE  = '#ffffff';

    // خطوط أفقية + قطرية كبيرة بتيجي من الشمال والجنوب
    const bigLines = [];
    const count = 18;
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      // خطوط من شمال يسار لجنوب يمين
      bigLines.push({
        x1: -W * 0.3 + t * W * 1.6, y1: 0,
        x2: -W * 0.3 + t * W * 1.6 + H * 0.5, y2: H,
        isGold: i % 5 === 0,
        delay: i * 55,
        dur: 700 + Math.random() * 200,
        w: i % 5 === 0 ? 1.2 : 0.35,
        alpha: i % 5 === 0 ? 0.7 : 0.18,
      });
    }
    // خطوط من الاتجاه التاني
    const count2 = 12;
    for (let i = 0; i < count2; i++) {
      const t = i / (count2 - 1);
      bigLines.push({
        x1: W * 1.3 - t * W * 1.6, y1: 0,
        x2: W * 1.3 - t * W * 1.6 - H * 0.4, y2: H,
        isGold: i % 4 === 0,
        delay: 200 + i * 70,
        dur: 700 + Math.random() * 200,
        w: i % 4 === 0 ? 1.0 : 0.3,
        alpha: i % 4 === 0 ? 0.6 : 0.13,
      });
    }
    // خطوط أفقية رفيعة من اليسار لليمين
    const count3 = 10;
    for (let i = 0; i < count3; i++) {
      const y = H * (0.1 + (i / (count3 - 1)) * 0.8);
      bigLines.push({
        x1: 0, y1: y,
        x2: W, y2: y,
        isGold: i % 3 === 0,
        delay: 100 + i * 80,
        dur: 800,
        w: i % 3 === 0 ? 0.8 : 0.25,
        alpha: i % 3 === 0 ? 0.45 : 0.1,
      });
    }

    const easeOut3  = t => 1 - Math.pow(1 - t, 3);
    const easeInOut = t => t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t+2,3)/2;

    let startTs = null;

    function frame(ts) {
      if (!startTs) startTs = ts;
      const el = ts - startTs;

      // ── DONE ────────────────────────────────────────
      if (el > 4200) {
        ctx.clearRect(0,0,W,H);
        if (!calledRef.current) {
          calledRef.current = true;
          cbRef.current && cbRef.current();
        }
        return;
      }

      ctx.clearRect(0,0,W,H);

      // ── background ──────────────────────────────────
      ctx.fillStyle = '#000';
      ctx.fillRect(0,0,W,H);

      // ── gold vignette glow center ────────────────────
      const glowPhase = Math.min(el / 2000, 1);
      if (glowPhase > 0) {
        const grd = ctx.createRadialGradient(W/2, H/2, 0, W/2, H/2, W * 0.6);
        grd.addColorStop(0,   `rgba(201,169,110,${0.06 * glowPhase})`);
        grd.addColorStop(0.5, `rgba(201,169,110,${0.02 * glowPhase})`);
        grd.addColorStop(1,   'rgba(0,0,0,0)');
        ctx.fillStyle = grd;
        ctx.fillRect(0,0,W,H);
      }

      // ── lines fade-out multiplier ────────────────────
      let linesAlpha = 1;
      if (el > 3400) {
        linesAlpha = 1 - Math.min((el - 3400) / 800, 1);
      }

      // ── draw lines ──────────────────────────────────
      bigLines.forEach(line => {
        if (el < line.delay) return;
        const t   = Math.min((el - line.delay) / line.dur, 1);
        const p   = easeOut3(t);
        if (p <= 0) return;

        // line grows from start → end
        const cx = line.x1 + (line.x2 - line.x1) * p;
        const cy = line.y1 + (line.y2 - line.y1) * p;

        const alpha = line.alpha * linesAlpha;
        if (alpha <= 0) return;

        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.moveTo(line.x1, line.y1);
        ctx.lineTo(cx, cy);
        ctx.strokeStyle = line.isGold ? GOLD : WHITE;
        ctx.lineWidth   = line.w;
        ctx.lineCap     = 'round';
        ctx.stroke();

        // bright moving tip
        if (p < 0.98 && p > 0.1) {
          const tipSize = line.isGold ? 6 : 3;
          const tg = ctx.createRadialGradient(cx, cy, 0, cx, cy, tipSize);
          tg.addColorStop(0, line.isGold ? `rgba(255,220,140,${alpha * 1.4})` : `rgba(255,255,255,${alpha * 1.2})`);
          tg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle   = tg;
          ctx.globalAlpha = 1;
          ctx.beginPath();
          ctx.arc(cx, cy, tipSize, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      ctx.globalAlpha = 1;

      // ── TEXT ─────────────────────────────────────────
      if (el > 1400) {
        const tp    = Math.min((el - 1400) / 500, 1);
        const eased = easeInOut(tp);

        let tAlpha = eased;
        if (el > 3400) {
          tAlpha = eased * (1 - Math.min((el - 3400) / 700, 1));
        }
        if (tAlpha <= 0) { rafRef.current = requestAnimationFrame(frame); return; }

        ctx.save();
        // clip reveal من اليسار
        ctx.beginPath();
        ctx.rect(0, 0, W * eased, H);
        ctx.clip();
        ctx.globalAlpha = tAlpha;

        // ── ELMURR (أبيض) ────────────────────────────
        const fs = Math.min(W * 0.1, 100);
        ctx.font         = `900 ${fs}px 'Helvetica Neue', Helvetica, Arial, sans-serif`;
        ctx.textBaseline = 'middle';
        ctx.textAlign    = 'center';
        const textY = H / 2 - fs * 0.55;

        // white glow
        ctx.shadowColor = 'rgba(255,255,255,0.15)';
        ctx.shadowBlur  = 40;
        ctx.fillStyle   = '#fff';
        ctx.fillText('ELMURRSTORE', W / 2, textY);

        // ── STORE part in gold ───────────────────────
        const fullW   = ctx.measureText('ELMURRSTORE').width;
        const elmurrW = ctx.measureText('ELMURR').width;
        const startX  = W / 2 - fullW / 2 + elmurrW;
        ctx.shadowColor = `rgba(201,169,110,0.6)`;
        ctx.shadowBlur  = 30;
        ctx.fillStyle   = GOLD;
        ctx.textAlign   = 'left';
        ctx.fillText('STORE', startX, textY);
        ctx.textAlign   = 'center';
        ctx.shadowBlur  = 0;

        // ── thin gold horizontal rule ────────────────
        const ruleW = Math.min(W * 0.25, 280) * eased;
        const ruleY = textY + fs * 0.68;
        const rg = ctx.createLinearGradient(W/2 - ruleW/2, 0, W/2 + ruleW/2, 0);
        rg.addColorStop(0,   'rgba(201,169,110,0)');
        rg.addColorStop(0.3, 'rgba(201,169,110,0.9)');
        rg.addColorStop(0.7, 'rgba(201,169,110,0.9)');
        rg.addColorStop(1,   'rgba(201,169,110,0)');
        ctx.strokeStyle = rg;
        ctx.lineWidth   = 0.8;
        ctx.globalAlpha = tAlpha * 0.85;
        ctx.shadowColor = 'rgba(201,169,110,0.5)';
        ctx.shadowBlur  = 8;
        ctx.beginPath();
        ctx.moveTo(W/2 - ruleW/2, ruleY);
        ctx.lineTo(W/2 + ruleW/2, ruleY);
        ctx.stroke();
        ctx.shadowBlur = 0;

        // ── tagline ──────────────────────────────────
        const tagP = Math.min((el - 1700) / 400, 1);
        if (tagP > 0) {
          const fs2 = Math.min(W * 0.016, 14);
          ctx.font        = `300 ${fs2}px 'Helvetica Neue', Helvetica, Arial, sans-serif`;
          ctx.fillStyle   = 'rgba(201,169,110,0.7)';
          ctx.globalAlpha = tAlpha * easeInOut(Math.max(tagP,0));
          ctx.textAlign   = 'center';
          ctx.fillText('YOUR STYLE  ·  OUR PASSION', W / 2, textY + fs * 1.05);
        }

        ctx.restore();
      }

      // ── final black fade ─────────────────────────────
      if (el > 3800) {
        const fa = Math.min((el - 3800) / 400, 1);
        ctx.globalAlpha = fa;
        ctx.fillStyle   = '#000';
        ctx.fillRect(0,0,W,H);
        ctx.globalAlpha = 1;
      }

      rafRef.current = requestAnimationFrame(frame);
    }

    rafRef.current = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  return (
    <div style={{ position:'fixed', inset:0, zIndex:99999, background:'#000' }}>
      <canvas ref={canvasRef} style={{ display:'block', width:'100%', height:'100%' }} />
    </div>
  );
}
// ═══════════════════════════════════════════════════

export default function App() {
  const USE_LOCAL_DATA = false; 

  const [showIntro, setShowIntro] = useState(true);
  const [tshirts, setTshirts] = useState(T_SHIRTS);
  const [pants, setPants] = useState(PANTS);
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem('elmurr_cart_v2');
      return saved ? JSON.parse(saved) : [];
    } catch (e) { return []; }
  });
  
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [adminUser, setAdminUser] = useState('');
  const [adminPass, setAdminPass] = useState('');
  const [adminError, setAdminError] = useState('');
  
  const [showOTPField, setShowOTPField] = useState(false);
  const [generatedOTP, setGeneratedOTP] = useState('');
  const [userOTPInput, setUserOTPInput] = useState('');

  const [adminAddCat, setAdminAddCat] = useState('tshirts');
  const [newItem, setNewItem] = useState({ name: '', price: '', oldPrice: '', flat: '', model: '', img: '', stock: '' });

  const [orderStatus, setOrderStatus] = useState('idle');
  const [selectedGov, setSelectedGov] = useState('');
  
  const [nameError, setNameError] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [govError, setGovError] = useState('');
  const [addressError, setAddressError] = useState('');

  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [promoInput, setPromoInput] = useState('');
  const [isPromoValid, setIsPromoValid] = useState(false);
  const [removedFromCart, setRemovedFromCart] = useState([]); // تنبيه العناصر المحذوفة من الكارت

  const [timeLeft, setTimeLeft] = useState(6 * 86400 + 23 * 3600 + 51 * 60 + 56);
  useEffect(() => {
    const timer = setInterval(() => setTimeLeft(p => p > 0 ? p - 1 : 0), 1000);
    return () => clearInterval(timer);
  }, []);

  const d = Math.floor(timeLeft / 86400);
  const h = Math.floor((timeLeft % 86400) / 3600);
  const m = Math.floor((timeLeft % 3600) / 60);
  const s = timeLeft % 60;

  useEffect(() => {
    if (!db || USE_LOCAL_DATA) return;

    const unsubT = onSnapshot(collection(db, "tshirts"), (snap) => {
      const list = snap.docs.map(doc => ({ 
        id: doc.id, 
        ...doc.data(),
        unavailableSizes: doc.data().unavailableSizes || []
      }));
      if (list.length > 0) {
        setTshirts(list);
        // إزالة أي عنصر في الكارت مقاسه اتلغى
        setCart(prev => {
          const toRemove = prev.filter(cartItem => {
            const product = list.find(p => p.id === cartItem.id);
            return product && (product.unavailableSizes || []).includes(cartItem.size);
          });
          if (toRemove.length > 0) {
            setRemovedFromCart(toRemove.map(i => `${i.name} (${i.size})`));
            setTimeout(() => setRemovedFromCart([]), 5000);
            return prev.filter(cartItem => {
              const product = list.find(p => p.id === cartItem.id);
              return !product || !(product.unavailableSizes || []).includes(cartItem.size);
            });
          }
          return prev;
        });
      }
    });
    const unsubP = onSnapshot(collection(db, "pants"), (snap) => {
      const list = snap.docs.map(doc => ({ 
        id: doc.id, 
        ...doc.data(),
        unavailableSizes: doc.data().unavailableSizes || []
      }));
      if (list.length > 0) {
        setPants(list);
        setCart(prev => {
          const toRemove = prev.filter(cartItem => {
            const product = list.find(p => p.id === cartItem.id);
            return product && (product.unavailableSizes || []).includes(cartItem.size);
          });
          if (toRemove.length > 0) {
            setRemovedFromCart(toRemove.map(i => `${i.name} (${i.size})`));
            setTimeout(() => setRemovedFromCart([]), 5000);
            return prev.filter(cartItem => {
              const product = list.find(p => p.id === cartItem.id);
              return !product || !(product.unavailableSizes || []).includes(cartItem.size);
            });
          }
          return prev;
        });
      }
    });
    return () => { unsubT(); unsubP(); };
  }, []);

  useEffect(() => {
    localStorage.setItem('elmurr_cart_v2', JSON.stringify(cart));
  }, [cart]);

  const tInCart = cart.filter(i => i.id.startsWith('t'));
  const tQty = tInCart.reduce((s, i) => s + i.qty, 0);
  const tRawPrice = tInCart.reduce((s, i) => s + (i.price * i.qty), 0);
  
  const bundlesOf3 = Math.floor(tQty / 3);
  const remainder = tQty % 3;
  let tBundleSubtotal = bundlesOf3 * 1000;
  if (remainder === 2) tBundleSubtotal += 800;
  if (remainder === 1) tBundleSubtotal += 450;
  
  const bundleDiscountValue = tRawPrice - tBundleSubtotal;
  const pSubtotal = cart.filter(i => !i.id.startsWith('t')).reduce((s, i) => s + (i.price * i.qty), 0);
  const productsSubtotal = tBundleSubtotal + pSubtotal;
  const promoDiscountValue = isPromoValid ? productsSubtotal * 0.1 : 0;
  const deliveryFee = selectedGov === 'Assiut (أسيوط)' ? 20 : (selectedGov ? 90 : 0);
  const finalTotal = productsSubtotal - promoDiscountValue + deliveryFee;

  const totalPiecesInCart = cart.reduce((sum, item) => sum + item.qty, 0);

  const addToCart = (product, size, qty) => {
    const cartId = `${product.id}-${size}`;
    setCart(prev => {
      const existing = prev.find(item => item.cartId === cartId);
      if (existing) {
        return prev.map(item => item.cartId === cartId ? {...item, qty: item.qty + qty} : item);
      }
      return [...prev, { ...product, size, qty, cartId }];
    });
  };

  const updateCartQty = (cartId, delta) => {
    setCart(prev => prev.map(item => 
      item.cartId === cartId ? { ...item, qty: Math.max(1, item.qty + delta) } : item
    ));
  };

  const updateCartSize = (cartId, newSize) => {
    setCart(prev => {
      const itemToUpdate = prev.find(i => i.cartId === cartId);
      if (!itemToUpdate) return prev;
      const newCartId = `${itemToUpdate.id}-${newSize}`;
      const existing = prev.find(i => i.cartId === newCartId);
      if (existing && existing.cartId !== cartId) {
        return prev.filter(i => i.cartId !== cartId).map(i => 
          i.cartId === newCartId ? { ...i, qty: i.qty + itemToUpdate.qty } : i
        );
      }
      return prev.map(i => i.cartId === cartId ? { ...i, size: newSize, cartId: newCartId } : i);
    });
  };

  // --- Toggle unavailable size for a product (admin) ---
  const toggleUnavailableSize = async (cat, item, size) => {
    const current = item.unavailableSizes || [];
    const updated = current.includes(size)
      ? current.filter(s => s !== size)
      : [...current, size];
    
    // Optimistic UI update
    if (cat === 'tshirts') {
      setTshirts(prev => prev.map(t => t.id === item.id ? { ...t, unavailableSizes: updated } : t));
    } else {
      setPants(prev => prev.map(p => p.id === item.id ? { ...p, unavailableSizes: updated } : p));
    }

    if (db) {
      await updateDoc(doc(db, cat, item.id), { unavailableSizes: updated });
    }
  };

  const sendTelegramOTP = async (otp) => {
    const botToken = "8562566605:AAE7o5DNe8bFuT6FckdHEuNtd6HIThvDBHs"; 
    const chatId = "6290704600";
    const message = `🔐 ELMURR STORE ADMIN\n\nكود التحقق الخاص بك هو: ${otp}\nبرجاء إدخاله للمتابعة إلى لوحة التحكم.`;
    try {
      await fetch(`https://api.telegram.org/bot${botToken}/sendMessage?chat_id=${chatId}&text=${encodeURIComponent(message)}`);
    } catch (e) {
      setAdminError("خطأ في إرسال الكود. تأكد من الإنترنت.");
    }
  };

  const handleAdminLogin = (e) => {
    e.preventDefault();
    if(adminUser === 'basemdev80' && adminPass === 'BASEMDEV9090') {
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      setGeneratedOTP(otp);
      sendTelegramOTP(otp);
      setShowOTPField(true);
      setAdminError('');
    } else {
      setAdminError('  البيانات غلط يمعلم صحصح كدا اله');
    }
  };

  const handleVerifyOTP = (e) => {
    e.preventDefault();
    if (userOTPInput === generatedOTP) {
      setIsAdminLoggedIn(true);
      setAdminError('');
    } else {
      setAdminError('انت بتضحك عليا يشق مديني كود غلط و عاوزني افتح؟');
    }
  };

  const handleAddItem = async (e) => {
    e.preventDefault();
    if (!db) return;
    const id = (adminAddCat === 'tshirts' ? 't' : 'p') + Date.now();
    const data = { 
      id, name: newItem.name, price: Number(newItem.price), oldPrice: Number(newItem.oldPrice), 
      stock: Number(newItem.stock), unavailableSizes: [],
      ...(adminAddCat === 'tshirts' ? { flat: newItem.flat, model: newItem.model } : { img: newItem.img }) 
    };
    await setDoc(doc(db, adminAddCat, id), data);
    setNewItem({ name: '', price: '', oldPrice: '', flat: '', model: '', img: '', stock: '' });
  };

  const updateStock = async (cat, id, val) => {
    if (db) await updateDoc(doc(db, cat, id), { stock: Number(val) });
  };

  const deleteItem = async (cat, id) => {
    if (db && window.confirm("Delete this product?")) await deleteDoc(doc(db, cat, id));
  };

  const handleOrder = async (e) => {
    e.preventDefault();
    setNameError(''); setPhoneError(''); setGovError(''); setAddressError('');
    const fd = new FormData(e.target);
    const name = fd.get("Full_Name") || "";
    const phone = fd.get("Phone") || "";
    const address = fd.get("Address") || "";
    let hasError = false;
    if (name.trim().split(/\s+/).length < 4) { setNameError('الرجاء إدخال الاسم رباعي.'); hasError = true; }
    if (!/^\d{11}$/.test(phone.trim())) { setPhoneError('11 رقم مطلوب.'); hasError = true; }
    if (!selectedGov) { setGovError('اختر المحافظة.'); hasError = true; }
    if (address.trim().length < 10) { setAddressError('العنوان بالتفصيل مطلوب.'); hasError = true; }
    if (hasError) return;

    setOrderStatus('loading');
    try {
      // 1. Optimistic local stock decrement — يتحدث الـ UI فوراً
      const cartSnapshot = [...cart];
      setTshirts(prev => prev.map(t => {
        const cartItem = cartSnapshot.find(c => c.id === t.id);
        if (!cartItem) return t;
        return { ...t, stock: Math.max(0, (t.stock || 0) - cartItem.qty) };
      }));
      setPants(prev => prev.map(p => {
        const cartItem = cartSnapshot.find(c => c.id === p.id);
        if (!cartItem) return p;
        return { ...p, stock: Math.max(0, (p.stock || 0) - cartItem.qty) };
      }));

      // 2. Firebase batch update
      if (db) {
        const batch = writeBatch(db);
        cartSnapshot.forEach(item => {
          const type = item.id.startsWith('t') ? "tshirts" : "pants";
          const current = [...tshirts, ...pants].find(i => i.id === item.id);
          if(current) {
             batch.update(doc(db, type, item.id), { stock: Math.max(0, (current.stock || 0) - item.qty) });
          }
        });
        await batch.commit();
      }

      fd.append("access_key", "c9e32978-2d34-476b-8d0f-7cb46f10e08a");
      fd.append("Detailed_Receipt", `
        Items: ${cartSnapshot.map(i => `${i.name} (${i.size} x${i.qty})`).join(', ')}
        Payment: ${paymentMethod}
        Savings: -${bundleDiscountValue + promoDiscountValue} EGP
        Total Paid: ${finalTotal.toFixed(0)} EGP
      `);
      await fetch("https://api.web3forms.com/submit", { method: "POST", body: fd });
      setOrderStatus('success'); setCart([]);
    } catch { setOrderStatus('idle'); }
  };

  const checkPromo = (val) => {
    if (['basem10', 'elmurr10'].includes(val.toLowerCase().trim())) setIsPromoValid(true);
    else setIsPromoValid(false);
  };

  return (
    <div className="bg-[#0A0A0A] text-white min-h-screen font-sans overflow-x-hidden selection:bg-[#C9A96E] selection:text-black">
      {showIntro && <IntroOverlay onDone={() => setShowIntro(false)} />}
      <style>{`
        .chic-input { background: rgba(255, 255, 255, 0.02); border: 1px solid rgba(255, 255, 255, 0.08); transition: 0.3s; }
        .chic-input:focus { border-color: #C9A96E; outline:none; }
        .btn-glitch:hover { background: #fff; color: #000; animation: glitch 0.3s infinite; }
        @keyframes glitch { 0%,100%{transform:skew(0)} 50%{transform:skew(2deg)} }
        
        @keyframes slamImpact {
          0% { transform: translateZ(1500px) scale(15) rotateX(80deg) rotateY(30deg); opacity: 0; filter: blur(40px); }
          65% { transform: translateZ(0) scale(1.2) rotateX(0deg) rotate(-15deg); opacity: 1; filter: blur(0); }
          100% { transform: scale(1) rotate(-12deg); opacity: 1; }
        }
        .animate-slam { animation: slamImpact 0.8s cubic-bezier(0.19, 1, 0.22, 1) forwards; transform-style: preserve-3d; }
        
        @keyframes dustCloud { 0% { transform: scale(0); opacity: 1; } 100% { transform: scale(3) translate(var(--dx), var(--dy)); opacity: 0; } }
        .dust { position: absolute; width: 6px; height: 6px; background: #C9A96E; border-radius: 50%; animation: dustCloud 0.8s 0.4s forwards; }
        
        .shake-impact { animation: shakeMe 0.4s 0.4s ease-out; }
        @keyframes shakeMe { 0%,100%{transform:none} 20%{transform:translate(-10px,10px)} 40%{transform:translate(10px,-10px)} }

        .text-pulse-street { animation: pulseS 2s infinite alternate; }
        @keyframes pulseS { 0% { color: #FFF; -webkit-text-stroke: 0px #C9A96E; } 100% { color: transparent; -webkit-text-stroke: 1.5px #C9A96E; } }
        .text-pulse-look { animation: pulseL 2s infinite alternate; }
        @keyframes pulseL { 0% { color: transparent; -webkit-text-stroke: 1.5px #C9A96E; } 100% { color: #FFF; -webkit-text-stroke: 0px #C9A96E; } }

        .animated-gold-border { 
            background: linear-gradient(270deg, #000, #C9A96E, #000, #C9A96E); 
            background-size: 300% 300%; animation: gShift 4s infinite; padding: 2px; border-radius: 4px; 
        }
        @keyframes gShift { 0%{background-position:0% 50%} 50%{background-position:100% 50%} 100%{background-position:0% 50%} }

        .total-glow { text-shadow: 0 0 30px rgba(255, 255, 255, 0.4); }
        .receipt-divider { border-bottom: 1px dashed rgba(201, 169, 110, 0.2); }
        .success-morph { background: #FFF !important; color: #000 !important; animation: morph 0.6s; }
        @keyframes morph { 0%,100%{transform:scale(1)} 50%{transform:scale(0.9)} }
        .floating-bag { position: absolute; left: 50%; top: 50%; animation: bagFly 1s forwards; }
        @keyframes bagFly { 0%{transform:translate(-50%,-50%); opacity:1} 100%{transform:translate(-50%,-100px); opacity:0} }
        .bg-sketch { -webkit-text-stroke: 2px rgba(201, 169, 110, 0.05); color: transparent; }
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #C9A96E; border-radius: 10px; }

        /* Removed from cart toast */
        .cart-removed-toast {
          animation: toastSlideIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        }
        @keyframes toastSlideIn {
          0% { transform: translateY(100px) scale(0.9); opacity: 0; }
          100% { transform: translateY(0) scale(1); opacity: 1; }
        }
        .cart-removed-exit {
          animation: toastSlideOut 0.3s ease-in forwards;
        }
        @keyframes toastSlideOut {
          0% { transform: translateY(0); opacity: 1; }
          100% { transform: translateY(20px); opacity: 0; }
        }
        @keyframes shrink {
          0% { width: 100%; }
          100% { width: 0%; }
        }

        /* Low stock warning */
        .low-stock-badge {
          animation: stockPulse 1.5s ease-in-out infinite;
        }
        @keyframes stockPulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.7; transform: scale(1.03); }
        }
        .low-stock-flash {
          animation: stockFlash 2s ease-in-out infinite;
        }
        @keyframes stockFlash {
          0%, 100% { box-shadow: 0 0 0px rgba(239,68,68,0); }
          50% { box-shadow: 0 0 12px rgba(239,68,68,0.35); }
        }

        /* Size unavailable styles */
        .size-unavailable {
          position: relative;
          overflow: hidden;
          cursor: not-allowed !important;
          opacity: 0.45;
        }
        .size-unavailable::after {
          content: '';
          position: absolute;
          top: 50%;
          left: -10%;
          width: 120%;
          height: 2px;
          background: #ef4444;
          transform: rotate(-15deg);
          box-shadow: 0 0 8px rgba(239, 68, 68, 0.8);
          pointer-events: none;
        }
        .size-unavailable-shake {
          animation: sizeShake 0.35s ease-out;
        }
        @keyframes sizeShake {
          0%,100% { transform: translateX(0); }
          20% { transform: translateX(-5px); }
          40% { transform: translateX(5px); }
          60% { transform: translateX(-3px); }
          80% { transform: translateX(3px); }
        }
        .unavailable-tooltip {
          animation: tooltipPop 0.25s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        }
        @keyframes tooltipPop {
          0% { transform: translateY(8px) scale(0.9); opacity: 0; }
          100% { transform: translateY(0) scale(1); opacity: 1; }
        }

        /* Admin size toggle button */
        .admin-size-btn {
          position: relative;
          transition: all 0.2s;
          cursor: pointer;
          overflow: hidden;
        }
        .admin-size-btn.is-blocked {
          background: rgba(239,68,68,0.1);
          border-color: rgba(239,68,68,0.4);
          color: rgba(239,68,68,0.7);
        }
        .admin-size-btn.is-blocked::after {
          content: '';
          position: absolute;
          top: 50%; left: -5%;
          width: 110%; height: 1.5px;
          background: #ef4444;
          transform: rotate(-15deg);
          box-shadow: 0 0 6px rgba(239,68,68,0.6);
        }
        .admin-size-btn.is-available {
          background: rgba(201,169,110,0.1);
          border-color: rgba(201,169,110,0.3);
          color: #C9A96E;
        }
        .admin-size-pulse {
          animation: adminSizePulse 0.3s ease-out;
        }
        @keyframes adminSizePulse {
          0% { transform: scale(1); }
          50% { transform: scale(0.88); }
          100% { transform: scale(1); }
        }
      `}</style>

      {/* Admin Panel */}
      {showAdminLogin && (
        <div className="fixed inset-0 z-[1100] bg-black/98 flex items-center justify-center p-4 overflow-y-auto backdrop-blur-xl">
          <div className="bg-[#0a0a0a] border border-[#C9A96E]/20 w-full max-w-7xl relative rounded-lg shadow-[0_0_100px_rgba(201,169,110,0.1)] overflow-hidden">
            <div className="border-b border-white/5 p-6 flex justify-between items-center bg-black/50">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-[#C9A96E]/10 rounded-lg text-[#C9A96E]"><LayoutDashboard size={24}/></div>
                <div>
                  <h2 className="text-xl font-black tracking-tighter uppercase">Store Command Center</h2>
                  <p className="text-[10px] text-white/40 uppercase tracking-widest">Management & Real-time Analytics</p>
                </div>
              </div>
              <button onClick={() => { setShowAdminLogin(false); setShowOTPField(false); }} className="p-2 hover:bg-red-500/10 hover:text-red-500 transition-all rounded-full text-white/40"><X size={24}/></button>
            </div>
            
            {!isAdminLoggedIn ? (
              <>
                {!showOTPField ? (
                  <form onSubmit={handleAdminLogin} className="max-w-md mx-auto space-y-8 py-32 px-6">
                    <div className="text-center space-y-4">
                      <div className="w-20 h-20 bg-[#C9A96E]/5 border border-[#C9A96E]/20 rounded-2xl flex items-center justify-center mx-auto mb-6"><ShieldCheck size={40} className="text-[#C9A96E]" /></div>
                      <h2 className="text-2xl font-black uppercase tracking-widest">System Authentication</h2>
                    </div>
                    <div className="space-y-4">
                      <input type="text" placeholder="Admin Username" value={adminUser} onChange={e=>setAdminUser(e.target.value)} className="chic-input w-full p-5 rounded-xl text-center text-white" />
                      <input type="password" placeholder="Access Password" value={adminPass} onChange={e=>setAdminPass(e.target.value)} className="chic-input w-full p-5 rounded-xl text-center text-white" />
                      {adminError && <p className="text-red-500 text-center font-bold text-sm">{adminError}</p>}
                    </div>
                    <button type="submit" className="btn-glitch w-full bg-[#C9A96E] text-black py-5 rounded-xl font-black uppercase tracking-widest shadow-[0_10px_30px_rgba(201,169,110,0.2)]">Login & Send OTP</button>
                  </form>
                ) : (
                  <form onSubmit={handleVerifyOTP} className="max-w-md mx-auto space-y-8 py-32 px-6">
                    <div className="text-center space-y-4">
                      <div className="w-20 h-20 bg-[#C9A96E]/5 border border-[#C9A96E]/20 rounded-2xl flex items-center justify-center mx-auto mb-6"><Lock size={40} className="text-[#C9A96E]" /></div>
                      <h2 className="text-2xl font-black uppercase tracking-widest text-[#C9A96E]">Verification Code</h2>
                      <p className="text-white/40 text-[10px] uppercase tracking-widest">Check your Telegram for the 6-digit code</p>
                    </div>
                    <div className="space-y-4">
                      <input type="text" maxLength="6" placeholder="------" value={userOTPInput} onChange={e=>setUserOTPInput(e.target.value)} className="chic-input w-full p-5 rounded-xl text-center text-4xl font-black tracking-[10px] text-white" />
                      {adminError && <p className="text-red-500 text-center font-bold text-sm">{adminError}</p>}
                    </div>
                    <button type="submit" className="btn-glitch w-full bg-[#C9A96E] text-black py-5 rounded-xl font-black uppercase tracking-widest">Verify & Enter Dashboard</button>
                    <button type="button" onClick={() => setShowOTPField(false)} className="w-full text-white/20 text-[10px] font-black uppercase hover:text-white transition-colors">Back to Login</button>
                  </form>
                )}
              </>
            ) : (
              <div className="p-8 space-y-10">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-1 bg-gradient-to-br from-[#C9A96E]/10 to-transparent border border-[#C9A96E]/20 p-8 rounded-2xl relative overflow-hidden group">
                    <div className="relative z-10">
                      <h3 className="text-[#C9A96E] font-black text-xs uppercase tracking-[0.3em] mb-2">Monthly Revenue</h3>
                      <div className="flex items-baseline gap-2"><span className="text-5xl font-black tracking-tighter">0</span><span className="text-xs text-[#C9A96E] uppercase font-bold">EGP</span></div>
                    </div>
                  </div>
                  <div className="lg:col-span-2 bg-white/5 border border-white/10 p-8 rounded-2xl">
                    <div className="flex justify-between items-center mb-8"><h3 className="text-xs font-black uppercase tracking-[0.3em] text-white/60">Sales Performance Breakdown</h3></div>
                    <div className="grid grid-cols-2 gap-8">
                      <div className="space-y-4">
                        <div className="flex items-center gap-3 text-[#C9A96E]"><ShoppingBag size={18}/><span className="text-[11px] font-black uppercase">T-Shirts</span></div>
                        <div className="max-h-[150px] overflow-y-auto custom-scrollbar">{tshirts.map(t => <div key={t.id} className="flex justify-between text-[10px] py-2 border-b border-white/5"><span className="text-white/60 uppercase">{t.name}</span><span>0 pcs</span></div>)}</div>
                      </div>
                      <div className="space-y-4">
                        <div className="flex items-center gap-3 text-white/60"><PlusCircle size={18}/><span className="text-[11px] font-black uppercase">Pants</span></div>
                        <div className="max-h-[150px] overflow-y-auto custom-scrollbar">{pants.map(p => <div key={p.id} className="flex justify-between text-[10px] py-2 border-b border-white/5"><span className="text-white/40 uppercase">{p.name}</span><span>0 pcs</span></div>)}</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 pt-6 border-t border-white/5">
                  <div className="lg:col-span-1 bg-white/5 p-8 rounded-2xl border border-white/10 space-y-6">
                    <div className="flex justify-between items-center">
                      <h3 className="text-xs font-black uppercase text-[#C9A96E] tracking-widest">Inventory Control</h3>
                      <button onClick={() => setShowAdminLogin(false)} className="text-white/20 hover:text-red-500 transition-colors"><X size={18}/></button>
                    </div>
                    <div className="flex gap-2 p-1 bg-black rounded-lg border border-white/5">
                       <button onClick={()=>setAdminAddCat('tshirts')} className={`flex-1 py-3 text-[9px] font-black rounded-md ${adminAddCat==='tshirts'?'bg-[#C9A96E] text-black shadow-lg':'text-white/40'}`}>T-SHIRTS</button>
                       <button onClick={()=>setAdminAddCat('pants')} className={`flex-1 py-3 text-[9px] font-black rounded-md ${adminAddCat==='pants'?'bg-[#C9A96E] text-black shadow-lg':'text-white/40'}`}>PANTS</button>
                    </div>
                    <div className="space-y-4">
                      <input placeholder="Name" value={newItem.name} onChange={e=>setNewItem({...newItem, name:e.target.value})} className="chic-input w-full p-4 text-[10px] uppercase font-bold rounded-xl" />
                      <div className="flex gap-3"><input placeholder="Price" value={newItem.price} onChange={e=>setNewItem({...newItem, price:e.target.value})} className="chic-input w-full p-4 text-[10px] rounded-xl"/><input placeholder="Old" value={newItem.oldPrice} onChange={e=>setNewItem({...newItem, oldPrice:e.target.value})} className="chic-input w-full p-4 text-[10px] rounded-xl"/></div>
                      <input placeholder="Stock" value={newItem.stock} onChange={e=>setNewItem({...newItem, stock:e.target.value})} className="chic-input w-full p-4 text-[10px] border-[#C9A96E]/20 rounded-xl" />
                      {adminAddCat === 'tshirts' ? (
                        <><input placeholder="Flat URL" value={newItem.flat} onChange={e=>setNewItem({...newItem, flat:e.target.value})} className="chic-input w-full p-4 text-[9px] rounded-xl"/><input placeholder="Model URL" value={newItem.model} onChange={e=>setNewItem({...newItem, model:e.target.value})} className="chic-input w-full p-4 text-[9px] rounded-xl"/></>
                      ) : (
                        <input placeholder="Img URL" value={newItem.img} onChange={e=>setNewItem({...newItem, img:e.target.value})} className="chic-input w-full p-4 text-[9px] rounded-xl"/>
                      )}
                      <button onClick={handleAddItem} className="w-full bg-white text-black py-4 rounded-xl font-black text-[10px] uppercase tracking-widest">Confirm & Add</button>
                    </div>
                  </div>

                  {/* Product Grid with Size Control */}
                  <div className="lg:col-span-3 grid grid-cols-2 md:grid-cols-3 gap-4 max-h-[600px] overflow-y-auto pr-4 custom-scrollbar">
                    {tshirts.map(i => (
                      <AdminRow 
                        key={i.id} item={i} cat="tshirts" 
                        update={updateStock} del={deleteItem} 
                        onToggleSize={toggleUnavailableSize}
                      />
                    ))}
                    {pants.map(i => (
                      <AdminRow 
                        key={i.id} item={i} cat="pants" 
                        update={updateStock} del={deleteItem}
                        onToggleSize={toggleUnavailableSize}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Nav */}
      <nav className="fixed top-0 w-full z-[900] bg-black/80 backdrop-blur-md border-b border-[#C9A96E]/20 px-6 py-4 flex justify-between items-center text-white">
        <div className="flex items-center gap-3"><img src="https://i.postimg.cc/zvyCGbN4/IMG-20260318-WA0005.jpg" className="w-10 h-10 rounded-full border border-[#C9A96E]" alt="Logo" /><span className="font-black text-xl tracking-tighter uppercase font-bold text-center">ELMURR<span className="text-[#C9A96E]">STORE</span></span></div>
        <div className="flex items-center gap-6">
          <div className="relative cursor-pointer hover:text-[#C9A96E] transition-all" onClick={()=>setIsCartOpen(true)}>
            <ShoppingCart size={24} />
            {totalPiecesInCart > 0 && <span className="absolute -top-2 -right-2 bg-[#C9A96E] text-black text-[10px] font-black px-1.5 rounded-full shadow-[0_0_10px_gold] animate-pulse">{totalPiecesInCart}</span>}
          </div>
          <Menu className="cursor-pointer hover:text-[#C9A96E]" onClick={()=>setIsMenuOpen(true)} />
        </div>
      </nav>

   {/* Hero */}
<section id="home" className="h-screen flex items-start justify-center relative overflow-hidden bg-black">
  <img 
    src="https://i.postimg.cc/B6xvgqBR/Screenshot-20260502-220426-Google.jpg" 
    className="absolute inset-0 w-full h-full object-cover object-center opacity-95" 
    alt="Elmurr Store Hero" 
  />
  <div className="absolute inset-0 bg-black/45"></div>
  <h1 className="relative z-10 mt-[44vh] text-4xl md:text-7xl font-black uppercase text-center leading-tight tracking-tighter text-white">
    Wear the <br/> 
    <span className="text-pulse-street inline-block">STREET</span> <br/> 
    Own the <br/> 
    <span className="text-pulse-look inline-block">LOOK</span>
  </h1>
</section>

      {/* Promo Grid Banner */}
      <section className="py-12 px-6 bg-[#0A0A0A]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="relative group overflow-hidden aspect-[16/10] md:h-[500px] border border-white/5 rounded-sm bg-black">
            <img src="https://i.postimg.cc/Wb4B6jKB/Screenshot-20260426-051008-Whats-App.jpg" className="w-full h-full object-contain transition-transform duration-700 group-hover:scale-105 opacity-80" alt="" />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />
            <div className="absolute bottom-8 left-8 text-left"><h3 className="text-2xl md:text-4xl font-black uppercase tracking-tighter mb-2">Midnight Black</h3><button onClick={() => document.getElementById('collection').scrollIntoView({ behavior: 'smooth' })} className="text-[10px] font-black text-[#C9A96E] flex items-center gap-2 uppercase tracking-[0.2em]">Explore T-Shirts <Plus size={14}/></button></div>
          </div>
          <div className="relative group overflow-hidden aspect-[16/10] md:h-[500px] border border-white/5 rounded-sm bg-black">
            <img src="https://i.postimg.cc/k5836cZD/Screenshot-20260426-051117-Whats-App.jpg" className="w-full h-full object-contain transition-transform duration-700 group-hover:scale-105 opacity-80" alt="" />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />
            <div className="absolute bottom-8 left-8 text-left"><h3 className="text-2xl md:text-4xl font-black uppercase tracking-tighter mb-2">Stealth Pants</h3><button onClick={() => document.getElementById('collection').scrollIntoView({ behavior: 'smooth' })} className="text-[10px] font-black text-[#C9A96E] flex items-center gap-2 uppercase tracking-[0.2em]">Explore Sweatpants <Plus size={14}/></button></div>
          </div>
        </div>
      </section>

      {/* Inspiration Section */}
      <section className="relative py-32 flex items-center justify-center overflow-hidden bg-[#070707] border-b border-[#C9A96E]/5 text-white">
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden"><span className="bg-sketch text-[20vw] font-black uppercase whitespace-nowrap">ELMURR</span></div>
        <div className="relative z-10 text-center px-6 max-w-3xl flex flex-col items-center gap-6">
          <h2 className="text-4xl md:text-6xl font-black uppercase tracking-[0.2em] text-[#C9A96E] font-bold">ELMURR</h2>
          <p className="text-xl md:text-3xl font-light italic leading-relaxed text-white/80 font-bold">Step into anywhere… and let your style take over.</p>
          <div className="w-16 h-[2px] bg-[#C9A96E]/50 my-2" />
          <p className="text-xs md:text-sm text-white/60 tracking-[0.4em] uppercase font-bold">Upgrade your look. Start here.</p>
          <div className="mt-8 text-[#C9A96E] animate-bounce"><ChevronDown size={24} /></div>
        </div>
      </section>

      {/* Offers & Timer */}
      <section id="collection" className="py-24 px-6 max-w-7xl mx-auto text-center text-white">
        <div className="mb-24 bg-gradient-to-br from-black via-[#C9A96E]/5 to-black border border-[#C9A96E]/20 p-10 md:p-16 relative overflow-hidden rounded-[4px] shadow-2xl">
           <div className="flex items-center justify-center gap-2 mb-8 font-bold"><Flame className="text-[#C9A96E] animate-pulse" size={24}/><h3 className="text-3xl md:text-5xl font-black uppercase tracking-[0.4em]">LIMITED OFFER</h3></div>
           <div className="flex flex-col md:flex-row justify-center items-center gap-12 md:gap-24 mb-16 font-black">
             <div className="group text-center"><span className="block text-white/40 uppercase text-[10px] mb-3 uppercase">BUY 2 T-SHIRTS</span><div className="flex items-baseline gap-3 justify-center"><span className="text-4xl md:text-5xl tracking-tighter text-white font-bold">800<span className="text-sm ml-1 uppercase text-[#C9A96E]">egp</span></span><span className="text-sm line-through text-white/20">900</span></div></div>
             <div className="w-[1px] h-20 bg-[#C9A96E]/20 hidden md:block" />
             <div className="group text-center"><span className="block text-white/40 uppercase text-[10px] mb-3 uppercase">BUY 3 T-SHIRTS</span><div className="flex items-baseline gap-3 justify-center"><span className="text-4xl md:text-5xl text-[#C9A96E] tracking-tighter font-bold">1000<span className="text-sm ml-1 uppercase">egp</span></span><span className="text-sm line-through text-white/20">1350</span></div></div>
           </div>
           <div className="flex justify-center items-center gap-4 md:gap-8 mb-12 text-white font-bold">
             {[{v:d,l:'DAYS'},{v:h,l:'HOURS'},{v:m,l:'MINS'},{v:s,l:'SECS'}].map((unit, i) => (
               <React.Fragment key={unit.l}>
                 <div className="flex flex-col gap-3"><div className="bg-black/80 border border-[#C9A96E]/30 w-20 h-20 md:w-24 md:h-24 flex items-center justify-center rounded-[4px] shadow-2xl font-bold"><span className="text-3xl md:text-5xl font-black text-white">{String(unit.v).padStart(2,'0')}</span></div><span className="text-[10px] font-black uppercase tracking-[0.3em] text-[#C9A96E] opacity-70 uppercase">{unit.l}</span></div>
                 {i < 3 && <span className="text-2xl font-black text-[#C9A96E]/40 mb-10 hidden md:block">:</span>}
               </React.Fragment>
             ))}
           </div>
        </div>

        <h2 className="text-3xl uppercase tracking-widest text-left mb-12 border-l-4 border-[#C9A96E] pl-6 font-black italic font-bold">T-SHIRTS</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12 mb-32 text-left">
          {tshirts.map(p => <ProductCard key={p.id} product={p} onAdd={addToCart} />)}
        </div>
        <h2 className="text-3xl uppercase tracking-widest text-left mb-12 border-l-4 border-white/20 pl-6 text-white/40 font-black italic text-left uppercase">SWEATPANTS</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12 text-left">
          {pants.map(p => <ProductCard key={p.id} product={p} onAdd={addToCart} isPants />)}
        </div>
      </section>

      {/* Checkout Section */}
      <section id="order-section" className="py-24 bg-[#050505] text-white">
        <div className="max-w-6xl mx-auto px-6 font-bold">
          {orderStatus === 'success' ? (
             <div className="bg-[#0a0a0a] border-2 border-[#C9A96E] p-10 md:p-20 rounded-sm text-center space-y-10 animate-in zoom-in duration-500">
                <div className="w-24 h-24 bg-[#C9A96E]/10 rounded-full flex items-center justify-center mx-auto text-[#C9A96E]"><CheckCircle2 size={60}/></div>
                <div className="space-y-4">
                  <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tighter">تم استلام طلبك بنجاح</h2>
                  <p className="text-[#C9A96E] font-black text-xl">سوف يتم التواصل معك في خلال 24 ساعة.</p>
                </div>
                <div className="bg-white/5 border border-white/10 p-8 rounded-sm space-y-6">
                   <p className="text-sm font-bold opacity-60">في حالة التعديل أو الإلغاء الرجاء التواصل معنا عبر الواتساب</p>
                   <a href="https://wa.me/201035166289" target="_blank" className="bg-[#25D366] text-white px-10 py-4 rounded-full font-black flex items-center justify-center gap-3 mx-auto w-fit hover:scale-110 transition-transform"><MessageCircle size={24}/> تواصل معنا واتساب</a>
                </div>
                <button onClick={()=>setOrderStatus('idle')} className="text-[10px] font-black uppercase tracking-widest opacity-20 hover:opacity-100 transition-opacity">عودة للتسوق</button>
             </div>
          ) : (
            <>
              <div className="flex flex-col items-center mb-16 text-center text-white"><ShieldCheck size={40} className="text-[#C9A96E] mb-4 opacity-80" /><h2 className="text-3xl md:text-5xl font-black uppercase tracking-[0.2em] uppercase">Secure Checkout</h2><div className="h-1 w-20 bg-[#C9A96E] mt-6 rounded-full" /></div>
              <div className="animated-gold-border shadow-[0_0_80px_rgba(201,169,110,0.15)]">
                <form onSubmit={handleOrder} className="grid grid-cols-1 lg:grid-cols-2 gap-10 bg-[#0a0a0a] p-8 md:p-14 rounded-sm text-left font-bold">
                  <div className="space-y-8 text-white">
                    <div><h3 className="text-[10px] font-black uppercase text-white/40 mb-3 tracking-widest uppercase">Full Name (الاسم رباعي)</h3><input required name="Full_Name" className={`chic-input w-full p-5 text-white uppercase text-xs font-bold ${nameError?'border-red-500 bg-red-500/5':''}`} placeholder="ENTER FULL NAME"/>{nameError && <p className="text-red-500 text-[10px] mt-2 font-bold uppercase">{nameError}</p>}</div>
                    <div><h3 className="text-[10px] font-black uppercase text-white/40 mb-3 tracking-widest uppercase">Phone Number</h3><input required type="tel" name="Phone" className={`chic-input w-full p-5 text-white text-xs font-bold ${phoneError?'border-red-500 bg-red-500/5':''}`} placeholder="01XXXXXXXXX"/>{phoneError && <p className="text-red-500 text-[10px] mt-2 font-bold uppercase">{phoneError}</p>}</div>
                    <div><h3 className="text-[10px] font-black uppercase text-white/40 mb-3 tracking-widest uppercase">Detailed Address</h3><textarea required name="Address" className={`chic-input w-full p-5 text-white text-xs h-32 uppercase font-bold ${addressError?'border-red-500 bg-red-500/5':''}`} placeholder="CITY, AREA, BUILDING..."/>{addressError && <p className="text-red-500 text-[10px] mt-2 font-bold uppercase">{addressError}</p>}</div>
                    <div><h3 className="text-[10px] font-black uppercase text-[#C9A96E] mb-3 uppercase tracking-widest">Delivery Location</h3><select value={selectedGov} onChange={e=>{setSelectedGov(e.target.value); setGovError('');}} className={`chic-input w-full p-5 text-white text-[10px] font-black uppercase bg-black outline-none cursor-pointer ${govError?'border-red-500':''}`}><option value="" disabled>SELECT YOUR GOVERNORATE</option>{ALL_GOVERNORATES.map(gov => <option key={gov} value={gov} className="bg-black text-white">{gov}</option>)}</select>{govError && <p className="text-red-500 text-[10px] mt-2 font-bold uppercase">{govError}</p>}</div>
                    <div className="pt-6 border-t border-white/5">
                      <h3 className="text-[10px] font-black uppercase text-[#C9A96E] mb-4 tracking-widest">Payment Method / طريقة الدفع</h3>
                      <div className="grid grid-cols-2 gap-4">
                        <button type="button" onClick={() => setPaymentMethod('Cash')} className={`p-4 border text-[10px] font-black transition-all ${paymentMethod === 'Cash' ? 'bg-[#C9A96E] text-black border-[#C9A96E]' : 'border-white/10 bg-white/5'}`}>CASH ON DELIVERY</button>
                        <button type="button" onClick={() => setPaymentMethod('Instapay')} className={`p-4 border text-[10px] font-black transition-all ${paymentMethod === 'Instapay' ? 'bg-[#C9A96E] text-black border-[#C9A96E]' : 'border-white/10 bg-white/5'}`}>INSTAPAY</button>
                      </div>
                      {paymentMethod === 'Instapay' && (
                        <div className="mt-6 p-6 bg-[#C9A96E]/5 border border-[#C9A96E]/20 space-y-4">
                          <p className="text-[10px] text-white/60">Instapay Number: <span className="text-[#C9A96E] font-black">01050666241</span></p>
                          <input required name="Instapay_Transfer_From" className="chic-input w-full p-4 text-[10px] text-white" placeholder="رقم المحول منه"/>
                          <input required name="Instapay_Transaction_ID" className="chic-input w-full p-4 text-[10px] text-white" placeholder="رقم العملية"/>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="lg:border-l border-white/10 lg:pl-10 flex flex-col justify-between text-white font-bold">
                    <div className="space-y-10 text-right font-black">
                      <div className="text-left font-black"><h3 className="text-[10px] text-[#C9A96E] mb-3 tracking-widest uppercase">PROMO CODE</h3><input placeholder="ENTER CODE" value={promoInput} onChange={e=>{setPromoInput(e.target.value); checkPromo(e.target.value)}} className="chic-input w-full p-4 text-xs uppercase font-bold"/>{isPromoValid && <p className="text-[#C9A96E] text-[10px] font-black mt-2 bg-[#C9A96E]/10 p-2 inline-block uppercase">SUCCESS: -10% APPLIED</p>}</div>
                      <div className="bg-black/80 p-10 border border-[#C9A96E]/10 relative shadow-2xl rounded-sm">
                          <div className="space-y-6 relative z-10">
                            <div className="flex justify-between items-center receipt-divider pb-4 text-xs text-white/40 uppercase"><span>Products Subtotal</span><span>{tRawPrice + pSubtotal} EGP</span></div>
                            {bundleDiscountValue > 0 && (<div className="flex justify-between items-center receipt-divider pb-4 text-xs text-[#C9A96E] uppercase"><span className="flex items-center gap-2"><Flame size={12}/> Bundle Savings</span><span>-{bundleDiscountValue} EGP</span></div>)}
                            {isPromoValid && (<div className="flex justify-between items-center receipt-divider pb-4 text-xs text-green-500 uppercase"><span>Promo Discount</span><span>-{promoDiscountValue.toFixed(0)} EGP</span></div>)}
                            <div className="flex justify-between items-center receipt-divider pb-4 text-xs text-white/40 uppercase"><span>Shipping</span><span>{selectedGov ? `+${deliveryFee} EGP` : 'TBD'}</span></div>
                            <div className="pt-8 flex flex-col items-end">
                              <span className="text-[8px] font-black text-[#C9A96E] uppercase tracking-widest mb-1 opacity-50 uppercase text-right">Grand Total Balance</span>
                              <div className="flex items-baseline gap-3"><span className="text-6xl font-black total-glow tracking-tighter leading-none font-bold">{finalTotal.toFixed(0)}</span><span className="text-xs font-black text-[#C9A96E] uppercase tracking-widest uppercase">EGP</span></div>
                            </div>
                          </div>
                      </div>
                    </div>
                    <button type="submit" disabled={cart.length === 0 || orderStatus === 'loading'} className={`btn-glitch w-full bg-[#C9A96E] text-black py-8 font-black uppercase tracking-[0.5em] text-sm mt-10 shadow-2xl uppercase ${orderStatus === 'loading' ? 'opacity-50 cursor-wait' : ''}`}>
                       {orderStatus === 'loading' ? 'PROCESSING...' : 'PLACE ORDER'}
                    </button>
                  </div>
                </form>
              </div>
            </>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="py-20 border-t border-white/5 text-center relative text-white bg-black font-bold">
        <div className="font-black text-2xl uppercase mb-10 tracking-[0.2em]">ELMURR<span className="text-[#C9A96E]">STORE</span></div>
        <div className="flex justify-center items-center gap-10 mb-12 opacity-80">
          <a href="https://www.tiktok.com/@elmur.r?_r=1&_t=ZS-95qXHwweMaW" target="_blank" rel="noopener noreferrer" className="hover:text-[#C9A96E] transition-all"><TikTokIcon size={32}/></a>
          <a href="https://www.instagram.com/elmur.r?igsh=Ymt4bWd1MXU3cGNk" target="_blank" rel="noopener noreferrer" className="hover:text-[#C9A96E] transition-all"><InstagramIcon size={32}/></a>
          <a href="https://www.facebook.com/share/1CTBxrschw/" target="_blank" rel="noopener noreferrer" className="hover:text-[#C9A96E] transition-all"><FacebookIcon size={32}/></a>
        </div>
        <div className="mb-10 text-center font-bold uppercase text-[12px]">
          <a href="mailto:elmurr584@gmail.com" className="text-white/40 hover:text-[#C9A96E] transition-colors">elmurr584@gmail.com</a>
          <div className="w-64 md:w-96 h-[1px] bg-gradient-to-r from-transparent via-[#C9A96E]/80 to-transparent mx-auto mt-10 mb-8 shadow-[0_0_15px_rgba(201,169,110,0.4)]" />
          <div className="group cursor-default flex flex-col items-center">
            <p className="text-xs text-white/50 mb-2 uppercase tracking-[0.2em]">Developed and designed by</p>
            <span className="text-lg md:text-xl text-[#C9A96E] font-black block uppercase mb-4 tracking-widest drop-shadow-[0_0_10px_rgba(201,169,110,0.4)] group-hover:drop-shadow-[0_0_20px_rgba(201,169,110,0.8)] transition-all duration-500">Basem Essam-eldin</span>
            <a href="https://www.facebook.com/share/1BWWCc7Q8f/" target="_blank" rel="noopener noreferrer" className="text-[#C9A96E] hover:text-white transition-all transform hover:scale-125 inline-block mb-3"><FacebookIcon size={24} /></a>
            <a href="mailto:basemessam088@gmail.com" className="text-[10px] md:text-[11px] text-[#C9A96E]/60 hover:text-[#C9A96E] tracking-[0.1em] lowercase transition-colors font-medium">basemessam088@gmail.com</a>
          </div>
        </div>
        <button onClick={()=>setShowAdminLogin(true)} className="absolute bottom-6 left-6 p-4 text-white/5 hover:text-white/20 transition-colors z-10"><Lock size={16}/></button>
      </footer>

      {/* Sidebars */}
      {isMenuOpen && (
        <div className="fixed inset-0 z-[1000] bg-black/95 flex justify-end text-white font-black uppercase italic tracking-widest">
          <div className="h-full w-[80%] max-w-sm bg-[#0D0D0D] p-10 border-l border-[#C9A96E]/20">
            <X className="cursor-pointer mb-10 text-white" onClick={()=>setIsMenuOpen(false)} />
            <div className="flex flex-col gap-8">
              <a href="#home" onClick={()=>setIsMenuOpen(false)}>Home</a>
              <a href="#collection" onClick={()=>setIsMenuOpen(false)}>Collection</a>
              <a href="#order-section" onClick={()=>setIsMenuOpen(false)}>Order</a>
            </div>
          </div>
        </div>
      )}

      {/* Cart Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 z-[1000] bg-black/80 flex justify-end text-white animate-in fade-in duration-300">
          <div className="h-full w-full md:w-[500px] bg-[#0A0A0A] border-l border-[#C9A96E]/20 flex flex-col shadow-2xl relative">
            <div className="p-6 border-b border-white/5 flex justify-between items-center font-black">
              <h2 className="text-xl tracking-widest uppercase italic font-bold">Cart Receipt</h2>
              <X className="cursor-pointer hover:text-red-500 transition-colors" onClick={()=>setIsCartOpen(false)}/>
            </div>
            <div className="flex-1 overflow-y-auto space-y-6 p-6 custom-scrollbar">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center opacity-20 space-y-4"><ShoppingBag size={60} /><p className="font-black uppercase tracking-widest">Your bag is empty</p></div>
              ) : (
                cart.map(item => (
                  <div key={item.cartId} className="bg-[#111] p-4 border border-white/5 rounded-sm space-y-4">
                    <div className="flex gap-4">
                      <div className="w-20 h-24 bg-black flex items-center justify-center p-1 rounded-sm"><img src={item.flat || item.img} className="w-full h-full object-contain" alt="" /></div>
                      <div className="flex-1">
                        <div className="flex justify-between items-start"><p className="font-black text-sm uppercase text-white leading-tight">{item.name}</p><button onClick={()=>setCart(cart.filter(i=>i.cartId!==item.cartId))} className="text-white/20 hover:text-red-500"><Trash2 size={18}/></button></div>
                        <p className="font-black mt-2 text-[#C9A96E]">{item.price * item.qty} EGP</p>
                        <div className="mt-4 flex flex-wrap gap-2">
                          {['M', 'L', 'XL', 'XXL'].map(s => (
                            <button key={s} onClick={() => updateCartSize(item.cartId, s)} className={`px-3 py-1 text-[9px] font-black border transition-all ${item.size === s ? 'bg-[#C9A96E] text-black border-[#C9A96E]' : 'border-white/10 text-white/40'}`}>{s}</button>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-4 border-t border-white/5">
                      <span className="text-[10px] font-black uppercase text-white/40">Adjust Quantity</span>
                      <div className="flex items-center gap-4 bg-black border border-white/10 px-3 py-1.5 rounded-sm">
                        <button onClick={()=>updateCartQty(item.cartId, -1)} className="text-white/40 hover:text-white"><Minus size={14}/></button>
                        <span className="font-black text-xs w-4 text-center">{item.qty}</span>
                        <button onClick={()=>updateCartQty(item.cartId, 1)} className="text-white/40 hover:text-white"><Plus size={14}/></button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
            {cart.length > 0 && (
              <div className="p-6 bg-black border-t border-white/10 space-y-4 font-bold">
                <button onClick={()=>{setIsCartOpen(false); document.getElementById('order-section').scrollIntoView({ behavior: 'smooth' });}} className="w-full bg-[#C9A96E] text-black font-black py-5 uppercase tracking-widest font-bold hover:scale-[1.02] transition-transform shadow-2xl flex justify-between px-6"><span>CHECKOUT NOW</span><span>{finalTotal.toFixed(0)} EGP</span></button>
              </div>
            )}
          </div>
        </div>
      )}

      {!isCartOpen && (
        <a href="https://wa.me/201035166289" target="_blank" rel="noopener noreferrer" className="fixed bottom-8 right-8 z-[1100] bg-[#C9A96E] text-black p-5 rounded-full shadow-2xl hover:scale-110 transition-transform font-bold animate-in fade-in duration-300">
          <MessageCircle size={28} />
        </a>
      )}

      {/* Toast: عناصر اتشالت من الكارت لأن المقاس اتلغى */}
      {removedFromCart.length > 0 && (
        <div className="fixed bottom-28 left-1/2 -translate-x-1/2 z-[1200] cart-removed-toast w-[90%] max-w-sm">
          <div className="bg-[#0a0a0a] border border-red-700/50 rounded-sm shadow-2xl overflow-hidden">
            <div className="flex items-start gap-3 p-4">
              <div className="shrink-0 w-8 h-8 rounded-full bg-red-900/40 flex items-center justify-center mt-0.5">
                <Ban size={16} className="text-red-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[11px] font-black uppercase tracking-wider text-white mb-1">تم حذف عناصر من سلتك</p>
                <p className="text-[10px] text-red-400 font-bold leading-relaxed">
                  {removedFromCart.join('، ')}
                </p>
                <p className="text-[9px] text-white/30 font-bold mt-1 uppercase tracking-wide">هذه المقاسات غير متوفرة حالياً</p>
              </div>
              <button onClick={() => setRemovedFromCart([])} className="text-white/20 hover:text-white transition-colors shrink-0">
                <X size={16} />
              </button>
            </div>
            {/* progress bar */}
            <div className="h-[2px] bg-red-900/30">
              <div className="h-full bg-red-600 animate-[shrink_5s_linear_forwards]" style={{width:'100%', animation: 'shrink 5s linear forwards'}} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Product Card ────────────────────────────────────────────────────────────
function ProductCard({ product, onAdd, isPants }) {
  const [isModel, setIsModel] = useState(false);
  const [size, setSize] = useState('M');
  const [qty, setQty] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [shakeSize, setShakeSize] = useState(null);
  const cardRef = useRef(null);

  const isSoldOut = product.stock <= 0;
  const isLowStock = !isSoldOut && product.stock > 0 && product.stock <= LOW_STOCK_THRESHOLD;
  const unavailableSizes = product.unavailableSizes || [];

  // Auto-select first available size on mount / when unavailableSizes changes
  useEffect(() => {
    const firstAvailable = ALL_SIZES.find(s => !unavailableSizes.includes(s));
    if (unavailableSizes.includes(size)) {
      // المقاس الحالي اتلغى — انتقل للأول المتاح
      setSize(firstAvailable || 'M');
    }
  }, [JSON.stringify(unavailableSizes)]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setIsVisible(true); },
      { threshold: 0.15 }
    );
    if (cardRef.current) observer.observe(cardRef.current);
    return () => observer.disconnect();
  }, []);

  const handleSizeClick = (s) => {
    if (unavailableSizes.includes(s)) {
      setShakeSize(s);
      setTimeout(() => setShakeSize(null), 400);
      return;
    }
    setSize(s);
  };

  const isSizeUnavailable = (s) => unavailableSizes.includes(s);
  const isSelectedSizeUnavailable = isSizeUnavailable(size);

  return (
    <div ref={cardRef} className="group relative">
      <div className={`relative aspect-[3/4] overflow-hidden bg-black border p-4 flex items-center justify-center
        ${isLowStock ? 'border-red-800/50 low-stock-flash' : 'border-white/5'}`}>
        <img 
          src={isPants ? product.img : (isModel ? product.model : product.flat)} 
          className={`w-full h-full object-contain transition-all duration-700 ${isSoldOut ? 'grayscale opacity-20 blur-sm' : 'group-hover:scale-105'}`} 
          alt="" 
        />
        {/* Low stock badge على الصورة */}
        {isLowStock && (
          <div className="absolute top-3 left-3 z-20">
            <div className="low-stock-badge flex items-center gap-1.5 bg-red-950/90 border border-red-700/60 px-3 py-1.5 rounded-sm backdrop-blur-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping inline-block"></span>
              <span className="text-[10px] font-black text-red-400 uppercase tracking-wider">
              Remaining {product.stock} {product.stock === 1 ? 'pieces' : 'piece'} onlyyyy!
              </span>
            </div>
          </div>
        )}
        {isSoldOut && isVisible && (
          <div className="absolute inset-0 flex items-center justify-center z-50 pointer-events-none">
            {[...Array(12)].map((_, i) => (
              <div key={i} className="dust" style={{'--dx': `${(Math.random()-0.5)*200}px`, '--dy': `${(Math.random()-0.5)*200}px`, left:'50%', top:'50%'}}/>
            ))}
            <div className="animate-slam border-[5px] border-[#C9A96E] bg-black/95 px-8 py-4 shadow-2xl">
              <span className="text-2xl font-black text-[#C9A96E] tracking-[0.2em] uppercase">SOLD OUT</span>
            </div>
          </div>
        )}
      </div>

      <div className={`mt-6 space-y-5 ${isSoldOut ? 'opacity-20 pointer-events-none' : ''}`}>
        <div className="flex justify-between items-start gap-4 text-left font-bold">
          <div className="flex-1 text-left uppercase">
            <h3 className="font-black uppercase italic text-xl leading-none mb-3">{product.name}</h3>
          </div>
          <div className="text-right shrink-0 uppercase font-bold">
            <span className="block text-[10px] text-white/40 font-black relative ml-auto w-fit"> {product.oldPrice} EGP <span className="absolute top-1/2 left-[-10%] w-[120%] h-[1px] bg-red-600 -rotate-12 shadow-[0_0_10px_red]"></span></span>
            <span className="text-2xl font-black text-[#C9A96E] tracking-tighter font-bold">{product.price} EGP</span>
          </div>
        </div>

        {/* Low stock inline warning */}
        {isLowStock && (
          <div className="flex items-center gap-2 bg-red-950/30 border border-red-800/30 px-3 py-2 rounded-sm -mt-1">
            <Flame size={11} className="text-red-500 shrink-0 animate-pulse" />
            <span className="text-[10px] font-black text-red-400 uppercase tracking-wider">
Improve your appearance come on remaining {product.stock} {product.stock === 1 ? 'pieces' : 'Piece'} only in stock
            </span>
          </div>
        )}

        {/* Size Selector */}
        <div className="space-y-2">
          <div className="flex gap-2 uppercase font-black font-bold">
            {ALL_SIZES.map(s => {
              const unavailable = isSizeUnavailable(s);
              const selected = size === s;
              const shaking = shakeSize === s;
              return (
                <button 
                  key={s} 
                  onClick={() => handleSizeClick(s)}
                  className={`
                    flex-1 py-4 text-[10px] font-black border transition-all relative overflow-hidden
                    ${shaking ? 'size-unavailable-shake' : ''}
                    ${unavailable 
                      ? 'size-unavailable border-red-900/40 bg-red-950/10 text-red-900/60' 
                      : selected 
                        ? 'bg-[#C9A96E] text-black border-[#C9A96E]' 
                        : 'border-white/10 bg-white/5 text-white'
                    }
                  `}
                >
                  {s}
                </button>
              );
            })}
          </div>

          {/* Unavailable size warning tooltip */}
          {isSelectedSizeUnavailable && (
            <div className="unavailable-tooltip flex items-center gap-2 bg-red-950/40 border border-red-800/40 px-3 py-2 rounded-sm">
              <Ban size={12} className="text-red-500 shrink-0" />
              <span className="text-[10px] font-black text-red-400 uppercase tracking-wider">هذا المقاس غير متوفر حالياً</span>
            </div>
          )}
        </div>

        <div className="flex gap-4 items-stretch h-14 relative text-white">
          <div className="flex items-center border border-white/10 bg-white/5 w-32 justify-between px-3">
             <button onClick={()=>setQty(Math.max(1, qty-1))} className="text-white/40 hover:text-white"><Minus size={16}/></button>
             <span className="font-black text-sm">{qty}</span>
             <button onClick={()=>setQty(qty+1)} className="text-white/40 hover:text-white"><Plus size={16}/></button>
          </div>
          <button 
            onClick={()=>{
              if (isSelectedSizeUnavailable) return;
              onAdd(product, size, qty); 
              setIsAdding(true); 
              setTimeout(()=>setIsAdding(false),2000);
            }} 
            disabled={isSelectedSizeUnavailable}
            className={`flex-1 font-black uppercase text-xs tracking-widest transition-all duration-300 relative overflow-hidden flex items-center justify-center gap-2 font-bold 
              ${isSelectedSizeUnavailable 
                ? 'bg-white/5 border border-red-900/30 text-red-900/40 cursor-not-allowed' 
                : isAdding 
                  ? 'success-morph' 
                  : 'bg-white/5 border border-white/10 hover:bg-white hover:text-black'
              }`}
          >
            {isAdding 
              ? (<><CheckCircle2 size={18}/><span className="text-black uppercase">ADDED!</span><ShoppingBag className="floating-bag" size={24} /></>) 
              : isSelectedSizeUnavailable 
                ? 'SIZE UNAVAILABLE'
                : 'ADD TO CART'
            }
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Admin Row ────────────────────────────────────────────────────────────────
function AdminRow({ item, cat, update, del, onToggleSize }) {
  const [pulsing, setPulsing] = useState(null);
  const unavailableSizes = item.unavailableSizes || [];
  const isLowStock = item.stock > 0 && item.stock <= LOW_STOCK_THRESHOLD;
  const isSoldOut = item.stock <= 0;

  const handleToggle = (size) => {
    setPulsing(size);
    setTimeout(() => setPulsing(null), 300);
    onToggleSize(cat, item, size);
  };

  return (
    <div className={`bg-black border p-4 rounded-sm transition-all text-left group uppercase font-bold
      ${isSoldOut ? 'border-white/5 opacity-50' : isLowStock ? 'border-red-800/40 low-stock-flash' : 'border-white/5 hover:border-[#C9A96E]/40'}`}>
      <div className="relative">
        <img src={cat==='tshirts'?item.flat:item.img} className="w-full h-24 object-contain mb-3 opacity-40 group-hover:opacity-100 transition-all rounded-sm" alt="" />
        {/* Live stock badge على الصورة في الداشبورد */}
        <div className={`absolute top-1 right-1 px-2 py-0.5 text-[8px] font-black rounded-sm
          ${isSoldOut ? 'bg-white/10 text-white/30' : isLowStock ? 'bg-red-900/80 text-red-300 low-stock-badge' : 'bg-[#C9A96E]/10 text-[#C9A96E]'}`}>
          {isSoldOut ? 'SOLD OUT' : `${item.stock} PCS`}
        </div>
      </div>
      <p className="text-[9px] font-black uppercase text-white/60 mb-3 truncate uppercase">{item.name}</p>

      {/* Size availability toggles */}
      <div className="mb-3">
        <p className="text-[7px] font-black text-[#C9A96E]/60 uppercase mb-2 tracking-widest">مقاسات متاحة — اضغط لإلغاء</p>
        <div className="grid grid-cols-4 gap-1">
          {ALL_SIZES.map(s => {
            const isBlocked = unavailableSizes.includes(s);
            return (
              <button
                key={s}
                onClick={() => handleToggle(s)}
                title={isBlocked ? `${s}: غير متاح — اضغط للتفعيل` : `${s}: متاح — اضغط للإلغاء`}
                className={`admin-size-btn text-[8px] font-black py-2 border rounded-sm
                  ${pulsing === s ? 'admin-size-pulse' : ''}
                  ${isBlocked ? 'is-blocked' : 'is-available'}
                `}
              >
                {s}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-end justify-between font-bold">
        <div className="flex flex-col gap-1">
          <span className={`text-[7px] font-black uppercase ${isLowStock ? 'text-red-400' : 'text-[#C9A96E]'}`}>
            {isLowStock ? '⚠ STOCK LOW' : 'Stock'}
          </span>
          <input 
            type="number" 
            key={item.stock}
            defaultValue={item.stock} 
            onBlur={(e)=>update(cat, item.id, e.target.value)} 
            className={`w-16 text-xs font-black text-white p-2 border font-bold
              ${isLowStock ? 'bg-red-950/30 border-red-700/50 text-red-300' : isSoldOut ? 'bg-white/5 border-white/5 text-white/30' : 'bg-white/5 border-white/10'}`}
          />
        </div>
        <button onClick={()=>del(cat, item.id)} className="text-white/10 hover:text-red-500 p-2"><Trash2 size={16}/></button>
      </div>
    </div>
  );
}

function TikTokIcon({ size=24 }) { return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/></svg>; }
function InstagramIcon({ size=24 }) { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>; }
function FacebookIcon({ size=24 }) { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>; }
