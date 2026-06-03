import React, { useState, useEffect, useMemo } from "react";
import { initializeApp } from "firebase/app";
import {
  getAuth,
  signInAnonymously,
  onAuthStateChanged,
  signInWithCustomToken,
} from "firebase/auth";
import {
  getFirestore,
  collection,
  addDoc,
  onSnapshot,
  query,
  deleteDoc,
  doc,
  updateDoc,
  setDoc,
  writeBatch,
} from "firebase/firestore";
import {
  Calendar as CalendarIcon,
  Clock,
  CheckCircle,
  XCircle,
  LayoutDashboard,
  List,
  CheckSquare,
  Settings,
  Users,
  LogOut,
  Plus,
  Trash2,
  Edit,
  MapPin,
  Users as UsersIcon,
  MonitorPlay,
  AlertCircle,
  Search,
  RefreshCw,
  BarChart2,
  Download,
  Key,
  Wrench,
  Package,
  UploadCloud,
  Save,
} from "lucide-react";

// --- Khởi tạo Firebase ---
const firebaseConfig =
  typeof __firebase_config !== "undefined"
    ? JSON.parse(__firebase_config)
    : {
        apiKey: "AIzaSyDqCzdCKb2n_-I5o-DMBmYbjiy5YPjEKz4",
        authDomain: "hpdq-dao-tao.firebaseapp.com",
        projectId: "hpdq-dao-tao",
        storageBucket: "hpdq-dao-tao.firebasestorage.app",
        messagingSenderId: "979519036289",
        appId: "1:979519036289:web:15c83b6fa8529f36102680",
        measurementId: "G-V7JMYBL86Q",
      };
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId =
  typeof __app_id !== "undefined" ? __app_id : "pro-meeting-manager";

// --- Hằng số ---
const ROLES = {
  ADMIN: "admin",
  MOD: "mod",
  USER: "user",
};

const SESSIONS = {
  MORNING: "Buổi sáng",
  AFTERNOON: "Buổi chiều",
  EVENING: "Buổi tối",
  ALL_DAY: "Cả ngày",
};

const STATUS = {
  PENDING: "Chờ duyệt",
  APPROVED: "Đã phê duyệt",
  REJECTED: "Từ chối",
};

const EQ_TYPES = [
  "Bàn ghế",
  "Máy chiếu",
  "Màn chiếu",
  "Bảng trắng",
  "Bàn GV",
  "Loa/mic",
  "Điều hòa",
  "Đồng hồ",
  "Khác",
];

export default function App() {
  // --- States ---
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem("proAppUser");
    return saved ? JSON.parse(saved) : null;
  });

  const [activeTab, setActiveTab] = useState("search");
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [equipments, setEquipments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  // Thêm state cho Modal đổi mật khẩu
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [pwdForm, setPwdForm] = useState({ old: "", new: "", confirm: "" });

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // --- Khởi tạo Dữ liệu Mặc định (Chỉ chạy lần đầu nếu DB trống) ---
  const initializeDefaultData = async () => {
    const defaultAccounts = [
      {
        username: "admin",
        password: "admin123",
        fullName: "Super Admin",
        role: ROLES.ADMIN,
      },
      {
        username: "mod",
        password: "mod123",
        fullName: "Người Kiểm Duyệt",
        role: ROLES.MOD,
      },
      {
        username: "user",
        password: "user123",
        fullName: "Người Dùng Test",
        role: ROLES.USER,
      },
    ];
    const defaultRooms = [
      {
        name: "Phòng học số 1",
        location: "Văn phòng LG2",
        capacity: 45,
        facilities: "Màn hình",
      },
      {
        name: "Phòng học Thu Bồn",
        location: "VPC",
        capacity: 45,
        facilities: "Máy chiếu",
      },
      {
        name: "Phòng đào tạo 1",
        location: "Tầng 1 - Tòa nhà A",
        capacity: 30,
        facilities: "Máy chiếu HD, bảng trắng di động, điều hòa",
      },
    ];

    try {
      const accountsRef = collection(
        db,
        "artifacts",
        appId,
        "public",
        "data",
        "accounts",
      );
      const roomsRef = collection(
        db,
        "artifacts",
        appId,
        "public",
        "data",
        "rooms",
      );

      for (const acc of defaultAccounts) {
        await setDoc(doc(accountsRef, acc.username), acc);
      }
      for (const r of defaultRooms) {
        await addDoc(roomsRef, r);
      }
      console.log("Initialized default data.");
    } catch (e) {
      console.error("Error initializing data", e);
    }
  };

  // --- Auth & Lấy Dữ Liệu ---
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (
          typeof __initial_auth_token !== "undefined" &&
          __initial_auth_token
        ) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (error) {
        console.error("Auth error:", error);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, setFirebaseUser);
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!firebaseUser) return;
    setLoading(true);

    const dbPath = ["artifacts", appId, "public", "data"];
    const roomsQuery = query(collection(db, ...dbPath, "rooms"));
    const bookingsQuery = query(collection(db, ...dbPath, "bookings"));
    const accountsQuery = query(collection(db, ...dbPath, "accounts"));
    const equipmentsQuery = query(collection(db, ...dbPath, "equipments"));

    const unsubRooms = onSnapshot(roomsQuery, (snap) => {
      const fetchedRooms = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      // Sắp xếp theo bảng chữ cái và số (thông minh: 2 sẽ đứng trước 10)
      fetchedRooms.sort((a, b) =>
        (a.name || "").localeCompare(b.name || "", "vi", { numeric: true }),
      );
      setRooms(fetchedRooms);
    });
    const unsubBookings = onSnapshot(bookingsQuery, (snap) =>
      setBookings(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    );
    const unsubEquipments = onSnapshot(equipmentsQuery, (snap) =>
      setEquipments(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    );
    const unsubAccounts = onSnapshot(accountsQuery, (snap) => {
      const accs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setAccounts(accs);
      if (accs.length === 0) {
        initializeDefaultData();
      }
    });

    setLoading(false);
    return () => {
      unsubRooms();
      unsubBookings();
      unsubAccounts();
      unsubEquipments();
    };
  }, [firebaseUser]);

  // --- Xử lý Đăng nhập/Đăng xuất ---
  const handleLogin = (username, password, rememberMe) => {
    const user = accounts.find(
      (a) => a.username === username && a.password === password,
    );
    if (user) {
      setCurrentUser(user);
      localStorage.setItem("proAppUser", JSON.stringify(user));

      // Lưu lại hoặc xóa thông tin đăng nhập tùy theo lựa chọn Ghi nhớ
      if (rememberMe) {
        localStorage.setItem(
          "proAppSavedCreds",
          JSON.stringify({ u: username, p: password }),
        );
      } else {
        localStorage.removeItem("proAppSavedCreds");
      }

      showToast(`Đăng nhập thành công! Vai trò: ${user.role}`);
    } else {
      showToast("Tên đăng nhập hoặc mật khẩu không chính xác.", "error");
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem("proAppUser");
  };

  // --- Xử lý Đổi mật khẩu ---
  const handleChangePasswordSubmit = async (e) => {
    e.preventDefault();
    if (pwdForm.old !== currentUser.password) {
      return showToast("Mật khẩu hiện tại không chính xác", "error");
    }
    if (pwdForm.new !== pwdForm.confirm) {
      return showToast("Mật khẩu xác nhận không khớp", "error");
    }
    if (pwdForm.new.length < 6) {
      return showToast("Mật khẩu mới phải có ít nhất 6 ký tự", "error");
    }

    try {
      const accRef = doc(
        db,
        "artifacts",
        appId,
        "public",
        "data",
        "accounts",
        currentUser.username,
      );
      await updateDoc(accRef, { password: pwdForm.new });

      const updatedUser = { ...currentUser, password: pwdForm.new };
      setCurrentUser(updatedUser);
      localStorage.setItem("proAppUser", JSON.stringify(updatedUser));

      showToast("Đổi mật khẩu thành công!");
      setIsChangingPassword(false);
      setPwdForm({ old: "", new: "", confirm: "" });
    } catch (error) {
      showToast("Lỗi khi đổi mật khẩu. Vui lòng thử lại.", "error");
    }
  };

  // --- Render Màn hình ---
  if (!currentUser) {
    return (
      <LoginScreen
        onLogin={handleLogin}
        toast={toast}
        loading={loading}
        accounts={accounts}
      />
    );
  }

  // Cấu hình Tabs
  const TABS = [
    {
      id: "search",
      label: "Tra Cứu Phòng Trống",
      icon: CalendarIcon,
      roles: [ROLES.ADMIN, ROLES.MOD, ROLES.USER],
    },
    {
      id: "status",
      label: "Tình Trạng Đăng Ký",
      icon: Clock,
      roles: [ROLES.ADMIN, ROLES.MOD, ROLES.USER],
    },
    {
      id: "list",
      label: "Danh Sách Đăng Ký",
      icon: List,
      roles: [ROLES.ADMIN, ROLES.MOD, ROLES.USER],
    },
    {
      id: "report",
      label: "Báo Cáo Hiệu Suất",
      icon: BarChart2,
      roles: [ROLES.ADMIN, ROLES.MOD],
    },
    {
      id: "equipments",
      label: "Quản Lý Thiết Bị",
      icon: Wrench,
      roles: [ROLES.ADMIN, ROLES.MOD],
    },
    {
      id: "approve",
      label: "Phê Duyệt Lịch",
      icon: CheckSquare,
      roles: [ROLES.ADMIN, ROLES.MOD],
    },
    {
      id: "rooms",
      label: "Quản Lý Phòng Học",
      icon: LayoutDashboard,
      roles: [ROLES.ADMIN, ROLES.MOD],
    },
    {
      id: "accounts",
      label:
        currentUser.role === ROLES.ADMIN
          ? "Quản Lý Cấp Tài Khoản"
          : "Quản Lý Tài Khoản",
      icon: Users,
      roles: [ROLES.ADMIN, ROLES.MOD, ROLES.USER],
    },
  ].filter((tab) => tab.roles.includes(currentUser.role));

  if (!TABS.find((t) => t.id === activeTab)) setActiveTab(TABS[0].id);

  const renderActiveTab = () => {
    const props = {
      rooms,
      bookings,
      equipments,
      accounts,
      db,
      appId,
      currentUser,
      setCurrentUser,
      showToast,
    };
    switch (activeTab) {
      case "search":
        return <TabSearch {...props} />;
      case "status":
        return <TabStatus {...props} />;
      case "list":
        return <TabList {...props} />;
      case "report":
        return <TabReport {...props} />;
      case "equipments":
        return <TabEquipments {...props} />;
      case "approve":
        return <TabApprove {...props} />;
      case "rooms":
        return <TabRooms {...props} />;
      case "accounts":
        return <TabAccounts {...props} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col">
      {/* HEADER */}
      <header className="bg-white px-6 py-4 shadow-sm flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200">
            <LayoutDashboard className="text-white" size={20} />
          </div>
          <div>
            <h1 className="font-bold text-lg text-slate-900 leading-tight">
              Phân hệ Đặt & Duyệt Phòng Học
            </h1>
            <p className="text-xs text-emerald-600 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>{" "}
              Đám mây kết nối trực tuyến
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right hidden md:block">
            <p className="text-sm font-semibold text-slate-900">
              {currentUser.fullName}
            </p>
            <p className="text-xs text-indigo-600 font-medium uppercase tracking-wider bg-indigo-50 inline-block px-2 py-0.5 rounded mt-0.5">
              {currentUser.role === ROLES.ADMIN
                ? "SUPER ADMIN"
                : currentUser.role === ROLES.MOD
                  ? "KIỂM DUYỆT"
                  : "NGƯỜI DÙNG"}
            </p>
          </div>
          <div className="flex items-center border-l border-slate-200 pl-4 ml-2 gap-2">
            <button
              onClick={() => setIsChangingPassword(true)}
              className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
              title="Đổi mật khẩu"
            >
              <Key size={20} />
            </button>
            <button
              onClick={handleLogout}
              className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
              title="Đăng xuất"
            >
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* BANNER (Chỉ hiện ở tab search) */}
      {activeTab === "search" && (
        <div className="px-6 mt-6">
          <div className="bg-slate-900 text-white rounded-2xl p-8 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600 rounded-full blur-3xl opacity-20 -mr-20 -mt-20"></div>
            <h2 className="text-3xl font-bold mb-2 relative z-10">
              Xin chào, {currentUser.fullName}!
            </h2>
            <p className="text-indigo-200 relative z-10">
              Vai trò:{" "}
              <span className="font-semibold uppercase">
                {currentUser.role}
              </span>
              . Tra cứu khoảng thời gian trống và nhanh chóng đăng ký sử dụng
              ngay dưới đây.
            </p>
          </div>
        </div>
      )}

      {/* NAVIGATION TABS */}
      <div className="px-6 mt-6">
        <div className="flex overflow-x-auto pb-2 gap-2 hide-scrollbar">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-sm whitespace-nowrap transition-all duration-200 ${
                activeTab === tab.id
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-200"
                  : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
              }`}
            >
              <tab.icon
                size={18}
                className={activeTab === tab.id ? "opacity-100" : "opacity-50"}
              />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 px-6 py-6 overflow-y-auto">
        {renderActiveTab()}
      </main>

      {/* Modal Đổi mật khẩu */}
      {isChangingPassword && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-slate-800 flex items-center gap-2">
                <Key size={18} className="text-indigo-600" /> Đổi Mật Khẩu
              </h3>
              <button
                onClick={() => {
                  setIsChangingPassword(false);
                  setPwdForm({ old: "", new: "", confirm: "" });
                }}
                className="text-slate-400 hover:text-slate-600 transition-colors"
              >
                <XCircle size={20} />
              </button>
            </div>
            <form
              onSubmit={handleChangePasswordSubmit}
              className="p-6 space-y-4"
            >
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase">
                  Mật khẩu hiện tại
                </label>
                <input
                  type="password"
                  required
                  placeholder="Nhập mật khẩu cũ"
                  value={pwdForm.old}
                  onChange={(e) =>
                    setPwdForm({ ...pwdForm, old: e.target.value })
                  }
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-500 transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase">
                  Mật khẩu mới
                </label>
                <input
                  type="password"
                  required
                  placeholder="Nhập mật khẩu mới"
                  value={pwdForm.new}
                  onChange={(e) =>
                    setPwdForm({ ...pwdForm, new: e.target.value })
                  }
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-500 transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase">
                  Xác nhận mật khẩu mới
                </label>
                <input
                  type="password"
                  required
                  placeholder="Nhập lại mật khẩu mới"
                  value={pwdForm.confirm}
                  onChange={(e) =>
                    setPwdForm({ ...pwdForm, confirm: e.target.value })
                  }
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-500 transition-colors"
                />
              </div>
              <div className="pt-3 flex gap-3">
                <button
                  type="submit"
                  className="flex-1 bg-indigo-600 text-white font-bold py-3 rounded-xl hover:bg-indigo-700 transition-colors shadow-md shadow-indigo-200"
                >
                  Lưu thay đổi
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsChangingPassword(false);
                    setPwdForm({ old: "", new: "", confirm: "" });
                  }}
                  className="flex-1 bg-slate-100 text-slate-700 font-bold py-3 rounded-xl hover:bg-slate-200 transition-colors"
                >
                  Hủy
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 flex items-center gap-3 px-5 py-4 rounded-xl shadow-2xl border animate-in slide-in-from-bottom-5 z-50 ${
            toast.type === "error"
              ? "bg-white border-red-200 text-red-700"
              : "bg-slate-900 border-slate-800 text-white"
          }`}
        >
          {toast.type === "error" ? (
            <AlertCircle size={20} className="text-red-500" />
          ) : (
            <CheckCircle size={20} className="text-emerald-400" />
          )}
          <p className="font-medium text-sm">{toast.message}</p>
        </div>
      )}
    </div>
  );
}

// ==========================================
// TABS COMPONENTS
// ==========================================

// --- TAB 1: TRA CỨU PHÒNG & ĐĂNG KÝ ---
function TabSearch({ rooms, bookings, currentUser, db, appId, showToast }) {
  const getTodayStr = () => new Date().toISOString().split("T")[0];
  const [form, setForm] = useState({
    roomId: "",
    startDate: getTodayStr(),
    endDate: getTodayStr(),
    session: SESSIONS.MORNING,
    org: "",
    notes: "",
  });
  const [searchStartDate, setSearchStartDate] = useState(getTodayStr());
  const [searchEndDate, setSearchEndDate] = useState(getTodayStr());
  const [searchRoomId, setSearchRoomId] = useState("all");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.roomId || !form.org)
      return showToast("Vui lòng điền đủ thông tin bắt buộc", "error");

    // Tránh đăng ký phòng trống (deleted room)
    const validRoom = rooms.find((r) => r.id === form.roomId);
    if (!validRoom) return showToast("Phòng học không hợp lệ.", "error");

    const hasConflict = bookings.some((b) => {
      const isSameRoom = b.roomId === form.roomId;
      const isValidStatus =
        b.status === STATUS.APPROVED || b.status === STATUS.PENDING;
      const isDateOverlap =
        form.startDate <= b.endDate && form.endDate >= b.startDate;
      const isSessionOverlap =
        b.session === SESSIONS.ALL_DAY ||
        form.session === SESSIONS.ALL_DAY ||
        b.session === form.session;

      return isSameRoom && isValidStatus && isDateOverlap && isSessionOverlap;
    });

    if (hasConflict) {
      return showToast(
        "Phòng học này đã có người đăng ký (hoặc đang chờ duyệt) trong thời gian bạn chọn. Vui lòng đổi phòng hoặc buổi khác!",
        "error",
      );
    }

    const status =
      currentUser.role === ROLES.ADMIN || currentUser.role === ROLES.MOD
        ? STATUS.APPROVED
        : STATUS.PENDING;

    try {
      await addDoc(
        collection(db, "artifacts", appId, "public", "data", "bookings"),
        {
          ...form,
          requester: currentUser.username,
          requesterName: currentUser.fullName,
          status: status,
          createdAt: new Date().toISOString(),
        },
      );
      showToast(`Đã gửi yêu cầu đăng ký (${status})`);
      setForm({ ...form, org: "", notes: "" });
    } catch (e) {
      showToast("Lỗi khi đăng ký", "error");
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Form đăng ký */}
      <div className="lg:col-span-4 bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
        <h3 className="font-bold text-slate-800 flex items-center gap-2 mb-6 uppercase text-sm tracking-wider">
          <CalendarIcon size={18} className="text-indigo-600" /> Đăng ký đặt
          lịch
        </h3>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase">
              1. Chọn phòng học *
            </label>
            <select
              value={form.roomId}
              onChange={(e) => setForm({ ...form, roomId: e.target.value })}
              required
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
            >
              <option value="">-- Chọn phòng học --</option>
              {rooms.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase">
                2. Từ ngày *
              </label>
              <input
                type="date"
                required
                value={form.startDate}
                onChange={(e) =>
                  setForm({ ...form, startDate: e.target.value })
                }
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase">
                Đến ngày *
              </label>
              <input
                type="date"
                required
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase">
              3. Khung giờ / Buổi *
            </label>
            <select
              value={form.session}
              onChange={(e) => setForm({ ...form, session: e.target.value })}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
            >
              {Object.values(SESSIONS).map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase">
              4. Lớp tổ chức sử dụng *
            </label>
            <input
              type="text"
              placeholder="Ví dụ: Lớp Cơ điện tử K12"
              required
              value={form.org}
              onChange={(e) => setForm({ ...form, org: e.target.value })}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase">
              Ghi chú thêm
            </label>
            <textarea
              placeholder="Mục đích, thiết bị cần dùng..."
              rows="3"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm resize-none"
            ></textarea>
          </div>
          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3 rounded-xl transition-all shadow-md shadow-indigo-200"
          >
            Gửi Yêu Cầu Đăng Ký
          </button>
        </form>
      </div>

      {/* Tra cứu */}
      <div className="lg:col-span-8 bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
        <h3 className="font-bold text-slate-800 flex items-center gap-2 mb-6 uppercase text-sm tracking-wider">
          <Search size={18} className="text-emerald-500" /> Tra cứu phòng học
          trống nhanh
        </h3>

        <div className="flex flex-wrap gap-4 mb-6">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase">
              Kiểm tra phòng học:
            </label>
            <select
              value={searchRoomId}
              onChange={(e) => setSearchRoomId(e.target.value)}
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm focus:border-indigo-500"
            >
              <option value="all">🔍 Toàn bộ phòng học (Tìm nhanh)</option>
              {rooms.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex-1 min-w-[350px]">
            <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase">
              Khoảng ngày kiểm tra:
            </label>
            <div className="grid grid-cols-2 gap-2">
              <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 focus-within:border-indigo-500 focus-within:ring-1 focus-within:ring-indigo-500 transition-all">
                <span className="text-xs text-slate-500 whitespace-nowrap mr-2">
                  Từ ngày:
                </span>
                <input
                  type="date"
                  value={searchStartDate}
                  onChange={(e) => setSearchStartDate(e.target.value)}
                  className="w-full py-2 bg-transparent outline-none text-sm text-slate-700"
                />
              </div>
              <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 focus-within:border-indigo-500 focus-within:ring-1 focus-within:ring-indigo-500 transition-all">
                <span className="text-xs text-slate-500 whitespace-nowrap mr-2">
                  Đến ngày:
                </span>
                <input
                  type="date"
                  value={searchEndDate}
                  onChange={(e) => setSearchEndDate(e.target.value)}
                  className="w-full py-2 bg-transparent outline-none text-sm text-slate-700"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-slate-50 rounded-xl p-5 border border-slate-100">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">
            Kết quả rà soát từ {searchStartDate.split("-").reverse().join("/")}{" "}
            đến {searchEndDate.split("-").reverse().join("/")}
          </p>

          <div className="space-y-3">
            {rooms.length === 0 ? (
              <p className="text-sm text-slate-500">
                Chưa có dữ liệu phòng học.
              </p>
            ) : null}
            {rooms
              .filter(
                (room) => searchRoomId === "all" || room.id === searchRoomId,
              )
              .map((room) => (
                <div
                  key={room.id}
                  className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex-1">
                    <h4 className="font-bold text-indigo-900 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-indigo-600"></span>{" "}
                      {room.name}
                    </h4>
                    <div className="text-xs text-slate-500 mt-1 flex items-center gap-3">
                      <span className="flex items-center gap-1">
                        <MapPin size={12} /> {room.location}
                      </span>
                      <span className="flex items-center gap-1">
                        <UsersIcon size={12} /> Sức chứa: {room.capacity}
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-2 w-full sm:w-auto">
                    {["Sáng", "Chiều", "Tối"].map((s) => {
                      const sessionVal =
                        s === "Sáng"
                          ? SESSIONS.MORNING
                          : s === "Chiều"
                            ? SESSIONS.AFTERNOON
                            : SESSIONS.EVENING;
                      const booking = bookings.find(
                        (b) =>
                          b.roomId === room.id &&
                          (b.status === STATUS.APPROVED ||
                            b.status === STATUS.PENDING) &&
                          b.startDate <= searchEndDate &&
                          b.endDate >= searchStartDate &&
                          (b.session === SESSIONS.ALL_DAY ||
                            b.session === sessionVal),
                      );

                      const isTrống = !booking;

                      return (
                        <div key={s} className="relative group flex-1 sm:w-24">
                          <div
                            className={`w-full h-full border rounded-lg p-2 flex flex-col items-center justify-center cursor-default transition-colors ${isTrống ? "bg-emerald-50/50 border-emerald-100 hover:bg-emerald-100" : booking.status === STATUS.PENDING ? "bg-amber-50/50 border-amber-200 hover:bg-amber-100" : "bg-red-50/50 border-red-200 hover:bg-red-100"}`}
                          >
                            <span className="text-[10px] font-bold text-slate-400 uppercase mb-1">
                              {s}
                            </span>
                            <span
                              className={`text-xs font-bold ${isTrống ? "text-emerald-600" : booking.status === STATUS.PENDING ? "text-amber-600" : "text-red-600"}`}
                            >
                              {isTrống ? "TRỐNG" : "BẬN"}
                            </span>
                          </div>

                          {!isTrống && (
                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max max-w-[220px] bg-slate-800 text-white p-3 rounded-lg text-xs opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 shadow-xl">
                              <p className="font-bold text-indigo-300 mb-1.5 border-b border-slate-700 pb-1.5 leading-relaxed">
                                {booking.org}
                              </p>
                              <div className="space-y-1.5 mt-1 text-[11px] text-slate-300">
                                <p>
                                  <span className="text-slate-400">
                                    Đăng ký bởi:
                                  </span>{" "}
                                  {booking.requesterName}
                                </p>
                                <p>
                                  <span className="text-slate-400">
                                    Thời gian:
                                  </span>{" "}
                                  {booking.startDate
                                    .split("-")
                                    .reverse()
                                    .join("/")}{" "}
                                  {booking.startDate !== booking.endDate &&
                                    `→ ${booking.endDate.split("-").reverse().join("/")}`}
                                </p>
                                <p>
                                  <span className="text-slate-400">
                                    Trạng thái:
                                  </span>{" "}
                                  <span
                                    className={
                                      booking.status === STATUS.PENDING
                                        ? "text-amber-400 font-semibold uppercase"
                                        : "text-emerald-400 font-semibold uppercase"
                                    }
                                  >
                                    {booking.status}
                                  </span>
                                </p>
                              </div>
                              <div className="absolute top-full left-1/2 -translate-x-1/2 border-[6px] border-transparent border-t-slate-800"></div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// --- TAB 2: TÌNH TRẠNG ĐĂNG KÝ (Cải tiến) ---
function TabStatus({ rooms, bookings }) {
  const getTodayStr = () => new Date().toISOString().split("T")[0];
  const [startDate, setStartDate] = useState(getTodayStr());
  const [endDate, setEndDate] = useState(getTodayStr());

  let emptyCount = 0;
  let inUseCount = 0;

  // Hàm kiểm tra một phòng có dính lịch trong dải ngày đã chọn hay không
  const getSessionStatus = (roomId, sessionVal) => {
    return bookings.find(
      (b) =>
        b.roomId === roomId &&
        (b.status === STATUS.APPROVED || b.status === STATUS.PENDING) &&
        b.startDate <= endDate &&
        b.endDate >= startDate &&
        (b.session === SESSIONS.ALL_DAY || b.session === sessionVal),
    );
  };

  rooms.forEach((room) => {
    const s = getSessionStatus(room.id, SESSIONS.MORNING);
    const c = getSessionStatus(room.id, SESSIONS.AFTERNOON);
    const t = getSessionStatus(room.id, SESSIONS.EVENING);
    if (!s && !c && !t) emptyCount++;
    else inUseCount++;
  });

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col">
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6 mb-8 border-b border-slate-100 pb-6">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <CheckSquare className="text-emerald-500" /> Giám Sát Tình Trạng
            Đăng Ký Phòng Học
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Theo dõi tình trạng trống/bận của các phòng trong giai đoạn tùy
            chỉnh.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-xl border border-slate-200">
            <div className="flex items-center gap-2 px-2">
              <span className="text-xs font-semibold text-slate-500 uppercase">
                Từ:
              </span>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="bg-transparent border-none outline-none text-sm font-medium text-slate-700 w-[115px]"
              />
            </div>
            <div className="w-px h-6 bg-slate-200"></div>
            <div className="flex items-center gap-2 px-2">
              <span className="text-xs font-semibold text-slate-500 uppercase">
                Đến:
              </span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="bg-transparent border-none outline-none text-sm font-medium text-slate-700 w-[115px]"
              />
            </div>
          </div>

          <div className="flex gap-2">
            <div className="text-center px-4 py-2 border rounded-xl bg-slate-50">
              <p className="text-[10px] font-bold text-slate-500 uppercase">
                Tổng
              </p>
              <p className="text-lg font-bold text-slate-800 leading-none mt-1">
                {rooms.length}
              </p>
            </div>
            <div className="text-center px-4 py-2 border rounded-xl bg-emerald-50 border-emerald-100 min-w-[70px]">
              <p className="text-[10px] font-bold text-emerald-600 uppercase">
                Trống
              </p>
              <p className="text-lg font-bold text-emerald-700 leading-none mt-1">
                {emptyCount}
              </p>
            </div>
            <div className="text-center px-4 py-2 border rounded-xl bg-red-50 border-red-100 min-w-[70px]">
              <p className="text-[10px] font-bold text-red-600 uppercase">
                Bận
              </p>
              <p className="text-lg font-bold text-red-700 leading-none mt-1">
                {inUseCount}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {rooms.map((room) => {
          const sStatus = getSessionStatus(room.id, SESSIONS.MORNING);
          const cStatus = getSessionStatus(room.id, SESSIONS.AFTERNOON);
          const tStatus = getSessionStatus(room.id, SESSIONS.EVENING);
          const isFullyEmpty = !sStatus && !cStatus && !tStatus;

          return (
            <div
              key={room.id}
              className="border border-slate-200 rounded-2xl p-5 hover:shadow-md transition-shadow"
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-bold text-indigo-900 text-lg flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-indigo-600"></span>{" "}
                    {room.name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 flex items-center gap-2">
                    <MapPin size={12} /> {room.location} |{" "}
                    <UsersIcon size={12} /> {room.capacity} người
                  </p>
                </div>
                <span
                  className={`text-[10px] px-2.5 py-1 rounded-full font-bold uppercase ${isFullyEmpty ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}`}
                >
                  {isFullyEmpty ? "PHÒNG TRỐNG" : "CÓ LỊCH"}
                </span>
              </div>

              <div className="space-y-2 mt-5">
                {[
                  { label: "Buổi sáng", status: sStatus },
                  { label: "Buổi chiều", status: cStatus },
                  { label: "Buổi tối", status: tStatus },
                ].map((s, i) => {
                  const isTrống = !s.status;
                  const isPending =
                    s.status && s.status.status === STATUS.PENDING;

                  return (
                    <div
                      key={i}
                      className="flex justify-between items-center py-2.5 border-b border-slate-100 border-dashed last:border-0"
                    >
                      <span className="text-sm font-medium text-slate-600">
                        {s.label}:
                      </span>
                      <div className="flex items-center gap-3">
                        <span
                          className={`text-sm italic truncate max-w-[150px] sm:max-w-[200px] text-right ${isTrống ? "text-emerald-600" : "text-slate-600 font-semibold"}`}
                        >
                          {isTrống ? "Sẵn sàng sử dụng" : s.status.org}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase whitespace-nowrap ${isTrống ? "bg-emerald-50 text-emerald-600" : isPending ? "bg-amber-50 text-amber-600" : "bg-red-50 text-red-600"}`}
                        >
                          {isTrống
                            ? "TRỐNG"
                            : isPending
                              ? "CHỜ DUYỆT"
                              : "ĐÃ DUYỆT"}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// --- TAB 3: DANH SÁCH ĐĂNG KÝ (Table) ---
function TabList({ bookings, rooms, currentUser, db, appId, showToast }) {
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterRoom, setFilterRoom] = useState("all");
  const [deleteId, setDeleteId] = useState(null);

  const filteredBookings = useMemo(() => {
    let result = [...bookings].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
    );
    if (filterStatus !== "all")
      result = result.filter((b) => b.status === filterStatus);
    if (filterRoom !== "all")
      result = result.filter((b) => b.roomId === filterRoom);
    return result;
  }, [bookings, filterStatus, filterRoom]);

  const handleDeleteClick = (id) => {
    if (currentUser.role === ROLES.USER)
      return showToast("Bạn không có quyền xóa lịch này", "error");
    setDeleteId(id);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteId) return;
    try {
      await deleteDoc(
        doc(db, "artifacts", appId, "public", "data", "bookings", deleteId),
      );
      showToast("Đã xoá thành công");
    } catch (e) {
      showToast("Lỗi khi xóa", "error");
    }
    setDeleteId(null);
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case STATUS.APPROVED:
        return "bg-emerald-100 text-emerald-800";
      case STATUS.PENDING:
        return "bg-amber-100 text-amber-800";
      case STATUS.REJECTED:
        return "bg-red-100 text-red-800";
      default:
        return "bg-slate-100 text-slate-800";
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
      <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800">
            Hệ Thống Sổ Đăng Ký Phòng Học
          </h2>
          <p className="text-sm text-slate-500">
            Danh sách toàn bộ các lịch đặt phòng
          </p>
        </div>
        <div className="flex gap-2">
          <select
            value={filterRoom}
            onChange={(e) => setFilterRoom(e.target.value)}
            className="px-3 py-2 bg-slate-50 border rounded-lg text-sm outline-none"
          >
            <option value="all">Mọi phòng học</option>
            {rooms.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 bg-slate-50 border rounded-lg text-sm outline-none"
          >
            <option value="all">Mọi trạng thái</option>
            {Object.values(STATUS).map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500 font-semibold">
              <th className="px-6 py-4">Phòng Học</th>
              <th className="px-6 py-4">Thời hạn sử dụng</th>
              <th className="px-6 py-4">Lớp / Người Đăng Ký</th>
              <th className="px-6 py-4">Ghi chú</th>
              <th className="px-6 py-4 text-center">Trạng Thái</th>
              {(currentUser.role === ROLES.ADMIN ||
                currentUser.role === ROLES.MOD) && (
                <th className="px-6 py-4 text-center">Thao tác</th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {filteredBookings.length === 0 ? (
              <tr>
                <td colSpan="6" className="text-center py-10 text-slate-500">
                  Không có dữ liệu phù hợp.
                </td>
              </tr>
            ) : (
              filteredBookings.map((b) => {
                const room = rooms.find((r) => r.id === b.roomId) || {
                  name: "Phòng đã xoá",
                };
                return (
                  <tr
                    key={b.id}
                    className="hover:bg-slate-50/50 transition-colors"
                  >
                    <td className="px-6 py-4 font-bold text-slate-800">
                      {room.name}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-indigo-700">
                        {b.startDate.split("-").reverse().join("/")}
                        {b.startDate !== b.endDate &&
                          ` → ${b.endDate.split("-").reverse().join("/")}`}
                      </div>
                      <div className="text-xs text-slate-500 uppercase mt-0.5 font-semibold">
                        {b.session}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-indigo-900">{b.org}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        Đăng ký bởi: {b.requesterName}
                      </div>
                    </td>
                    <td
                      className="px-6 py-4 text-slate-600 max-w-xs truncate"
                      title={b.notes}
                    >
                      {b.notes || "-"}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${getStatusStyle(b.status)}`}
                      >
                        {b.status}
                      </span>
                    </td>
                    {(currentUser.role === ROLES.ADMIN ||
                      currentUser.role === ROLES.MOD) && (
                      <td className="px-6 py-4 text-center">
                        <button
                          onClick={() => handleDeleteClick(b.id)}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                          title="Xóa"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      <ConfirmModal
        isOpen={!!deleteId}
        title="Xác nhận xóa"
        message="Bạn có chắc chắn muốn xoá lịch này?"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}

// --- TAB 4: PHÊ DUYỆT (Chỉ Admin/Mod) ---
function TabApprove({ bookings, rooms, db, appId, showToast }) {
  const pendingBookings = bookings
    .filter((b) => b.status === STATUS.PENDING)
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

  const handleAction = async (id, newStatus) => {
    try {
      await updateDoc(
        doc(db, "artifacts", appId, "public", "data", "bookings", id),
        {
          status: newStatus,
          updatedAt: new Date().toISOString(),
        },
      );
      showToast(
        `Đã ${newStatus === STATUS.APPROVED ? "phê duyệt" : "từ chối"} yêu cầu.`,
      );
    } catch (e) {
      showToast("Lỗi khi cập nhật trạng thái", "error");
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="p-6 border-b border-slate-100 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-800">
            Cổng Phê Duyệt Lịch Trình Đặt Phòng Học
          </h2>
          <p className="text-sm text-slate-500">
            Quản lý và giải quyết nhanh các yêu cầu của người dùng học viên
          </p>
        </div>
        <span className="px-4 py-1.5 bg-red-50 text-red-600 font-bold text-sm rounded-full border border-red-100">
          Có {pendingBookings.length} yêu cầu đang chờ duyệt
        </span>
      </div>

      {pendingBookings.length === 0 ? (
        <div className="p-16 text-center text-slate-400 italic">
          <CheckSquare size={40} className="mx-auto mb-4 opacity-30" />
          Hiện tại không có yêu cầu phê duyệt mới nào.
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {pendingBookings.map((b) => {
            const room = rooms.find((r) => r.id === b.roomId) || {
              name: "Unknown",
            };
            return (
              <div
                key={b.id}
                className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50"
              >
                <div className="flex-1">
                  <h3 className="font-bold text-lg text-slate-800">{b.org}</h3>
                  <div className="text-sm text-slate-600 mt-2 grid grid-cols-1 md:grid-cols-2 gap-y-1 gap-x-4">
                    <p>
                      <span className="text-slate-400">Phòng học:</span>{" "}
                      <span className="font-semibold text-indigo-700">
                        {room.name}
                      </span>
                    </p>
                    <p>
                      <span className="text-slate-400">Thời gian:</span>{" "}
                      {b.startDate}{" "}
                      {b.startDate !== b.endDate && `đến ${b.endDate}`} (
                      {b.session})
                    </p>
                    <p>
                      <span className="text-slate-400">Người yêu cầu:</span>{" "}
                      {b.requesterName}
                    </p>
                    <p>
                      <span className="text-slate-400">Ghi chú:</span>{" "}
                      {b.notes || "-"}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => handleAction(b.id, STATUS.REJECTED)}
                    className="px-4 py-2 text-sm font-semibold rounded-lg text-red-600 bg-red-50 hover:bg-red-100 transition-colors"
                  >
                    Từ chối
                  </button>
                  <button
                    onClick={() => handleAction(b.id, STATUS.APPROVED)}
                    className="px-4 py-2 text-sm font-semibold rounded-lg text-white bg-emerald-500 hover:bg-emerald-600 shadow-md transition-colors"
                  >
                    Phê duyệt lịch
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// --- TAB 5: QUẢN LÝ PHÒNG (Chỉ Admin) ---
function TabRooms({ rooms, db, appId, showToast }) {
  const [form, setForm] = useState({
    name: "",
    location: "",
    capacity: "",
    facilities: "",
  });
  const [editingId, setEditingId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name) return;
    try {
      if (editingId) {
        await updateDoc(
          doc(db, "artifacts", appId, "public", "data", "rooms", editingId),
          form,
        );
        showToast("Cập nhật phòng thành công");
        setEditingId(null);
      } else {
        await addDoc(
          collection(db, "artifacts", appId, "public", "data", "rooms"),
          form,
        );
        showToast("Thêm phòng thành công");
      }
      setForm({ name: "", location: "", capacity: "", facilities: "" });
    } catch (e) {
      showToast(`Lỗi ${editingId ? "cập nhật" : "thêm"} phòng`, "error");
    }
  };

  const handleEdit = (room) => {
    setForm({
      name: room.name || "",
      location: room.location || "",
      capacity: room.capacity || "",
      facilities: room.facilities || "",
    });
    setEditingId(room.id);
  };

  const cancelEdit = () => {
    setForm({ name: "", location: "", capacity: "", facilities: "" });
    setEditingId(null);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteId) return;
    try {
      await deleteDoc(
        doc(db, "artifacts", appId, "public", "data", "rooms", deleteId),
      );
      showToast("Đã xoá phòng học");
      if (editingId === deleteId) cancelEdit();
    } catch (e) {
      showToast("Lỗi khi xóa phòng", "error");
    }
    setDeleteId(null);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-4 bg-white rounded-2xl shadow-sm border border-slate-200 p-6 self-start sticky top-24">
        <h3 className="font-bold text-slate-800 uppercase tracking-wide text-sm mb-6 border-b pb-3">
          {editingId ? "CẬP NHẬT PHÒNG HỌC" : "THÊM PHÒNG HỌC HỆ THỐNG"}
        </h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">
              TÊN PHÒNG HỌC:
            </label>
            <input
              type="text"
              placeholder="Ví dụ: Phòng Seminar 102"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-4 py-2 bg-slate-50 border rounded-lg text-sm outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">
              VỊ TRÍ:
            </label>
            <input
              type="text"
              placeholder="Ví dụ: Tòa nhà B - Phòng 303"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="w-full px-4 py-2 bg-slate-50 border rounded-lg text-sm outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">
              SỨC CHỨA (NGƯỜI):
            </label>
            <input
              type="number"
              placeholder="Ví dụ: 30"
              value={form.capacity}
              onChange={(e) => setForm({ ...form, capacity: e.target.value })}
              className="w-full px-4 py-2 bg-slate-50 border rounded-lg text-sm outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">
              GHI CHÚ CHUNG:
            </label>
            <input
              type="text"
              placeholder="Mô tả tóm tắt..."
              value={form.facilities}
              onChange={(e) => setForm({ ...form, facilities: e.target.value })}
              className="w-full px-4 py-2 bg-slate-50 border rounded-lg text-sm outline-none focus:border-indigo-500"
            />
          </div>

          {editingId ? (
            <div className="flex gap-2 mt-4">
              <button
                type="submit"
                className="flex-1 bg-emerald-600 text-white font-semibold py-2.5 rounded-lg hover:bg-emerald-700 transition-colors"
              >
                Lưu thay đổi
              </button>
              <button
                type="button"
                onClick={cancelEdit}
                className="flex-1 bg-slate-200 text-slate-700 font-semibold py-2.5 rounded-lg hover:bg-slate-300 transition-colors"
              >
                Hủy
              </button>
            </div>
          ) : (
            <button
              type="submit"
              className="w-full bg-indigo-600 text-white font-semibold py-2.5 rounded-lg mt-2 hover:bg-indigo-700 transition-colors"
            >
              Thêm phòng học
            </button>
          )}
        </form>
      </div>

      <div className="lg:col-span-8 bg-white rounded-2xl shadow-sm border border-slate-200">
        <div className="p-6 border-b border-slate-100">
          <h3 className="font-bold text-slate-800 text-lg">
            Danh Sách Các Phòng Học Sẵn Có
          </h3>
          <p className="text-sm text-slate-500">
            Danh mục cấu hình và vị trí phân loại phòng học của trung tâm
          </p>
        </div>
        <div className="divide-y divide-slate-100">
          {rooms.map((r) => (
            <div
              key={r.id}
              className={`p-5 flex justify-between items-start hover:bg-slate-50 transition-colors ${editingId === r.id ? "bg-indigo-50/50" : ""}`}
            >
              <div>
                <h4 className="font-bold text-slate-800 text-base mb-1">
                  {r.name}
                </h4>
                <div className="text-sm text-slate-600 flex items-center gap-4 mb-1">
                  <span className="flex items-center gap-1 text-red-500">
                    <MapPin size={14} /> Địa điểm: {r.location}
                  </span>
                  <span className="flex items-center gap-1 text-indigo-600">
                    <UsersIcon size={14} /> Sức chứa: {r.capacity} người
                  </span>
                </div>
                {r.facilities && (
                  <div className="text-xs text-slate-400 flex items-center gap-1">
                    <MonitorPlay size={12} /> Ghi chú: {r.facilities}
                  </div>
                )}
              </div>
              <div className="flex gap-2 text-slate-400">
                <button
                  onClick={() => handleEdit(r)}
                  className={`p-1.5 rounded transition-colors ${editingId === r.id ? "text-indigo-600 bg-indigo-100" : "hover:text-indigo-600 hover:bg-indigo-50"}`}
                  title="Sửa phòng"
                >
                  <Edit size={16} />
                </button>
                <button
                  onClick={() => setDeleteId(r.id)}
                  className="p-1.5 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                  title="Xóa phòng"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
      <ConfirmModal
        isOpen={!!deleteId}
        title="Xác nhận xóa"
        message="Xoá phòng học này? Dữ liệu lịch liên quan có thể bị ảnh hưởng."
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}

// --- TAB BÁO CÁO HIỆU SUẤT ---
function TabReport({ rooms, bookings, showToast }) {
  const getFirstDayOfMonth = () => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1)
      .toISOString()
      .split("T")[0];
  };
  const getTodayStr = () => new Date().toISOString().split("T")[0];

  const [startDate, setStartDate] = useState(getFirstDayOfMonth());
  const [endDate, setEndDate] = useState(getTodayStr());

  const reportData = useMemo(() => {
    let tongLuot = 0;
    const toanCoSoDays = new Set();
    let maxRoom = { name: "Chưa có", luot: 0 };

    const roomStats = rooms.map((room) => {
      let luotPhucVu = 0;
      const ngayBanSet = new Set();

      const validBookings = bookings.filter(
        (b) =>
          b.roomId === room.id &&
          b.status === STATUS.APPROVED &&
          b.startDate <= endDate &&
          b.endDate >= startDate,
      );

      validBookings.forEach((b) => {
        luotPhucVu++;
        const start = new Date(
          Math.max(new Date(b.startDate), new Date(startDate)),
        );
        const end = new Date(Math.min(new Date(b.endDate), new Date(endDate)));

        for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
          const dateStr = d.toISOString().split("T")[0];
          ngayBanSet.add(dateStr);
          toanCoSoDays.add(dateStr);
        }
      });

      tongLuot += luotPhucVu;
      if (luotPhucVu > maxRoom.luot) {
        maxRoom = { name: room.name, luot: luotPhucVu };
      }

      return {
        ...room,
        luotPhucVu,
        ngayBan: ngayBanSet.size,
      };
    });

    return {
      roomStats,
      tongLuot,
      tongNgayBan: toanCoSoDays.size,
      phongNhieuNhat: maxRoom.luot > 0 ? maxRoom.name : "Chưa có",
    };
  }, [rooms, bookings, startDate, endDate]);

  const handleExportCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,\uFEFF";
    csvContent +=
      "PHÒNG HỌC,VỊ TRÍ ĐỊA ĐIỂM,SỨC CHỨA,TẦN SUẤT PHỤC VỤ (SỐ LƯỢT LỚP),TỔNG SỐ NGÀY BẬN\n";

    reportData.roomStats.forEach((r) => {
      const safeName = r.name.replace(/"/g, '""');
      const safeLoc = r.location.replace(/"/g, '""');
      csvContent += `"${safeName}","${safeLoc}","${r.capacity}","${r.luotPhucVu}","${r.ngayBan}"\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `Bao_Cao_Hieu_Suat_${startDate}_den_${endDate}.csv`,
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("Đã tải xuống báo cáo");
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <div className="bg-indigo-100 p-2 rounded-lg text-indigo-600">
              <BarChart2 size={20} />
            </div>
            Báo Cáo Hiệu Suất & Tần Suất Sử Dụng Phòng Học
          </h2>
          <p className="text-sm text-slate-500 mt-1 ml-11">
            Phân tích tần suất phòng phục vụ các lớp học và tổng số ngày hoạt
            động thực tế trong giai đoạn tùy chỉnh
          </p>
        </div>
        <button
          onClick={handleExportCSV}
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium px-4 py-2 rounded-xl transition-colors shadow-md shadow-emerald-200 flex items-center gap-2 whitespace-nowrap"
        >
          <Download size={18} /> Xuất Báo Cáo Excel (.csv)
        </button>
      </div>

      <div className="p-6">
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 mb-6 flex flex-wrap gap-6 items-end">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-xs font-bold text-slate-500 mb-2 uppercase">
              Giai đoạn tùy chọn - Từ ngày:
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg outline-none text-sm focus:border-indigo-500 transition-colors shadow-sm"
            />
          </div>
          <div className="flex-1 min-w-[200px]">
            <label className="block text-xs font-bold text-slate-500 mb-2 uppercase">
              Đến ngày:
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg outline-none text-sm focus:border-indigo-500 transition-colors shadow-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="bg-indigo-50/50 border border-indigo-100 rounded-xl p-5">
            <h4 className="text-[11px] font-bold text-indigo-600 uppercase mb-2">
              Tổng lượt lớp đã phục vụ
            </h4>
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-black text-indigo-900">
                {reportData.tongLuot}
              </span>
              <span className="text-lg font-bold text-indigo-700">lượt</span>
            </div>
          </div>
          <div className="bg-emerald-50/50 border border-emerald-100 rounded-xl p-5">
            <h4 className="text-[11px] font-bold text-emerald-600 uppercase mb-2">
              Tổng ngày bận thực tế (Toàn cơ sở)
            </h4>
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-black text-emerald-900">
                {reportData.tongNgayBan}
              </span>
              <span className="text-lg font-bold text-emerald-700">ngày</span>
            </div>
          </div>
          <div className="bg-amber-50/50 border border-amber-100 rounded-xl p-5">
            <h4 className="text-[11px] font-bold text-amber-600 uppercase mb-2">
              Phòng hoạt động nhiều nhất
            </h4>
            <div
              className="text-2xl font-bold text-amber-900 mt-2 truncate"
              title={reportData.phongNhieuNhat}
            >
              {reportData.phongNhieuNhat}
            </div>
          </div>
        </div>

        <div className="border border-slate-200 rounded-xl overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500 font-bold">
                <th className="px-6 py-4">Phòng học</th>
                <th className="px-6 py-4">Vị trí địa điểm</th>
                <th className="px-6 py-4 text-center">Sức chứa</th>
                <th className="px-6 py-4 text-center">
                  Tần suất phục vụ (Số lượt lớp)
                </th>
                <th className="px-6 py-4 text-center">Tổng số ngày bận</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {reportData.roomStats.map((r) => (
                <tr
                  key={r.id}
                  className="hover:bg-slate-50/50 transition-colors"
                >
                  <td className="px-6 py-4 font-bold text-slate-800">
                    {r.name}
                  </td>
                  <td className="px-6 py-4 text-slate-600">{r.location}</td>
                  <td className="px-6 py-4 text-center text-slate-600">
                    {r.capacity} người
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="inline-flex items-center justify-center px-3 py-1 rounded-full bg-indigo-50 text-indigo-600 font-bold text-xs">
                      {r.luotPhucVu} lượt sử dụng
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="inline-flex items-center justify-center px-3 py-1 rounded-full bg-emerald-50 text-emerald-600 font-bold text-xs">
                      {r.ngayBan} ngày bận
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// --- TAB QUẢN LÝ THIẾT BỊ (Mới) ---
function TabEquipments({ rooms, equipments, db, appId, showToast }) {
  const [subTab, setSubTab] = useState("update"); // 'update' | 'stats'

  // States cho Form cập nhật
  const [form, setForm] = useState({
    roomId: "",
    name: EQ_TYPES[0],
    quantity: 1,
    unit: "Cái",
    notes: "",
  });
  const [editingId, setEditingId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  // States cho Thống kê
  const [selectedRooms, setSelectedRooms] = useState([]);

  // Tự động chọn tất cả phòng lần đầu cho tab Thống kê
  useEffect(() => {
    if (rooms.length > 0 && selectedRooms.length === 0) {
      setSelectedRooms(rooms.map((r) => r.id));
    }
  }, [rooms]);

  // Suggest đơn vị tính dựa theo tên thiết bị
  useEffect(() => {
    if (!editingId) {
      let suggestedUnit = "Cái";
      if (form.name === "Bàn ghế") suggestedUnit = "Bộ";
      else if (form.name === "Điều hòa" || form.name === "Máy chiếu")
        suggestedUnit = "Chiếc";
      setForm((prev) => ({ ...prev, unit: suggestedUnit }));
    }
  }, [form.name, editingId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.roomId || !form.name) return;

    // Tránh trùng thiết bị trong cùng 1 phòng (Nếu thêm mới)
    const existing = equipments.find(
      (eq) => eq.roomId === form.roomId && eq.name === form.name,
    );
    if (existing && !editingId) {
      return showToast(
        "Loại thiết bị này đã có trong phòng. Vui lòng bấm 'Sửa' ở danh sách dưới.",
        "error",
      );
    }

    try {
      if (editingId) {
        await updateDoc(
          doc(
            db,
            "artifacts",
            appId,
            "public",
            "data",
            "equipments",
            editingId,
          ),
          form,
        );
        showToast("Cập nhật thiết bị thành công");
        setEditingId(null);
      } else {
        await addDoc(
          collection(db, "artifacts", appId, "public", "data", "equipments"),
          form,
        );
        showToast("Thêm thiết bị thành công");
      }
      setForm((prev) => ({
        ...prev,
        name: EQ_TYPES[0],
        quantity: 1,
        notes: "",
      }));
    } catch (error) {
      showToast("Lỗi cập nhật thiết bị", "error");
    }
  };

  const handleEdit = (eq) => {
    setForm({
      roomId: eq.roomId,
      name: eq.name,
      quantity: eq.quantity,
      unit: eq.unit,
      notes: eq.notes || "",
    });
    setEditingId(eq.id);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteId) return;
    try {
      await deleteDoc(
        doc(db, "artifacts", appId, "public", "data", "equipments", deleteId),
      );
      showToast("Đã xoá thiết bị");
      if (editingId === deleteId) {
        setEditingId(null);
        setForm((prev) => ({
          ...prev,
          name: EQ_TYPES[0],
          quantity: 1,
          notes: "",
        }));
      }
    } catch (e) {
      showToast("Lỗi khi xóa thiết bị", "error");
    }
    setDeleteId(null);
  };

  const toggleRoomSelection = (roomId) => {
    if (selectedRooms.includes(roomId))
      setSelectedRooms(selectedRooms.filter((id) => id !== roomId));
    else setSelectedRooms([...selectedRooms, roomId]);
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col min-h-[500px]">
      {/* Tab Menu Header */}
      <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
        <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <Wrench className="text-indigo-600" size={20} />
          Hệ Thống Quản Lý Thiết Bị
        </h2>
        <div className="flex bg-slate-200/50 p-1 rounded-xl">
          <button
            onClick={() => setSubTab("update")}
            className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-colors ${subTab === "update" ? "bg-white shadow-sm text-indigo-700" : "text-slate-500 hover:text-slate-700"}`}
          >
            Cập nhật thông tin
          </button>
          <button
            onClick={() => setSubTab("stats")}
            className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-colors ${subTab === "stats" ? "bg-white shadow-sm text-indigo-700" : "text-slate-500 hover:text-slate-700"}`}
          >
            Thống kê số lượng
          </button>
        </div>
      </div>

      {subTab === "update" && (
        <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 bg-slate-50 border border-slate-200 rounded-2xl p-6 self-start">
            <h3 className="font-bold text-slate-800 uppercase text-sm mb-4 border-b border-slate-200 pb-2">
              {editingId ? "Sửa thông tin thiết bị" : "Thêm thiết bị mới"}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  CHỌN PHÒNG HỌC:
                </label>
                <select
                  value={form.roomId}
                  onChange={(e) => setForm({ ...form, roomId: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg text-sm outline-none focus:border-indigo-500"
                  required
                >
                  <option value="">-- Chọn phòng --</option>
                  {rooms.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  TÊN THIẾT BỊ:
                </label>
                <select
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg text-sm outline-none focus:border-indigo-500"
                  required
                  disabled={!!editingId}
                >
                  {EQ_TYPES.map((eq) => (
                    <option key={eq} value={eq}>
                      {eq}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">
                    SỐ LƯỢNG:
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.quantity}
                    onChange={(e) =>
                      setForm({ ...form, quantity: e.target.value })
                    }
                    className="w-full px-3 py-2 border rounded-lg text-sm outline-none focus:border-indigo-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">
                    ĐƠN VỊ TÍNH:
                  </label>
                  <input
                    type="text"
                    placeholder="VD: Cái, Bộ..."
                    value={form.unit}
                    onChange={(e) => setForm({ ...form, unit: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg text-sm outline-none focus:border-indigo-500"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  GHI CHÚ:
                </label>
                <input
                  type="text"
                  placeholder="Tình trạng, nhãn hiệu..."
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg text-sm outline-none focus:border-indigo-500"
                />
              </div>

              {editingId ? (
                <div className="flex gap-2 pt-2">
                  <button
                    type="submit"
                    className="flex-1 bg-emerald-600 text-white font-semibold py-2 rounded-lg hover:bg-emerald-700"
                  >
                    Lưu
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(null);
                      setForm((prev) => ({ ...prev, name: EQ_TYPES[0] }));
                    }}
                    className="flex-1 bg-slate-200 text-slate-700 font-semibold py-2 rounded-lg hover:bg-slate-300"
                  >
                    Hủy
                  </button>
                </div>
              ) : (
                <button
                  type="submit"
                  className="w-full bg-indigo-600 text-white font-semibold py-2.5 rounded-lg mt-2 hover:bg-indigo-700"
                >
                  Cập nhật thiết bị
                </button>
              )}
            </form>
          </div>

          <div className="lg:col-span-8">
            {form.roomId ? (
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <div className="bg-slate-50 p-4 border-b border-slate-200">
                  <h3 className="font-bold text-slate-800">
                    Thiết bị tại:{" "}
                    {rooms.find((r) => r.id === form.roomId)?.name}
                  </h3>
                </div>
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="bg-white border-b border-slate-100 text-xs uppercase text-slate-500">
                      <th className="px-4 py-3">Tên thiết bị</th>
                      <th className="px-4 py-3 text-center">Số lượng</th>
                      <th className="px-4 py-3">Ghi chú</th>
                      <th className="px-4 py-3 text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {equipments
                      .filter((e) => e.roomId === form.roomId)
                      .map((eq) => (
                        <tr
                          key={eq.id}
                          className={
                            editingId === eq.id
                              ? "bg-indigo-50/30"
                              : "hover:bg-slate-50"
                          }
                        >
                          <td className="px-4 py-3 font-semibold text-slate-700 flex items-center gap-2">
                            <Package size={14} className="text-slate-400" />{" "}
                            {eq.name}
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span className="bg-indigo-100 text-indigo-700 font-bold px-2 py-0.5 rounded">
                              {eq.quantity}
                            </span>{" "}
                            {eq.unit}
                          </td>
                          <td className="px-4 py-3 text-slate-500 text-xs">
                            {eq.notes || "-"}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              onClick={() => handleEdit(eq)}
                              className="p-1.5 text-slate-400 hover:text-indigo-600 rounded"
                            >
                              <Edit size={16} />
                            </button>
                            <button
                              onClick={() => setDeleteId(eq.id)}
                              className="p-1.5 text-slate-400 hover:text-red-600 rounded"
                            >
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    {equipments.filter((e) => e.roomId === form.roomId)
                      .length === 0 && (
                      <tr>
                        <td
                          colSpan="4"
                          className="text-center py-8 text-slate-400 italic"
                        >
                          Chưa có dữ liệu thiết bị cho phòng học này.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full border-2 border-dashed border-slate-200 rounded-2xl p-10 text-slate-400">
                <Wrench size={40} className="mb-3 opacity-20" />
                <p>
                  Vui lòng chọn phòng học ở khung bên trái để xem và quản lý
                  thiết bị.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {subTab === "stats" && (
        <div className="p-6 flex flex-col h-full">
          <div className="mb-6 bg-slate-50 p-5 rounded-xl border border-slate-200">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Chọn phòng học để thống kê
              </h3>
              <div className="flex gap-3">
                <button
                  onClick={() => setSelectedRooms(rooms.map((r) => r.id))}
                  className="text-xs font-semibold text-indigo-600 hover:underline"
                >
                  Chọn tất cả
                </button>
                <button
                  onClick={() => setSelectedRooms([])}
                  className="text-xs font-semibold text-slate-500 hover:underline"
                >
                  Bỏ chọn tất cả
                </button>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              {rooms.map((r) => (
                <label
                  key={r.id}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border cursor-pointer select-none transition-colors ${selectedRooms.includes(r.id) ? "bg-indigo-600 border-indigo-600 text-white shadow-sm" : "bg-white border-slate-200 text-slate-600 hover:bg-slate-100"}`}
                >
                  <input
                    type="checkbox"
                    className="hidden"
                    checked={selectedRooms.includes(r.id)}
                    onChange={() => toggleRoomSelection(r.id)}
                  />
                  <span className="text-sm font-medium">{r.name}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="border border-slate-200 rounded-xl overflow-x-auto shadow-sm">
            <table className="w-full text-center text-sm">
              <thead>
                <tr className="bg-slate-800 text-white">
                  <th className="px-4 py-3 text-left font-bold border-r border-slate-700">
                    Phòng Học
                  </th>
                  {EQ_TYPES.map((t) => (
                    <th
                      key={t}
                      className="px-3 py-3 font-medium text-xs whitespace-nowrap"
                    >
                      {t}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {selectedRooms.map((roomId) => {
                  const room = rooms.find((r) => r.id === roomId);
                  if (!room) return null;
                  return (
                    <tr
                      key={roomId}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <td className="px-4 py-3 text-left font-bold text-slate-700 border-r border-slate-100 bg-slate-50/50">
                        {room.name}
                      </td>
                      {EQ_TYPES.map((t) => {
                        const eq = equipments.find(
                          (e) => e.roomId === roomId && e.name === t,
                        );
                        return (
                          <td
                            key={t}
                            className={`px-3 py-3 ${eq && eq.quantity > 0 ? "text-indigo-700 font-semibold" : "text-slate-300"}`}
                          >
                            {eq ? eq.quantity : "-"}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
                {selectedRooms.length === 0 && (
                  <tr>
                    <td
                      colSpan={EQ_TYPES.length + 1}
                      className="py-10 text-slate-400"
                    >
                      Vui lòng chọn ít nhất 1 phòng học để thống kê.
                    </td>
                  </tr>
                )}
              </tbody>
              {selectedRooms.length > 0 && (
                <tfoot className="bg-emerald-50 border-t-2 border-emerald-200">
                  <tr>
                    <td className="px-4 py-4 text-left font-black text-emerald-800 border-r border-emerald-200 uppercase text-xs tracking-wider">
                      Tổng Cộng
                    </td>
                    {EQ_TYPES.map((t) => {
                      const total = equipments
                        .filter(
                          (e) =>
                            e.name === t && selectedRooms.includes(e.roomId),
                        )
                        .reduce((sum, e) => sum + Number(e.quantity), 0);
                      return (
                        <td
                          key={t}
                          className={`px-3 py-4 font-black text-lg ${total > 0 ? "text-emerald-700" : "text-emerald-300"}`}
                        >
                          {total}
                        </td>
                      );
                    })}
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </div>
      )}
      <ConfirmModal
        isOpen={!!deleteId}
        title="Xác nhận xóa"
        message="Xoá thiết bị này khỏi phòng học?"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}

// --- TAB 6: QUẢN LÝ TÀI KHOẢN (Chỉ Admin) ---
function TabAccounts({
  accounts,
  rooms,
  bookings,
  equipments,
  db,
  appId,
  showToast,
  currentUser,
  setCurrentUser,
}) {
  const [form, setForm] = useState({
    username: "",
    fullName: "",
    password: "",
    role: ROLES.USER,
  });
  const [editingId, setEditingId] = useState(null);
  const [isRestoring, setIsRestoring] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);

  // Form dành riêng cho User tự đổi thông tin cá nhân
  const [personalForm, setPersonalForm] = useState({
    fullName: currentUser.fullName || "",
    password: currentUser.password || "",
  });

  const isAdmin = currentUser.role === ROLES.ADMIN;

  const handlePersonalSubmit = async (e) => {
    e.preventDefault();
    if (!personalForm.fullName || !personalForm.password)
      return showToast("Vui lòng điền đủ thông tin", "error");

    try {
      await updateDoc(
        doc(
          db,
          "artifacts",
          appId,
          "public",
          "data",
          "accounts",
          currentUser.username,
        ),
        {
          fullName: personalForm.fullName,
          password: personalForm.password,
        },
      );
      const updatedUser = {
        ...currentUser,
        fullName: personalForm.fullName,
        password: personalForm.password,
      };
      setCurrentUser(updatedUser); // Cập nhật ngay tên trên góc phải màn hình
      localStorage.setItem("proAppUser", JSON.stringify(updatedUser));
      showToast("Cập nhật thông tin cá nhân thành công!");
    } catch (e) {
      showToast("Lỗi khi cập nhật thông tin", "error");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.username || !form.password)
      return showToast("Nhập thiếu thông tin", "error");

    try {
      if (editingId) {
        await updateDoc(
          doc(db, "artifacts", appId, "public", "data", "accounts", editingId),
          {
            fullName: form.fullName,
            password: form.password,
            role: form.role,
          },
        );
        showToast("Cập nhật tài khoản thành công");
        setEditingId(null);
      } else {
        if (accounts.find((a) => a.username === form.username))
          return showToast("Tên đăng nhập đã tồn tại", "error");
        await setDoc(
          doc(
            db,
            "artifacts",
            appId,
            "public",
            "data",
            "accounts",
            form.username,
          ),
          form,
        );
        showToast("Cấp tài khoản thành công");
      }
      setForm({ username: "", fullName: "", password: "", role: ROLES.USER });
    } catch (e) {
      showToast(`Lỗi ${editingId ? "cập nhật" : "tạo"} tài khoản`, "error");
    }
  };

  const handleEdit = (acc) => {
    setForm({
      username: acc.username,
      fullName: acc.fullName,
      password: acc.password,
      role: acc.role,
    });
    setEditingId(acc.id);
  };

  const cancelEdit = () => {
    setForm({ username: "", fullName: "", password: "", role: ROLES.USER });
    setEditingId(null);
  };

  const handleDeleteClick = (id, username) => {
    if (username === "admin" || username === currentUser.username)
      return showToast("Không thể xóa tài khoản này", "error");
    setConfirmAction({
      type: "delete",
      payload: id,
      title: "Xóa tài khoản",
      message:
        "Xoá tài khoản này? Toàn bộ phiên đăng nhập của họ sẽ bị vô hiệu.",
      confirmBtn: "bg-red-600 hover:bg-red-700",
    });
  };

  const executeDelete = async (id) => {
    try {
      await deleteDoc(
        doc(db, "artifacts", appId, "public", "data", "accounts", id),
      );
      showToast("Đã xóa tài khoản");
      if (editingId === id) cancelEdit();
    } catch (e) {
      showToast("Lỗi khi xóa tài khoản", "error");
    }
  };

  const getRoleBadge = (role) => {
    switch (role) {
      case ROLES.ADMIN:
        return (
          <span className="text-[10px] bg-amber-100 text-amber-700 px-2 py-0.5 rounded font-bold uppercase">
            Super Admin
          </span>
        );
      case ROLES.MOD:
        return (
          <span className="text-[10px] bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded font-bold uppercase">
            Quản trị viên
          </span>
        );
      default:
        return (
          <span className="text-[10px] bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded font-bold uppercase">
            Người dùng
          </span>
        );
    }
  };

  // --- LOGIC BACKUP / RESTORE ---
  const handleExportData = () => {
    try {
      const backupData = { accounts, rooms, bookings, equipments };
      const jsonString = JSON.stringify(backupData, null, 2);
      // Sử dụng Blob thay vì data URI để hỗ trợ file dung lượng cực lớn
      const blob = new Blob([jsonString], { type: "application/json" });
      const url = URL.createObjectURL(blob);

      const downloadAnchorNode = document.createElement("a");
      downloadAnchorNode.href = url;
      downloadAnchorNode.download = `HPDQ_Backup_${new Date().toISOString().split("T")[0]}.json`;
      document.body.appendChild(downloadAnchorNode);
      downloadAnchorNode.click();
      document.body.removeChild(downloadAnchorNode);
      URL.revokeObjectURL(url);

      showToast("Đã tải xuống bản sao lưu toàn bộ hệ thống.");
    } catch (error) {
      showToast("Lỗi khi tạo file sao lưu.", "error");
    }
  };

  const handleImportClick = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setConfirmAction({
      type: "import",
      payload: file,
      title: "CẢNH BÁO NGUY HIỂM",
      message:
        "Việc nạp dữ liệu sẽ GHI ĐÈ toàn bộ hệ thống hiện tại. Bạn có chắc chắn muốn thực hiện?",
      confirmBtn: "bg-amber-600 hover:bg-amber-700",
    });
    e.target.value = ""; // Reset input để không bị kẹt khi chọn lại cùng file
  };

  const executeImport = async (file) => {
    setIsRestoring(true);
    const reader = new FileReader();

    reader.onload = async (event) => {
      try {
        const data = JSON.parse(event.target.result);
        let count = 0;

        // Hàm hỗ trợ nạp dữ liệu theo lô (Batch Write) để tăng tốc và đảm bảo ổn định
        const processCollection = async (items, colName, idField = "id") => {
          if (!items || !items.length) return;

          // Chia nhỏ thành các lô 400 bản ghi (giới hạn của Firestore là 500)
          const chunkSize = 400;
          for (let i = 0; i < items.length; i += chunkSize) {
            const chunk = items.slice(i, i + chunkSize);
            const batch = writeBatch(db);

            chunk.forEach((item) => {
              const docId = item[idField] || item.id;
              const { id, ...cleanData } = item; // Lọc bỏ trường id thừa

              const docRef = doc(
                db,
                "artifacts",
                appId,
                "public",
                "data",
                colName,
                docId,
              );
              batch.set(docRef, cleanData);
              count++;
            });

            await batch.commit();
          }
        };

        await processCollection(data.rooms, "rooms");
        await processCollection(data.equipments, "equipments");
        await processCollection(data.bookings, "bookings");
        await processCollection(data.accounts, "accounts", "username");

        showToast(`Đã phục hồi thành công ${count} bản ghi dữ liệu!`);
      } catch (error) {
        console.error("Restore error:", error);
        showToast(
          "File không hợp lệ hoặc quá trình phục hồi thất bại.",
          "error",
        );
      } finally {
        setIsRestoring(false);
      }
    };
    reader.readAsText(file);
  };

  const handleConfirmAction = () => {
    if (!confirmAction) return;
    if (confirmAction.type === "delete") {
      executeDelete(confirmAction.payload);
    } else if (confirmAction.type === "import") {
      executeImport(confirmAction.payload);
    }
    setConfirmAction(null);
  };

  // --- GIAO DIỆN DÀNH CHO NGƯỜI DÙNG THƯỜNG ---
  if (!isAdmin) {
    return (
      <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-sm border border-slate-200 p-8 mt-4">
        <div className="flex items-center gap-3 mb-6 border-b border-slate-100 pb-4">
          <div className="bg-indigo-100 p-3 rounded-xl text-indigo-600">
            <Users size={24} />
          </div>
          <div>
            <h3 className="font-bold text-slate-800 text-lg">
              Thông Tin Tài Khoản Của Bạn
            </h3>
            <p className="text-sm text-slate-500">
              Xem và cập nhật họ và tên hiển thị hoặc thay đổi mật khẩu đăng
              nhập
            </p>
          </div>
        </div>

        <form onSubmit={handlePersonalSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">
              TÊN ĐĂNG NHẬP (KHÔNG THỂ ĐỔI):
            </label>
            <input
              type="text"
              disabled
              value={currentUser.username}
              className="w-full px-4 py-3 bg-slate-100 border border-slate-200 rounded-xl text-sm outline-none text-slate-500 cursor-not-allowed"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">
              VAI TRÒ (KHÔNG THỂ ĐỔI):
            </label>
            <input
              type="text"
              disabled
              value={
                currentUser.role === ROLES.MOD
                  ? "Quản trị viên (Kiểm duyệt)"
                  : "Người dùng"
              }
              className="w-full px-4 py-3 bg-slate-100 border border-slate-200 rounded-xl text-sm outline-none text-slate-500 cursor-not-allowed"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              HỌ VÀ TÊN HIỂN THỊ:
            </label>
            <input
              type="text"
              required
              value={personalForm.fullName}
              onChange={(e) =>
                setPersonalForm({ ...personalForm, fullName: e.target.value })
              }
              className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-sm outline-none focus:border-indigo-500 transition-colors"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              MẬT KHẨU MỚI:
            </label>
            <input
              type="text"
              required
              value={personalForm.password}
              onChange={(e) =>
                setPersonalForm({ ...personalForm, password: e.target.value })
              }
              className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-sm outline-none focus:border-indigo-500 transition-colors"
            />
          </div>
          <div className="pt-2">
            <button
              type="submit"
              className="w-full bg-indigo-600 text-white font-bold py-3.5 rounded-xl hover:bg-indigo-700 transition-all shadow-md shadow-indigo-200"
            >
              Lưu Thông Tin Cập Nhật
            </button>
          </div>
        </form>
      </div>
    );
  }

  // --- GIAO DIỆN DÀNH CHO ADMIN ---
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 bg-white rounded-2xl shadow-sm border border-slate-200 p-6 self-start">
          <div className="flex items-center gap-2 mb-2">
            <Settings className="text-amber-500" size={20} />
            <h3 className="font-bold text-slate-800 uppercase tracking-wide text-sm">
              {editingId ? "CẬP NHẬT TÀI KHOẢN" : "CẤP TÀI KHOẢN MỚI"}
            </h3>
          </div>
          <p className="text-xs text-slate-500 mb-6 border-b pb-4">
            {editingId
              ? "Thay đổi thông tin hoặc đặt lại mật khẩu cho người dùng."
              : "Cấp thông số tài khoản đăng nhập cho học viên mới."}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">
                TÊN ĐĂNG NHẬP (KHÔNG DẤU):
              </label>
              <input
                type="text"
                required
                disabled={!!editingId}
                placeholder="Ví dụ: phamvannam"
                value={form.username}
                onChange={(e) =>
                  setForm({ ...form, username: e.target.value.toLowerCase() })
                }
                className="w-full px-4 py-2 bg-slate-50 border rounded-lg text-sm outline-none focus:border-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">
                TÊN HIỂN THỊ:
              </label>
              <input
                type="text"
                required
                placeholder="Ví dụ: Phạm Văn Nam"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="w-full px-4 py-2 bg-slate-50 border rounded-lg text-sm outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">
                MẬT KHẨU:
              </label>
              <input
                type="text"
                required
                placeholder="Nhập mật khẩu"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full px-4 py-2 bg-slate-50 border rounded-lg text-sm outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">
                VAI TRÒ QUẢN TRỊ:
              </label>
              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="w-full px-4 py-2 bg-slate-50 border rounded-lg text-sm outline-none focus:border-indigo-500"
              >
                <option value={ROLES.USER}>
                  Người dùng (Đăng ký & Tra cứu)
                </option>
                <option value={ROLES.MOD}>Quản trị viên (Duyệt lịch)</option>
                <option value={ROLES.ADMIN}>Super Admin (Toàn quyền)</option>
              </select>
            </div>
            {editingId ? (
              <div className="flex gap-2 mt-4">
                <button
                  type="submit"
                  className="flex-1 bg-emerald-600 text-white font-semibold py-2.5 rounded-lg hover:bg-emerald-700 transition-colors"
                >
                  Lưu
                </button>
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="flex-1 bg-slate-200 text-slate-700 font-semibold py-2.5 rounded-lg hover:bg-slate-300 transition-colors"
                >
                  Hủy
                </button>
              </div>
            ) : (
              <button
                type="submit"
                className="w-full bg-indigo-600 text-white font-semibold py-2.5 rounded-lg mt-2 hover:bg-indigo-700"
              >
                Cấp Phát Tài Khoản
              </button>
            )}
          </form>
        </div>

        <div className="lg:col-span-8 bg-white rounded-2xl shadow-sm border border-slate-200">
          <div className="p-6 border-b border-slate-100">
            <h3 className="font-bold text-slate-800 text-lg">
              Danh Sách Thành Viên & Quản Trị Viên
            </h3>
            <p className="text-sm text-slate-500">
              Mọi sự thay đổi tài khoản ở đây sẽ được ghi nhận và đồng bộ trực
              tuyến vĩnh viễn.
            </p>
          </div>
          <div className="divide-y divide-slate-100">
            {accounts.map((acc) => (
              <div
                key={acc.id}
                className={`p-5 flex justify-between items-center hover:bg-slate-50 transition-colors ${editingId === acc.id ? "bg-indigo-50/50" : ""}`}
              >
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <h4 className="font-bold text-slate-800 text-base">
                      {acc.fullName}
                    </h4>
                    {getRoleBadge(acc.role)}
                  </div>
                  <div className="text-sm text-slate-500">
                    Tài khoản:{" "}
                    <span className="font-medium text-slate-700">
                      {acc.username}
                    </span>{" "}
                    | Mật khẩu:{" "}
                    <span className="font-bold text-emerald-600">
                      {acc.password}
                    </span>
                  </div>
                </div>
                <div className="flex gap-2 text-slate-400">
                  <button
                    onClick={() => handleEdit(acc)}
                    className={`p-1.5 rounded transition-colors ${editingId === acc.id ? "text-indigo-600 bg-indigo-100" : "hover:text-indigo-600 hover:bg-indigo-50"}`}
                    title="Sửa tài khoản"
                  >
                    <Edit size={16} />
                  </button>
                  {acc.username !== "admin" &&
                    acc.username !== currentUser.username && (
                      <button
                        onClick={() => handleDeleteClick(acc.id, acc.username)}
                        className="p-1.5 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                        title="Xóa tài khoản"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* KHU VỰC SAO LƯU & PHỤC HỒI DỮ LIỆU */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2">
            <Save className="text-indigo-600" size={20} />
            Sao Lưu & Phục Hồi Dữ Liệu Hệ Thống
          </h3>
          <p className="text-sm text-slate-500 mt-1 max-w-2xl">
            Tải xuống toàn bộ dữ liệu (Phòng học, Thiết bị, Lịch đặt, Tài khoản)
            thành file{" "}
            <code className="bg-slate-100 px-1 rounded text-xs text-indigo-600">
              .json
            </code>{" "}
            để lưu trữ an toàn trên máy tính. Bạn có thể sử dụng file này để
            phục hồi lại hệ thống bất cứ lúc nào.
          </p>
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto shrink-0">
          <button
            onClick={handleExportData}
            className="flex items-center justify-center gap-2 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-semibold px-5 py-2.5 rounded-xl border border-indigo-200 transition-colors w-full md:w-auto"
          >
            <Download size={18} /> Tải file Backup
          </button>

          <label
            className={`flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-5 py-2.5 rounded-xl shadow-md shadow-emerald-200 transition-colors ${isRestoring ? "opacity-70 cursor-not-allowed" : "cursor-pointer"} w-full md:w-auto`}
          >
            {isRestoring ? (
              <RefreshCw className="animate-spin" size={18} />
            ) : (
              <UploadCloud size={18} />
            )}
            {isRestoring ? "Đang phục hồi..." : "Phục hồi dữ liệu"}
            <input
              type="file"
              accept=".json"
              onChange={handleImportClick}
              className="hidden"
              disabled={isRestoring}
            />
          </label>
        </div>
      </div>
      <ConfirmModal
        isOpen={!!confirmAction}
        title={confirmAction?.title}
        message={confirmAction?.message}
        confirmColor={confirmAction?.confirmBtn}
        onConfirm={handleConfirmAction}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
}

// --- UI COMPONENTS ---
function ConfirmModal({
  isOpen,
  title,
  message,
  onConfirm,
  onCancel,
  confirmColor = "bg-red-600 hover:bg-red-700",
}) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="p-5 border-b border-slate-100 bg-slate-50">
          <h3 className="font-bold text-slate-800 flex items-center gap-2">
            <AlertCircle size={18} className="text-amber-500" />
            {title}
          </h3>
        </div>
        <div className="p-6">
          <p className="text-sm text-slate-600 mb-6">{message}</p>
          <div className="flex gap-3">
            <button
              onClick={onConfirm}
              className={`flex-1 text-white font-bold py-2.5 rounded-xl transition-colors shadow-sm ${confirmColor}`}
            >
              Xác nhận
            </button>
            <button
              onClick={onCancel}
              className="flex-1 bg-slate-100 text-slate-700 font-bold py-2.5 rounded-xl hover:bg-slate-200 transition-colors"
            >
              Hủy
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// --- LOGIN SCREEN ---
function LoginScreen({ onLogin, toast, loading, accounts }) {
  // Tối ưu: Bốc trực tiếp dữ liệu từ LocalStorage ngay từ khi khởi tạo State thay vì chờ hiệu ứng
  const [username, setUsername] = useState(() => {
    try {
      const saved = localStorage.getItem("proAppSavedCreds");
      return saved ? JSON.parse(saved).u : "";
    } catch (e) {
      return "";
    }
  });
  const [password, setPassword] = useState(() => {
    try {
      const saved = localStorage.getItem("proAppSavedCreds");
      return saved ? JSON.parse(saved).p : "";
    } catch (e) {
      return "";
    }
  });
  const [rememberMe, setRememberMe] = useState(() => {
    return !!localStorage.getItem("proAppSavedCreds");
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onLogin(username, password, rememberMe);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center flex-col gap-4 text-blue-600">
        <RefreshCw className="animate-spin" size={32} />
        <p className="font-medium">Đang kết nối đám mây...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-blue-50 via-blue-100 to-white">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl overflow-hidden border border-white">
        <div className="bg-gradient-to-r from-blue-600 to-blue-500 p-8 pb-10 text-center relative overflow-hidden">
          {/* Họa tiết trang trí nền */}
          <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay"></div>
          <div className="absolute -top-16 -right-16 w-40 h-40 bg-white/20 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-16 -left-16 w-40 h-40 bg-blue-400/30 rounded-full blur-2xl"></div>

          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/20 mb-6 text-white backdrop-blur-md shadow-inner relative z-10 border border-white/20">
            <LayoutDashboard size={32} />
          </div>
          <h2 className="text-lg md:text-xl font-bold text-white relative z-10 leading-relaxed px-2 drop-shadow-md">
            Chào mừng bạn đến với hệ thống quản lý và sử dụng phòng đào tạo của
            Team Đào tạo - HPDQ
          </h2>
        </div>

        <div className="p-8 pt-10 relative">
          {/* Đường bo góc cắt chéo tạo điểm nhấn */}
          <div className="absolute -top-6 left-0 w-full h-6 bg-white rounded-t-3xl"></div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label
                className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wide"
                htmlFor="login-username"
              >
                Tên đăng nhập
              </label>
              <input
                id="login-username"
                name="username"
                autoComplete="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-slate-700 placeholder-slate-400"
                placeholder="Nhập tên đăng nhập..."
                required
              />
            </div>
            <div>
              <label
                className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wide"
                htmlFor="login-password"
              >
                Mật khẩu
              </label>
              <input
                id="login-password"
                name="password"
                autoComplete="current-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-slate-700 placeholder-slate-400"
                placeholder="Nhập mật khẩu..."
                required
              />
            </div>

            {/* Checkbox Ghi nhớ tài khoản */}
            <div className="flex items-center mt-2">
              <input
                id="remember-me"
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 text-blue-600 bg-slate-50 border-slate-300 rounded focus:ring-blue-500 cursor-pointer"
              />
              <label
                htmlFor="remember-me"
                className="ml-2 text-sm font-medium text-slate-600 cursor-pointer select-none"
              >
                Ghi nhớ tài khoản
              </label>
            </div>

            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl transition-all duration-200 shadow-lg shadow-blue-600/30 mt-2 hover:-translate-y-0.5 hover:shadow-blue-600/40"
            >
              Đăng nhập
            </button>
          </form>
        </div>
      </div>

      {toast && (
        <div
          className={`fixed bottom-6 right-6 flex items-center gap-3 px-5 py-4 rounded-xl shadow-2xl border animate-in slide-in-from-bottom-5 z-50 ${
            toast.type === "error"
              ? "bg-white border-red-200 text-red-700"
              : "bg-slate-900 border-slate-800 text-white"
          }`}
        >
          {toast.type === "error" ? (
            <AlertCircle size={20} className="text-red-500" />
          ) : (
            <CheckCircle size={20} className="text-emerald-400" />
          )}
          <p className="font-medium text-sm">{toast.message}</p>
        </div>
      )}
    </div>
  );
}
