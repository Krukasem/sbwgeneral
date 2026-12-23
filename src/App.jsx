import React, { useState, useEffect, useMemo } from 'react';
import { 
  LayoutDashboard, Wrench, CalendarDays, Car, Users, Settings, 
  LogOut, Menu, X, Plus, CheckCircle, XCircle, Clock, 
  MapPin, AlertCircle, FileText, Check, ChevronRight, ChevronLeft,
  BarChart, Lock, Eye, Image as ImageIcon, Printer, DownloadCloud,
  Utensils, ShoppingCart, Minus, Mail, ShieldAlert, Filter, ArrowUpDown,
  CarFront, DoorOpen, Calendar, Edit, RefreshCw
} from 'lucide-react';

// --- Mock Data ---
const initialCategories = [
  { id: '1', name: 'ไฟฟ้า' },
  { id: '2', name: 'ประปา' },
  { id: '3', name: 'คอมพิวเตอร์/อุปกรณ์ ICT' },
  { id: '4', name: 'อินเทอร์เน็ต' },
  { id: '5', name: 'อาคารสถานที่' },
];

const initialRooms = [
  { id: 'r1', name: 'ห้องประชุม 1 (พิกุล)', capacity: 50, equipment: 'Projector, ไมค์, เครื่องเสียง', status: 'ready', image: 'https://images.unsplash.com/photo-1517502884422-41eaead166d4?auto=format&fit=crop&w=300&q=80' },
  { id: 'r2', name: 'ห้องประชุม 2 (ราชพฤกษ์)', capacity: 120, equipment: 'Projector, Smart Board, เครื่องเสียงชุดใหญ่', status: 'ready', image: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=300&q=80' },
];

const initialCars = [
  { id: 'c1', plate: 'นข 1122 สระบุรี', type: 'รถตู้', capacity: 12, driver: 'นายสมชาย ใจดี', driverPhone: '081-111-1111', status: 'ready', image: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0be2?auto=format&fit=crop&w=300&q=80' },
  { id: 'c2', plate: 'กท 9988 สระบุรี', type: 'รถกระบะ', capacity: 4, driver: 'นายสมหมาย มุ่งมั่น', driverPhone: '082-222-2222', status: 'ready', image: 'https://images.unsplash.com/photo-1559416523-140ddc3d238c?auto=format&fit=crop&w=300&q=80' },
];

const initialFoodCategories = [
  { id: '1', name: 'อาหารจานเดียว' },
  { id: '2', name: 'เครื่องดื่ม' },
  { id: '3', name: 'ของทานเล่น' },
];

const initialFoods = [
  { id: 'f1', name: 'ข้าวกะเพราหมูสับ+ไข่ดาว', price: 45, maxQuantity: 50, category: 'อาหารจานเดียว', image: 'https://images.unsplash.com/photo-1626804475297-4160ebea0ba6?auto=format&fit=crop&w=300&q=80' },
  { id: 'f2', name: 'ข้าวผัดอเมริกัน', price: 50, maxQuantity: 30, category: 'อาหารจานเดียว', image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=300&q=80' },
];

const initialAdmins = [
  { id: 'a1', username: 'admin', password: 'password123', name: 'ผู้ดูแลระบบหลัก', permissions: 'all' }
];

// --- Google Sheets API Config ---
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbw7aZEV_BwfsqVMLsL0P8zc9S7HpwdRmqJqLM1gzZsP94S-7rvgslpTzlUHhPmYFsgn/exec";

const syncToGoogleSheet = async (action, data) => {
  if(!SCRIPT_URL || SCRIPT_URL.includes("ใส่_URL")) return null;
  try {
    const response = await fetch(SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action, data })
    });
    return await response.json();
  } catch(err) {
    console.error("Sheet sync error:", err);
    return null;
  }
};

export default function App() {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('sbw_portal_user');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch (e) {
      return null;
    }
  });
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const [tickets, setTickets] = useState([]);
  const [roomBookings, setRoomBookings] = useState([]);
  const [carBookings, setCarBookings] = useState([]);
  const [foodOrders, setFoodOrders] = useState([]);
  const [admins, setAdmins] = useState(initialAdmins);
  const [isLoadingDB, setIsLoadingDB] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  const [categories, setCategories] = useState(initialCategories);
  const [rooms, setRooms] = useState(initialRooms);
  const [cars, setCars] = useState(initialCars);
  const [foodCategories, setFoodCategories] = useState(initialFoodCategories);
  const [foods, setFoods] = useState(initialFoods);

  const fetchData = (isManualRefresh = false) => {
    if (!SCRIPT_URL || SCRIPT_URL.includes("ใส่_URL")) {
      setIsLoadingDB(false);
      return;
    }
    if (isManualRefresh) setIsRefreshing(true);

    fetch(`${SCRIPT_URL}?action=getAll`)
      .then(res => res.json())
      .then(data => {
        if(data.tickets) setTickets(data.tickets.reverse());
        if(data.roomBookings) setRoomBookings(data.roomBookings.reverse());
        if(data.carBookings) setCarBookings(data.carBookings.reverse());
        if(data.foodOrders) setFoodOrders(data.foodOrders.reverse());
        
        if(data.categories && data.categories.length > 0) setCategories(data.categories);
        if(data.foodCategories && data.foodCategories.length > 0) setFoodCategories(data.foodCategories);
        if(data.foods && data.foods.length > 0) setFoods(data.foods);
        if(data.rooms && data.rooms.length > 0) setRooms(data.rooms);
        if(data.cars && data.cars.length > 0) setCars(data.cars);
        if(data.admins && data.admins.length > 0) setAdmins(data.admins);
        
        setIsLoadingDB(false);
        setIsRefreshing(false);
      })
      .catch(err => {
        console.error("Fetch API error:", err);
        setIsLoadingDB(false);
        setIsRefreshing(false);
      });
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAdminLogin = (username, password) => {
    const adminMatch = admins.find(a => a.username === username && a.password === password);
    if (adminMatch) {
      const perms = adminMatch.permissions ? (typeof adminMatch.permissions === 'string' ? adminMatch.permissions.split(',') : adminMatch.permissions) : ['all'];
      const userData = { ...adminMatch, role: 'admin', permissions: perms };
      setUser(userData);
      localStorage.setItem('sbw_portal_user', JSON.stringify(userData));
      setActiveTab('dashboard');
      return true;
    }
    return false;
  };

  const handleGoogleLogin = (email) => {
    const namePrefix = email.split('@')[0];
    const userData = { id: 'u_' + Date.now(), name: namePrefix, email: email, role: 'user' };
    setUser(userData);
    localStorage.setItem('sbw_portal_user', JSON.stringify(userData));
    setActiveTab('dashboard');
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('sbw_portal_user');
  };

  const navigate = (tab) => {
    setActiveTab(tab);
    setIsMobileMenuOpen(false);
  };

  if (!user) {
    return <LoginScreen onGoogleLogin={handleGoogleLogin} onAdminLogin={handleAdminLogin} />;
  }

  const canManageApprovals = user.role === 'admin' && (user.permissions?.includes('all') || user.permissions?.includes('rooms') || user.permissions?.includes('cars') || user.permissions?.includes('foods'));
  const isAdmin = user.role === 'admin';

  return (
    <div className="flex h-screen bg-slate-50 text-slate-800 font-sans relative selection:bg-indigo-100 selection:text-indigo-900">
      <div className={`fixed inset-0 z-20 bg-slate-900/40 backdrop-blur-sm transition-opacity lg:hidden print:hidden ${isMobileMenuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} onClick={() => setIsMobileMenuOpen(false)}></div>
      
      <aside className={`fixed lg:static inset-y-0 left-0 z-30 w-72 bg-white/80 backdrop-blur-xl border-r border-slate-200/60 shadow-[4px_0_24px_rgba(0,0,0,0.02)] transform transition-transform duration-300 ease-out lg:translate-x-0 flex flex-col print:hidden ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-6 flex flex-col items-center justify-center border-b border-slate-100 text-center gap-3">
          <img src="https://sbwinnotech.vercel.app/logo-sbw-new.png" alt="SBW Logo" className="h-16 w-auto hover:scale-105 transition-transform duration-300 object-contain" />
          <div>
            <h1 className="font-black text-lg text-slate-800 tracking-tight">SBW General Portal</h1>
            <p className="text-[11px] font-bold text-slate-500 mt-0.5">ฝ่ายบริหารทั่วไป โรงเรียนสระบุรีวิทยาคม</p>
          </div>
        </div>
        <div className="p-5 flex flex-col gap-2 flex-1 overflow-y-auto hide-scrollbar">
          <NavItem icon={<LayoutDashboard />} label="ภาพรวมระบบ" active={activeTab === 'dashboard'} onClick={() => navigate('dashboard')} />
          <NavItem icon={<Wrench />} label="ระบบแจ้งซ่อม" active={activeTab === 'helpdesk'} onClick={() => navigate('helpdesk')} />
          <NavItem icon={<CalendarDays />} label="จองห้องประชุม" active={activeTab === 'rooms'} onClick={() => navigate('rooms')} />
          <NavItem icon={<Car />} label="จองรถโรงเรียน" active={activeTab === 'cars'} onClick={() => navigate('cars')} />
          <NavItem icon={<Utensils />} label="สั่งอาหาร/เครื่องดื่ม" active={activeTab === 'food'} onClick={() => navigate('food')} />
          
          {isAdmin && (
            <div className="mt-6">
              <div className="px-4 mb-3 text-xs font-bold text-indigo-400/80 uppercase tracking-widest">ส่วนผู้ดูแลระบบ</div>
              <div className="space-y-2">
                {canManageApprovals && <NavItem icon={<CheckCircle />} label="ระบบอนุมัติ" active={activeTab === 'approvals'} onClick={() => navigate('approvals')} />}
                <NavItem icon={<BarChart />} label="รายงานสรุปผล" active={activeTab === 'reports'} onClick={() => navigate('reports')} />
                <NavItem icon={<Settings />} label="ตั้งค่าระบบ" active={activeTab === 'settings'} onClick={() => navigate('settings')} />
              </div>
            </div>
          )}
        </div>
        <div className="p-5 border-t border-slate-100 bg-white/50 space-y-2.5">
          <div className="flex items-center gap-4 mb-3 px-2">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-lg shadow-sm ${user.role === 'admin' ? 'bg-gradient-to-br from-rose-400 to-red-500 text-white shadow-red-200' : 'bg-gradient-to-br from-indigo-400 to-blue-500 text-white shadow-blue-200'}`}>
              {user.role === 'admin' ? 'A' : user.name.charAt(0).toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-bold text-slate-800 truncate">{user.name}</p>
              <p className="text-xs text-slate-500 truncate">{user.role === 'admin' ? 'สิทธิ์การจัดการระบบ' : user.email}</p>
            </div>
          </div>
          <button 
            onClick={() => fetchData(true)} 
            disabled={isRefreshing}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold text-slate-600 bg-white border border-slate-200 rounded-2xl hover:bg-slate-50 transition-all duration-200 active:scale-95 shadow-sm disabled:opacity-50"
          >
            <RefreshCw size={15} className={isRefreshing ? 'animate-spin text-indigo-600' : ''} /> 
            {isRefreshing ? 'กำลังอัปเดตข้อมูล...' : 'อัปเดตข้อมูลล่าสุด'}
          </button>
          <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-rose-600 bg-rose-50 rounded-2xl hover:bg-rose-100 hover:text-rose-700 transition-all duration-200 active:scale-95">
            <LogOut size={18} /> ออกจากระบบ
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col h-screen overflow-hidden print:overflow-visible print:h-auto">
        <header className="bg-white/80 backdrop-blur-md border-b border-slate-100 p-4 flex items-center justify-between lg:hidden shadow-sm print:hidden sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <img src="https://sbwinnotech.vercel.app/logo-sbw-new.png" alt="SBW Logo" className="h-10 w-auto drop-shadow-sm object-contain" />
            <div className="flex flex-col">
              <span className="font-black text-slate-800 tracking-tight leading-none">SBW General Portal</span>
              <span className="text-[10px] font-bold text-slate-500 mt-0.5">ฝ่ายบริหารทั่วไป โรงเรียนสระบุรีวิทยาคม</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => fetchData(true)} disabled={isRefreshing} className="p-2.5 bg-slate-100 rounded-xl text-slate-600 hover:bg-slate-200 active:scale-95 transition-all">
              <RefreshCw size={20} className={isRefreshing ? 'animate-spin text-indigo-600' : ''} />
            </button>
            <button onClick={() => setIsMobileMenuOpen(true)} className="p-2.5 bg-slate-100 rounded-xl text-slate-600 hover:bg-slate-200 active:scale-95 transition-all">
              <Menu size={22} />
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-8 print:p-0 hide-scrollbar scroll-smooth">
          <div className="max-w-7xl mx-auto space-y-8 print:max-w-none">
            {isLoadingDB ? (
              <div className="flex flex-col items-center justify-center h-64 space-y-4">
                <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
                <p className="text-slate-500 font-bold">กำลังเชื่อมต่อฐานข้อมูล Google Sheets...</p>
              </div>
            ) : (
              <>
                {activeTab === 'dashboard' && <Dashboard user={user} tickets={tickets} roomBookings={roomBookings} carBookings={carBookings} foodOrders={foodOrders} />}
                {activeTab === 'helpdesk' && <Helpdesk user={user} tickets={tickets} setTickets={setTickets} categories={categories} />}
                {activeTab === 'rooms' && <RoomBooking user={user} rooms={rooms} roomBookings={roomBookings} setRoomBookings={setRoomBookings} />}
                {activeTab === 'cars' && <CarBooking user={user} cars={cars} carBookings={carBookings} setCarBookings={setCarBookings} />}
                {activeTab === 'food' && <FoodOrdering user={user} foods={foods} foodCategories={foodCategories} foodOrders={foodOrders} setFoodOrders={setFoodOrders} />}
                {activeTab === 'approvals' && canManageApprovals && <Approvals user={user} roomBookings={roomBookings} setRoomBookings={setRoomBookings} carBookings={carBookings} setCarBookings={setCarBookings} foodOrders={foodOrders} setFoodOrders={setFoodOrders} rooms={rooms} cars={cars} />}
                {activeTab === 'reports' && user.role === 'admin' && <Reports user={user} tickets={tickets} roomBookings={roomBookings} carBookings={carBookings} foodOrders={foodOrders} rooms={rooms} cars={cars} foods={foods} categories={categories} />}
                {activeTab === 'settings' && user.role === 'admin' && <SettingsView user={user} categories={categories} setCategories={setCategories} rooms={rooms} setRooms={setRooms} cars={cars} setCars={setCars} foodCategories={foodCategories} setFoodCategories={setFoodCategories} foods={foods} setFoods={setFoods} admins={admins} setAdmins={setAdmins} loggedInUser={user} />}
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

// --- Shared Components ---

const Pagination = ({ totalItems, itemsPerPage, currentPage, onPageChange }) => {
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  if (totalPages <= 1) return null;

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between p-4 border-t border-slate-100 bg-slate-50/50 gap-4">
      <span className="text-sm text-slate-500 font-medium text-center sm:text-left w-full sm:w-auto">
        แสดง {((currentPage - 1) * itemsPerPage) + 1} - {Math.min(currentPage * itemsPerPage, totalItems)} จาก {totalItems} รายการ
      </span>
      <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
        <button 
          onClick={() => onPageChange(currentPage - 1)} 
          disabled={currentPage === 1}
          className="flex items-center gap-1 px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-50 transition-all font-bold text-sm"
        >
          <ChevronLeft size={16} /> ก่อนหน้า
        </button>
        <span className="text-sm font-bold text-slate-700 whitespace-nowrap">
          หน้า {currentPage} / {totalPages}
        </span>
        <button 
          onClick={() => onPageChange(currentPage + 1)} 
          disabled={currentPage === totalPages}
          className="flex items-center gap-1 px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-50 transition-all font-bold text-sm"
        >
          ถัดไป <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
};

const NavItem = ({ icon, label, active, onClick }) => (
  <button 
    onClick={onClick}
    className={`flex items-center gap-3 w-full px-5 py-3.5 rounded-2xl transition-all duration-300 font-medium text-sm
      ${active ? 'bg-gradient-to-r from-indigo-500 to-blue-600 text-white shadow-lg shadow-indigo-200/50 scale-[1.02]' : 'text-slate-500 hover:bg-slate-100 hover:text-indigo-600'}`}
  >
    {React.cloneElement(icon, { size: 20, className: active ? 'text-white' : '' })}
    <span className="tracking-wide">{label}</span>
  </button>
);

const LoginScreen = ({ onGoogleLogin, onAdminLogin }) => {
  const [view, setView] = useState('main'); 
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  const handleAdminSubmit = (e) => {
    e.preventDefault();
    if (!onAdminLogin(username, password)) {
      setError('ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง หรือไม่มีสิทธิ์เข้าถึง');
    }
  };

  const handleGoogleSubmit = (e) => {
    e.preventDefault();
    if(!email.includes('@')) {
      setError('กรุณากรอกอีเมลให้ถูกต้อง');
      return;
    }
    onGoogleLogin(email);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-indigo-400/20 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob"></div>
      <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-blue-400/20 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-2000"></div>
      <div className="absolute bottom-[-20%] left-[20%] w-96 h-96 bg-emerald-400/20 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-4000"></div>

      <div className="bg-white/80 backdrop-blur-2xl rounded-[3rem] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] border border-white p-10 w-full max-w-md relative z-10 animate-in fade-in zoom-in duration-500">
        <div className="text-center mb-10">
          <img src="https://sbwinnotech.vercel.app/logo-sbw-new.png" alt="SBW Logo" className="h-24 w-auto mx-auto mb-6 drop-shadow-md object-contain" />
          <h1 className="text-3xl font-black text-slate-800 tracking-tight leading-tight flex justify-center items-center gap-2">SBW General Portal</h1>
          <p className="text-sm font-bold text-slate-500 mt-3 uppercase tracking-widest">ฝ่ายบริหารทั่วไป โรงเรียนสระบุรีวิทยาคม</p>
        </div>

        {error && <div className="mb-6 p-4 bg-rose-50 border border-rose-100 text-rose-600 text-sm font-medium rounded-2xl text-center animate-bounce">{error}</div>}

        {view === 'main' && (
          <div className="space-y-4">
            <button onClick={() => { setView('google_mock'); setError(''); }} className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-white border border-slate-200 rounded-2xl hover:bg-slate-50 hover:border-slate-300 shadow-sm active:scale-95 transition-all font-bold text-slate-700">
              <svg className="w-6 h-6" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" /><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" /><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" /><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" /></svg>
              เข้าสู่ระบบด้วย Google Account
            </button>
            
            <div className="relative py-4">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200"></div></div>
              <div className="relative flex justify-center text-sm"><span className="px-4 bg-white text-slate-400 font-bold uppercase tracking-widest text-xs">สำหรับเจ้าหน้าที่</span></div>
            </div>

            <button onClick={() => { setView('admin'); setError(''); }} className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-black shadow-lg shadow-slate-900/20 active:scale-95 transition-all">
              <Lock size={18} /> เข้าสู่ระบบผู้ดูแลระบบ (Admin)
            </button>
          </div>
        )}

        {view === 'google_mock' && (
          <form onSubmit={handleGoogleSubmit} className="space-y-5 animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="text-center mb-6">
               <div className="w-16 h-16 bg-blue-50 text-blue-500 rounded-2xl flex items-center justify-center mx-auto mb-4"><Mail size={32}/></div>
               <h3 className="font-bold text-slate-800 text-lg">จำลองการเข้าสู่ระบบ Google</h3>
               <p className="text-xs text-slate-500 mt-1">กรุณากรอกอีเมลโรงเรียน (@sbw.ac.th)</p>
            </div>
            <input required type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all font-medium text-center" placeholder="example@sbw.ac.th" />
            <button type="submit" className="w-full bg-blue-600 text-white py-4 rounded-2xl font-bold hover:bg-blue-700 shadow-lg shadow-blue-600/20 active:scale-[0.98] transition-all">ถัดไป</button>
            <button type="button" onClick={() => { setView('main'); setError(''); }} className="w-full text-slate-500 font-bold text-sm hover:text-slate-800 mt-2">กลับหน้าแรก</button>
          </form>
        )}

        {view === 'admin' && (
          <form onSubmit={handleAdminSubmit} className="space-y-5 animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="text-center mb-6">
               <div className="w-16 h-16 bg-rose-50 text-rose-500 rounded-2xl flex items-center justify-center mx-auto mb-4"><ShieldAlert size={32}/></div>
               <h3 className="font-bold text-slate-800 text-lg">ผู้ดูแลระบบ (Admin)</h3>
            </div>
            <div className="space-y-4">
              <input required type="text" value={username} onChange={e => setUsername(e.target.value)} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-4 focus:ring-rose-500/20 focus:border-rose-500 outline-none transition-all font-medium" placeholder="ชื่อผู้ใช้ (Username)" />
              <input required type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-4 focus:ring-rose-500/20 focus:border-rose-500 outline-none transition-all font-medium" placeholder="รหัสผ่าน (Password)" />
            </div>
            <button type="submit" className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold hover:bg-black shadow-lg shadow-slate-900/20 active:scale-[0.98] transition-all mt-2">เข้าสู่ระบบ</button>
            <button type="button" onClick={() => { setView('main'); setError(''); }} className="w-full text-slate-500 font-bold text-sm hover:text-slate-800 mt-2">กลับหน้าแรก</button>
          </form>
        )}
      </div>
    </div>
  );
};

// --- Sub Views ---

const Dashboard = ({ user, tickets, roomBookings, carBookings, foodOrders }) => {
  const uniqueTickets = useMemo(() => Array.from(new Map(tickets.map(item => [item.id, item])).values()), [tickets]);
  const pendingTickets = uniqueTickets.filter(t => t.status === 'pending').length;
  const inProgressTickets = uniqueTickets.filter(t => t.status === 'in_progress').length;
  const pendingRooms = roomBookings.filter(r => r.status === 'pending').length;
  const pendingCars = carBookings.filter(c => c.status === 'pending').length;
  const pendingFoodOrders = foodOrders.filter(f => f.status === 'pending').length;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h2 className="text-3xl font-black text-slate-800 tracking-tight">ภาพรวมระบบ</h2>
        <p className="text-slate-500 mt-2 font-medium text-lg">ยินดีต้อนรับ, {user.name}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5">
        <StatCard title="แจ้งซ่อมรอรับงาน" value={pendingTickets} icon={<AlertCircle size={26} />} color="from-rose-500 to-pink-500 text-white shadow-rose-200" />
        <StatCard title="แจ้งซ่อมดำเนินการ" value={inProgressTickets} icon={<Wrench size={26} />} color="from-amber-400 to-orange-500 text-white shadow-orange-200" />
        <StatCard title="รออนุมัติจองห้อง" value={pendingRooms} icon={<CalendarDays size={26} />} color="from-indigo-500 to-blue-500 text-white shadow-indigo-200" />
        <StatCard title="รออนุมัติจองรถ" value={pendingCars} icon={<Car size={26} />} color="from-teal-500 to-cyan-500 text-white shadow-teal-200" />
        <StatCard title="ออเดอร์อาหารใหม่" value={pendingFoodOrders} icon={<Utensils size={26} />} color="from-emerald-400 to-teal-500 text-white shadow-emerald-200" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* 1. รายการแจ้งซ่อมล่าสุด */}
        <div className="bg-white/90 backdrop-blur-xl p-8 rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-rose-50 rounded-xl text-rose-500"><Wrench size={24}/></div>
            <h3 className="text-xl font-bold text-slate-800">รายการแจ้งซ่อมล่าสุด</h3>
          </div>
          <div className="space-y-4">
            {uniqueTickets.slice(0, 5).map((t, index) => (
              <div key={t.id} className="flex justify-between items-center p-4 bg-slate-50/50 hover:bg-slate-50 rounded-2xl border border-transparent hover:border-slate-100 transition-all duration-300 group">
                <div className="flex items-center gap-4 min-w-0 pr-3">
                  <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 font-black flex items-center justify-center text-sm shrink-0">
                    {index + 1}
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-slate-800 group-hover:text-rose-600 transition-colors truncate">{t.title}</p>
                    <p className="text-sm font-medium text-slate-500 mt-1 truncate">{t.location} <span className="mx-1.5 text-slate-300">•</span> {t.category}</p>
                  </div>
                </div>
                <StatusBadge status={t.status} type="ticket" />
              </div>
            ))}
            {uniqueTickets.length === 0 && <p className="text-slate-500 text-center py-6 font-medium">ยังไม่มีข้อมูล</p>}
          </div>
        </div>

        {/* 2. รายการจองห้องประชุมล่าสุด */}
        <div className="bg-white/90 backdrop-blur-xl p-8 rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-indigo-50 rounded-xl text-indigo-500"><CalendarDays size={24}/></div>
            <h3 className="text-xl font-bold text-slate-800">รายการจองห้องประชุมล่าสุด</h3>
          </div>
          <div className="space-y-4">
            {roomBookings.slice(0, 5).map((b, index) => (
              <div key={b.id} className="flex justify-between items-center p-4 bg-slate-50/50 hover:bg-slate-50 rounded-2xl border border-transparent hover:border-slate-100 transition-all duration-300 group">
                <div className="flex items-center gap-4 min-w-0 pr-3">
                  <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 font-black flex items-center justify-center text-sm shrink-0">
                    {index + 1}
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-slate-800 group-hover:text-indigo-600 transition-colors truncate">{b.title}</p>
                    <p className="text-sm font-medium text-slate-500 mt-1 truncate">
                      โดย {b.requesterName} <span className="mx-1.5 text-slate-300">•</span> {new Date(b.startTime).toLocaleDateString('th-TH')}
                    </p>
                  </div>
                </div>
                <StatusBadge status={b.status} type="booking" />
              </div>
            ))}
            {roomBookings.length === 0 && <p className="text-slate-500 text-center py-6 font-medium">ยังไม่มีรายการจองห้องประชุม</p>}
          </div>
        </div>

        {/* 3. รายการขอใช้รถโรงเรียนล่าสุด */}
        <div className="bg-white/90 backdrop-blur-xl p-8 rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-teal-50 rounded-xl text-teal-600"><Car size={24}/></div>
            <h3 className="text-xl font-bold text-slate-800">รายการขอใช้รถโรงเรียนล่าสุด</h3>
          </div>
          <div className="space-y-4">
            {carBookings.slice(0, 5).map((b, index) => (
              <div key={b.id} className="flex justify-between items-center p-4 bg-slate-50/50 hover:bg-slate-50 rounded-2xl border border-transparent hover:border-slate-100 transition-all duration-300 group">
                <div className="flex items-center gap-4 min-w-0 pr-3">
                  <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-600 font-black flex items-center justify-center text-sm shrink-0">
                    {index + 1}
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-slate-800 group-hover:text-teal-600 transition-colors truncate">{b.title}</p>
                    <p className="text-sm font-medium text-slate-500 mt-1 truncate">
                      ไป: {b.destination} <span className="mx-1.5 text-slate-300">•</span> {new Date(b.startTime).toLocaleDateString('th-TH')}
                    </p>
                  </div>
                </div>
                <StatusBadge status={b.status} type="booking" />
              </div>
            ))}
            {carBookings.length === 0 && <p className="text-slate-500 text-center py-6 font-medium">ยังไม่มีรายการขอใช้รถโรงเรียน</p>}
          </div>
        </div>

        {/* 4. ออเดอร์สั่งอาหารล่าสุด */}
        <div className="bg-white/90 backdrop-blur-xl p-8 rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-emerald-50 rounded-xl text-emerald-500"><Utensils size={24}/></div>
            <h3 className="text-xl font-bold text-slate-800">ออเดอร์สั่งอาหารล่าสุด</h3>
          </div>
          <div className="space-y-4">
            {foodOrders.slice(0, 5).map((b, index) => (
              <div key={b.id} className="flex justify-between items-center p-4 bg-slate-50/50 hover:bg-slate-50 rounded-2xl border border-transparent hover:border-slate-100 transition-all duration-300 group">
                <div className="flex items-center gap-4 min-w-0 pr-3">
                  <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 font-black flex items-center justify-center text-sm shrink-0">
                    {index + 1}
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-slate-800 group-hover:text-emerald-600 transition-colors truncate">ออเดอร์ของ {b.requesterName}</p>
                    <p className="text-sm font-medium text-slate-500 mt-1 truncate">ราคา {b.totalPrice} บาท <span className="mx-1.5 text-slate-300">•</span> {new Date(b.createdAt).toLocaleTimeString('th-TH')}</p>
                  </div>
                </div>
                <StatusBadge status={b.status} type="order" />
              </div>
            ))}
            {foodOrders.length === 0 && <p className="text-slate-500 text-center py-6 font-medium">ยังไม่มีออเดอร์</p>}
          </div>
        </div>
      </div>
    </div>
  );
};

const Helpdesk = ({ user, tickets, setTickets, categories }) => {
  const [view, setView] = useState('list'); 
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [formData, setFormData] = useState({ requesterName: user.name || '', requesterPhone: '', title: '', category: categories[0]?.name || '', location: '', description: '', image: null });
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [filterDate, setFilterDate] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [sortOrder, setSortOrder] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  const canManageHelpdesk = user.role === 'admin' && (user.permissions?.includes('all') || user.permissions?.includes('helpdesk'));

  useEffect(() => { setCurrentPage(1); }, [filterDate, filterStatus, filterCategory, sortOrder]);

  const uniqueTickets = useMemo(() => {
    return Array.from(new Map(tickets.map(item => [item.id, item])).values());
  }, [tickets]);

  const processedTickets = [...uniqueTickets].filter(t => {
    if (filterStatus !== 'all' && t.status !== filterStatus) return false;
    if (filterCategory !== 'all' && t.category !== filterCategory) return false;
    if (filterDate) {
      const tDate = new Date(t.createdAt).toLocaleDateString('en-CA');
      if (tDate !== filterDate) return false;
    }
    return true;
  }).sort((a, b) => {
    const timeA = new Date(a.createdAt).getTime();
    const timeB = new Date(b.createdAt).getTime();
    return sortOrder === 'asc' ? timeA - timeB : timeB - timeA;
  });

  const totalItems = processedTickets.length;
  const paginatedTickets = processedTickets.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, image: reader.result }); 
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    const newTicket = {
      id: 't' + Date.now(),
      ...formData,
      status: 'pending',
      createdBy: user.id,
      createdAt: new Date().toISOString()
    };
    setTickets([newTicket, ...tickets]);
    const res = await syncToGoogleSheet('addTicket', newTicket);
    if (res && res.imageUrl) {
      setTickets(prev => prev.map(t => t.id === newTicket.id ? { ...t, image: res.imageUrl } : t));
    }
    setIsSubmitting(false);
    setView('list');
    setFormData({ requesterName: user.name || '', requesterPhone: '', title: '', category: categories[0]?.name || '', location: '', description: '', image: null });
  };

  const updateStatus = (id, newStatus) => {
    setTickets(tickets.map(t => t.id === id ? { ...t, status: newStatus } : t));
    syncToGoogleSheet('updateTicketStatus', { id, status: newStatus });
    if (selectedTicket && selectedTicket.id === id) {
      setSelectedTicket({ ...selectedTicket, status: newStatus });
    }
  };

  const viewDetails = (ticket) => {
    setSelectedTicket(ticket);
    setView('detail');
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <h2 className="text-3xl font-black text-slate-800 tracking-tight">ระบบแจ้งซ่อม</h2>
        {view === 'list' ? (
           <button onClick={() => setView('form')} className="bg-gradient-to-r from-indigo-600 to-blue-600 text-white px-6 py-3 rounded-2xl font-bold shadow-lg shadow-indigo-200 flex items-center gap-2 hover:scale-105 active:scale-95 transition-all">
             <Plus size={20} /> แจ้งซ่อมใหม่
           </button>
        ) : (
           <button onClick={() => setView('list')} className="bg-white text-slate-700 border border-slate-200 px-6 py-3 rounded-2xl font-bold shadow-sm flex items-center gap-2 hover:bg-slate-50 active:scale-95 transition-all">
             กลับหน้ารายการ
           </button>
        )}
      </div>

      {view === 'form' && (
        <div className="max-w-3xl mx-auto animate-in slide-in-from-bottom-4 duration-500">
          <form onSubmit={handleSubmit} className="bg-white/90 backdrop-blur-xl p-8 rounded-[2.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-white">
            <div className="flex items-center gap-3 mb-8 border-b border-slate-100 pb-6">
              <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl"><Wrench size={24}/></div>
              <h3 className="text-2xl font-bold text-slate-800">แบบฟอร์มแจ้งซ่อม</h3>
            </div>
            
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="block text-sm font-bold text-slate-700 ml-1">ชื่อ-นามสกุล ผู้แจ้ง</label>
                  <input required type="text" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all font-medium" 
                    value={formData.requesterName} onChange={e => setFormData({...formData, requesterName: e.target.value})} placeholder="ระบุชื่อของคุณ" />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-bold text-slate-700 ml-1">เบอร์โทรศัพท์</label>
                  <input required type="tel" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all font-medium" 
                    value={formData.requesterPhone} onChange={e => setFormData({...formData, requesterPhone: e.target.value})} placeholder="08X-XXX-XXXX" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-700 ml-1">หัวข้อปัญหา</label>
                <input required type="text" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all font-medium" 
                  value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="เช่น แอร์ไม่เย็น, หลอดไฟเสีย" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="block text-sm font-bold text-slate-700 ml-1">ประเภท</label>
                  <select className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all font-medium"
                    value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}>
                    {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-bold text-slate-700 ml-1">สถานที่/ห้อง</label>
                  <input required type="text" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all font-medium"
                    value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} placeholder="อาคาร/ชั้น/ห้อง" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-700 ml-1">รายละเอียดเพิ่มเติม</label>
                <textarea rows="4" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all font-medium resize-none"
                  value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="อธิบายลักษณะปัญหาเพิ่มเติม..."></textarea>
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-700 ml-1">แนบรูปภาพประกอบ</label>
                <div className="relative border-2 border-dashed border-slate-300 rounded-3xl p-6 text-center hover:bg-slate-50 transition-colors">
                   <input type="file" accept="image/*" onChange={handleImageUpload} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                   <ImageIcon size={32} className="mx-auto mb-3 text-indigo-400" />
                   <p className="text-sm font-medium text-slate-600">คลิก หรือ ลากไฟล์รูปภาพมาวางที่นี่</p>
                </div>
                {formData.image && (
                  <div className="mt-4 p-2 bg-slate-50 rounded-2xl inline-block border border-slate-200">
                    <img src={formData.image} alt="Preview" className="h-32 object-contain rounded-xl" />
                  </div>
                )}
              </div>
              <div className="pt-6">
                <button type="submit" disabled={isSubmitting} className={`w-full bg-gradient-to-r from-indigo-600 to-blue-600 text-white py-4 rounded-2xl font-bold text-lg shadow-xl shadow-indigo-200 hover:shadow-2xl hover:shadow-indigo-300 active:scale-[0.98] transition-all ${isSubmitting ? 'opacity-70 cursor-wait' : ''}`}>
                  {isSubmitting ? 'กำลังบันทึกข้อมูลและอัปโหลดรูปภาพ...' : 'ส่งข้อมูลแจ้งซ่อม'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {view === 'detail' && selectedTicket && (
        <div className="max-w-4xl mx-auto animate-in zoom-in-95 duration-300">
          <div className="bg-white/90 backdrop-blur-xl p-8 md:p-10 rounded-[2.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-white">
            <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4 mb-8 border-b border-slate-100 pb-8">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span className="px-3 py-1 bg-indigo-50 text-indigo-600 text-xs font-bold rounded-lg tracking-wider">TICKET #{selectedTicket.id.toUpperCase()}</span>
                </div>
                <h3 className="text-3xl font-black text-slate-800 leading-tight">{selectedTicket.title}</h3>
                <p className="text-slate-500 font-medium mt-3 flex items-center gap-2">
                  <Clock size={16} /> แจ้งเมื่อ {new Date(selectedTicket.createdAt).toLocaleString('th-TH')}
                </p>
              </div>
              <div className="scale-110 origin-left md:origin-right"><StatusBadge status={selectedTicket.status} type="ticket" /></div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-8">
              <div className="space-y-6">
                <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">ข้อมูลผู้แจ้ง</h4>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-slate-400 font-bold border border-slate-200 shadow-sm">
                      <Users size={20} />
                    </div>
                    <div>
                      <p className="font-bold text-slate-800 text-lg">{selectedTicket.requesterName}</p>
                      <p className="text-slate-500 font-medium text-sm">โทร. {selectedTicket.requesterPhone}</p>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 ml-1">หมวดหมู่และสถานที่</h4>
                  <p className="font-bold text-slate-800 text-lg flex items-center flex-wrap gap-2">
                    <span className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-xl text-sm">{selectedTicket.category}</span> 
                    {selectedTicket.location}
                  </p>
                </div>
                
                <div>
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 ml-1">รายละเอียดปัญหา</h4>
                  <p className="bg-slate-50 p-5 rounded-3xl text-slate-700 font-medium leading-relaxed border border-slate-100">
                    {selectedTicket.description || 'ไม่มีรายละเอียดเพิ่มเติม'}
                  </p>
                </div>
              </div>
              
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 ml-1">รูปภาพประกอบ</h4>
                {selectedTicket.image && selectedTicket.image !== 'Error uploading image' ? (
                  <a 
                    href={selectedTicket.image} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="block rounded-3xl overflow-hidden border border-slate-200 shadow-sm bg-slate-50 p-2 hover:opacity-90 transition-all cursor-pointer"
                    title="คลิกเพื่อดูรูปภาพขนาดเต็ม"
                  >
                    <img 
                      src={selectedTicket.image.includes('drive.google.com') 
                        ? `https://drive.google.com/thumbnail?id=${selectedTicket.image.match(/\/d\/(.+?)\//)?.[1] || selectedTicket.image.match(/id=(.+?)$/)?.[1]}&sz=w1000` 
                        : selectedTicket.image} 
                      alt="Ticket attachment" 
                      className="w-full h-auto max-h-80 object-contain rounded-2xl bg-white" 
                      onError={(e) => { 
                         e.target.onerror = null; 
                         e.target.src = 'https://placehold.co/600x400/f8fafc/64748b?text=Preview+Unavailable\nClick+to+view+full+image'; 
                      }}
                    />
                  </a>
                ) : (
                  <div className="w-full h-64 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-400">
                    <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-4 shadow-sm">
                      <ImageIcon size={28} className="text-slate-300" />
                    </div>
                    <p className="font-semibold">ไม่มีรูปภาพแนบ</p>
                  </div>
                )}
              </div>
            </div>

            {canManageHelpdesk && (
              <div className="border-t border-slate-100 pt-8 mt-4">
                <div className="bg-indigo-50/50 p-6 rounded-3xl border border-indigo-100/50">
                  <label className="block text-sm font-bold text-indigo-900 mb-3 ml-1">จัดการอัปเดตสถานะงาน (Admin)</label>
                  <select 
                    className="w-full md:w-1/2 p-4 border border-indigo-200 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/20 bg-white font-bold text-slate-800 shadow-sm"
                    value={selectedTicket.status}
                    onChange={(e) => updateStatus(selectedTicket.id, e.target.value)}
                  >
                    <option value="pending">รอรับงาน (Pending)</option>
                    <option value="in_progress">กำลังดำเนินการ (In Progress)</option>
                    <option value="completed">เสร็จสิ้น (Completed)</option>
                    <option value="cancelled">ยกเลิก (Cancelled)</option>
                  </select>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {view === 'list' && (
        <div className="bg-white/90 backdrop-blur-xl rounded-[2.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white overflow-hidden flex flex-col">
          <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex flex-col gap-4">
            <div className="flex items-center gap-3">
               <Filter size={20} className="text-slate-400" />
               <span className="font-bold text-slate-700">ตัวกรองข้อมูล:</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
               <select 
                 value={filterCategory} 
                 onChange={e => { setFilterCategory(e.target.value); setCurrentPage(1); }} 
                 className="p-3 bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 font-bold text-sm text-slate-700"
               >
                 <option value="all">ทุกประเภท</option>
                 {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
               </select>
               <select 
                 value={filterStatus} 
                 onChange={e => { setFilterStatus(e.target.value); setCurrentPage(1); }} 
                 className="p-3 bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 font-bold text-sm text-slate-700"
               >
                 <option value="all">ทุกสถานะ</option>
                 <option value="pending">รอรับงาน</option>
                 <option value="in_progress">กำลังดำเนินการ</option>
                 <option value="completed">เสร็จสิ้น</option>
                 <option value="cancelled">ยกเลิก</option>
               </select>
               <input 
                 type="date" 
                 value={filterDate} 
                 onChange={e => { setFilterDate(e.target.value); setCurrentPage(1); }} 
                 className="p-3 bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 font-medium text-sm text-slate-700"
               />
               <button 
                 onClick={() => { setSortOrder(prev => prev === 'desc' ? 'asc' : 'desc'); setCurrentPage(1); }}
                 className="flex items-center justify-center gap-2 p-3 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
               >
                 <ArrowUpDown size={16} /> 
                 {sortOrder === 'desc' ? 'ใหม่ไปเก่า' : 'เก่าไปใหม่'}
               </button>
            </div>
            {(filterDate || filterCategory !== 'all' || filterStatus !== 'all' || sortOrder !== 'desc') && (
               <div className="flex justify-end">
                 <button onClick={() => { setFilterDate(''); setFilterCategory('all'); setFilterStatus('all'); setSortOrder('desc'); setCurrentPage(1); }} className="text-sm font-bold text-rose-500 hover:text-rose-700 px-3 whitespace-nowrap">ล้างค่าตัวกรอง</button>
               </div>
            )}
          </div>

          <div className="overflow-x-auto hide-scrollbar" style={{ WebkitOverflowScrolling: 'touch' }}>
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead>
                <tr className="bg-slate-50/80 text-slate-500 text-sm border-b border-slate-100">
                  <th className="p-6 font-bold uppercase tracking-wider w-16 text-center">ลำดับ</th>
                  <th className="p-6 font-bold uppercase tracking-wider w-1/3">รายละเอียดเรื่อง</th>
                  <th className="p-6 font-bold uppercase tracking-wider">สถานที่</th>
                  <th className="p-6 font-bold uppercase tracking-wider">ประเภท</th>
                  <th className="p-6 font-bold uppercase tracking-wider">สถานะ</th>
                  <th className="p-6 font-bold uppercase tracking-wider text-center">{canManageHelpdesk ? 'จัดการ' : 'การกระทำ'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100/80">
                {paginatedTickets.map((t, index) => (
                  <tr key={t.id} className="hover:bg-slate-50/80 transition-colors group">
                    <td className="p-6 text-center font-bold text-slate-400">{(currentPage - 1) * itemsPerPage + index + 1}</td>
                    <td className="p-6 cursor-pointer" onClick={() => viewDetails(t)}>
                      <div className="font-bold text-slate-800 text-lg flex items-center gap-3 group-hover:text-indigo-600 transition-colors">
                        {t.title} 
                        {t.image && t.image !== 'Error uploading image' && <span className="bg-indigo-50 p-1.5 rounded-lg text-indigo-500"><ImageIcon size={14} title="มีรูปภาพแนบ" /></span>}
                      </div>
                      <div className="text-sm font-medium text-slate-500 mt-2 flex items-center gap-2">
                        <CalendarDays size={14}/> {new Date(t.createdAt).toLocaleDateString('th-TH')}
                        {t.requesterName && <><span className="text-slate-300">•</span> ผู้แจ้ง: <span className="text-slate-600">{t.requesterName}</span></>}
                      </div>
                    </td>
                    <td className="p-6 text-sm font-medium text-slate-600">{t.location}</td>
                    <td className="p-6 text-sm font-medium text-slate-600"><span className="bg-slate-100 text-slate-700 px-3 py-1.5 rounded-xl">{t.category}</span></td>
                    <td className="p-6"><StatusBadge status={t.status} type="ticket" /></td>
                    <td className="p-6 text-center">
                      {canManageHelpdesk ? (
                        <div className="flex items-center justify-center gap-3">
                          <button onClick={() => viewDetails(t)} className="p-2.5 text-blue-600 bg-blue-50 rounded-xl hover:bg-blue-600 hover:text-white transition-all shadow-sm" title="ดูรายละเอียด"><Eye size={18}/></button>
                          <select 
                            className="text-sm font-bold border border-slate-200 rounded-xl p-2 outline-none focus:ring-2 focus:ring-indigo-500 bg-white cursor-pointer hover:bg-slate-50 transition-colors"
                            value={t.status}
                            onChange={(e) => updateStatus(t.id, e.target.value)}
                          >
                            <option value="pending">รอรับงาน</option>
                            <option value="in_progress">กำลังดำเนินการ</option>
                            <option value="completed">เสร็จสิ้น</option>
                            <option value="cancelled">ยกเลิก</option>
                          </select>
                        </div>
                      ) : (
                        <button onClick={() => viewDetails(t)} className="px-4 py-2 text-sm font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-600 hover:text-white rounded-xl transition-all">ดูรายละเอียด</button>
                      )}
                    </td>
                  </tr>
                ))}
                {paginatedTickets.length === 0 && (
                  <tr><td colSpan="6" className="p-12 text-center text-slate-400 font-bold text-lg">ไม่พบข้อมูลตามเงื่อนไขที่กรอง</td></tr>
                )}
              </tbody>
            </table>
          </div>
          <Pagination totalItems={totalItems} itemsPerPage={itemsPerPage} currentPage={currentPage} onPageChange={setCurrentPage} />
        </div>
      )}
    </div>
  );
};

const RoomBooking = ({ user, rooms, roomBookings, setRoomBookings }) => {
  const [view, setView] = useState('calendar'); 
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [formData, setFormData] = useState({ requesterName: user.name || '', requesterPhone: '', title: '', startTime: '', endTime: '', details: '', attachment: null });
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [dateSelectModal, setDateSelectModal] = useState({ show: false, dateStr: '' });
  const [cancelConfirmModal, setCancelConfirmModal] = useState({ show: false, bookingId: null, title: '' });
  
  const [filterRoom, setFilterRoom] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterDate, setFilterDate] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showOnlyMine, setShowOnlyMine] = useState(false);
  const [sortOrder, setSortOrder] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const canManageRooms = user.role === 'admin' && (user.permissions?.includes('all') || user.permissions?.includes('rooms'));

  useEffect(() => { setCurrentPage(1); }, [filterRoom, filterStatus, filterDate, searchQuery, showOnlyMine, sortOrder]);

  const handleCancelBooking = (id) => {
    setRoomBookings(roomBookings.map(b => b.id === id ? { ...b, status: 'cancelled' } : b));
    syncToGoogleSheet('updateRoomStatus', { id, status: 'cancelled' });
    if (selectedBooking && selectedBooking.id === id) {
      setSelectedBooking({ ...selectedBooking, status: 'cancelled' });
    }
    setCancelConfirmModal({ show: false, bookingId: null, title: '' });
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setErrorMsg('ขนาดไฟล์ใหญ่เกินไป (กรุณาแนบไฟล์ขนาดไม่เกิน 5MB)');
        e.target.value = '';
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => setFormData({ ...formData, attachment: reader.result });
      reader.readAsDataURL(file);
    }
  };

  const checkAvailability = (roomId, start, end) => {
    const sTime = new Date(start).getTime();
    const eTime = new Date(end).getTime();
    return !roomBookings.some(b => {
      if (b.roomId !== roomId || b.status === 'rejected' || b.status === 'cancelled') return false;
      const bStart = new Date(b.startTime).getTime();
      const bEnd = new Date(b.endTime).getTime();
      return (sTime < bEnd && eTime > bStart); 
    });
  };

  const handleBook = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (new Date(formData.startTime) >= new Date(formData.endTime)) {
      setErrorMsg('เวลาสิ้นสุดต้องมากกว่าเวลาเริ่มต้น'); return;
    }
    if (!checkAvailability(selectedRoom.id, formData.startTime, formData.endTime)) {
      setErrorMsg('ห้องประชุมไม่ว่างในช่วงเวลาดังกล่าว (มีการจองซ้ำ)'); return;
    }
    
    setIsSubmitting(true);
    const newBooking = { id: 'rb' + Date.now(), roomId: selectedRoom.id, ...formData, status: 'pending', createdBy: user.id, createdAt: new Date().toISOString() };
    setRoomBookings([newBooking, ...roomBookings]);
    
    const res = await syncToGoogleSheet('addRoomBooking', newBooking);
    if (res && res.attachmentUrl) {
      setRoomBookings(prev => prev.map(b => b.id === newBooking.id ? { ...b, attachment: res.attachmentUrl } : b));
    }
    
    setIsSubmitting(false);
    setView('my_bookings');
    setFormData({ requesterName: user.name || '', requesterPhone: '', title: '', startTime: '', endTime: '', details: '', attachment: null });
  };

  const openBookForm = (room, defaultDateStr = '') => {
    setSelectedRoom(room); 
    setView('book'); 
    setErrorMsg('');
    if (defaultDateStr) {
      setFormData(prev => ({
        ...prev,
        startTime: `${defaultDateStr}T08:30`,
        endTime: `${defaultDateStr}T16:30`
      }));
    }
  };

  const viewDetails = (booking) => {
    setSelectedBooking(booking);
    setView('detail');
  };

  const handleDayClick = (day) => {
    const yyyy = day.getFullYear();
    const mm = String(day.getMonth() + 1).padStart(2, '0');
    const dd = String(day.getDate()).padStart(2, '0');
    setDateSelectModal({ show: true, dateStr: `${yyyy}-${mm}-${dd}` });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col xl:flex-row xl:justify-between xl:items-center gap-6">
        <h2 className="text-3xl font-black text-slate-800 tracking-tight">ระบบจองห้องประชุม</h2>
        {view === 'detail' ? (
           <button onClick={() => setView('my_bookings')} className="bg-white text-slate-700 border border-slate-200 px-6 py-3 rounded-2xl font-bold shadow-sm flex items-center gap-2 hover:bg-slate-50 active:scale-95 transition-all">
             กลับหน้ารายการ
           </button>
        ) : (
          <div className="flex bg-slate-200/60 p-1.5 rounded-2xl shadow-inner w-max">
            <button onClick={() => setView('calendar')} className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${view === 'calendar' ? 'bg-white shadow-sm text-blue-600 scale-100' : 'text-slate-500 hover:text-slate-800'}`}>ปฏิทิน</button>
            <button onClick={() => setView('list')} className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${view === 'list' || view === 'book' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500 hover:text-slate-800'}`}>ดูห้องประชุม</button>
            <button onClick={() => setView('my_bookings')} className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${view === 'my_bookings' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500 hover:text-slate-800'}`}>การจองทั้งหมด</button>
          </div>
        )}
      </div>

      {view === 'calendar' && (
        <ScheduleCalendar 
          bookings={roomBookings} 
          items={rooms} 
          itemKey="roomId" 
          onEventClick={viewDetails}
          onDayClick={handleDayClick}
        />
      )}

      {dateSelectModal.show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-[2rem] p-6 max-w-md w-full shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-100">
              <h3 className="text-xl font-black text-slate-800">เลือกห้องประชุมที่ต้องการจอง</h3>
              <button onClick={() => setDateSelectModal({ show: false, dateStr: '' })} className="p-2 text-slate-400 hover:bg-slate-100 rounded-full"><X size={20}/></button>
            </div>
            <p className="text-sm text-slate-500 mb-4 font-medium">วันที่เลือก: <span className="font-bold text-indigo-600">{new Date(dateSelectModal.dateStr).toLocaleDateString('th-TH', { dateStyle: 'long' })}</span></p>
            <div className="space-y-3 max-h-80 overflow-y-auto pr-1 hide-scrollbar">
              {rooms.map(room => (
                <button
                  key={room.id}
                  onClick={() => {
                    const dStr = dateSelectModal.dateStr;
                    setDateSelectModal({ show: false, dateStr: '' });
                    openBookForm(room, dStr);
                  }}
                  className="w-full p-4 text-left bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 rounded-2xl transition-all flex items-center justify-between group"
                >
                  <div>
                    <div className="font-bold text-slate-800 group-hover:text-indigo-700">{room.name}</div>
                    <div className="text-xs text-slate-500 mt-1">ความจุ {room.capacity || '-'} ท่าน • {room.equipment || '-'}</div>
                  </div>
                  <ChevronRight size={20} className="text-slate-400 group-hover:text-indigo-600" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {view === 'list' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
          {rooms.map(room => (
            <div key={room.id} className="bg-white/90 backdrop-blur-xl rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white overflow-hidden flex flex-col group hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)] transition-all duration-300">
              <div className="relative overflow-hidden h-56 bg-slate-100">
                <img 
                  src={room.image && room.image.includes('drive.google.com') ? `https://drive.google.com/thumbnail?id=${room.image.match(/\/d\/(.+?)\//)?.[1] || room.image.match(/id=(.+?)$/)?.[1]}&sz=w800` : (room.image || 'https://placehold.co/600x400/f8fafc/64748b?text=Room+Image')} 
                  alt={room.name} 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  onError={(e) => { e.target.onerror = null; e.target.src = 'https://placehold.co/600x400/f8fafc/64748b?text=Room+Image'; }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent"></div>
                <h3 className="absolute bottom-5 left-6 right-6 text-2xl font-black text-white leading-tight drop-shadow-md">{room.name}</h3>
              </div>
              <div className="p-6 flex-1 flex flex-col">
                <div className="space-y-4 text-sm font-medium text-slate-600 mb-8 flex-1 bg-slate-50 p-5 rounded-2xl border border-slate-100">
                  <div className="flex items-center gap-3 text-slate-700"><div className="p-2 bg-white rounded-xl shadow-sm text-blue-500"><Users size={18}/></div> ความจุ: <span className="font-bold text-lg">{room.capacity || '-'}</span> ท่าน</div>
                  <div className="flex items-start gap-3"><div className="p-2 bg-white rounded-xl shadow-sm text-indigo-500 mt-1"><Wrench size={18}/></div> <span className="flex-1 text-slate-600 leading-relaxed pt-1">อุปกรณ์: {room.equipment || '-'}</span></div>
                </div>
                <button onClick={() => openBookForm(room)} className="w-full bg-slate-900 text-white font-bold py-4 rounded-2xl hover:bg-indigo-600 hover:shadow-lg hover:shadow-indigo-200 active:scale-95 transition-all duration-300">
                  ทำรายการจองห้องนี้
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {view === 'book' && selectedRoom && (
        <div className="max-w-3xl mx-auto animate-in slide-in-from-bottom-4 duration-500">
          <form onSubmit={handleBook} className="bg-white/90 backdrop-blur-xl p-8 rounded-[2.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-white">
            <div className="flex items-center justify-between mb-8 border-b border-slate-100 pb-6">
              <div>
                 <h3 className="text-2xl font-black text-slate-800">จอง {selectedRoom.name}</h3>
                 <p className="text-slate-500 font-medium mt-1">กรุณากรอกข้อมูลให้ครบถ้วนเพื่อดำเนินการ</p>
              </div>
              <button type="button" onClick={() => setView('list')} className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-200 transition-colors"><X size={20}/></button>
            </div>
            
            {errorMsg && <div className="mb-6 p-4 bg-rose-50 text-rose-600 text-sm font-bold rounded-2xl border border-rose-100 flex items-center gap-3 animate-bounce"><AlertCircle size={20}/> {errorMsg}</div>}

            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="block text-sm font-bold text-slate-700 ml-1">ชื่อ-นามสกุล ผู้จอง</label>
                  <input required type="text" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all font-medium"
                    value={formData.requesterName} onChange={e => setFormData({...formData, requesterName: e.target.value})} placeholder="ระบุชื่อของคุณ" />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-bold text-slate-700 ml-1">เบอร์โทรศัพท์</label>
                  <input required type="tel" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all font-medium"
                    value={formData.requesterPhone} onChange={e => setFormData({...formData, requesterPhone: e.target.value})} placeholder="08X-XXX-XXXX" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-700 ml-1">หัวข้อการประชุม</label>
                <input required type="text" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all font-medium"
                  value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="เช่น ประชุมสรุปผลงานประจำเดือน" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="block text-sm font-bold text-slate-700 ml-1">เวลาเริ่มต้น</label>
                  <input required type="datetime-local" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all font-medium"
                    value={formData.startTime} onChange={e => setFormData({...formData, startTime: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-bold text-slate-700 ml-1">เวลาสิ้นสุด</label>
                  <input required type="datetime-local" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all font-medium"
                    value={formData.endTime} onChange={e => setFormData({...formData, endTime: e.target.value})} />
                </div>
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-700 ml-1">รายละเอียดความต้องการเพิ่มเติม</label>
                <textarea rows="3" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all font-medium resize-none"
                  value={formData.details} onChange={e => setFormData({...formData, details: e.target.value})} placeholder="(ไม่บังคับ)"></textarea>
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-700 ml-1">แนบไฟล์แผนผังการจัดห้อง (ถ้ามี - ขนาดไม่เกิน 5MB)</label>
                <input type="file" accept="image/*,.pdf" onChange={handleFileUpload} className="w-full text-sm text-slate-500 file:mr-4 file:py-3.5 file:px-6 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer pt-1" />
                {formData.attachment && <p className="text-xs text-emerald-600 font-bold ml-2 mt-2">✓ แนบไฟล์แผนผังสำเร็จแล้ว</p>}
              </div>
              <div className="pt-6 flex gap-4">
                <button type="submit" disabled={isSubmitting} className={`flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-4 rounded-2xl font-bold text-lg shadow-xl shadow-blue-200 hover:shadow-2xl active:scale-[0.98] transition-all ${isSubmitting ? 'opacity-70 cursor-wait' : ''}`}>
                  {isSubmitting ? 'กำลังส่งข้อมูลและอัปโหลดไฟล์...' : 'ยืนยันการจอง'}
                </button>
                <button type="button" onClick={() => setView('list')} disabled={isSubmitting} className="px-8 py-4 bg-slate-100 text-slate-700 rounded-2xl font-bold text-lg hover:bg-slate-200 active:scale-[0.98] transition-all">ยกเลิก</button>
              </div>
            </div>
          </form>
        </div>
      )}

      {view === 'detail' && selectedBooking && (() => {
        const room = rooms.find(r => r.id === selectedBooking.roomId);
        return (
          <div className="max-w-4xl mx-auto animate-in zoom-in-95 duration-300">
            <div className="bg-white/90 backdrop-blur-xl p-8 md:p-10 rounded-[2.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-white">
              <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4 mb-8 border-b border-slate-100 pb-8">
                <div>
                  <span className="px-3 py-1 bg-indigo-50 text-indigo-600 text-xs font-bold rounded-lg tracking-wider">ห้องประชุม: {room?.name || 'ไม่ระบุ'}</span>
                  <h3 className="text-3xl font-black text-slate-800 leading-tight mt-3">{selectedBooking.title}</h3>
                  <p className="text-slate-500 font-medium mt-1">ผู้ทำรายการจอง: {selectedBooking.requesterName}</p>
                </div>
                <div className="scale-110 origin-left md:origin-right"><StatusBadge status={selectedBooking.status} type="booking" /></div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-8">
                <div className="space-y-6">
                  <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">ข้อมูลผู้ติดต่อ</h4>
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-slate-400 font-bold border border-slate-200 shadow-sm">
                        <Users size={20} />
                      </div>
                      <div>
                        <p className="font-bold text-slate-800 text-lg">{selectedBooking.requesterName}</p>
                        <p className="text-slate-500 font-medium text-sm">โทร. {selectedBooking.requesterPhone || 'ไม่ระบุ'}</p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 ml-1">วันเวลาการจองใช้งาน</h4>
                    <div className="bg-slate-50 p-5 rounded-3xl text-slate-700 font-medium border border-slate-100 flex flex-col gap-2">
                      <div className="flex justify-between"><span className="text-slate-500">เวลาเริ่มประชุม:</span> <span className="font-bold text-slate-800">{new Date(selectedBooking.startTime).toLocaleString('th-TH')}</span></div>
                      <div className="flex justify-between"><span className="text-slate-500">เวลาเสร็จสิ้น:</span> <span className="font-bold text-slate-800">{new Date(selectedBooking.endTime).toLocaleString('th-TH')}</span></div>
                    </div>
                  </div>
                  {selectedBooking.rejectReason && (selectedBooking.status === 'rejected' || selectedBooking.status === 'cancelled') && (
                    <div className="bg-rose-50 p-5 rounded-3xl border border-rose-100">
                      <h4 className="text-xs font-bold text-rose-500 uppercase tracking-widest mb-2">หมายเหตุ / เหตุผลจากผู้ดูแลระบบ</h4>
                      <p className="text-rose-700 font-medium text-sm whitespace-pre-line">{selectedBooking.rejectReason}</p>
                    </div>
                  )}
                </div>
                
                <div className="space-y-6">
                  <div>
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 ml-1">รายละเอียด / ความต้องการเพิ่มเติม</h4>
                    <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 min-h-[120px] text-slate-700 font-medium whitespace-pre-line">
                      {selectedBooking.details || 'ไม่มีรายละเอียดความต้องการเพิ่มเติม'}
                    </div>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 ml-1">ไฟล์แผนผังการจัดห้อง</h4>
                    {selectedBooking.attachment && selectedBooking.attachment !== 'Error uploading file' ? (
                      <button 
                        type="button"
                        onClick={() => {
                          if (!selectedBooking.attachment.startsWith('data:')) {
                            window.open(selectedBooking.attachment, '_blank');
                          }
                        }}
                        className="w-full flex flex-col items-center justify-center p-6 rounded-3xl border border-slate-200 shadow-sm bg-slate-50 hover:bg-white hover:shadow-md transition-all cursor-pointer group"
                      >
                        <FileText size={42} className="text-indigo-500 mb-2 group-hover:scale-110 transition-transform duration-300" />
                        <span className="font-bold text-slate-700 text-sm">คลิกเพื่อเปิดดูแผนผังการจัดห้อง</span>
                      </button>
                    ) : (
                      <div className="w-full p-6 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-400">
                        <FileText size={28} className="text-slate-300 mb-2" />
                        <p className="font-semibold text-sm">ไม่มีไฟล์แผนผังแนบมา</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {canManageRooms && (selectedBooking.status === 'approved' || selectedBooking.status === 'pending') && (
                <div className="border-t border-slate-100 pt-6 mt-6 flex justify-end">
                  <button 
                    onClick={() => setCancelConfirmModal({ show: true, bookingId: selectedBooking.id, title: selectedBooking.title })}
                    className="px-6 py-3 bg-rose-50 text-rose-600 border border-rose-200 rounded-2xl font-bold hover:bg-rose-600 hover:text-white transition-all flex items-center gap-2 shadow-sm"
                  >
                    <XCircle size={18} /> ยกเลิกการจองห้องประชุมนี้ (Admin)
                  </button>
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {view === 'my_bookings' && (() => {
        const filteredBookings = [...roomBookings]
          .filter(b => {
            const matchDate = !filterDate || new Date(b.startTime).toLocaleDateString('en-CA') === filterDate;
            const matchStatus = filterStatus === 'all' || b.status === filterStatus;
            const matchRoom = filterRoom === 'all' || b.roomId === filterRoom;
            const q = searchQuery.trim().toLowerCase();
            const matchSearch = !q || 
              (b.title && b.title.toLowerCase().includes(q)) ||
              (b.requesterName && b.requesterName.toLowerCase().includes(q)) ||
              (b.requesterPhone && String(b.requesterPhone).includes(q));
            const matchMine = !showOnlyMine || (
              b.createdBy === user.id || 
              (b.requesterName && user.name && b.requesterName.toLowerCase().includes(user.name.toLowerCase()))
            );
            return matchDate && matchStatus && matchRoom && matchSearch && matchMine;
          })
          .sort((a, b) => {
            const timeA = new Date(a.startTime).getTime();
            const timeB = new Date(b.startTime).getTime();
            return sortOrder === 'asc' ? timeA - timeB : timeB - timeA;
          });

        const totalItems = filteredBookings.length;
        const paginatedBookings = filteredBookings.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

        return (
        <div className="bg-white/90 backdrop-blur-xl rounded-[2.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white overflow-hidden flex flex-col animate-in fade-in duration-300">
          <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
               <div className="flex items-center gap-3">
                 <Filter size={20} className="text-slate-400" />
                 <span className="font-bold text-slate-700">ตัวกรองข้อมูลห้องประชุม:</span>
               </div>
               <div className="flex items-center bg-slate-200/70 p-1 rounded-xl w-max">
                 <button 
                   onClick={() => setShowOnlyMine(false)} 
                   className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${!showOnlyMine ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                 >
                   รายการทั้งหมด
                 </button>
                 <button 
                   onClick={() => setShowOnlyMine(true)} 
                   className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${showOnlyMine ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                 >
                   เฉพาะของฉัน
                 </button>
               </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
               <input 
                 type="text" 
                 value={searchQuery} 
                 onChange={e => setSearchQuery(e.target.value)} 
                 placeholder="ค้นหาชื่อเรื่อง, ผู้จอง, เบอร์โทร..."
                 className="p-3 bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-medium text-sm text-slate-700"
               />
               <select 
                 value={filterRoom} 
                 onChange={e => { setFilterRoom(e.target.value); setCurrentPage(1); }} 
                 className="p-3 bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-bold text-sm text-slate-700"
               >
                 <option value="all">ทุกห้องประชุม</option>
                 {rooms.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
               </select>
               <select 
                 value={filterStatus} 
                 onChange={e => { setFilterStatus(e.target.value); setCurrentPage(1); }} 
                 className="p-3 bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-bold text-sm text-slate-700"
               >
                 <option value="all">ทุกสถานะ</option>
                 <option value="pending">รออนุมัติ</option>
                 <option value="approved">อนุมัติแล้ว</option>
                 <option value="rejected">ไม่อนุมัติ</option>
                 <option value="cancelled">ยกเลิก</option>
               </select>
               <input 
                 type="date" 
                 value={filterDate} 
                 onChange={e => { setFilterDate(e.target.value); setCurrentPage(1); }} 
                 className="p-3 bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-medium text-sm text-slate-700"
               />
               <button 
                 onClick={() => { setSortOrder(prev => prev === 'desc' ? 'asc' : 'desc'); setCurrentPage(1); }}
                 className="flex items-center justify-center gap-2 p-3 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
               >
                 <ArrowUpDown size={16} /> 
                 {sortOrder === 'desc' ? 'ใหม่ไปเก่า' : 'เก่าไปใหม่'}
               </button>
            </div>
            {(filterDate || filterRoom !== 'all' || filterStatus !== 'all' || searchQuery || showOnlyMine || sortOrder !== 'desc') && (
               <div className="flex justify-end">
                 <button onClick={() => { setFilterDate(''); setFilterRoom('all'); setFilterStatus('all'); setSearchQuery(''); setShowOnlyMine(false); setSortOrder('desc'); setCurrentPage(1); }} className="text-sm font-bold text-rose-500 hover:text-rose-700 px-3 whitespace-nowrap">ล้างค่าตัวกรอง</button>
               </div>
            )}
          </div>

          <div className="overflow-x-auto hide-scrollbar" style={{ WebkitOverflowScrolling: 'touch' }}>
            <table className="w-full text-left border-collapse min-w-[800px]">
               <thead>
                  <tr className="bg-slate-50/80 text-slate-500 text-sm border-b border-slate-100">
                    <th className="p-6 font-bold uppercase tracking-wider w-16 text-center">ลำดับ</th>
                    <th className="p-6 font-bold uppercase tracking-wider">หัวข้อ / ห้อง</th>
                    <th className="p-6 font-bold uppercase tracking-wider">เวลาจองใช้งาน</th>
                    <th className="p-6 font-bold uppercase tracking-wider">สถานะ</th>
                    <th className="p-6 font-bold uppercase tracking-wider text-center">จัดการ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100/80">
                  {paginatedBookings.map((b, index) => {
                    const room = rooms.find(r => r.id === b.roomId);
                    return (
                    <tr key={b.id} className="hover:bg-slate-50/80 transition-colors group cursor-pointer" onClick={() => viewDetails(b)}>
                      <td className="p-6 text-center font-bold text-slate-400">{(currentPage - 1) * itemsPerPage + index + 1}</td>
                      <td className="p-6">
                        <div className="font-bold text-slate-800 text-lg mb-1 flex items-center gap-2 group-hover:text-blue-600 transition-colors">
                          {b.title}
                        </div>
                        <div className="text-sm font-medium text-slate-500 flex items-center gap-2">
                           <span className="text-indigo-600 font-bold bg-indigo-50 px-2 py-0.5 rounded-lg">{room?.name || 'ไม่ระบุ'}</span> 
                           <span className="text-slate-300">•</span> ผู้จอง: {b.requesterName}
                        </div>
                        {b.attachment && b.attachment !== 'Error uploading file' && (
                          <button 
                            type="button"
                            onClick={(e) => { 
                              e.stopPropagation(); 
                              if(!b.attachment.startsWith('data:')) window.open(b.attachment, '_blank'); 
                            }} 
                            className="text-indigo-600 hover:text-indigo-800 text-xs font-bold flex items-center gap-1 bg-indigo-50 px-2.5 py-1 rounded-lg transition-colors mt-2 w-max"
                          >
                             <FileText size={14}/> ดูแผนผังจัดห้อง
                          </button>
                        )}
                      </td>
                      <td className="p-6">
                        <div className="text-base font-bold text-slate-700">{new Date(b.startTime).toLocaleString('th-TH')}</div>
                        <div className="text-sm font-medium text-slate-400 mt-1">ถึง {new Date(b.endTime).toLocaleString('th-TH')}</div>
                      </td>
                      <td className="p-6">
                        <StatusBadge status={b.status} type="booking" />
                        {b.rejectReason && (b.status === 'rejected' || b.status === 'cancelled') && (
                          <div className="text-xs text-rose-600 bg-rose-50 border border-rose-100 px-2.5 py-1.5 rounded-lg mt-2 max-w-[200px] break-words">
                            <span className="font-bold">หมายเหตุ:</span> {b.rejectReason}
                          </div>
                        )}
                      </td>
                      <td className="p-6 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button onClick={(e) => { e.stopPropagation(); viewDetails(b); }} className="px-4 py-2 text-sm font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-600 hover:text-white rounded-xl transition-all shadow-sm">
                             ดูรายละเอียด
                          </button>
                          {canManageRooms && (b.status === 'approved' || b.status === 'pending') && (
                            <button 
                              onClick={(e) => { e.stopPropagation(); setCancelConfirmModal({ show: true, bookingId: b.id, title: b.title }); }} 
                              className="px-3 py-2 text-sm font-bold text-rose-600 bg-rose-50 hover:bg-rose-600 hover:text-white rounded-xl transition-all shadow-sm"
                              title="ยกเลิกการจอง"
                            >
                              ยกเลิก
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )})}
                  {paginatedBookings.length === 0 && (
                    <tr><td colSpan="5" className="p-12 text-center text-slate-400 font-bold text-lg">ไม่พบข้อมูลตามเงื่อนไขที่กรอง</td></tr>
                  )}
                </tbody>
            </table>
          </div>
          <Pagination totalItems={totalItems} itemsPerPage={itemsPerPage} currentPage={currentPage} onPageChange={setCurrentPage} />
        </div>
      );})()}

      {cancelConfirmModal.show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-[2rem] p-6 max-w-md w-full shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex items-center gap-3 text-rose-600 mb-4">
              <div className="p-3 bg-rose-50 rounded-2xl"><AlertCircle size={24} /></div>
              <h3 className="text-xl font-black text-slate-800">ยืนยันการยกเลิกการจอง</h3>
            </div>
            <p className="text-slate-600 text-sm mb-6 leading-relaxed">
              คุณต้องการยกเลิกการจองห้องประชุมเรื่อง <span className="font-bold text-slate-800">"{cancelConfirmModal.title}"</span> ใช่หรือไม่? <br/>
              <span className="text-xs text-rose-500 mt-1 block">* เมื่อยกเลิกแล้ว ช่วงเวลาดังกล่าวจะถูกเปิดให้ผู้อื่นสามารถจองได้</span>
            </p>
            <div className="flex gap-3">
              <button 
                onClick={() => handleCancelBooking(cancelConfirmModal.bookingId)}
                className="flex-1 bg-rose-600 text-white py-3 rounded-xl font-bold hover:bg-rose-700 transition-all shadow-md"
              >
                ยืนยันการยกเลิก
              </button>
              <button 
                onClick={() => setCancelConfirmModal({ show: false, bookingId: null, title: '' })}
                className="flex-1 bg-slate-100 text-slate-700 py-3 rounded-xl font-bold hover:bg-slate-200 transition-all"
              >
                ปิดหน้าต่าง
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const CarBooking = ({ user, cars, carBookings, setCarBookings }) => {
  const [view, setView] = useState('calendar'); 
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [formData, setFormData] = useState({ requesterName: user.name || '', requesterPhone: '', title: '', destination: '', passengers: 1, startTime: '', endTime: '', attachment: null, selfDrive: false });
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [filterCar, setFilterCar] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterDate, setFilterDate] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showOnlyMine, setShowOnlyMine] = useState(false);
  const [sortOrder, setSortOrder] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => { setCurrentPage(1); }, [filterCar, filterStatus, filterDate, searchQuery, showOnlyMine, sortOrder]);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setErrorMsg('ขนาดไฟล์ใหญ่เกินไป (กรุณาแนบไฟล์ขนาดไม่เกิน 5MB)');
        e.target.value = '';
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => setFormData({ ...formData, attachment: reader.result });
      reader.readAsDataURL(file);
    }
  };

  const handleBook = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (new Date(formData.startTime) >= new Date(formData.endTime)) {
      setErrorMsg('เวลาสิ้นสุดต้องมากกว่าเวลาเริ่มต้น'); return;
    }

    setIsSubmitting(true);
    const newBooking = { 
      id: 'cb' + Date.now(), 
      carId: '', 
      ...formData, 
      status: 'pending', 
      createdBy: user.id, 
      createdAt: new Date().toISOString() 
    };
    setCarBookings([newBooking, ...carBookings]);
    
    const res = await syncToGoogleSheet('addCarBooking', newBooking);
    if (res && res.attachmentUrl) {
      setCarBookings(prev => prev.map(b => b.id === newBooking.id ? { ...b, attachment: res.attachmentUrl } : b));
    }

    setIsSubmitting(false);
    setView('my_bookings');
    setSuccessMsg('ส่งคำขอใช้รถโรงเรียนสำเร็จ! เจ้าหน้าที่จะดำเนินการจัดสรรรถและอนุมัติในลำดับถัดไป');
    setTimeout(() => setSuccessMsg(''), 8000);
    setFormData({ requesterName: user.name || '', requesterPhone: '', title: '', destination: '', passengers: 1, startTime: '', endTime: '', attachment: null, selfDrive: false });
  };

  const viewDetails = (booking) => {
    setSelectedBooking(booking);
    setView('detail');
  };

  const handleDayClick = (day) => {
    const yyyy = day.getFullYear();
    const mm = String(day.getMonth() + 1).padStart(2, '0');
    const dd = String(day.getDate()).padStart(2, '0');
    const dateStr = `${yyyy}-${mm}-${dd}`;
    setFormData(prev => ({
      ...prev,
      startTime: `${dateStr}T08:30`,
      endTime: `${dateStr}T16:30`
    }));
    setView('book');
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col xl:flex-row xl:justify-between xl:items-center gap-6">
        <h2 className="text-3xl font-black text-slate-800 tracking-tight">ระบบจองรถโรงเรียน</h2>
        {view === 'detail' ? (
           <button onClick={() => setView('my_bookings')} className="bg-white text-slate-700 border border-slate-200 px-6 py-3 rounded-2xl font-bold shadow-sm flex items-center gap-2 hover:bg-slate-50 active:scale-95 transition-all">
             กลับหน้ารายการ
           </button>
        ) : (
          <div className="flex bg-slate-200/60 p-1.5 rounded-2xl shadow-inner w-max">
            <button onClick={() => setView('calendar')} className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${view === 'calendar' ? 'bg-white shadow-sm text-teal-600 scale-100' : 'text-slate-500 hover:text-slate-800'}`}>ปฏิทิน</button>
            <button onClick={() => { setView('book'); setErrorMsg(''); }} className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${view === 'book' ? 'bg-white shadow-sm text-teal-600' : 'text-slate-500 hover:text-slate-800'}`}>ขอใช้รถโรงเรียน</button>
            <button onClick={() => setView('my_bookings')} className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${view === 'my_bookings' ? 'bg-white shadow-sm text-teal-600' : 'text-slate-500 hover:text-slate-800'}`}>การจองทั้งหมด</button>
          </div>
        )}
      </div>

      {view === 'calendar' && (
        <ScheduleCalendar 
          bookings={carBookings} 
          items={cars} 
          itemKey="carId" 
          onEventClick={viewDetails}
          onDayClick={handleDayClick}
        />
      )}

      {view === 'book' && (
        <div className="max-w-3xl mx-auto animate-in slide-in-from-bottom-4 duration-500">
          <form onSubmit={handleBook} className="bg-white/90 backdrop-blur-xl p-8 rounded-[2.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-white">
            <div className="flex items-center justify-between mb-8 border-b border-slate-100 pb-6">
              <div>
                <h3 className="text-2xl font-black text-slate-800">แบบฟอร์มขอใช้รถโรงเรียน</h3>
                <p className="text-slate-500 font-medium mt-1">เจ้าหน้าที่จะเป็นผู้พิจารณาจัดสรรรถและพนักงานขับรถให้ตามความเหมาะสม</p>
              </div>
              <button type="button" onClick={() => setView('calendar')} className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-200 transition-colors"><X size={20}/></button>
            </div>
            
            {errorMsg && <div className="mb-6 p-4 bg-rose-50 text-rose-600 text-sm font-bold rounded-2xl border border-rose-100 flex items-center gap-3 animate-bounce"><AlertCircle size={20}/> {errorMsg}</div>}

            <div className="space-y-6">
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex items-center gap-3 mb-6">
                 <input type="checkbox" id="selfDrive" checked={formData.selfDrive} onChange={e => setFormData({...formData, selfDrive: e.target.checked})} className="w-5 h-5 accent-teal-500" />
                 <label htmlFor="selfDrive" className="font-bold text-slate-700 cursor-pointer select-none">ไม่ใช้คนขับรถ (ผู้ขอใช้ขับรถเอง)</label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="block text-sm font-bold text-slate-700 ml-1">ชื่อ-นามสกุล ผู้ขอใช้รถ</label>
                  <input required type="text" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-4 focus:ring-teal-500/20 focus:border-teal-500 outline-none transition-all font-medium"
                    value={formData.requesterName} onChange={e => setFormData({...formData, requesterName: e.target.value})} placeholder="ระบุชื่อของคุณ" />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-bold text-slate-700 ml-1">เบอร์โทรศัพท์ติดต่อ</label>
                  <input required type="tel" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-4 focus:ring-teal-500/20 focus:border-teal-500 outline-none transition-all font-medium"
                    value={formData.requesterPhone} onChange={e => setFormData({...formData, requesterPhone: e.target.value})} placeholder="08X-XXX-XXXX" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-700 ml-1">จุดประสงค์การเดินทาง / ภารกิจ</label>
                <input required type="text" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-4 focus:ring-teal-500/20 focus:border-teal-500 outline-none transition-all font-medium"
                  value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="เช่น ไปราชการ, นำนักเรียนเข้าร่วมแข่งขัน" />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-700 ml-1">สถานที่ปลายทาง</label>
                <input required type="text" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-4 focus:ring-teal-500/20 focus:border-teal-500 outline-none transition-all font-medium"
                  value={formData.destination} onChange={e => setFormData({...formData, destination: e.target.value})} placeholder="ระบุสถานที่ให้ชัดเจน" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="block text-sm font-bold text-slate-700 ml-1">วันและเวลาออกเดินทาง</label>
                  <input required type="datetime-local" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-4 focus:ring-teal-500/20 focus:border-teal-500 outline-none transition-all font-medium"
                    value={formData.startTime} onChange={e => setFormData({...formData, startTime: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-bold text-slate-700 ml-1">วันและเวลากลับ</label>
                  <input required type="datetime-local" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-4 focus:ring-teal-500/20 focus:border-teal-500 outline-none transition-all font-medium"
                    value={formData.endTime} onChange={e => setFormData({...formData, endTime: e.target.value})} />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="block text-sm font-bold text-slate-700 ml-1">จำนวนผู้โดยสารทั้งหมด (คน)</label>
                  <input required type="number" min="1" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-4 focus:ring-teal-500/20 focus:border-teal-500 outline-none transition-all font-medium"
                    value={formData.passengers} onChange={e => setFormData({...formData, passengers: parseInt(e.target.value) || 1})} />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-bold text-slate-700 ml-1">แนบเอกสารอ้างอิง / บันทึกข้อความ (ถ้ามี)</label>
                  <input type="file" onChange={handleFileUpload} className="w-full text-sm text-slate-500 file:mr-4 file:py-3.5 file:px-6 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200 cursor-pointer pt-1" />
                  {formData.attachment && <p className="text-xs text-emerald-600 font-bold ml-2 mt-2">✓ แนบไฟล์สำเร็จแล้ว</p>}
                </div>
              </div>
              <div className="pt-6 flex gap-4">
                <button type="submit" disabled={isSubmitting} className={`flex-1 bg-gradient-to-r from-teal-500 to-emerald-500 text-white py-4 rounded-2xl font-bold text-lg shadow-xl shadow-teal-200 hover:shadow-2xl hover:shadow-teal-300 active:scale-[0.98] transition-all ${isSubmitting ? 'opacity-70 cursor-wait' : ''}`}>
                  {isSubmitting ? 'กำลังส่งข้อมูล...' : 'ส่งคำขอใช้รถโรงเรียน'}
                </button>
                <button type="button" onClick={() => setView('calendar')} disabled={isSubmitting} className="px-8 py-4 bg-slate-100 text-slate-700 rounded-2xl font-bold text-lg hover:bg-slate-200 active:scale-[0.98] transition-all">ยกเลิก</button>
              </div>
            </div>
          </form>
        </div>
      )}

      {view === 'detail' && selectedBooking && (() => {
        const car = cars.find(c => c.id === selectedBooking.carId);
        return (
          <div className="max-w-4xl mx-auto animate-in zoom-in-95 duration-300">
            <div className="bg-white/90 backdrop-blur-xl p-8 md:p-10 rounded-[2.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-white">
              <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4 mb-8 border-b border-slate-100 pb-8">
                <div>
                  <h3 className="text-3xl font-black text-slate-800 leading-tight">{selectedBooking.title}</h3>
                  <p className="text-slate-500 font-medium mt-3 flex items-center gap-2">
                    <MapPin size={18} className="text-rose-400" /> ปลายทาง: <span className="font-bold text-slate-700">{selectedBooking.destination}</span>
                  </p>
                </div>
                <div className="scale-110 origin-left md:origin-right"><StatusBadge status={selectedBooking.status} type="booking" /></div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-8">
                <div className="space-y-6">
                  <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">ข้อมูลผู้จอง</h4>
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-slate-400 font-bold border border-slate-200 shadow-sm">
                        <Users size={20} />
                      </div>
                      <div>
                        <p className="font-bold text-slate-800 text-lg">{selectedBooking.requesterName}</p>
                        <p className="text-slate-500 font-medium text-sm">โทร. {selectedBooking.requesterPhone}</p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 ml-1">เวลาการเดินทาง</h4>
                    <div className="bg-slate-50 p-5 rounded-3xl text-slate-700 font-medium border border-slate-100 flex flex-col gap-2">
                      <div className="flex justify-between"><span className="text-slate-500">เวลาไป:</span> <span className="font-bold">{new Date(selectedBooking.startTime).toLocaleString('th-TH')}</span></div>
                      <div className="flex justify-between"><span className="text-slate-500">เวลากลับ:</span> <span className="font-bold">{new Date(selectedBooking.endTime).toLocaleString('th-TH')}</span></div>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 ml-1">ข้อมูลการจัดสรรรถ</h4>
                    {selectedBooking.status === 'approved' && car ? (
                      <div className="flex items-center justify-between bg-teal-50/50 p-5 rounded-3xl text-teal-800 font-medium border border-teal-100/50">
                         <div className="flex flex-col gap-1">
                            <span className="font-black text-lg text-teal-700">{car.plate}</span>
                            <span className="text-sm">คนขับ: {selectedBooking.selfDrive ? 'ขับเอง' : `${car.driver} (${car.driverPhone || '-'})`}</span>
                         </div>
                         <div className="text-right">
                            <span className="text-xs bg-white px-2 py-1 rounded-lg border border-teal-100 shadow-sm">{car.type}</span>
                            <div className="text-sm mt-2 font-bold">ผู้โดยสาร: {selectedBooking.passengers} คน</div>
                         </div>
                      </div>
                    ) : (
                      <div className="bg-amber-50/60 p-5 rounded-3xl text-amber-800 font-medium border border-amber-100 flex items-center justify-between">
                        <span>{selectedBooking.status === 'pending' ? 'อยู่ระหว่างรอเจ้าหน้าที่จัดสรรรถ' : 'ไม่ได้รับการจัดสรรรถ'}</span>
                        <span className="text-sm font-bold">ผู้โดยสาร: {selectedBooking.passengers} คน</span>
                      </div>
                    )}
                    {selectedBooking.rejectReason && (selectedBooking.status === 'rejected' || selectedBooking.status === 'cancelled') && (
                      <div className="mt-4 bg-rose-50 p-5 rounded-3xl border border-rose-100">
                        <h4 className="text-xs font-bold text-rose-500 uppercase tracking-widest mb-2">หมายเหตุ / เหตุผลจากผู้ดูแลระบบ</h4>
                        <p className="text-rose-700 font-medium text-sm whitespace-pre-line">{selectedBooking.rejectReason}</p>
                      </div>
                    )}
                  </div>
                </div>
                
                <div>
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 ml-1">เอกสารอ้างอิง</h4>
                  {selectedBooking.attachment && selectedBooking.attachment !== 'Error uploading file' ? (
                    <button 
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!selectedBooking.attachment.startsWith('data:')) {
                           window.open(selectedBooking.attachment, '_blank');
                        }
                      }}
                      className="w-full flex flex-col items-center justify-center p-8 rounded-3xl border border-slate-200 shadow-sm bg-slate-50 hover:bg-white hover:shadow-md transition-all cursor-pointer group"
                    >
                      <FileText size={56} className="text-indigo-400 mb-4 group-hover:scale-110 transition-transform duration-300" />
                      <span className="font-bold text-slate-700">คลิกเพื่อดูเอกสารแนบ</span>
                    </button>
                  ) : (
                    <div className="w-full h-64 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-400">
                      <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-4 shadow-sm">
                        <FileText size={28} className="text-slate-300" />
                      </div>
                      <p className="font-semibold">ไม่มีเอกสารอ้างอิงแนบมา</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {view === 'my_bookings' && (() => {
        const filteredBookings = [...carBookings].filter(b => {
          const matchDate = !filterDate || new Date(b.startTime).toLocaleDateString('en-CA') === filterDate;
          const matchStatus = filterStatus === 'all' || b.status === filterStatus;
          const matchCar = filterCar === 'all' || b.carId === filterCar;
          const q = searchQuery.trim().toLowerCase();
          const matchSearch = !q || 
            (b.title && b.title.toLowerCase().includes(q)) ||
            (b.destination && b.destination.toLowerCase().includes(q)) ||
            (b.requesterName && b.requesterName.toLowerCase().includes(q)) ||
            (b.requesterPhone && String(b.requesterPhone).includes(q));
          const matchMine = !showOnlyMine || (
            b.createdBy === user.id || 
            (b.requesterName && user.name && b.requesterName.toLowerCase().includes(user.name.toLowerCase()))
          );
          return matchDate && matchStatus && matchCar && matchSearch && matchMine;
        }).sort((a, b) => {
          const timeA = new Date(a.startTime).getTime();
          const timeB = new Date(b.startTime).getTime();
          return sortOrder === 'asc' ? timeA - timeB : timeB - timeA;
        });

        const totalItems = filteredBookings.length;
        const paginatedBookings = filteredBookings.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

        return (
        <>
          {successMsg && (
            <div className="mb-6 p-4 bg-emerald-50 border border-emerald-100 text-emerald-700 font-medium rounded-2xl flex items-center gap-3 animate-in slide-in-from-top-4 shadow-sm whitespace-pre-line">
              <CheckCircle size={24}/> {successMsg}
            </div>
          )}
          <div className="bg-white/90 backdrop-blur-xl rounded-[2.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white overflow-hidden flex flex-col">
            <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                 <div className="flex items-center gap-3">
                   <Filter size={20} className="text-slate-400" />
                   <span className="font-bold text-slate-700">ตัวกรองข้อมูลรถโรงเรียน:</span>
                 </div>
                 <div className="flex items-center bg-slate-200/70 p-1 rounded-xl w-max">
                   <button 
                     onClick={() => setShowOnlyMine(false)} 
                     className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${!showOnlyMine ? 'bg-white text-teal-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                   >
                     รายการทั้งหมด
                   </button>
                   <button 
                     onClick={() => setShowOnlyMine(true)} 
                     className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${showOnlyMine ? 'bg-white text-teal-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                   >
                     เฉพาะของฉัน
                   </button>
                 </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                 <input 
                   type="text" 
                   value={searchQuery} 
                   onChange={e => setSearchQuery(e.target.value)} 
                   placeholder="ค้นหาเรื่อง, สถานที่, ผู้จอง, เบอร์โทร..."
                   className="p-3 bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-teal-500 font-medium text-sm text-slate-700"
                 />
                 <select 
                   value={filterCar} 
                   onChange={e => { setFilterCar(e.target.value); setCurrentPage(1); }} 
                   className="p-3 bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-teal-500 font-bold text-sm text-slate-700"
                 >
                    <option value="all">รถทุกคัน</option>
                    {cars.map(c => <option key={c.id} value={c.id}>{c.plate}</option>)}
                 </select>
                 <select 
                   value={filterStatus} 
                   onChange={e => { setFilterStatus(e.target.value); setCurrentPage(1); }} 
                   className="p-3 bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-teal-500 font-bold text-sm text-slate-700"
                 >
                    <option value="all">ทุกสถานะ</option>
                    <option value="pending">รออนุมัติ</option>
                    <option value="approved">อนุมัติแล้ว</option>
                    <option value="rejected">ไม่อนุมัติ</option>
                    <option value="cancelled">ยกเลิก</option>
                 </select>
                 <input 
                   type="date" 
                   value={filterDate} 
                   onChange={e => { setFilterDate(e.target.value); setCurrentPage(1); }} 
                   className="p-3 bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-teal-500 font-medium text-sm text-slate-700"
                 />
                 <button 
                   onClick={() => { setSortOrder(prev => prev === 'desc' ? 'asc' : 'desc'); setCurrentPage(1); }}
                   className="flex items-center justify-center gap-2 p-3 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
                 >
                   <ArrowUpDown size={16} /> 
                   {sortOrder === 'desc' ? 'ใหม่ไปเก่า' : 'เก่าไปใหม่'}
                 </button>
              </div>
              {(filterDate || filterCar !== 'all' || filterStatus !== 'all' || searchQuery || showOnlyMine || sortOrder !== 'desc') && (
                 <div className="flex justify-end">
                   <button onClick={() => { setFilterDate(''); setFilterCar('all'); setFilterStatus('all'); setSearchQuery(''); setShowOnlyMine(false); setSortOrder('desc'); setCurrentPage(1); }} className="text-sm font-bold text-rose-500 hover:text-rose-700 px-3 whitespace-nowrap">ล้างค่าตัวกรอง</button>
                 </div>
              )}
            </div>

            <div className="overflow-x-auto hide-scrollbar" style={{ WebkitOverflowScrolling: 'touch' }}>
              <table className="w-full text-left border-collapse min-w-[800px]">
                 <thead>
                    <tr className="bg-slate-50/80 text-slate-500 text-sm border-b border-slate-100">
                      <th className="p-6 font-bold uppercase tracking-wider w-16 text-center">ลำดับ</th>
                      <th className="p-6 font-bold uppercase tracking-wider">เรื่อง / ปลายทาง</th>
                      <th className="p-6 font-bold uppercase tracking-wider">รถที่จัดสรร</th>
                      <th className="p-6 font-bold uppercase tracking-wider">เวลาเดินทาง</th>
                      <th className="p-6 font-bold uppercase tracking-wider">สถานะ</th>
                      <th className="p-6 font-bold uppercase tracking-wider text-center">จัดการ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100/80">
                    {paginatedBookings.map((b, index) => {
                      const car = cars.find(c => c.id === b.carId);
                      return (
                      <tr key={b.id} className="hover:bg-slate-50/80 transition-colors group cursor-pointer" onClick={() => viewDetails(b)}>
                        <td className="p-6 text-center font-bold text-slate-400">{(currentPage - 1) * itemsPerPage + index + 1}</td>
                        <td className="p-6">
                          <div className="font-bold text-slate-800 text-lg mb-1 flex items-center gap-2 group-hover:text-teal-600 transition-colors">
                            {b.title}
                          </div>
                          <div className="text-sm font-medium text-slate-500 flex items-center gap-2"><MapPin size={14} className="text-rose-400"/> {b.destination} <span className="text-slate-300">•</span> ผู้จอง: {b.requesterName}</div>
                        </td>
                        <td className="p-6">
                           {b.status === 'approved' && car ? (
                             <div>
                               <div className="text-base font-bold text-teal-700">{car.plate}</div>
                               <div className="text-xs text-slate-500 mt-0.5">{b.selfDrive ? 'ขับเอง' : `คนขับ: ${car.driver}`}</div>
                             </div>
                           ) : (
                             <span className="text-xs font-bold bg-amber-50 text-amber-700 px-2.5 py-1 rounded-lg border border-amber-200/60">
                               {b.status === 'pending' ? 'รอจัดสรรรถ' : '-'}
                             </span>
                           )}
                        </td>
                        <td className="p-6">
                          <div className="text-base font-bold text-slate-700">{new Date(b.startTime).toLocaleString('th-TH')}</div>
                          <div className="text-sm font-medium text-slate-400 mt-1">ถึง {new Date(b.endTime).toLocaleString('th-TH')}</div>
                        </td>
                        <td className="p-6">
                          <StatusBadge status={b.status} type="booking" />
                          {b.rejectReason && (b.status === 'rejected' || b.status === 'cancelled') && (
                            <div className="text-xs text-rose-600 bg-rose-50 border border-rose-100 px-2.5 py-1.5 rounded-lg mt-2 max-w-[200px] break-words">
                              <span className="font-bold">หมายเหตุ:</span> {b.rejectReason}
                            </div>
                          )}
                        </td>
                        <td className="p-6 text-center">
                          <button onClick={(e) => { e.stopPropagation(); viewDetails(b); }} className="px-4 py-2 text-sm font-bold text-teal-600 bg-teal-50 hover:bg-teal-600 hover:text-white rounded-xl transition-all">ดูรายละเอียด</button>
                        </td>
                      </tr>
                    )})}
                    {paginatedBookings.length === 0 && (
                      <tr><td colSpan="6" className="p-12 text-center text-slate-400 font-bold text-lg">ไม่พบข้อมูลตามเงื่อนไขที่กรอง</td></tr>
                    )}
                  </tbody>
              </table>
            </div>
            <Pagination totalItems={totalItems} itemsPerPage={itemsPerPage} currentPage={currentPage} onPageChange={setCurrentPage} />
          </div>
        </>
      );})()}
    </div>
  );
};

const FoodOrdering = ({ user, foods, foodCategories, foodOrders, setFoodOrders }) => {
  const [view, setView] = useState('menu'); 
  const [cart, setCart] = useState({});
  const [formData, setFormData] = useState({ 
    requesterName: user.name || '', requesterPhone: '', location: '', note: '', 
    deliveryTime: '', timeSlot: ['อาหารกลางวัน'], cateringType: 'สั่งปกติ (A-la-carte)', pax: 1 
  });
  const [activeCategory, setActiveCategory] = useState('all');
  
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterDate, setFilterDate] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => { setCurrentPage(1); }, [filterStatus, filterDate, searchQuery, sortOrder]);
  const totalCartItems = Object.values(cart).reduce((sum, item) => sum + item.qty, 0);

  const updateCart = (foodId, delta, noteStr) => {
    setCart(prev => {
      const updated = { ...prev };
      const currentItem = updated[foodId] || { qty: 0, note: '' };
      let newQty = currentItem.qty + delta;
      
      const food = foods.find(f => f.id === foodId);
      if (food && newQty > food.maxQuantity) newQty = food.maxQuantity;
      
      if (newQty <= 0) {
        delete updated[foodId];
      } else {
        updated[foodId] = {
          qty: newQty,
          note: noteStr !== undefined ? noteStr : currentItem.note
        };
      }
      return updated;
    });
  };

  const getBasePrice = () => Object.keys(cart).reduce((sum, id) => sum + (foods.find(f => f.id === id).price * cart[id].qty), 0);
  const getMultiplier = () => formData.cateringType === 'สั่งปกติ (A-la-carte)' ? 1 : formData.pax;

  const handleOrder = (e) => {
    e.preventDefault();
    if(totalCartItems === 0) return;

    const orderItems = Object.keys(cart).map(foodId => {
      const food = foods.find(f => f.id === foodId);
      return { id: foodId, name: food.name, price: food.price, qty: cart[foodId].qty, note: cart[foodId].note };
    });
    const totalPrice = getBasePrice() * getMultiplier();

    const newOrder = {
      id: 'fo' + Date.now(),
      itemsString: JSON.stringify(orderItems),
      totalPrice,
      ...formData,
      timeSlot: Array.isArray(formData.timeSlot) ? formData.timeSlot.join(', ') : formData.timeSlot,
      status: 'pending',
      createdBy: user.id,
      createdAt: new Date().toISOString()
    };
    
    setFoodOrders([newOrder, ...foodOrders]);
    syncToGoogleSheet('addFoodOrder', newOrder);
    setCart({});
    setView('my_orders');
    setFormData({ requesterName: user.name || '', requesterPhone: '', location: '', note: '', deliveryTime: '', timeSlot: ['อาหารกลางวัน'], cateringType: 'สั่งปกติ (A-la-carte)', pax: 1 });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col xl:flex-row xl:justify-between xl:items-center gap-6">
        <h2 className="text-3xl font-black text-slate-800 tracking-tight">ระบบสั่งอาหาร/เครื่องดื่ม</h2>
        <div className="flex bg-slate-200/60 p-1.5 rounded-2xl shadow-inner w-max">
          <button onClick={() => setView('menu')} className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${view === 'menu' ? 'bg-white shadow-sm text-amber-600 scale-100' : 'text-slate-500 hover:text-slate-800'}`}>เมนูอาหาร</button>
          <button onClick={() => setView('cart')} className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all relative ${view === 'cart' ? 'bg-white shadow-sm text-amber-600' : 'text-slate-500 hover:text-slate-800'}`}>
            ตะกร้าสินค้า
            {totalCartItems > 0 && <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full animate-pulse">{totalCartItems}</span>}
          </button>
          <button onClick={() => setView('my_orders')} className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${view === 'my_orders' ? 'bg-white shadow-sm text-amber-600' : 'text-slate-500 hover:text-slate-800'}`}>ออเดอร์ของฉัน</button>
        </div>
      </div>

      {view === 'menu' && (
        <div className="space-y-6">
          <div className="flex gap-3 overflow-x-auto hide-scrollbar pb-2 pt-1" style={{ WebkitOverflowScrolling: 'touch' }}>
             <button onClick={() => setActiveCategory('all')} className={`whitespace-nowrap px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${activeCategory === 'all' ? 'bg-amber-500 text-white shadow-md shadow-amber-200 scale-105' : 'bg-white text-slate-500 border border-slate-200 hover:bg-slate-50'}`}>ทั้งหมด</button>
             {foodCategories.map(cat => (
               <button key={cat.id} onClick={() => setActiveCategory(cat.name)} className={`whitespace-nowrap px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${activeCategory === cat.name ? 'bg-amber-500 text-white shadow-md shadow-amber-200 scale-105' : 'bg-white text-slate-500 border border-slate-200 hover:bg-slate-50'}`}>
                 {cat.name}
               </button>
             ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
            {foods.filter(f => activeCategory === 'all' || f.category === activeCategory).map(food => {
               const qtyInCart = cart[food.id]?.qty || 0;
               return (
                <div key={food.id} className="bg-white/90 backdrop-blur-xl rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white overflow-hidden flex flex-col group hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)] transition-all duration-300">
                  <div className="relative overflow-hidden h-48 bg-slate-100">
                    {food.image && food.image !== 'Error uploading image' ? (
                       <img 
                         src={food.image.includes('drive.google.com') ? `https://drive.google.com/thumbnail?id=${food.image.match(/\/d\/(.+?)\//)?.[1] || food.image.match(/id=(.+?)$/)?.[1]}&sz=w800` : food.image} 
                         alt={food.name} 
                         className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                         onError={(e) => { e.target.onerror = null; e.target.src = 'https://placehold.co/600x400/f8fafc/64748b?text=Food+Image'; }}
                       />
                    ) : (
                       <div className="w-full h-full flex items-center justify-center text-slate-300"><Utensils size={48}/></div>
                    )}
                    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm text-slate-800 font-black px-3 py-1.5 rounded-xl shadow-sm">
                      ฿{food.price}
                    </div>
                  </div>
                  <div className="p-6 flex-1 flex flex-col">
                    <div className="mb-6 flex-1">
                      <h3 className="text-xl font-black text-slate-800 leading-tight mb-2">{food.name}</h3>
                      <p className="text-sm font-medium text-slate-500">จำนวนที่สามารถสั่งได้: {food.maxQuantity} รายการ</p>
                    </div>
                    <div className="flex items-center justify-between bg-slate-50 rounded-2xl p-2 border border-slate-100">
                       {qtyInCart === 0 ? (
                         <button onClick={() => updateCart(food.id, 1)} className="w-full bg-amber-100 text-amber-700 font-bold py-3 rounded-xl hover:bg-amber-200 active:scale-95 transition-all flex justify-center items-center gap-2">
                           <Plus size={18}/> เพิ่มลงตะกร้า
                         </button>
                       ) : (
                         <div className="w-full flex items-center justify-between px-2">
                           <button onClick={() => updateCart(food.id, -1)} className="w-10 h-10 bg-white rounded-xl shadow-sm text-slate-600 hover:text-rose-500 flex items-center justify-center active:scale-95 transition-all"><Minus size={18}/></button>
                           <span className="font-black text-lg text-slate-800 w-12 text-center">{qtyInCart}</span>
                           <button onClick={() => updateCart(food.id, 1)} className="w-10 h-10 bg-white rounded-xl shadow-sm text-slate-600 hover:text-emerald-500 flex items-center justify-center active:scale-95 transition-all"><Plus size={18}/></button>
                         </div>
                       )}
                    </div>
                  </div>
                </div>
               );
            })}
          </div>
        </div>
      )}

      {view === 'cart' && (
        <div className="max-w-3xl mx-auto animate-in slide-in-from-bottom-4 duration-500">
          <form onSubmit={handleOrder} className="bg-white/90 backdrop-blur-xl p-8 rounded-[2.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-white">
            <div className="flex items-center gap-3 mb-8 border-b border-slate-100 pb-6">
              <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl"><ShoppingCart size={24}/></div>
              <h3 className="text-2xl font-black text-slate-800">สรุปรายการอาหาร</h3>
            </div>
            
            {totalCartItems === 0 ? (
              <div className="text-center py-12">
                 <ShoppingCart size={48} className="mx-auto text-slate-200 mb-4" />
                 <p className="text-lg font-bold text-slate-400">ยังไม่มีรายการอาหารในตะกร้า</p>
                 <button type="button" onClick={() => setView('menu')} className="mt-6 px-6 py-3 bg-amber-100 text-amber-700 rounded-2xl font-bold hover:bg-amber-200 transition-colors">กลับไปเลือกเมนู</button>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                  <div className="space-y-2">
                    <label className="block text-sm font-bold text-slate-700 ml-1">รูปแบบการสั่ง</label>
                    <select value={formData.cateringType} onChange={e => setFormData({...formData, cateringType: e.target.value})} className="w-full p-4 bg-amber-50 border border-amber-200 text-amber-800 rounded-2xl focus:bg-white focus:ring-4 focus:ring-amber-500/20 focus:border-amber-500 outline-none transition-all font-bold">
                       <option value="สั่งปกติ (A-la-carte)">สั่งแยกปกติ (A-la-carte)</option>
                       <option value="จัดเป็นชุด (Set Box)">จัดอาหารเป็นชุด (Set Box)</option>
                       <option value="จัดแบบบุฟเฟ่ต์ (Buffet)">จัดแบบบุฟเฟ่ต์ (Buffet)</option>
                    </select>
                  </div>
                  {formData.cateringType !== 'สั่งปกติ (A-la-carte)' && (
                    <div className="space-y-2 animate-in fade-in zoom-in duration-300">
                      <label className="block text-sm font-bold text-slate-700 ml-1">จำนวนคน (ท่าน)</label>
                      <input required type="number" min="1" className="w-full p-4 bg-white border border-amber-200 rounded-2xl focus:ring-4 focus:ring-amber-500/20 focus:border-amber-500 outline-none transition-all font-bold text-amber-600"
                        value={formData.pax} onChange={e => setFormData({...formData, pax: parseInt(e.target.value) || 1})} />
                    </div>
                  )}
                </div>

                <div className="space-y-4 mb-8 bg-slate-50 p-6 rounded-3xl border border-slate-100">
                   {Object.keys(cart).map(foodId => {
                      const food = foods.find(f => f.id === foodId);
                      const qty = cart[foodId].qty;
                      const note = cart[foodId].note || '';
                      return (
                         <div key={foodId} className="border-b border-slate-200/60 pb-4 last:border-0 last:pb-0">
                            <div className="flex justify-between items-center">
                               <div>
                                  <p className="font-bold text-slate-800 text-base">{food.name}</p>
                                  <p className="text-sm font-medium text-slate-500">{food.price} ฿ {formData.cateringType === 'สั่งปกติ (A-la-carte)' && `x ${qty}`}</p>
                               </div>
                               <div className="font-black text-lg text-slate-800">
                                  {formData.cateringType === 'สั่งปกติ (A-la-carte)' ? food.price * qty : food.price} ฿
                               </div>
                            </div>
                            <div className="mt-3">
                               <input 
                                 type="text" 
                                 placeholder="ระบุรายละเอียดเพิ่มเติมเฉพาะเมนูนี้ (เช่น ไม่เผ็ด, พิเศษ)..." 
                                 className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-sm outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-500/10 transition-all placeholder:text-slate-400"
                                 value={note}
                                 onChange={e => updateCart(foodId, 0, e.target.value)} 
                               />
                            </div>
                         </div>
                      )
                   })}
                   <div className="flex justify-between items-center pt-4 border-t-2 border-slate-200 border-dashed mt-4">
                      <p className="font-bold text-slate-600 text-lg">ราคารวมสุทธิ</p>
                      <div className="text-right">
                        {formData.cateringType !== 'สั่งปกติ (A-la-carte)' && (
                           <p className="text-sm font-bold text-slate-500 mb-1">{getBasePrice()} ฿ x {formData.pax} ท่าน</p>
                        )}
                        <p className="font-black text-4xl text-amber-600">{getBasePrice() * getMultiplier()} ฿</p>
                      </div>
                   </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="block text-sm font-bold text-slate-700 ml-1">ชื่อ-นามสกุล ผู้สั่ง</label>
                    <input required type="text" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-4 focus:ring-amber-500/20 focus:border-amber-500 outline-none transition-all font-medium"
                      value={formData.requesterName} onChange={e => setFormData({...formData, requesterName: e.target.value})} placeholder="ระบุชื่อของคุณ" />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-sm font-bold text-slate-700 ml-1">เบอร์โทรศัพท์</label>
                    <input required type="tel" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-4 focus:ring-amber-500/20 focus:border-amber-500 outline-none transition-all font-medium"
                      value={formData.requesterPhone} onChange={e => setFormData({...formData, requesterPhone: e.target.value})} placeholder="08X-XXX-XXXX" />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-bold text-slate-700 ml-1">สถานที่จัดส่ง / รับอาหาร</label>
                  <input required type="text" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-4 focus:ring-amber-500/20 focus:border-amber-500 outline-none transition-all font-medium"
                    value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} placeholder="เช่น ห้องพักครูหมวดวิทย์, มารับเอง" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <div className="space-y-2">
                     <label className="block text-sm font-bold text-slate-700 ml-1">วันที่ต้องการรับอาหาร</label>
                     <input required type="date" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-4 focus:ring-amber-500/20 focus:border-amber-500 outline-none transition-all font-medium"
                       value={formData.deliveryTime} onChange={e => setFormData({...formData, deliveryTime: e.target.value})} />
                   </div>
                   <div className="space-y-2">
                     <label className="block text-sm font-bold text-slate-700 ml-1">ช่วงเวลาที่รับบริการ (เลือกได้มากกว่า 1)</label>
                     <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl grid grid-cols-2 gap-4">
                        {['เบรคเช้า', 'อาหารกลางวัน', 'เบรคช่วงบ่าย', 'อื่นๆ'].map(slot => (
                           <label key={slot} className="flex items-center gap-3 text-sm font-bold text-slate-700 cursor-pointer select-none">
                              <input 
                                 type="checkbox" 
                                 className="w-5 h-5 accent-amber-500 rounded border-slate-300"
                                 checked={Array.isArray(formData.timeSlot) && formData.timeSlot.includes(slot)}
                                 onChange={(e) => {
                                    let newSlots = Array.isArray(formData.timeSlot) ? [...formData.timeSlot] : [];
                                    if (e.target.checked) newSlots.push(slot);
                                    else newSlots = newSlots.filter(s => s !== slot);
                                    setFormData({...formData, timeSlot: newSlots});
                                 }}
                              />
                              {slot}
                           </label>
                        ))}
                     </div>
                   </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-bold text-slate-700 ml-1">หมายเหตุเพิ่มเติม (สำหรับทั้งออเดอร์)</label>
                  <textarea rows="2" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-4 focus:ring-amber-500/20 focus:border-amber-500 outline-none transition-all font-medium resize-none"
                    value={formData.note} onChange={e => setFormData({...formData, note: e.target.value})} placeholder="เช่น จัดเบรกใส่กล่อง, ขอช้อนส้อม 10 คู่ (ไม่บังคับ)"></textarea>
                </div>
                <div className="pt-6 flex gap-4">
                  <button type="submit" className="flex-1 bg-gradient-to-r from-amber-500 to-orange-500 text-white py-4 rounded-2xl font-bold text-lg shadow-xl shadow-amber-200 hover:shadow-2xl active:scale-[0.98] transition-all">ยืนยันการสั่งอาหาร</button>
                </div>
              </div>
            )}
          </form>
        </div>
      )}

      {view === 'my_orders' && (() => {
        const filteredOrders = [...foodOrders].filter(b => {
          const targetDate = new Date(b.deliveryTime || b.createdAt).toLocaleDateString('en-CA');
          const matchDate = !filterDate || targetDate === filterDate;
          const matchStatus = filterStatus === 'all' || b.status === filterStatus;
          const isOwnerOrAdmin = user.role === 'admin' || b.createdBy === user.id || b.createdBy === 'guest';
          const q = searchQuery.trim().toLowerCase();
          const matchSearch = !q ||
            (b.requesterName && b.requesterName.toLowerCase().includes(q)) ||
            (b.location && b.location.toLowerCase().includes(q)) ||
            (b.requesterPhone && String(b.requesterPhone).includes(q));
          return matchDate && matchStatus && isOwnerOrAdmin && matchSearch;
        }).sort((a, b) => {
          const timeA = new Date(a.deliveryTime || a.createdAt).getTime();
          const timeB = new Date(b.deliveryTime || b.createdAt).getTime();
          return sortOrder === 'asc' ? timeA - timeB : timeB - timeA;
        });

        const totalItems = filteredOrders.length;
        const paginatedOrders = filteredOrders.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

        return (
        <div className="bg-white/90 backdrop-blur-xl rounded-[2.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white overflow-hidden flex flex-col">
          <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex flex-col gap-4">
            <div className="flex items-center gap-3">
               <Filter size={20} className="text-slate-400" />
               <span className="font-bold text-slate-700">ตัวกรองออเดอร์:</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
               <input 
                 type="text" 
                 value={searchQuery} 
                 onChange={e => setSearchQuery(e.target.value)} 
                 placeholder="ค้นหาชื่อผู้สั่ง, สถานที่, เบอร์โทร..."
                 className="p-3 bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-amber-500 font-medium text-sm text-slate-700"
               />
               <select 
                 value={filterStatus} 
                 onChange={e => { setFilterStatus(e.target.value); setCurrentPage(1); }} 
                 className="p-3 bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-amber-500 font-bold text-sm text-slate-700"
               >
                 <option value="all">ทุกสถานะ</option>
                 <option value="pending">รอรับออเดอร์</option>
                 <option value="approved">จัดส่งเรียบร้อยแล้ว</option>
                 <option value="rejected">ยกเลิก</option>
               </select>
               <input 
                 type="date" 
                 value={filterDate} 
                 onChange={e => { setFilterDate(e.target.value); setCurrentPage(1); }} 
                 className="p-3 bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-amber-500 font-medium text-sm text-slate-700"
               />
               <button 
                 onClick={() => { setSortOrder(prev => prev === 'desc' ? 'asc' : 'desc'); setCurrentPage(1); }}
                 className="flex items-center justify-center gap-2 p-3 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
               >
                 <ArrowUpDown size={16} /> 
                 {sortOrder === 'desc' ? 'ใหม่ไปเก่า' : 'เก่าไปใหม่'}
               </button>
            </div>
            {(filterDate || filterStatus !== 'all' || searchQuery || sortOrder !== 'desc') && (
               <div className="flex justify-end">
                 <button onClick={() => { setFilterDate(''); setFilterStatus('all'); setSearchQuery(''); setSortOrder('desc'); setCurrentPage(1); }} className="text-sm font-bold text-rose-500 hover:text-rose-700 px-3 whitespace-nowrap">ล้างค่าตัวกรอง</button>
               </div>
            )}
          </div>

          <div className="overflow-x-auto hide-scrollbar" style={{ WebkitOverflowScrolling: 'touch' }}>
            <table className="w-full text-left border-collapse min-w-[800px]">
               <thead>
                  <tr className="bg-slate-50/80 text-slate-500 text-sm border-b border-slate-100">
                    <th className="p-6 font-bold uppercase tracking-wider w-16 text-center">ลำดับ</th>
                    <th className="p-6 font-bold uppercase tracking-wider w-1/3">รายการอาหาร</th>
                    <th className="p-6 font-bold uppercase tracking-wider">วันเวลา/สถานที่</th>
                    <th className="p-6 font-bold uppercase tracking-wider text-center">ราคารวม</th>
                    <th className="p-6 font-bold uppercase tracking-wider">สถานะ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100/80">
                  {paginatedOrders.map((b, index) => {
                    let parsedItems = [];
                    try { parsedItems = JSON.parse(b.itemsString); } catch(e){}
                    return (
                    <tr key={b.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-6 text-center font-bold text-slate-400">{(currentPage - 1) * itemsPerPage + index + 1}</td>
                      <td className="p-6">
                        <div className="mb-2">
                           <span className="text-xs font-bold bg-amber-100 text-amber-700 px-2 py-1 rounded-lg">{b.cateringType || 'สั่งปกติ (A-la-carte)'}</span>
                        </div>
                        <div className="font-bold text-slate-800 text-base mb-2 space-y-2">
                           {parsedItems.map((item, idx) => (
                              <div key={idx} className="flex flex-col">
                                <div className="flex justify-between">
                                   <span>- {item.name}</span>
                                   {b.cateringType === 'สั่งปกติ (A-la-carte)' && <span className="text-slate-500 text-sm">x{item.qty}</span>}
                                </div>
                                {item.note && <span className="text-xs text-rose-500 mt-0.5 ml-2 font-medium bg-rose-50 px-2 py-0.5 rounded w-max">หมายเหตุ: {item.note}</span>}
                              </div>
                           ))}
                        </div>
                        <div className="text-xs font-medium text-slate-500 mt-3 pt-2 border-t border-slate-200 border-dashed">
                           ทำรายการเมื่อ: {new Date(b.createdAt).toLocaleString('th-TH')}
                        </div>
                      </td>
                      <td className="p-6">
                        <div className="text-sm font-bold text-amber-700 bg-amber-50 px-2 py-1 rounded-lg inline-block mb-2">
                           รับวันที่: {b.deliveryTime ? new Date(b.deliveryTime).toLocaleDateString('th-TH') : 'ไม่ระบุ'} ({b.timeSlot || 'ไม่ระบุ'})
                        </div>
                        <div className="font-bold text-slate-700 text-sm mb-1"><MapPin size={14} className="inline text-rose-400 mr-1"/> {b.location}</div>
                        <div className="text-xs text-slate-500 font-medium">ชื่อ: {b.requesterName}</div>
                        {b.note && <div className="text-xs text-amber-600 font-medium mt-1 bg-amber-50 p-1.5 rounded-lg inline-block">หมายเหตุ: {b.note}</div>}
                      </td>
                      <td className="p-6 text-center">
                        <div className="text-xl font-black text-amber-600">{b.totalPrice} ฿</div>
                        {b.cateringType !== 'สั่งปกติ (A-la-carte)' && <div className="text-xs text-slate-500 font-medium mt-1">สำหรับ {b.pax} ท่าน</div>}
                      </td>
                      <td className="p-6"><StatusBadge status={b.status} type="order" /></td>
                    </tr>
                  )})}
                  {paginatedOrders.length === 0 && (
                    <tr><td colSpan="5" className="p-12 text-center text-slate-400 font-bold text-lg">ไม่พบข้อมูลตามเงื่อนไขที่กรอง</td></tr>
                  )}
                </tbody>
            </table>
          </div>
          <Pagination totalItems={totalItems} itemsPerPage={itemsPerPage} currentPage={currentPage} onPageChange={setCurrentPage} />
        </div>
      );})()}
    </div>
  );
};

const Approvals = ({ user, roomBookings, setRoomBookings, carBookings, setCarBookings, foodOrders, setFoodOrders, rooms, cars }) => {
  const [tab, setTab] = useState(''); 
  const [filterStatus, setFilterStatus] = useState('pending');
  const [filterDate, setFilterDate] = useState('');
  const [sortOrder, setSortOrder] = useState('created_desc'); // event_asc, event_desc, created_asc, created_desc
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;

  // Modal สำหรับจัดสรรรถตอนอนุมัติ
  const [carAssignModal, setCarAssignModal] = useState({ show: false, booking: null, selectedCarId: '' });
  // Modal สำหรับกรอกเหตุผลตอนกดไม่อนุมัติ
  const [rejectModal, setRejectModal] = useState({ show: false, booking: null, type: '', reason: '' });

  const allowedTabs = useMemo(() => {
    const tabs = [];
    if (user.permissions?.includes('all') || user.permissions?.includes('rooms')) tabs.push('rooms');
    if (user.permissions?.includes('all') || user.permissions?.includes('cars')) tabs.push('cars');
    if (user.permissions?.includes('all') || user.permissions?.includes('foods')) tabs.push('foods');
    return tabs;
  }, [user.permissions]);

  useEffect(() => {
    if (!allowedTabs.includes(tab) && allowedTabs.length > 0) {
      setTab(allowedTabs[0]);
    }
  }, [allowedTabs, tab]);

  useEffect(() => { setCurrentPage(1); }, [tab, filterStatus, filterDate, sortOrder]);

  const updateStatus = (list, setList, id, newStatus, rejectReason = undefined) => {
    setList(list.map(item => item.id === id ? { ...item, status: newStatus, ...(rejectReason !== undefined ? { rejectReason } : {}) } : item));
    const payload = { id, status: newStatus };
    if (rejectReason !== undefined) payload.rejectReason = rejectReason;
    if (tab === 'rooms') syncToGoogleSheet('updateRoomStatus', payload);
    if (tab === 'cars') syncToGoogleSheet('updateCarStatus', payload);
    if (tab === 'foods') syncToGoogleSheet('updateFoodOrderStatus', payload);
  };

  const openRejectModal = (booking, type) => {
    setRejectModal({ show: true, booking, type, reason: '' });
  };

  const handleConfirmReject = () => {
    const { booking, type, reason } = rejectModal;
    if (!booking) return;
    if (type === 'rooms') updateStatus(roomBookings, setRoomBookings, booking.id, 'rejected', reason.trim());
    if (type === 'cars') updateStatus(carBookings, setCarBookings, booking.id, 'rejected', reason.trim());
    if (type === 'foods') updateStatus(foodOrders, setFoodOrders, booking.id, 'rejected', reason.trim());
    setRejectModal({ show: false, booking: null, type: '', reason: '' });
  };

  // ตรวจสอบความพร้อมของรถและคนขับในช่วงเวลานั้น
  const getCarAvailabilityInfo = (car, targetBooking) => {
    if (!targetBooking) return { available: true, reason: '' };
    const sTime = new Date(targetBooking.startTime).getTime();
    const eTime = new Date(targetBooking.endTime).getTime();

    for (let b of carBookings) {
      if (b.id === targetBooking.id || b.status !== 'approved') continue;
      const bStart = new Date(b.startTime).getTime();
      const bEnd = new Date(b.endTime).getTime();
      const isOverlapping = (sTime < bEnd && eTime > bStart);

      if (isOverlapping) {
        if (b.carId === car.id) {
          return { available: false, reason: 'ไม่ว่าง - รถติดภารกิจ' };
        }
        if (!targetBooking.selfDrive && !b.selfDrive && car.driver && car.driver !== '-' && car.driver !== 'ไม่มี') {
          const bookedCar = cars.find(c => c.id === b.carId);
          if (bookedCar && bookedCar.driver === car.driver) {
            return { available: false, reason: 'คนขับติดภารกิจขับคันอื่น' };
          }
        }
      }
    }
    return { available: true, reason: '' };
  };

  const openCarAssignModal = (booking) => {
    const firstAvailableCar = cars.find(c => getCarAvailabilityInfo(c, booking).available);
    setCarAssignModal({
      show: true,
      booking,
      selectedCarId: firstAvailableCar ? firstAvailableCar.id : ''
    });
  };

  const handleConfirmCarAssign = () => {
    const { booking, selectedCarId } = carAssignModal;
    if (!booking || !selectedCarId) return;

    setCarBookings(carBookings.map(b => b.id === booking.id ? { ...b, carId: selectedCarId, status: 'approved' } : b));
    syncToGoogleSheet('assignCarToBooking', { id: booking.id, carId: selectedCarId, status: 'approved' });
    setCarAssignModal({ show: false, booking: null, selectedCarId: '' });
  };

  if (allowedTabs.length === 0) {
    return <div className="p-12 text-center text-slate-400 font-bold text-lg">ท่านไม่มีสิทธิ์ในการเข้าถึงระบบอนุมัติส่วนนี้</div>;
  }

  let currentList = tab === 'rooms' ? roomBookings : tab === 'cars' ? carBookings : foodOrders;
  
  const filteredList = [...currentList].filter(b => {
    if (filterStatus !== 'all' && b.status !== filterStatus) return false;
    if (filterDate) {
      const targetDateStr = tab === 'foods' ? (b.deliveryTime || b.createdAt) : b.startTime;
      if (targetDateStr && new Date(targetDateStr).toLocaleDateString('en-CA') !== filterDate) return false;
    }
    return true;
  }).sort((a, b) => {
    const eventTimeA = new Date(tab === 'foods' ? (a.deliveryTime || a.createdAt) : a.startTime).getTime() || 0;
    const eventTimeB = new Date(tab === 'foods' ? (b.deliveryTime || b.createdAt) : b.startTime).getTime() || 0;
    const createdTimeA = new Date(a.createdAt || a.startTime).getTime() || 0;
    const createdTimeB = new Date(b.createdAt || b.startTime).getTime() || 0;

    if (sortOrder === 'event_asc') return eventTimeA - eventTimeB;
    if (sortOrder === 'event_desc') return eventTimeB - eventTimeA;
    if (sortOrder === 'created_asc') return createdTimeA - createdTimeB;
    return createdTimeB - createdTimeA; // created_desc
  });

  const totalItems = filteredList.length;
  const paginatedList = filteredList.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <h2 className="text-3xl font-black text-slate-800 tracking-tight">ระบบอนุมัติการจอง</h2>
      
      <div className="flex gap-4 border-b border-slate-200 mb-6 flex-wrap">
        {allowedTabs.includes('rooms') && (
          <button onClick={() => setTab('rooms')} className={`pb-4 px-2 font-bold text-base transition-all border-b-4 ${tab === 'rooms' ? 'text-indigo-600 border-indigo-600' : 'text-slate-400 border-transparent hover:text-slate-600'}`}>
            การจองห้องประชุม <span className="ml-2 bg-indigo-100 text-indigo-700 py-0.5 px-2.5 rounded-full text-xs">{roomBookings.filter(b=>b.status==='pending').length}</span>
          </button>
        )}
        {allowedTabs.includes('cars') && (
          <button onClick={() => setTab('cars')} className={`pb-4 px-2 font-bold text-base transition-all border-b-4 ${tab === 'cars' ? 'text-teal-600 border-teal-600' : 'text-slate-400 border-transparent hover:text-slate-600'}`}>
            การจองรถโรงเรียน <span className="ml-2 bg-teal-100 text-teal-700 py-0.5 px-2.5 rounded-full text-xs">{carBookings.filter(b=>b.status==='pending').length}</span>
          </button>
        )}
        {allowedTabs.includes('foods') && (
          <button onClick={() => setTab('foods')} className={`pb-4 px-2 font-bold text-base transition-all border-b-4 ${tab === 'foods' ? 'text-amber-600 border-amber-600' : 'text-slate-400 border-transparent hover:text-slate-600'}`}>
            ออเดอร์สั่งอาหาร <span className="ml-2 bg-amber-100 text-amber-700 py-0.5 px-2.5 rounded-full text-xs">{foodOrders.filter(b=>b.status==='pending').length}</span>
          </button>
        )}
      </div>

      <div className="bg-white/90 backdrop-blur-xl rounded-[2.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white overflow-hidden flex flex-col">
        <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex flex-col gap-4">
          <div className="flex items-center gap-3">
             <Filter size={20} className="text-slate-400" />
             <span className="font-bold text-slate-700">ตัวกรองข้อมูล:</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
             <select 
               value={filterStatus} 
               onChange={e => setFilterStatus(e.target.value)} 
               className="p-3 bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 font-bold text-sm text-slate-700"
             >
                <option value="all">ทุกสถานะ</option>
                <option value="pending">รออนุมัติ / รอรับออเดอร์</option>
                <option value="approved">อนุมัติแล้ว / จัดส่งแล้ว</option>
                <option value="rejected">ไม่อนุมัติ / ยกเลิก</option>
                <option value="cancelled">ยกเลิกภายหลัง</option>
             </select>
             <input 
               type="date" 
               value={filterDate} 
               onChange={e => setFilterDate(e.target.value)} 
               className="p-3 bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 font-medium text-sm text-slate-700"
             />
             <select 
               value={sortOrder} 
               onChange={e => setSortOrder(e.target.value)}
               className="p-3 bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 font-bold text-sm text-slate-700"
             >
               <option value="created_desc">เรียง: จองล่าสุดขึ้นก่อน</option>
               <option value="created_asc">เรียง: จองก่อนขึ้นก่อน</option>
               <option value="event_asc">เรียง: วันใช้งานใกล้ถึงก่อน</option>
               <option value="event_desc">เรียง: วันใช้งานไกลสุดก่อน</option>
             </select>
          </div>
          {(filterDate || filterStatus !== 'pending' || sortOrder !== 'created_desc') && (
             <div className="flex justify-end">
               <button onClick={() => { setFilterDate(''); setFilterStatus('pending'); setSortOrder('created_desc'); }} className="text-sm font-bold text-rose-500 hover:text-rose-700 px-3 whitespace-nowrap">รีเซ็ตตัวกรอง (กลับไปดูรออนุมัติ)</button>
             </div>
          )}
        </div>

        <div className="overflow-x-auto hide-scrollbar" style={{ WebkitOverflowScrolling: 'touch' }}>
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-slate-50/80 text-slate-500 text-sm border-b border-slate-100">
                <th className="p-6 font-bold uppercase tracking-wider w-16 text-center">ลำดับ</th>
                <th className="p-6 font-bold uppercase tracking-wider">รายการขออนุมัติ</th>
                <th className="p-6 font-bold uppercase tracking-wider">รายละเอียด / สถานที่</th>
                <th className="p-6 font-bold uppercase tracking-wider">เวลา</th>
                <th className="p-6 font-bold uppercase tracking-wider text-center">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100/80">
              {tab === 'rooms' && paginatedList.map((b, index) => {
                 const room = rooms.find(r => r.id === b.roomId);
                 return (
                  <tr key={b.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-6 text-center font-bold text-slate-400">{(currentPage - 1) * itemsPerPage + index + 1}</td>
                    <td className="p-6">
                      <div className="font-bold text-slate-800 text-lg mb-1">{b.title}</div>
                      <div className="text-sm font-medium text-slate-500">โดย: {b.requesterName} {b.requesterPhone && <span className="text-slate-400 ml-1">({b.requesterPhone})</span>}</div>
                      {b.attachment && b.attachment !== 'Error uploading file' && (
                        <button 
                          type="button"
                          onClick={() => { if(!b.attachment.startsWith('data:')) window.open(b.attachment, '_blank'); }}
                          className="text-indigo-600 hover:text-indigo-800 text-xs font-bold flex items-center gap-1 bg-indigo-50 px-2.5 py-1 rounded-lg transition-colors mt-2 w-max"
                        >
                           <FileText size={14}/> ดูแผนผังจัดห้อง
                        </button>
                      )}
                    </td>
                    <td className="p-6 text-base font-bold text-indigo-700">{room?.name || 'ไม่ระบุ'}</td>
                    <td className="p-6">
                      <div className="text-base font-bold text-slate-700">{new Date(b.startTime).toLocaleString('th-TH')}</div>
                      <div className="text-sm font-medium text-slate-400 mt-1">ถึง {new Date(b.endTime).toLocaleString('th-TH')}</div>
                    </td>
                    <td className="p-6 text-center">
                      {b.status === 'pending' ? (
                        <div className="flex justify-center gap-3">
                          <button onClick={() => updateStatus(roomBookings, setRoomBookings, b.id, 'approved')} className="px-4 py-2 bg-emerald-50 text-emerald-600 rounded-xl font-bold hover:bg-emerald-500 hover:text-white transition-all shadow-sm flex items-center gap-2"><Check size={18}/> อนุมัติ</button>
                          <button onClick={() => openRejectModal(b, 'rooms')} className="px-4 py-2 bg-rose-50 text-rose-600 rounded-xl font-bold hover:bg-rose-500 hover:text-white transition-all shadow-sm flex items-center gap-2"><X size={18}/> ไม่อนุมัติ</button>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center gap-2">
                          <StatusBadge status={b.status} type="booking" />
                          {b.rejectReason && (b.status === 'rejected' || b.status === 'cancelled') && (
                            <span className="text-[11px] text-rose-600 bg-rose-50 px-2 py-1 rounded-lg max-w-[180px] break-words border border-rose-100">
                              {b.rejectReason}
                            </span>
                          )}
                          {b.status === 'approved' && (
                            <button onClick={() => updateStatus(roomBookings, setRoomBookings, b.id, 'cancelled')} className="px-3 py-1.5 bg-rose-50 text-rose-600 border border-rose-200 rounded-xl text-xs font-bold hover:bg-rose-600 hover:text-white transition-all flex items-center gap-1 shadow-sm">
                              <XCircle size={14} /> ยกเลิกการจอง
                            </button>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                )
              })}
              
              {tab === 'cars' && paginatedList.map((b, index) => {
                 const car = cars.find(c => c.id === b.carId);
                 return (
                  <tr key={b.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-6 text-center font-bold text-slate-400">{(currentPage - 1) * itemsPerPage + index + 1}</td>
                    <td className="p-6">
                      <div className="font-bold text-slate-800 text-lg mb-1">{b.title}</div>
                      <div className="text-sm font-medium text-slate-500 flex flex-col gap-1">
                        <span className="flex items-center gap-1"><MapPin size={14} className="text-rose-400"/> ไป: {b.destination} (ผู้โดยสาร {b.passengers} คน)</span>
                        <span>โดย: {b.requesterName} {b.requesterPhone && <span className="text-slate-400 ml-1">({b.requesterPhone})</span>}</span>
                        {b.attachment && b.attachment !== 'Error uploading file' && (
                          <button 
                            type="button"
                            onClick={() => { if(!b.attachment.startsWith('data:')) window.open(b.attachment, '_blank'); }} 
                            className="text-indigo-500 hover:text-indigo-700 flex items-center gap-1 bg-indigo-50 px-2 py-1.5 rounded-lg transition-colors mt-1 w-max text-xs font-bold"
                          >
                             <FileText size={14}/> ดูเอกสารอ้างอิง
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="p-6">
                       {b.status === 'pending' ? (
                         <div>
                           <span className="text-xs font-bold bg-amber-50 text-amber-700 px-2.5 py-1 rounded-lg border border-amber-200 inline-block">
                             รอจัดสรรรถ
                           </span>
                           {b.selfDrive && <span className="ml-2 text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-bold">ขอขับเอง</span>}
                         </div>
                       ) : car ? (
                         <div>
                           <div className="text-base font-bold text-teal-700">{car.plate}</div>
                           <div className="text-xs text-slate-500 mt-0.5">{b.selfDrive ? 'ขับเอง' : `คนขับ: ${car.driver}`}</div>
                         </div>
                       ) : (
                         <span className="text-xs text-slate-400 font-bold">-</span>
                       )}
                    </td>
                    <td className="p-6">
                      <div className="text-base font-bold text-slate-700">{new Date(b.startTime).toLocaleString('th-TH')}</div>
                      <div className="text-sm font-medium text-slate-400 mt-1">ถึง {new Date(b.endTime).toLocaleString('th-TH')}</div>
                    </td>
                    <td className="p-6 text-center">
                      {b.status === 'pending' ? (
                        <div className="flex justify-center gap-3">
                          <button onClick={() => openCarAssignModal(b)} className="px-4 py-2 bg-emerald-50 text-emerald-600 rounded-xl font-bold hover:bg-emerald-500 hover:text-white transition-all shadow-sm flex items-center gap-2"><Check size={18}/> อนุมัติ</button>
                          <button onClick={() => openRejectModal(b, 'cars')} className="px-4 py-2 bg-rose-50 text-rose-600 rounded-xl font-bold hover:bg-rose-500 hover:text-white transition-all shadow-sm flex items-center gap-2"><X size={18}/> ไม่อนุมัติ</button>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center gap-2">
                          <StatusBadge status={b.status} type="booking" />
                          {b.rejectReason && (b.status === 'rejected' || b.status === 'cancelled') && (
                            <span className="text-[11px] text-rose-600 bg-rose-50 px-2 py-1 rounded-lg max-w-[180px] break-words border border-rose-100">
                              {b.rejectReason}
                            </span>
                          )}
                          {b.status === 'approved' && (
                            <button onClick={() => updateStatus(carBookings, setCarBookings, b.id, 'cancelled')} className="px-3 py-1.5 bg-rose-50 text-rose-600 border border-rose-200 rounded-xl text-xs font-bold hover:bg-rose-600 hover:text-white transition-all flex items-center gap-1 shadow-sm">
                              <XCircle size={14} /> ยกเลิกการจอง
                            </button>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                )
              })}

              {tab === 'foods' && paginatedList.map((b, index) => {
                 let parsedItems = [];
                 try { parsedItems = JSON.parse(b.itemsString); } catch(e){}
                 return (
                  <tr key={b.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-6 text-center font-bold text-slate-400">{(currentPage - 1) * itemsPerPage + index + 1}</td>
                    <td className="p-6">
                      <div className="mb-2">
                         <span className="text-xs font-bold bg-amber-100 text-amber-700 px-2 py-1 rounded-lg">{b.cateringType || 'สั่งปกติ (A-la-carte)'}</span>
                      </div>
                      <div className="font-bold text-slate-800 text-sm mb-1 space-y-2">
                         {parsedItems.map((item, idx) => (
                            <div key={idx} className="flex flex-col">
                              <div className="flex justify-between">
                                 <span>- {item.name}</span>
                                 {b.cateringType === 'สั่งปกติ (A-la-carte)' && <span className="text-slate-500 text-sm">x{item.qty}</span>}
                              </div>
                              {item.note && <span className="text-xs text-rose-500 mt-0.5 ml-2 font-medium bg-rose-50 px-2 py-0.5 rounded w-max">หมายเหตุ: {item.note}</span>}
                            </div>
                         ))}
                      </div>
                      <div className="text-xs font-bold text-amber-600 mt-2 bg-amber-50 p-1.5 rounded inline-block">รวม {b.totalPrice} ฿</div>
                    </td>
                    <td className="p-6">
                      <div className="text-sm font-bold text-amber-700 bg-amber-50 px-2 py-1 rounded-lg inline-block mb-1">
                         รับวันที่: {b.deliveryTime ? new Date(b.deliveryTime).toLocaleDateString('th-TH') : 'ไม่ระบุ'} ({b.timeSlot || 'ไม่ระบุ'})
                      </div>
                      <div className="text-sm font-bold text-slate-700 mb-1">{b.location}</div>
                      <div className="text-sm font-medium text-slate-500">โดย: {b.requesterName} {b.requesterPhone && <span className="text-slate-400 ml-1">({b.requesterPhone})</span>}</div>
                      {b.note && <div className="text-xs text-rose-500 mt-1">หมายเหตุ: {b.note}</div>}
                    </td>
                    <td className="p-6">
                      <div className="text-sm font-bold text-slate-700">{new Date(b.createdAt).toLocaleTimeString('th-TH')}</div>
                      <div className="text-xs font-medium text-slate-400 mt-1">{new Date(b.createdAt).toLocaleDateString('th-TH')}</div>
                    </td>
                    <td className="p-6 text-center">
                      {b.status === 'pending' ? (
                        <div className="flex justify-center gap-3">
                          <button onClick={() => updateStatus(foodOrders, setFoodOrders, b.id, 'approved')} className="px-4 py-2 bg-emerald-50 text-emerald-600 rounded-xl font-bold hover:bg-emerald-500 hover:text-white transition-all shadow-sm flex items-center gap-2"><Check size={18}/> รับออเดอร์</button>
                          <button onClick={() => openRejectModal(b, 'foods')} className="px-4 py-2 bg-rose-50 text-rose-600 rounded-xl font-bold hover:bg-rose-500 hover:text-white transition-all shadow-sm flex items-center gap-2"><X size={18}/> ยกเลิก</button>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center gap-2">
                          <StatusBadge status={b.status} type="order" />
                          {b.rejectReason && (b.status === 'rejected' || b.status === 'cancelled') && (
                            <span className="text-[11px] text-rose-600 bg-rose-50 px-2 py-1 rounded-lg max-w-[180px] break-words border border-rose-100">
                              {b.rejectReason}
                            </span>
                          )}
                          {b.status === 'approved' && (
                            <button onClick={() => updateStatus(foodOrders, setFoodOrders, b.id, 'cancelled')} className="px-3 py-1.5 bg-rose-50 text-rose-600 border border-rose-200 rounded-xl text-xs font-bold hover:bg-rose-600 hover:text-white transition-all flex items-center gap-1 shadow-sm">
                              <XCircle size={14} /> ยกเลิกออเดอร์
                            </button>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                )
              })}

              {paginatedList.length === 0 && (
                 <tr><td colSpan="5" className="p-12 text-center text-slate-400 font-bold text-lg">ไม่พบรายการตามตัวกรองที่เลือก</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination totalItems={totalItems} itemsPerPage={itemsPerPage} currentPage={currentPage} onPageChange={setCurrentPage} />
      </div>

      {/* Modal เลือกรถโรงเรียนเพื่ออนุมัติ */}
      {carAssignModal.show && carAssignModal.booking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-[2rem] p-6 max-w-lg w-full shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-100">
              <h3 className="text-xl font-black text-slate-800">จัดสรรรถโรงเรียน</h3>
              <button onClick={() => setCarAssignModal({ show: false, booking: null, selectedCarId: '' })} className="p-2 text-slate-400 hover:bg-slate-100 rounded-full"><X size={20}/></button>
            </div>
            
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 mb-5 space-y-1 text-sm">
              <p className="text-slate-500">ภารกิจ: <span className="font-bold text-slate-800">{carAssignModal.booking.title}</span></p>
              <p className="text-slate-500">ปลายทาง: <span className="font-bold text-slate-700">{carAssignModal.booking.destination}</span></p>
              <p className="text-slate-500">ผู้โดยสาร: <span className="font-bold text-teal-600">{carAssignModal.booking.passengers} คน</span> {carAssignModal.booking.selfDrive && <span className="ml-2 text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded font-bold">ผู้จองขับเอง</span>}</p>
              <p className="text-slate-500 text-xs pt-1">เวลา: {new Date(carAssignModal.booking.startTime).toLocaleString('th-TH')} - {new Date(carAssignModal.booking.endTime).toLocaleString('th-TH')}</p>
            </div>

            <div className="space-y-2 mb-6">
              <label className="block text-sm font-bold text-slate-700">เลือกรถที่ว่างในเวลานี้</label>
              <select 
                value={carAssignModal.selectedCarId}
                onChange={e => setCarAssignModal({ ...carAssignModal, selectedCarId: e.target.value })}
                className="w-full p-4 bg-white border-2 border-teal-100 rounded-2xl outline-none focus:border-teal-500 font-bold text-slate-800 text-sm"
              >
                <option value="">-- กรุณาเลือกรถโรงเรียน --</option>
                {cars.map(c => {
                  const statusInfo = getCarAvailabilityInfo(c, carAssignModal.booking);
                  return (
                    <option key={c.id} value={c.id} disabled={!statusInfo.available}>
                      {statusInfo.available ? '✅' : '❌'} {c.plate} ({c.type}) - จุ {c.capacity} คน [คนขับ: {c.driver}] {!statusInfo.available ? `(${statusInfo.reason})` : ''}
                    </option>
                  );
                })}
              </select>
            </div>

            <div className="flex gap-3">
              <button 
                onClick={handleConfirmCarAssign}
                disabled={!carAssignModal.selectedCarId}
                className="flex-1 bg-teal-600 text-white py-3.5 rounded-2xl font-bold hover:bg-teal-700 transition-all shadow-lg shadow-teal-200 disabled:opacity-50"
              >
                ยืนยันการจัดสรรและอนุมัติ
              </button>
              <button 
                onClick={() => setCarAssignModal({ show: false, booking: null, selectedCarId: '' })}
                className="px-6 py-3.5 bg-slate-100 text-slate-700 rounded-2xl font-bold hover:bg-slate-200 transition-all"
              >
                ยกเลิก
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal กรอกเหตุผล/หมายเหตุเมื่อกดไม่อนุมัติ */}
      {rejectModal.show && rejectModal.booking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-[2rem] p-6 max-w-md w-full shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2 text-rose-600">
                <XCircle size={22} />
                <h3 className="text-xl font-black text-slate-800">ระบุเหตุผลที่ไม่อนุมัติ</h3>
              </div>
              <button onClick={() => setRejectModal({ show: false, booking: null, type: '', reason: '' })} className="p-2 text-slate-400 hover:bg-slate-100 rounded-full"><X size={20}/></button>
            </div>
            
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 mb-4 text-sm">
              <p className="text-slate-500">รายการ: <span className="font-bold text-slate-800">{rejectModal.booking.title || `ออเดอร์ของ ${rejectModal.booking.requesterName}`}</span></p>
              <p className="text-slate-500 mt-1">ผู้ขอใช้: <span className="font-bold text-slate-700">{rejectModal.booking.requesterName}</span></p>
            </div>

            <div className="space-y-2 mb-6">
              <label className="block text-sm font-bold text-slate-700">หมายเหตุ / เหตุผลแจ้งกลับผู้จอง</label>
              <textarea
                rows="3"
                value={rejectModal.reason}
                onChange={e => setRejectModal({ ...rejectModal, reason: e.target.value })}
                placeholder="เช่น ไม่มีรถว่างในวันที่จอง สอบถามเพิ่มเติมติดต่อ 08X-XXX-XXXX"
                className="w-full p-4 bg-white border-2 border-rose-100 rounded-2xl outline-none focus:border-rose-400 font-medium text-slate-800 text-sm resize-none"
              />
            </div>

            <div className="flex gap-3">
              <button 
                onClick={handleConfirmReject}
                className="flex-1 bg-rose-600 text-white py-3.5 rounded-2xl font-bold hover:bg-rose-700 transition-all shadow-lg shadow-rose-200"
              >
                ยืนยันไม่อนุมัติ
              </button>
              <button 
                onClick={() => setRejectModal({ show: false, booking: null, type: '', reason: '' })}
                className="px-6 py-3.5 bg-slate-100 text-slate-700 rounded-2xl font-bold hover:bg-slate-200 transition-all"
              >
                ยกเลิก
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const Reports = ({ user, tickets, roomBookings, carBookings, foodOrders, rooms, cars, foods, categories }) => {
  const [tab, setTab] = useState('');
  const [filterMonth, setFilterMonth] = useState('');

  const allowedTabs = useMemo(() => {
    const tabs = [];
    if (user.permissions?.includes('all') || user.permissions?.includes('helpdesk')) tabs.push('helpdesk');
    if (user.permissions?.includes('all') || user.permissions?.includes('rooms')) tabs.push('rooms');
    if (user.permissions?.includes('all') || user.permissions?.includes('cars')) tabs.push('cars');
    if (user.permissions?.includes('all') || user.permissions?.includes('foods')) tabs.push('foods');
    return tabs;
  }, [user.permissions]);

  useEffect(() => {
    if (!allowedTabs.includes(tab) && allowedTabs.length > 0) {
      setTab(allowedTabs[0]);
    }
  }, [allowedTabs, tab]);

  const uniqueTickets = useMemo(() => Array.from(new Map(tickets.map(item => [item.id, item])).values()), [tickets]);
  const currentTickets = uniqueTickets.filter(t => !filterMonth || (t.createdAt && t.createdAt.startsWith(filterMonth)));
  const currentRoomBookings = roomBookings.filter(b => !filterMonth || (b.startTime && b.startTime.startsWith(filterMonth)));
  const currentCarBookings = carBookings.filter(b => !filterMonth || (b.startTime && b.startTime.startsWith(filterMonth)));
  const currentFoodOrders = foodOrders.filter(b => !filterMonth || ((b.deliveryTime || b.createdAt) && (b.deliveryTime || b.createdAt).startsWith(filterMonth)));

  const totalTickets = currentTickets.length;
  const completedTickets = currentTickets.filter(t => t.status === 'completed').length;
  const pendingTickets = currentTickets.filter(t => t.status === 'pending').length;
  const inProgressTickets = currentTickets.filter(t => t.status === 'in_progress').length;

  const totalRoomBookings = currentRoomBookings.length;
  const approvedRooms = currentRoomBookings.filter(b => b.status === 'approved').length;

  const totalCarBookings = currentCarBookings.length;
  const approvedCars = currentCarBookings.filter(b => b.status === 'approved').length;

  const totalFoodOrders = currentFoodOrders.length;
  const approvedFoods = currentFoodOrders.filter(b => b.status === 'approved').length;
  const pendingFoods = currentFoodOrders.filter(b => b.status === 'pending').length;

  const handleExportPDF = () => window.print();

  const handleExportExcel = () => {
    let dataToExport = [];
    let filename = `report_${filterMonth || 'all'}.csv`;

    if (tab === 'helpdesk') {
      filename = `helpdesk_report_${filterMonth || 'all'}.csv`;
      dataToExport = currentTickets.map(t => ({
        'รหัสงาน': t.id,
        'วันที่แจ้ง': new Date(t.createdAt).toLocaleString('th-TH'),
        'ผู้แจ้ง': t.requesterName,
        'เบอร์โทร': t.requesterPhone,
        'หัวข้อ': t.title,
        'สถานที่': t.location,
        'ประเภท': t.category,
        'สถานะ': t.status === 'pending' ? 'รอรับงาน' : t.status === 'in_progress' ? 'กำลังดำเนินการ' : t.status === 'completed' ? 'เสร็จสิ้น' : 'ยกเลิก'
      }));
    } else if (tab === 'rooms') {
      filename = `room_bookings_report_${filterMonth || 'all'}.csv`;
      dataToExport = currentRoomBookings.map(b => ({
        'เรื่อง': b.title,
        'ห้อง': rooms.find(r => r.id === b.roomId)?.name || 'N/A',
        'ผู้จอง': b.requesterName,
        'เวลาเริ่ม': new Date(b.startTime).toLocaleString('th-TH'),
        'เวลาสิ้นสุด': new Date(b.endTime).toLocaleString('th-TH'),
        'สถานะ': b.status === 'approved' ? 'อนุมัติแล้ว' : b.status === 'pending' ? 'รออนุมัติ' : b.status === 'rejected' ? 'ไม่อนุมัติ' : 'ยกเลิก'
      }));
    } else if (tab === 'cars') {
      filename = `car_bookings_report_${filterMonth || 'all'}.csv`;
      dataToExport = currentCarBookings.map(b => ({
        'ปลายทาง': b.destination,
        'รถ': cars.find(c => c.id === b.carId)?.plate || 'รอจัดสรร',
        'ผู้จอง': b.requesterName,
        'เวลาไป': new Date(b.startTime).toLocaleString('th-TH'),
        'เวลากลับ': new Date(b.endTime).toLocaleString('th-TH'),
        'จำนวนผู้โดยสาร': b.passengers,
        'คนขับ': b.selfDrive ? 'ขับเอง' : cars.find(c => c.id === b.carId)?.driver || 'N/A',
        'สถานะ': b.status === 'approved' ? 'อนุมัติแล้ว' : b.status === 'pending' ? 'รออนุมัติ' : b.status === 'rejected' ? 'ไม่อนุมัติ' : 'ยกเลิก'
      }));
    } else if (tab === 'foods') {
      filename = `food_orders_report_${filterMonth || 'all'}.csv`;
      dataToExport = currentFoodOrders.map(b => ({
        'รหัสออเดอร์': b.id,
        'ผู้สั่ง': b.requesterName,
        'เบอร์โทร': b.requesterPhone,
        'สถานที่จัดส่ง': b.location,
        'เวลาที่ต้องการรับ': b.deliveryTime ? new Date(b.deliveryTime).toLocaleString('th-TH') : 'ไม่ระบุ',
        'รูปแบบ': b.cateringType || 'A-la-carte',
        'จำนวนคน': b.pax || 1,
        'ราคารวม': b.totalPrice,
        'เวลาสั่ง': new Date(b.createdAt).toLocaleString('th-TH'),
        'สถานะ': b.status === 'approved' ? 'เสร็จสิ้น' : b.status === 'pending' ? 'รอรับออเดอร์' : 'ยกเลิก'
      }));
    }

    if(dataToExport.length === 0) return;

    const headers = Object.keys(dataToExport[0]).join(',');
    const rows = dataToExport.map(obj => Object.values(obj).map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const csvContent = "\uFEFF" + headers + '\n' + rows; 
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (allowedTabs.length === 0) {
    return <div className="p-12 text-center text-slate-400 font-bold text-lg">ท่านไม่มีสิทธิ์ในการเข้าถึงรายงานสรุปผล</div>;
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-10 print:p-0 print:space-y-4">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <h2 className="text-3xl font-black text-slate-800 tracking-tight">รายงานสรุปผล</h2>
        
        <div className="flex flex-col sm:flex-row gap-3 print:hidden">
          <div className="flex items-center bg-white border border-slate-200 rounded-xl px-4 py-2 shadow-sm focus-within:ring-2 focus-within:ring-blue-500">
            <span className="text-sm font-bold text-slate-500 mr-3">ประจำเดือน:</span>
            <input 
              type="month" 
              value={filterMonth}
              onChange={(e) => setFilterMonth(e.target.value)}
              className="outline-none text-sm font-bold text-slate-700 cursor-pointer bg-transparent"
            />
            {filterMonth && (
              <button 
                onClick={() => setFilterMonth('')} 
                className="ml-3 text-xs font-bold text-rose-500 hover:text-rose-700 bg-rose-50 px-2 py-1 rounded-lg transition-colors"
              >
                ดูทั้งหมด
              </button>
            )}
          </div>
          
          <div className="flex gap-2">
            <button onClick={handleExportPDF} className="flex flex-1 justify-center items-center gap-2 px-5 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl font-bold hover:bg-slate-50 hover:border-slate-300 shadow-sm transition-all active:scale-95">
              <Printer size={18} /> PDF
            </button>
            <button onClick={handleExportExcel} className="flex flex-1 justify-center items-center gap-2 px-5 py-2.5 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-xl font-bold hover:bg-emerald-500 hover:text-white shadow-sm transition-all active:scale-95">
              <DownloadCloud size={18} /> Excel
            </button>
          </div>
        </div>
      </div>
      
      <div className="flex gap-4 border-b border-slate-200 mb-6 print:hidden flex-wrap">
        {allowedTabs.includes('helpdesk') && <button onClick={() => setTab('helpdesk')} className={`pb-4 px-2 font-bold text-base transition-all border-b-4 ${tab === 'helpdesk' ? 'text-indigo-600 border-indigo-600' : 'text-slate-400 border-transparent hover:text-slate-600'}`}>รายงานแจ้งซ่อม</button>}
        {allowedTabs.includes('rooms') && <button onClick={() => setTab('rooms')} className={`pb-4 px-2 font-bold text-base transition-all border-b-4 ${tab === 'rooms' ? 'text-blue-600 border-blue-600' : 'text-slate-400 border-transparent hover:text-slate-600'}`}>รายงานจองห้องประชุม</button>}
        {allowedTabs.includes('cars') && <button onClick={() => setTab('cars')} className={`pb-4 px-2 font-bold text-base transition-all border-b-4 ${tab === 'cars' ? 'text-teal-600 border-teal-600' : 'text-slate-400 border-transparent hover:text-slate-600'}`}>รายงานจองรถโรงเรียน</button>}
        {allowedTabs.includes('foods') && <button onClick={() => setTab('foods')} className={`pb-4 px-2 font-bold text-base transition-all border-b-4 ${tab === 'foods' ? 'text-amber-600 border-amber-600' : 'text-slate-400 border-transparent hover:text-slate-600'}`}>รายงานสั่งอาหาร</button>}
      </div>

      <div className="hidden print:block mb-6">
        <h3 className="text-xl font-bold border-b border-black pb-2">
          {tab === 'helpdesk' ? 'สรุปรายงานระบบแจ้งซ่อม' : tab === 'rooms' ? 'สรุปรายงานการใช้งานห้องประชุม' : tab === 'cars' ? 'สรุปรายงานการใช้งานรถโรงเรียน' : 'สรุปรายงานออเดอร์สั่งอาหาร'}
        </h3>
        <p className="text-sm mt-2">พิมพ์เมื่อ: {new Date().toLocaleString('th-TH')}</p>
        {filterMonth && <p className="text-sm font-bold text-blue-600">ข้อมูลประจำเดือน: {new Date(filterMonth + '-01').toLocaleString('th-TH', {month: 'long', year: 'numeric'})}</p>}
      </div>

      {tab === 'helpdesk' && (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 print:grid-cols-4">
            <StatCard title="แจ้งซ่อมทั้งหมด" value={totalTickets} icon={<FileText size={28} />} color="from-slate-700 to-slate-900 text-white shadow-slate-200" />
            <StatCard title="เสร็จสิ้น" value={completedTickets} icon={<CheckCircle size={28} />} color="from-emerald-400 to-green-500 text-white shadow-green-200" />
            <StatCard title="กำลังดำเนินการ" value={inProgressTickets} icon={<Wrench size={28} />} color="from-amber-400 to-orange-500 text-white shadow-orange-200" />
            <StatCard title="รอรับงาน" value={pendingTickets} icon={<Clock size={28} />} color="from-rose-500 to-red-500 text-white shadow-red-200" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 print:grid-cols-2">
            <div className="bg-white/90 backdrop-blur-xl p-8 rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white print:shadow-none print:border-slate-200 print:rounded-lg">
              <h3 className="text-xl font-black text-slate-800 mb-6">สัดส่วนสถานะงาน</h3>
              <div className="space-y-6">
                <ProgressBar label="เสร็จสิ้น" count={completedTickets} total={totalTickets} color="bg-emerald-500" />
                <ProgressBar label="กำลังดำเนินการ" count={inProgressTickets} total={totalTickets} color="bg-amber-500" />
                <ProgressBar label="รอรับงาน" count={pendingTickets} total={totalTickets} color="bg-rose-500" />
              </div>
            </div>
            <div className="bg-white/90 backdrop-blur-xl p-8 rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white print:shadow-none print:border-slate-200 print:rounded-lg">
              <h3 className="text-xl font-black text-slate-800 mb-6">แยกตามหมวดหมู่ปัญหา</h3>
              <div className="space-y-6">
                {categories.map(c => {
                  const count = currentTickets.filter(t => t.category === c.name).length;
                  return <ProgressBar key={c.id} label={c.name} count={count} total={totalTickets} color="bg-indigo-500" />;
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'rooms' && (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 print:grid-cols-3">
            <StatCard title="รายการจองทั้งหมด" value={totalRoomBookings} icon={<FileText size={28} />} color="from-blue-500 to-indigo-600 text-white shadow-blue-200" />
            <StatCard title="อนุมัติแล้ว" value={approvedRooms} icon={<CheckCircle size={28} />} color="from-emerald-400 to-green-500 text-white shadow-green-200" />
            <StatCard title="รออนุมัติ" value={currentRoomBookings.filter(b => b.status === 'pending').length} icon={<Clock size={28} />} color="from-amber-400 to-orange-500 text-white shadow-orange-200" />
          </div>
          <div className="bg-white/90 backdrop-blur-xl p-8 rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white print:shadow-none print:border-slate-200 print:rounded-lg">
            <h3 className="text-xl font-black text-slate-800 mb-6">ความถี่ในการใช้งานห้องประชุม</h3>
            <div className="space-y-6">
              {rooms.map(r => {
                const count = currentRoomBookings.filter(b => b.roomId === r.id).length;
                return <ProgressBar key={r.id} label={r.name} count={count} total={totalRoomBookings} color="bg-blue-500" />;
              })}
            </div>
          </div>
        </div>
      )}

      {tab === 'cars' && (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 print:grid-cols-3">
            <StatCard title="รายการจองทั้งหมด" value={totalCarBookings} icon={<FileText size={28} />} color="from-teal-500 to-emerald-600 text-white shadow-teal-200" />
            <StatCard title="อนุมัติแล้ว" value={approvedCars} icon={<CheckCircle size={28} />} color="from-emerald-400 to-green-500 text-white shadow-green-200" />
            <StatCard title="รออนุมัติ" value={currentCarBookings.filter(b => b.status === 'pending').length} icon={<Clock size={28} />} color="from-amber-400 to-orange-500 text-white shadow-orange-200" />
          </div>
          <div className="bg-white/90 backdrop-blur-xl p-8 rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white print:shadow-none print:border-slate-200 print:rounded-lg">
            <h3 className="text-xl font-black text-slate-800 mb-6">สถิติการใช้งานรถโรงเรียน</h3>
            <div className="space-y-6">
              {cars.map(c => {
                const count = currentCarBookings.filter(b => b.carId === c.id).length;
                return <ProgressBar key={c.id} label={`${c.plate} (${c.type})`} count={count} total={totalCarBookings} color="bg-teal-500" />;
              })}
            </div>
          </div>
        </div>
      )}

      {tab === 'foods' && (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 print:grid-cols-3">
            <StatCard title="ออเดอร์ทั้งหมด" value={totalFoodOrders} icon={<FileText size={28} />} color="from-amber-500 to-orange-600 text-white shadow-amber-200" />
            <StatCard title="เสร็จสิ้น/ส่งแล้ว" value={approvedFoods} icon={<CheckCircle size={28} />} color="from-emerald-400 to-green-500 text-white shadow-green-200" />
            <StatCard title="รอรับออเดอร์" value={pendingFoods} icon={<Clock size={28} />} color="from-rose-400 to-red-500 text-white shadow-rose-200" />
          </div>
        </div>
      )}
    </div>
  );
};

// --- Settings (Admin Only) ---
const SettingsView = ({ categories, setCategories, rooms, setRooms, cars, setCars, foodCategories, setFoodCategories, foods, setFoods, admins, setAdmins, loggedInUser }) => {
  const [newCategory, setNewCategory] = useState('');
  const [newFoodCategory, setNewFoodCategory] = useState('');
  const [newRoom, setNewRoom] = useState({ name: '', capacity: '', equipment: '', image: null });
  const [editingRoom, setEditingRoom] = useState(null); 
  const [newCar, setNewCar] = useState({ plate: '', type: 'รถตู้', capacity: '', driver: '', driverPhone: '', image: null });
  const [editingCar, setEditingCar] = useState(null);
  const [newFood, setNewFood] = useState({ name: '', price: '', maxQuantity: '', category: foodCategories[0]?.name || '', image: null });
  const [newAdmin, setNewAdmin] = useState({ username: '', password: '', name: '', permissions: [] });
  
  const [pwdForm, setPwdForm] = useState({ old: '', new: '', confirm: '' });
  const [pwdMsg, setPwdMsg] = useState('');

  const canManageAll = loggedInUser.permissions?.includes('all');
  const canManageHelpdesk = canManageAll || loggedInUser.permissions?.includes('helpdesk');
  const canManageRooms = canManageAll || loggedInUser.permissions?.includes('rooms');
  const canManageCars = canManageAll || loggedInUser.permissions?.includes('cars');
  const canManageFoods = canManageAll || loggedInUser.permissions?.includes('foods');

  const handleAddCategory = () => {
    if (!newCategory) return;
    const catObj = { id: 'cat' + Date.now(), name: newCategory };
    setCategories([...categories, catObj]);
    syncToGoogleSheet('addCategory', catObj);
    setNewCategory('');
  };

  const handleAddFoodCategory = () => {
    if (!newFoodCategory) return;
    const catObj = { id: 'fcat' + Date.now(), name: newFoodCategory };
    setFoodCategories([...foodCategories, catObj]);
    syncToGoogleSheet('addFoodCategory', catObj);
    setNewFoodCategory('');
  };

  const handleRoomImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setNewRoom({ ...newRoom, image: reader.result });
      reader.readAsDataURL(file);
    }
  };

  const handleAddRoom = async () => {
    if (!newRoom.name) return;
    if (editingRoom) {
      const updatedRoom = { ...editingRoom, ...newRoom };
      setRooms(rooms.map(r => r.id === editingRoom.id ? updatedRoom : r));
      await syncToGoogleSheet('updateRoom', updatedRoom);
      setEditingRoom(null);
    } else {
      const roomObj = { 
        id: 'r' + Date.now(), 
        ...newRoom, 
        status: 'ready'
      };
      setRooms([...rooms, roomObj]);
      await syncToGoogleSheet('addRoom', roomObj);
    }
    setNewRoom({ name: '', capacity: '', equipment: '', image: null });
  };

  const handleCarImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setNewCar({ ...newCar, image: reader.result });
      reader.readAsDataURL(file);
    }
  };

  const handleAddCar = async () => {
    if (!newCar.plate) return;
    if (editingCar) {
      const updatedCar = { ...editingCar, ...newCar };
      setCars(cars.map(c => c.id === editingCar.id ? updatedCar : c));
      await syncToGoogleSheet('updateCar', updatedCar);
      setEditingCar(null);
    } else {
      const carObj = { 
        id: 'c' + Date.now(), 
        ...newCar, 
        status: 'ready'
      };
      setCars([...cars, carObj]);
      await syncToGoogleSheet('addCar', carObj);
    }
    setNewCar({ plate: '', type: 'รถตู้', capacity: '', driver: '', driverPhone: '', image: null });
  };

  const handleFoodImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setNewFood({ ...newFood, image: reader.result });
      reader.readAsDataURL(file);
    }
  };

  const handleAddFood = () => {
    if (!newFood.name || !newFood.price) return;
    const foodItem = { 
      id: 'f' + Date.now(), 
      ...newFood,
      category: newFood.category || foodCategories[0]?.name || 'ไม่มีหมวดหมู่',
      price: parseInt(newFood.price),
      maxQuantity: parseInt(newFood.maxQuantity || 50)
    };
    setFoods([...foods, foodItem]);
    syncToGoogleSheet('addFoodItem', foodItem);
    setNewFood({ name: '', price: '', maxQuantity: '', category: foodCategories[0]?.name || '', image: null });
  };

  const handlePermissionChange = (val) => {
     if (val === 'all') {
         setNewAdmin({...newAdmin, permissions: ['all']});
     } else {
         let perms = newAdmin.permissions.filter(p => p !== 'all');
         if (perms.includes(val)) {
             perms = perms.filter(p => p !== val);
         } else {
             perms.push(val);
         }
         setNewAdmin({...newAdmin, permissions: perms});
     }
  };

  const handleAddAdmin = () => {
    if (!newAdmin.username || !newAdmin.password) return;
    const permissionsString = newAdmin.permissions.length > 0 ? newAdmin.permissions.join(',') : 'all';
    const adminObj = { id: 'a' + Date.now(), ...newAdmin, permissions: permissionsString };
    setAdmins([...admins, adminObj]);
    syncToGoogleSheet('addAdmin', adminObj);
    setNewAdmin({ username: '', password: '', name: '', permissions: [] });
  };

  const handleDeleteAdmin = (id) => {
    if(admins.length <= 1) return;
    setAdmins(admins.filter(a => a.id !== id));
    syncToGoogleSheet('deleteAdmin', { id });
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    const currentAdmin = admins.find(a => a.id === loggedInUser.id);
    if (pwdForm.old !== currentAdmin.password) {
      setPwdMsg('รหัสผ่านเดิมไม่ถูกต้อง'); return;
    }
    if (pwdForm.new !== pwdForm.confirm) {
      setPwdMsg('รหัสผ่านใหม่และการยืนยันไม่ตรงกัน'); return;
    }
    
    const updatedAdmins = admins.map(a => a.id === loggedInUser.id ? { ...a, password: pwdForm.new } : a);
    setAdmins(updatedAdmins);
    syncToGoogleSheet('updateAdminPassword', { id: loggedInUser.id, password: pwdForm.new });

    setPwdMsg('เปลี่ยนรหัสผ่านสำเร็จ!');
    setPwdForm({ old: '', new: '', confirm: '' });
    setTimeout(() => setPwdMsg(''), 3000);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-10">
      <h2 className="text-3xl font-black text-slate-800 tracking-tight">ตั้งค่าระบบ</h2>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">

        {/* Change Admin Password */}
        <div className="bg-white/90 backdrop-blur-xl p-8 rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white">
          <div className="flex items-center gap-3 mb-6 border-b border-slate-100 pb-4">
             <div className="p-2 bg-slate-100 text-slate-600 rounded-xl"><Lock size={20}/></div>
             <h3 className="text-xl font-bold text-slate-800">เปลี่ยนรหัสผ่านของฉัน</h3>
          </div>
          <form onSubmit={handleChangePassword} className="space-y-4">
            {pwdMsg && <div className={`p-4 text-sm font-bold rounded-2xl ${pwdMsg.includes('สำเร็จ') ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-rose-50 text-rose-600 border border-rose-100'}`}>{pwdMsg}</div>}
            <input type="password" required value={pwdForm.old} onChange={e=>setPwdForm({...pwdForm, old: e.target.value})} placeholder="รหัสผ่านเดิม" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-4 focus:ring-slate-500/20 focus:border-slate-500 outline-none transition-all font-medium" />
            <input type="password" required value={pwdForm.new} onChange={e=>setPwdForm({...pwdForm, new: e.target.value})} placeholder="รหัสผ่านใหม่" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-4 focus:ring-slate-500/20 focus:border-slate-500 outline-none transition-all font-medium" />
            <input type="password" required value={pwdForm.confirm} onChange={e=>setPwdForm({...pwdForm, confirm: e.target.value})} placeholder="ยืนยันรหัสผ่านใหม่" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-4 focus:ring-slate-500/20 focus:border-slate-500 outline-none transition-all font-medium" />
            <button type="submit" className="px-6 py-4 bg-slate-900 text-white rounded-2xl font-bold text-sm hover:bg-black hover:shadow-lg shadow-slate-900/20 active:scale-95 transition-all w-full mt-2">อัปเดตรหัสผ่าน</button>
          </form>
        </div>

        {/* จัดการ Admin */}
        {canManageAll && (
          <div className="bg-white/90 backdrop-blur-xl p-8 rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white">
            <div className="flex items-center gap-3 mb-6 border-b border-slate-100 pb-4">
               <div className="p-2 bg-rose-50 text-rose-600 rounded-xl"><ShieldAlert size={20}/></div>
               <h3 className="text-xl font-bold text-slate-800">จัดการรายชื่อผู้ดูแลระบบ</h3>
            </div>
            <ul className="space-y-3 mb-6 max-h-40 overflow-y-auto pr-2 hide-scrollbar">
              {admins.map(a => (
                <li key={a.id} className="flex justify-between items-center p-3.5 bg-slate-50/50 hover:bg-slate-50 rounded-2xl border border-slate-100 transition-colors group">
                  <div>
                    <span className="text-sm font-bold text-slate-800 block">{a.name}</span>
                    <span className="text-xs font-medium text-slate-500">Username: {a.username}</span>
                  </div>
                  {a.id !== loggedInUser.id && (
                    <button onClick={() => handleDeleteAdmin(a.id)} className="text-rose-400 hover:text-rose-600 bg-white p-1.5 rounded-lg shadow-sm group-hover:shadow transition-all"><X size={16}/></button>
                  )}
                </li>
              ))}
            </ul>
            <div className="space-y-3 pt-4 border-t border-slate-100">
              <p className="text-sm font-black text-slate-700 uppercase tracking-widest">เพิ่มผู้ดูแลระบบ</p>
              <input type="text" value={newAdmin.name} onChange={e => setNewAdmin({...newAdmin, name: e.target.value})} placeholder="ชื่อ - นามสกุล" className="w-full p-3 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-rose-500/20 outline-none font-medium text-sm transition-all" />
              <div className="flex gap-3">
                <input type="text" value={newAdmin.username} onChange={e => setNewAdmin({...newAdmin, username: e.target.value})} placeholder="Username" className="flex-1 p-3 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-rose-500/20 outline-none font-medium text-sm transition-all" />
                <input type="text" value={newAdmin.password} onChange={e => setNewAdmin({...newAdmin, password: e.target.value})} placeholder="Password" className="flex-1 p-3 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-rose-500/20 outline-none font-medium text-sm transition-all" />
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2 mt-2">
                 <p className="text-xs font-bold text-slate-700 mb-2">สิทธิ์การจัดการระบบ (เลือกได้มากกว่า 1)</p>
                 <label className="flex items-center gap-2 text-sm text-slate-600"><input type="checkbox" checked={newAdmin.permissions.includes('helpdesk')} onChange={()=>handlePermissionChange('helpdesk')} /> ระบบแจ้งซ่อม</label>
                 <label className="flex items-center gap-2 text-sm text-slate-600"><input type="checkbox" checked={newAdmin.permissions.includes('rooms')} onChange={()=>handlePermissionChange('rooms')} /> ระบบจองห้องประชุม</label>
                 <label className="flex items-center gap-2 text-sm text-slate-600"><input type="checkbox" checked={newAdmin.permissions.includes('cars')} onChange={()=>handlePermissionChange('cars')} /> ระบบจองรถโรงเรียน</label>
                 <label className="flex items-center gap-2 text-sm text-slate-600"><input type="checkbox" checked={newAdmin.permissions.includes('foods')} onChange={()=>handlePermissionChange('foods')} /> ระบบสั่งอาหาร</label>
                 <label className="flex items-center gap-2 text-sm text-rose-600 font-bold border-t border-slate-200 pt-2"><input type="checkbox" checked={newAdmin.permissions.includes('all')} onChange={()=>handlePermissionChange('all')} className="accent-rose-500" /> ผู้ดูแลระบบสูงสุด (จัดการได้ทุกระบบ)</label>
              </div>
              <button onClick={handleAddAdmin} className="w-full mt-2 px-4 py-3 bg-rose-600 text-white rounded-2xl font-bold text-sm hover:bg-rose-700 shadow-md active:scale-95 transition-all">บันทึก Admin ใหม่</button>
            </div>
          </div>
        )}

        {/* จัดการหมวดหมู่แจ้งซ่อม */}
        {canManageHelpdesk && (
          <div className="bg-white/90 backdrop-blur-xl p-8 rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white h-max">
            <div className="flex items-center gap-3 mb-6 border-b border-slate-100 pb-4">
               <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl"><Wrench size={20}/></div>
               <h3 className="text-xl font-bold text-slate-800">หมวดหมู่แจ้งซ่อม</h3>
            </div>
            <ul className="space-y-3 mb-6">
              {categories.map(c => (
                <li key={c.id} className="flex justify-between items-center p-3.5 bg-slate-50/50 hover:bg-slate-50 rounded-2xl border border-slate-100 transition-colors group">
                  <span className="text-sm font-bold text-slate-700">{c.name}</span>
                  <button onClick={() => {
                    setCategories(categories.filter(cat => cat.id !== c.id));
                    syncToGoogleSheet('deleteCategory', { id: c.id });
                  }} className="text-rose-400 hover:text-rose-600 bg-white p-1.5 rounded-lg shadow-sm group-hover:shadow transition-all"><X size={16}/></button>
                </li>
              ))}
            </ul>
            <div className="flex gap-3">
              <input type="text" value={newCategory} onChange={e => setNewCategory(e.target.value)} placeholder="เพิ่มหมวดหมู่ใหม่..." className="flex-1 p-3 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-2 focus:ring-indigo-500/20 outline-none font-medium text-sm transition-all" />
              <button onClick={handleAddCategory} className="px-5 py-3 bg-indigo-600 text-white rounded-2xl font-bold text-sm hover:bg-indigo-700 shadow-md active:scale-95 transition-all">เพิ่ม</button>
            </div>
          </div>
        )}

        {/* จัดการหมวดหมู่อาหาร */}
        {canManageFoods && (
          <div className="bg-white/90 backdrop-blur-xl p-8 rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white h-max">
            <div className="flex items-center gap-3 mb-6 border-b border-slate-100 pb-4">
               <div className="p-2 bg-amber-50 text-amber-600 rounded-xl"><Utensils size={20}/></div>
               <h3 className="text-xl font-bold text-slate-800">หมวดหมู่เมนูอาหาร</h3>
            </div>
            <ul className="space-y-3 mb-6">
              {foodCategories.map(c => (
                <li key={c.id} className="flex justify-between items-center p-3.5 bg-slate-50/50 hover:bg-slate-50 rounded-2xl border border-slate-100 transition-colors group">
                  <span className="text-sm font-bold text-slate-700">{c.name}</span>
                  <button onClick={() => {
                     setFoodCategories(foodCategories.filter(cat => cat.id !== c.id));
                     syncToGoogleSheet('deleteFoodCategory', { id: c.id });
                  }} className="text-rose-400 hover:text-rose-600 bg-white p-1.5 rounded-lg shadow-sm group-hover:shadow transition-all"><X size={16}/></button>
                </li>
              ))}
            </ul>
            <div className="flex gap-3">
              <input type="text" value={newFoodCategory} onChange={e => setNewFoodCategory(e.target.value)} placeholder="เพิ่มหมวดหมู่อาหารใหม่..." className="flex-1 p-3 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-2 focus:ring-amber-500/20 outline-none font-medium text-sm transition-all" />
              <button onClick={handleAddFoodCategory} className="px-5 py-3 bg-amber-50 text-amber-700 border border-amber-200 rounded-2xl font-bold text-sm hover:bg-amber-100 shadow-sm active:scale-95 transition-all">เพิ่ม</button>
            </div>
          </div>
        )}

        {/* จัดการรายการเมนูอาหาร */}
        {canManageFoods && (
          <div className="bg-white/90 backdrop-blur-xl p-8 rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white xl:col-span-2">
            <div className="flex items-center gap-3 mb-6 border-b border-slate-100 pb-4">
               <div className="p-2 bg-amber-50 text-amber-600 rounded-xl"><ShoppingCart size={20}/></div>
               <h3 className="text-xl font-bold text-slate-800">จัดการรายการเมนูอาหาร</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8 max-h-64 overflow-y-auto pr-2 hide-scrollbar">
              {foods.map(f => (
                <div key={f.id} className="flex justify-between items-center p-4 bg-slate-50/50 hover:bg-slate-50 rounded-2xl border border-slate-100 transition-colors group">
                  <div>
                    <span className="text-sm font-bold text-slate-800 block">{f.name}</span>
                    <span className="text-xs font-medium text-slate-500">ราคา: {f.price} ฿ | หมวด: {f.category}</span>
                  </div>
                  <button onClick={() => {
                     setFoods(foods.filter(item => item.id !== f.id));
                     syncToGoogleSheet('deleteFoodItem', { id: f.id });
                  }} className="text-rose-400 hover:text-rose-600 bg-white p-1.5 rounded-lg shadow-sm group-hover:shadow transition-all"><X size={16}/></button>
                </div>
              ))}
            </div>
            <div className="space-y-4 bg-slate-50/50 p-6 rounded-3xl border border-slate-100">
              <p className="text-sm font-black text-slate-700 uppercase tracking-widest">เพิ่มเมนูอาหารใหม่</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input type="text" value={newFood.name} onChange={e => setNewFood({...newFood, name: e.target.value})} placeholder="ชื่อเมนูอาหาร" className="p-3.5 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-amber-500/20 outline-none font-medium text-sm transition-all" />
                <select value={newFood.category} onChange={e => setNewFood({...newFood, category: e.target.value})} className="p-3.5 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-amber-500/20 outline-none font-bold text-sm transition-all">
                  <option value="">-- เลือกหมวดหมู่ --</option>
                  {foodCategories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                </select>
                <input type="number" value={newFood.price} onChange={e => setNewFood({...newFood, price: e.target.value})} placeholder="ราคา (บาท)" className="p-3.5 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-amber-500/20 outline-none font-medium text-sm transition-all" />
                <input type="number" value={newFood.maxQuantity} onChange={e => setNewFood({...newFood, maxQuantity: e.target.value})} placeholder="โควต้าต่อวัน (เช่น 50)" className="p-3.5 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-amber-500/20 outline-none font-medium text-sm transition-all" />
                <div className="sm:col-span-2 flex items-center gap-4">
                   <input type="file" accept="image/*" onChange={handleFoodImageUpload} className="flex-1 text-sm text-slate-500 file:mr-4 file:py-3.5 file:px-6 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-amber-100 file:text-amber-700 hover:file:bg-amber-200 cursor-pointer" />
                   {newFood.image && <img src={newFood.image} className="w-12 h-12 rounded-xl object-cover border" alt="Preview"/>}
                </div>
              </div>
              <button onClick={handleAddFood} className="w-full mt-2 px-4 py-4 bg-slate-900 text-white rounded-2xl font-bold text-sm hover:bg-amber-600 shadow-md active:scale-95 transition-all">บันทึกเมนูอาหาร</button>
            </div>
          </div>
        )}

        {/* จัดการข้อมูลห้องประชุม */}
        {canManageRooms && (
          <div className="bg-white/90 backdrop-blur-xl p-8 rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white xl:col-span-2">
            <div className="flex items-center gap-3 mb-6 border-b border-slate-100 pb-4">
               <div className="p-2 bg-blue-50 text-blue-600 rounded-xl"><CalendarDays size={20}/></div>
               <h3 className="text-xl font-bold text-slate-800">ข้อมูลห้องประชุม</h3>
            </div>
            <ul className="space-y-3 mb-8 max-h-64 overflow-y-auto pr-2 hide-scrollbar">
              {rooms.map(r => (
                <li key={r.id} className="flex justify-between items-center p-4 bg-slate-50/50 hover:bg-slate-50 rounded-2xl border border-slate-100 transition-colors group">
                  <div>
                    <span className="text-sm font-bold text-slate-800 block mb-1">{r.name}</span>
                    <span className="text-xs font-medium text-slate-500 bg-white px-2 py-1 rounded-lg border border-slate-100">ความจุ: {r.capacity || '-'} ท่าน | อุปกรณ์: {r.equipment || '-'}</span>
                  </div>
                  <div className="flex gap-2 ml-2">
                    <button onClick={() => { 
                      setEditingRoom(r); 
                      setNewRoom({name: r.name, capacity: r.capacity, equipment: r.equipment, image: r.image}); 
                    }} className="text-indigo-400 hover:text-indigo-600 bg-white p-1.5 rounded-lg shadow-sm group-hover:shadow transition-all"><Edit size={16}/></button>
                    <button onClick={() => {
                       setRooms(rooms.filter(room => room.id !== r.id));
                       syncToGoogleSheet('deleteRoom', { id: r.id });
                    }} className="text-rose-400 hover:text-rose-600 bg-white p-1.5 rounded-lg shadow-sm group-hover:shadow transition-all"><X size={16}/></button>
                  </div>
                </li>
              ))}
            </ul>
            <div className="space-y-4 bg-slate-50/50 p-6 rounded-3xl border border-slate-100">
              <div className="flex justify-between items-center">
                 <p className="text-sm font-black text-slate-700 uppercase tracking-widest">{editingRoom ? 'แก้ไขห้องประชุม' : 'เพิ่มห้องประชุมใหม่'}</p>
                 {editingRoom && <button onClick={() => { setEditingRoom(null); setNewRoom({ name: '', capacity: '', equipment: '', image: null }); }} className="text-xs font-bold text-rose-500 hover:underline">ยกเลิกการแก้ไข</button>}
              </div>
              <input type="text" value={newRoom.name} onChange={e => setNewRoom({...newRoom, name: e.target.value})} placeholder="ชื่อห้องประชุม" className="w-full p-3.5 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500/20 outline-none font-medium text-sm transition-all" />
              <div className="flex gap-3">
                <input type="number" value={newRoom.capacity} onChange={e => setNewRoom({...newRoom, capacity: e.target.value})} placeholder="ความจุ (ท่าน)" className="w-1/3 p-3.5 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500/20 outline-none font-medium text-sm transition-all" />
                <input type="text" value={newRoom.equipment} onChange={e => setNewRoom({...newRoom, equipment: e.target.value})} placeholder="อุปกรณ์ (เช่น Projector)" className="flex-1 p-3.5 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500/20 outline-none font-medium text-sm transition-all" />
              </div>
              
              <div className="flex items-center gap-4">
                <input type="file" accept="image/*" onChange={handleRoomImageUpload} className="flex-1 text-sm text-slate-500 file:mr-4 file:py-3.5 file:px-6 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-blue-100 file:text-blue-700 hover:file:bg-blue-200 cursor-pointer" />
                {newRoom.image && <img src={newRoom.image} className="w-12 h-12 rounded-xl object-cover border" alt="Preview"/>}
              </div>

              <button onClick={handleAddRoom} className="w-full mt-2 px-4 py-4 bg-slate-900 text-white rounded-2xl font-bold text-sm hover:bg-blue-600 shadow-md active:scale-95 transition-all">
                 {editingRoom ? 'อัปเดตข้อมูลห้อง' : 'บันทึกข้อมูลห้อง'}
              </button>
            </div>
          </div>
        )}

        {/* จัดการข้อมูลรถโรงเรียน */}
        {canManageCars && (
          <div className="bg-white/90 backdrop-blur-xl p-8 rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white xl:col-span-2">
            <div className="flex items-center gap-3 mb-6 border-b border-slate-100 pb-4">
               <div className="p-2 bg-teal-50 text-teal-600 rounded-xl"><Car size={20}/></div>
               <h3 className="text-xl font-bold text-slate-800">ข้อมูลรถโรงเรียน</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8 max-h-64 overflow-y-auto pr-2 hide-scrollbar">
              {cars.map(c => (
                <div key={c.id} className="flex justify-between items-start p-4 bg-slate-50/50 hover:bg-slate-50 rounded-2xl border border-slate-100 transition-colors group">
                  <div className="w-full">
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-base font-bold text-slate-800 block">{c.plate}</span>
                      <span className="text-xs font-bold text-teal-600 bg-teal-50 px-2 py-1 rounded-lg">{c.type}</span>
                    </div>
                    <span className="text-xs font-medium text-slate-500 bg-white px-2 py-1 rounded-lg border border-slate-100 block w-max mt-2">คนขับ: {c.driver} | จุ: {c.capacity}</span>
                  </div>
                  <div className="flex gap-1.5 ml-3">
                    <button onClick={() => {
                      setEditingCar(c);
                      setNewCar({ plate: c.plate, type: c.type, capacity: c.capacity, driver: c.driver, driverPhone: c.driverPhone || '', image: c.image });
                    }} className="text-teal-500 hover:text-teal-700 bg-white p-1.5 rounded-lg shadow-sm group-hover:shadow transition-all"><Edit size={16}/></button>
                    <button onClick={() => {
                       setCars(cars.filter(car => car.id !== c.id));
                       syncToGoogleSheet('deleteCar', { id: c.id });
                    }} className="text-rose-400 hover:text-rose-600 bg-white p-1.5 rounded-lg shadow-sm group-hover:shadow transition-all"><X size={16}/></button>
                  </div>
                </div>
              ))}
            </div>
            <div className="space-y-4 bg-slate-50/50 p-6 rounded-3xl border border-slate-100">
              <div className="flex justify-between items-center">
                <p className="text-sm font-black text-slate-700 uppercase tracking-widest">{editingCar ? 'แก้ไขข้อมูลรถโรงเรียน' : 'เพิ่มรถโรงเรียนคันใหม่'}</p>
                {editingCar && <button onClick={() => { setEditingCar(null); setNewCar({ plate: '', type: 'รถตู้', capacity: '', driver: '', driverPhone: '', image: null }); }} className="text-xs font-bold text-rose-500 hover:underline">ยกเลิกการแก้ไข</button>}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input type="text" value={newCar.plate} onChange={e => setNewCar({...newCar, plate: e.target.value})} placeholder="ทะเบียนรถ" className="p-3.5 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-teal-500/20 outline-none font-medium text-sm transition-all" />
                <select value={newCar.type} onChange={e => setNewCar({...newCar, type: e.target.value})} className="p-3.5 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-teal-500/20 outline-none font-bold text-sm transition-all">
                  <option value="รถตู้">รถตู้</option>
                  <option value="รถกระบะ">รถกระบะ</option>
                  <option value="รถบัส">รถบัส</option>
                  <option value="รถเก๋ง">รถเก๋ง</option>
                </select>
                <input type="number" value={newCar.capacity} onChange={e => setNewCar({...newCar, capacity: e.target.value})} placeholder="ความจุ (ที่นั่ง)" className="p-3.5 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-teal-500/20 outline-none font-medium text-sm transition-all" />
                <input type="text" value={newCar.driver} onChange={e => setNewCar({...newCar, driver: e.target.value})} placeholder="ชื่อพนักงานขับรถ (ระบุ: ไม่มี หากขับเอง)" className="p-3.5 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-teal-500/20 outline-none font-medium text-sm transition-all" />
                
                <div className="sm:col-span-2">
                   <input type="tel" value={newCar.driverPhone} onChange={e => setNewCar({...newCar, driverPhone: e.target.value})} placeholder="เบอร์โทรศัพท์คนขับรถ (ถ้ามี)" className="w-full p-3.5 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-teal-500/20 outline-none font-medium text-sm transition-all" />
                </div>

                <div className="sm:col-span-2 flex items-center gap-4">
                   <input type="file" accept="image/*" onChange={handleCarImageUpload} className="flex-1 text-sm text-slate-500 file:mr-4 file:py-3.5 file:px-6 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-teal-100 file:text-teal-700 hover:file:bg-teal-200 cursor-pointer" />
                   {newCar.image && <img src={newCar.image} className="w-12 h-12 rounded-xl object-cover border" alt="Preview"/>}
                </div>

              </div>
              <button onClick={handleAddCar} className="w-full mt-2 px-4 py-4 bg-slate-900 text-white rounded-2xl font-bold text-sm hover:bg-teal-600 shadow-md active:scale-95 transition-all">
                {editingCar ? 'อัปเดตข้อมูลรถโรงเรียน' : 'บันทึกข้อมูลรถโรงเรียน'}
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

// --- Shared Utility Components ---

const StatCard = ({ title, value, icon, color }) => (
  <div className="bg-white/90 backdrop-blur-xl p-6 rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white flex items-center gap-5 hover:-translate-y-1 transition-transform duration-300 print:shadow-none print:border-slate-200 print:rounded-xl print:p-4">
    <div className={`w-16 h-16 rounded-[1.5rem] flex items-center justify-center bg-gradient-to-br ${color}`}>
      {icon}
    </div>
    <div>
      <p className="text-sm text-slate-500 font-bold tracking-wide uppercase">{title}</p>
      <p className="text-3xl font-black text-slate-800 leading-tight">{value}</p>
    </div>
  </div>
);

const ProgressBar = ({ label, count, total, color }) => {
  const percentage = total === 0 ? 0 : Math.round((count / total) * 100);
  return (
    <div>
      <div className="flex justify-between text-sm font-bold mb-2">
        <span className="text-slate-700">{label}</span>
        <span className="text-slate-500">{count} รายการ ({percentage}%)</span>
      </div>
      <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden border border-slate-200/50">
        <div className={`${color} h-full rounded-full transition-all duration-1000 ease-out`} style={{ width: `${percentage}%` }}></div>
      </div>
    </div>
  );
};

const ScheduleCalendar = ({ bookings, items, itemKey, onEventClick, onDayClick }) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const nextMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  const prevMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));

  const startDay = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1).getDay();
  const daysInMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).getDate();

  const days = [];
  for (let i = 0; i < startDay; i++) days.push(null);
  for (let i = 1; i <= daysInMonth; i++) days.push(new Date(currentMonth.getFullYear(), currentMonth.getMonth(), i));

  const isCarBooking = itemKey === 'carId';

  return (
    <div className="bg-white/90 backdrop-blur-xl rounded-[2.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white p-4 sm:p-6 md:p-8 overflow-hidden">
      <div className="flex justify-between items-center mb-6">
         <div>
           <h3 className="text-xl sm:text-2xl font-black text-slate-800">
             {currentMonth.toLocaleString('th-TH', { month: 'long', year: 'numeric' })}
           </h3>
           <p className="text-xs text-slate-400 font-medium mt-1">* คลิกที่ช่องวันที่เพื่อทำการจองใหม่ หรือคลิกที่แถบสีเพื่อดูรายละเอียด</p>
         </div>
         <div className="flex items-center gap-2">
           <button onClick={prevMonth} className="p-2 sm:p-3 hover:bg-slate-100 rounded-2xl text-slate-600 transition-colors border border-slate-200"><ChevronLeft size={20}/></button>
           <button onClick={() => setCurrentMonth(new Date())} className="px-4 py-2 bg-slate-900 text-white text-xs font-bold rounded-xl hover:bg-slate-700 transition-colors">เดือนนี้</button>
           <button onClick={nextMonth} className="p-2 sm:p-3 hover:bg-slate-100 rounded-2xl text-slate-600 transition-colors border border-slate-200"><ChevronRight size={20}/></button>
         </div>
      </div>
      <div className="w-full overflow-x-auto pb-4" style={{ WebkitOverflowScrolling: 'touch' }}>
         <div className="grid grid-cols-7 gap-1.5 sm:gap-3 min-w-[700px]">
            {['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'].map((d, idx) => (
              <div key={d} className={`text-center font-black py-3 rounded-2xl text-xs sm:text-sm ${idx === 0 || idx === 6 ? 'text-rose-500 bg-rose-50/50' : 'text-slate-600 bg-slate-50'}`}>{d}</div>
            ))}
            {days.map((day, i) => {
               if (!day) return <div key={`empty-${i}`} className="p-2 border border-transparent bg-slate-50/30 rounded-2xl"></div>;
               
               const isToday = day.toDateString() === new Date().toDateString();
               const currentDayStart = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, 0, 0).getTime();
               const currentDayEnd = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 23, 59, 59).getTime();

               const dayBookings = bookings.filter(b => {
                  if (b.status === 'rejected' || b.status === 'cancelled') return false;
                  const bStart = new Date(b.startTime).getTime();
                  const bEnd = new Date(b.endTime).getTime();
                  return bStart <= currentDayEnd && bEnd >= currentDayStart;
               });

               return (
                  <div 
                    key={i} 
                    onClick={() => onDayClick && onDayClick(day)}
                    className={`min-h-[120px] p-2.5 sm:p-3 border-2 rounded-[1.5rem] transition-all cursor-pointer group ${isToday ? 'border-indigo-400 bg-indigo-50/20 shadow-sm' : 'border-slate-100 bg-white hover:border-indigo-200 hover:bg-slate-50/50'}`}
                  >
                     <div className="flex justify-between items-center mb-2">
                       <span className="opacity-0 group-hover:opacity-100 transition-opacity text-[10px] font-bold text-indigo-500 bg-indigo-50 px-1.5 py-0.5 rounded-md">+ จอง</span>
                       <span className={`text-sm font-black ${isToday ? 'text-indigo-600' : 'text-slate-600'}`}>
                         {day.getDate()}
                       </span>
                     </div>
                     <div className="space-y-2 mt-1">
                        {dayBookings.map(b => {
                           const item = items.find(itm => itm.id === b[itemKey]);
                           const isApproved = b.status === 'approved';
                           const displayTitle = item 
                             ? (item.name || item.plate) 
                             : (b.status === 'pending' ? (isCarBooking ? 'รอจัดสรรรถ' : 'รอตรวจสอบ') : 'ไม่ระบุ');

                           return (
                              <div key={b.id} 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (onEventClick) onEventClick(b);
                                }}
                                className={`text-[10px] sm:text-xs p-2 rounded-xl border-l-4 truncate cursor-pointer transition-all shadow-sm hover:scale-[1.02]
                                  ${isApproved ? 'bg-emerald-50/90 text-emerald-800 border-emerald-500 hover:bg-emerald-100' 
                                               : 'bg-amber-50/90 text-amber-800 border-amber-500 hover:bg-amber-100'}`} 
                                title={`[${isApproved ? 'อนุมัติแล้ว' : 'รออนุมัติ'}] ${b.title} - ${displayTitle}`}
                              >
                                 <div className="font-bold">{new Date(b.startTime).toLocaleTimeString('th-TH', {hour: '2-digit', minute:'2-digit'})}</div>
                                 <div className="truncate font-semibold opacity-95 mt-0.5">{displayTitle}</div>
                              </div>
                           )
                        })}
                     </div>
                  </div>
               );
            })}
         </div>
      </div>
    </div>
  );
};

const StatusBadge = ({ status, type }) => {
  let style = "px-3 py-1.5 text-xs font-bold rounded-xl flex items-center gap-1.5 w-max tracking-wide";
  let text = "";
  let icon = null;

  if (type === 'ticket') {
    switch(status) {
      case 'pending': style += " bg-rose-50 text-rose-600 border border-rose-100"; text = "รอรับงาน"; icon = <Clock size={14}/>; break;
      case 'in_progress': style += " bg-amber-50 text-amber-600 border border-amber-100"; text = "กำลังดำเนินการ"; icon = <Wrench size={14}/>; break;
      case 'completed': style += " bg-emerald-50 text-emerald-600 border border-emerald-100"; text = "เสร็จสิ้น"; icon = <CheckCircle size={14}/>; break;
      case 'cancelled': style += " bg-slate-100 text-slate-500 border border-slate-200"; text = "ยกเลิก"; icon = <XCircle size={14}/>; break;
      default: text = status;
    }
  } else if (type === 'booking') {
    switch(status) {
      case 'pending': style += " bg-amber-50 text-amber-600 border border-amber-100"; text = "รออนุมัติ"; icon = <Clock size={14}/>; break;
      case 'approved': style += " bg-emerald-50 text-emerald-600 border border-emerald-100"; text = "อนุมัติแล้ว"; icon = <CheckCircle size={14}/>; break;
      case 'rejected': style += " bg-rose-50 text-rose-600 border border-rose-100"; text = "ไม่อนุมัติ"; icon = <XCircle size={14}/>; break;
      case 'cancelled': style += " bg-slate-100 text-slate-500 border border-slate-200"; text = "ยกเลิก"; icon = <XCircle size={14}/>; break;
      default: text = status;
    }
  } else if (type === 'order') {
    switch(status) {
      case 'pending': style += " bg-amber-50 text-amber-600 border border-amber-100"; text = "รอรับออเดอร์"; icon = <Clock size={14}/>; break;
      case 'approved': style += " bg-emerald-50 text-emerald-600 border border-emerald-100"; text = "จัดส่งเรียบร้อย"; icon = <CheckCircle size={14}/>; break;
      case 'rejected': style += " bg-rose-50 text-rose-600 border border-rose-100"; text = "ยกเลิกออเดอร์"; icon = <XCircle size={14}/>; break;
      case 'cancelled': style += " bg-slate-100 text-slate-500 border border-slate-200"; text = "ยกเลิกโดย Admin"; icon = <XCircle size={14}/>; break;
      default: text = status;
    }
  }

  return <span className={style}>{icon} {text}</span>;
};