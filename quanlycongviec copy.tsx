import React, { useState, useEffect } from "react";

// --- BỘ KHUNG MẪU CÔNG VIỆC MẶC ĐỊNH (CẤU TRÚC ĐA CẤP: MẸ - CON - CHÁU) ---
const DEFAULT_TASK_TEMPLATE = [
  {
    id: "prep",
    name: "Giai đoạn 1: Chuẩn bị & Tuyển sinh",
    weight: 20, // Chiếm 20% tổng tiến độ của Lớp
    progress: 0,
    isOpen: true,
    children: [
      {
        id: "prep_recruitment",
        name: "Thông báo chiêu sinh & Nhận hồ sơ",
        weight: 50, // Chiếm 50% của Giai đoạn 1 (tức 10% tổng)
        progress: 0,
        children: [],
      },
      {
        id: "prep_materials",
        name: "Chuẩn bị cơ sở vật chất & Giáo trình",
        weight: 50, // Chiếm 50% của Giai đoạn 1
        progress: 0,
        children: [
          {
            id: "prep_materials_classroom",
            name: "Dọn dẹp phòng học lý thuyết & máy chiếu",
            weight: 40, // Chiếm 40% của Chuẩn bị vật chất
            progress: 0,
            children: [],
          },
          {
            id: "prep_materials_machinery",
            name: "Bảo dưỡng xe máy xúc phục vụ thực hành",
            weight: 60, // Chiếm 60% của Chuẩn bị vật chất
            progress: 0,
            children: [],
          },
        ],
      },
    ],
  },
  {
    id: "theory",
    name: "Giai đoạn 2: Đào tạo Lý thuyết",
    weight: 30, // Chiếm 30% tổng tiến độ
    progress: 0,
    isOpen: true,
    children: [
      {
        id: "theory_lectures",
        name: "Giảng dạy Luật giao thông & Cấu tạo máy",
        weight: 70,
        progress: 0,
        children: [],
      },
      {
        id: "theory_exam",
        name: "Tổ chức thi hết môn lý thuyết",
        weight: 30,
        progress: 0,
        children: [],
      },
    ],
  },
  {
    id: "practice",
    name: "Giai đoạn 3: Đào tạo Thực hành",
    weight: 40, // Chiếm 40% tổng tiến độ
    progress: 0,
    isOpen: true,
    children: [
      {
        id: "practice_basic",
        name: "Hướng dẫn vận hành cơ bản tại sa hình",
        weight: 40,
        progress: 0,
        children: [],
      },
      {
        id: "practice_adv",
        name: "Thực hành đào xúc đất và vận hành công trường",
        weight: 60,
        progress: 0,
        children: [
          {
            id: "practice_adv_digging",
            name: "Kỹ thuật múc hố sâu và đổ đất đúng vị trí",
            weight: 50,
            progress: 0,
            children: [],
          },
          {
            id: "practice_adv_sloped",
            name: "Kỹ thuật vận hành máy trên địa hình dốc",
            weight: 50,
            progress: 0,
            children: [],
          },
        ],
      },
    ],
  },
  {
    id: "grad",
    name: "Giai đoạn 4: Thi tốt nghiệp & Cấp bằng",
    weight: 10, // Chiếm 10% tổng tiến độ
    progress: 0,
    isOpen: true,
    children: [
      {
        id: "grad_exam",
        name: "Hội đồng thi tốt nghiệp lý thuyết & thực hành",
        weight: 60,
        progress: 0,
        children: [],
      },
      {
        id: "grad_cert",
        name: "Sản xuất & Bàn giao chứng chỉ sơ cấp nghề",
        weight: 40,
        progress: 0,
        children: [],
      },
    ],
  },
];

// --- MẪU DỮ LIỆU BAN ĐẦU CỦA CÁC LỚP ĐANG HOẠT ĐỘNG ---
const INITIAL_CLASSES = [
  {
    id: "class-1",
    className: "Lớp Sơ cấp máy xúc 01",
    assignee: "Nguyễn Văn Hùng",
    startDate: "2026-05-01",
    endDate: "2026-08-15",
    progress: 42,
    tasks: [
      {
        id: "prep-1",
        name: "Giai đoạn 1: Chuẩn bị & Tuyển sinh",
        weight: 20,
        progress: 100,
        isOpen: true,
        children: [
          {
            id: "prep_recruitment-1",
            name: "Thông báo chiêu sinh & Nhận hồ sơ",
            weight: 50,
            progress: 100,
            children: [],
          },
          {
            id: "prep_materials-1",
            name: "Chuẩn bị cơ sở vật chất & Giáo trình",
            weight: 50,
            progress: 100,
            children: [
              {
                id: "prep_materials_classroom-1",
                name: "Dọn dẹp phòng học lý thuyết & máy chiếu",
                weight: 40,
                progress: 100,
                children: [],
              },
              {
                id: "prep_materials_machinery-1",
                name: "Bảo dưỡng xe máy xúc phục vụ thực hành",
                weight: 60,
                progress: 100,
                children: [],
              },
            ],
          },
        ],
      },
      {
        id: "theory-1",
        name: "Giai đoạn 2: Đào tạo Lý thuyết",
        weight: 30,
        progress: 74,
        isOpen: true,
        children: [
          {
            id: "theory_lectures-1",
            name: "Giảng dạy Luật giao thông & Cấu tạo máy",
            weight: 70,
            progress: 100,
            children: [],
          },
          {
            id: "theory_exam-1",
            name: "Tổ chức thi hết môn lý thuyết",
            weight: 30,
            progress: 15,
            children: [],
          },
        ],
      },
      {
        id: "practice-1",
        name: "Giai đoạn 3: Đào tạo Thực hành",
        weight: 40,
        progress: 0,
        isOpen: false,
        children: [
          {
            id: "practice_basic-1",
            name: "Hướng dẫn vận hành cơ bản tại sa hình",
            weight: 40,
            progress: 0,
            children: [],
          },
          {
            id: "practice_adv-1",
            name: "Thực hành đào xúc đất và vận hành công trường",
            weight: 60,
            progress: 0,
            children: [
              {
                id: "practice_adv_digging-1",
                name: "Kỹ thuật múc hố sâu và đổ đất đúng vị trí",
                weight: 50,
                progress: 0,
                children: [],
              },
              {
                id: "practice_adv_sloped-1",
                name: "Kỹ thuật vận hành máy trên địa hình dốc",
                weight: 50,
                progress: 0,
                children: [],
              },
            ],
          },
        ],
      },
      {
        id: "grad-1",
        name: "Giai đoạn 4: Thi tốt nghiệp & Cấp bằng",
        weight: 10,
        progress: 0,
        isOpen: false,
        children: [
          {
            id: "grad_exam-1",
            name: "Hội đồng thi tốt nghiệp lý thuyết & thực hành",
            weight: 60,
            progress: 0,
            children: [],
          },
          {
            id: "grad_cert-1",
            name: "Sản xuất & Bàn giao chứng chỉ sơ cấp nghề",
            weight: 40,
            progress: 0,
            children: [],
          },
        ],
      },
    ],
    logs: [
      {
        id: "log-1",
        date: "2026-05-02",
        taskName: "Thông báo chiêu sinh & Nhận hồ sơ",
        change: "+50%",
        note: "Bắt đầu đăng tin tuyển sinh lớp máy xúc 01 và in ấn tờ rơi quảng cáo.",
      },
      {
        id: "log-2",
        date: "2026-05-10",
        taskName: "Thông báo chiêu sinh & Nhận hồ sơ",
        change: "+100%",
        note: "Đã đủ chỉ tiêu 25 học viên đăng ký, tiến hành khóa sổ danh sách lớp.",
      },
      {
        id: "log-3",
        date: "2026-05-11",
        taskName: "Dọn dẹp phòng học lý thuyết & máy chiếu",
        change: "+100%",
        note: "Vệ sinh bàn ghế, kiểm tra và lắp mới bóng đèn chiếu cho phòng học lý thuyết.",
      },
      {
        id: "log-4",
        date: "2026-05-15",
        taskName: "Bảo dưỡng xe máy xúc phục vụ thực hành",
        change: "+100%",
        note: "Thay nhớt động cơ, thay cốc lọc dầu và kiểm tra hệ thống thủy lực 2 máy xúc.",
      },
      {
        id: "log-5",
        date: "2026-05-20",
        taskName: "Giảng dạy Luật giao thông & Cấu tạo máy",
        change: "+100%",
        note: "Đã hoàn thành toàn bộ 45 tiết giảng dạy lý thuyết.",
      },
      {
        id: "log-6",
        date: "2026-05-28",
        taskName: "Tổ chức thi hết môn lý thuyết",
        change: "+15%",
        note: "Đã in đề thi lý thuyết và xếp lịch thi cụ thể vào thứ 7 tuần này.",
      },
    ],
  },
  {
    id: "class-2",
    className: "Lớp Vận hành máy san gạt 02",
    assignee: "Trần Thị Minh",
    startDate: "2026-05-15",
    endDate: "2026-09-01",
    progress: 10,
    tasks: [
      {
        id: "prep-2",
        name: "Giai đoạn 1: Chuẩn bị & Tuyển sinh",
        weight: 20,
        progress: 50,
        isOpen: true,
        children: [
          {
            id: "prep_recruitment-2",
            name: "Thông báo chiêu sinh & Nhận hồ sơ",
            weight: 50,
            progress: 100,
            children: [],
          },
          {
            id: "prep_materials-2",
            name: "Chuẩn bị cơ sở vật chất & Giáo trình",
            weight: 50,
            progress: 0,
            children: [
              {
                id: "prep_materials_classroom-2",
                name: "Dọn dẹp phòng học lý thuyết & máy chiếu",
                weight: 40,
                progress: 0,
                children: [],
              },
              {
                id: "prep_materials_machinery-2",
                name: "Bảo dưỡng xe máy xúc phục vụ thực hành",
                weight: 60,
                progress: 0,
                children: [],
              },
            ],
          },
        ],
      },
      {
        id: "theory-2",
        name: "Giai đoạn 2: Đào tạo Lý thuyết",
        weight: 30,
        progress: 0,
        isOpen: false,
        children: [
          {
            id: "theory_lectures-2",
            name: "Giảng dạy Luật giao thông & Cấu tạo máy",
            weight: 70,
            progress: 0,
            children: [],
          },
          {
            id: "theory_exam-2",
            name: "Tổ chức thi hết môn lý thuyết",
            weight: 30,
            progress: 0,
            children: [],
          },
        ],
      },
      {
        id: "practice-2",
        name: "Giai đoạn 3: Đào tạo Thực hành",
        weight: 40,
        progress: 0,
        isOpen: false,
        children: [
          {
            id: "practice_basic-2",
            name: "Hướng dẫn vận hành cơ bản tại sa hình",
            weight: 40,
            progress: 0,
            children: [],
          },
          {
            id: "practice_adv-2",
            name: "Thực hành đào xúc đất và vận hành công trường",
            weight: 60,
            progress: 0,
            children: [
              {
                id: "practice_adv_digging-2",
                name: "Kỹ thuật múc hố sâu và đổ đất đúng vị trí",
                weight: 50,
                progress: 0,
                children: [],
              },
              {
                id: "practice_adv_sloped-2",
                name: "Kỹ thuật vận hành máy trên địa hình dốc",
                weight: 50,
                progress: 0,
                children: [],
              },
            ],
          },
        ],
      },
      {
        id: "grad-2",
        name: "Giai đoạn 4: Thi tốt nghiệp & Cấp bằng",
        weight: 10,
        progress: 0,
        isOpen: false,
        children: [
          {
            id: "grad_exam-2",
            name: "Hội đồng thi tốt nghiệp lý thuyết & thực hành",
            weight: 60,
            progress: 0,
            children: [],
          },
          {
            id: "grad_cert-2",
            name: "Sản xuất & Bàn giao chứng chỉ sơ cấp nghề",
            weight: 40,
            progress: 0,
            children: [],
          },
        ],
      },
    ],
    logs: [
      {
        id: "log-7",
        date: "2026-05-18",
        taskName: "Thông báo chiêu sinh & Nhận hồ sơ",
        change: "+100%",
        note: "Đã chiêu sinh xong lớp máy san gạt 02. Chuyển hồ sơ sang văn phòng quản lý.",
      },
    ],
  },
];

export default function App() {
  const [classes, setClasses] = useState(INITIAL_CLASSES);
  const [activeTab, setActiveTab] = useState("dashboard"); // dashboard | classes | my-tasks | templates
  const [selectedClassId, setSelectedClassId] = useState(
    INITIAL_CLASSES[0]?.id || "",
  );
  const [isNewClassModalOpen, setIsNewClassModalOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  // State khởi tạo lớp học mới
  const [newClassName, setNewClassName] = useState("");
  const [newAssignee, setNewAssignee] = useState("");
  const [newStartDate, setNewStartDate] = useState("2026-06-01");
  const [newEndDate, setNewEndDate] = useState("2026-09-15");

  // State cập nhật báo cáo công việc con/cháu
  const [reportingTask, setReportingTask] = useState(null);
  const [reportingClass, setReportingClass] = useState(null);
  const [inputProgress, setInputProgress] = useState(0);
  const [inputNote, setInputNote] = useState("");

  // Sửa/Quản lý cấu trúc mẫu công việc tạm thời trong phiên
  const [taskTemplates, setTaskTemplates] = useState(DEFAULT_TASK_TEMPLATE);
  const [templateEditMode, setTemplateEditMode] = useState(false);

  // Người dùng hiện hành giả định để phân vai (Admin hoặc Nhân viên)
  const [currentUser, setCurrentUser] = useState("Tất cả"); // Nguyễn Văn Hùng | Trần Thị Minh | Tất cả (Admin)

  // Danh sách các người giao việc duy nhất
  const uniqueAssignees = Array.from(new Set(classes.map((c) => c.assignee)));

  // Lấy lớp hiện tại đang chọn xem chi tiết
  const currentClass =
    classes.find((c) => c.id === selectedClassId) || classes[0];

  // --- HÀM TẠO NODE ID DUY NHẤT KHI KHỞI TẠO LỚP ---
  const generateUniqueIds = (nodes, suffix) => {
    return nodes.map((node) => ({
      ...node,
      id: `${node.id.split("-")[0]}-${suffix}`,
      children: node.children ? generateUniqueIds(node.children, suffix) : [],
    }));
  };

  // --- ĐỆ QUY TÍNH TOÁN TIẾN ĐỘ TỪ DƯỚI LÊN (BOTTOM-UP PROGRESS CALCULATION) ---
  const calculateNodeProgress = (node) => {
    if (!node.children || node.children.length === 0) {
      return node.progress; // Leaf node trả về tiến độ hiện tại của chính nó
    }

    // Tính tổng tiến độ của con dựa trên trọng số
    let totalWeightedProgress = 0;
    let totalWeight = 0;

    node.children.forEach((child) => {
      const childProgress = calculateNodeProgress(child);
      totalWeightedProgress += childProgress * (child.weight / 100);
      totalWeight += child.weight;
    });

    // Cập nhật lại tiến độ cho chính node hiện tại
    node.progress = Math.round(totalWeightedProgress);
    return node.progress;
  };

  // Cập nhật tiến độ của lớp học tổng thể
  const updateClassOverallProgress = (tasks) => {
    let overallProgress = 0;
    tasks.forEach((parentTask) => {
      const parentProgress = calculateNodeProgress(parentTask);
      overallProgress += parentProgress * (parentTask.weight / 100);
    });
    return Math.round(overallProgress);
  };

  // --- ĐỆ QUY CẬP NHẬT TIẾN ĐỘ CÔNG VIỆC TRONG CÂY ---
  const updateProgressInTree = (nodes, targetId, newProgress) => {
    return nodes.map((node) => {
      if (node.id === targetId) {
        // Chỉ cho phép sửa đổi thủ công tiến độ ở node lá (không có con)
        if (!node.children || node.children.length === 0) {
          return { ...node, progress: parseInt(newProgress, 10) };
        }
        return node;
      } else if (node.children && node.children.length > 0) {
        return {
          ...node,
          children: updateProgressInTree(node.children, targetId, newProgress),
        };
      }
      return node;
    });
  };

  // --- THÊM MỚI LỚP HỌC ĐÀO TẠO ---
  const handleCreateClass = (e) => {
    e.preventDefault();
    if (!newClassName.trim() || !newAssignee.trim()) {
      alert("Vui lòng nhập đầy đủ tên lớp đào tạo và người phụ trách!");
      return;
    }

    const newId = `class-${Date.now()}`;
    const randomSuffix = Math.floor(Math.random() * 1000);
    // Nhân bản cây thư mục công việc từ template mặc định và gán ID mới để tránh trùng lặp
    const customizedTasks = generateUniqueIds(
      taskTemplates,
      `${Date.now()}-${randomSuffix}`,
    );

    const newClassObject = {
      id: newId,
      className: newClassName,
      assignee: newAssignee,
      startDate: newStartDate,
      endDate: newEndDate,
      progress: 0,
      tasks: customizedTasks,
      logs: [
        {
          id: `log-${Date.now()}`,
          date: new Date().toISOString().split("T")[0],
          taskName: "Khởi tạo hệ thống",
          change: "+0%",
          note: `Bắt đầu khởi tạo lớp đào tạo và áp dụng quy trình ${customizedTasks.length} giai đoạn.`,
        },
      ],
    };

    setClasses([newClassObject, ...classes]);
    setSelectedClassId(newId);
    setNewClassName("");
    setNewAssignee("");
    setIsNewClassModalOpen(false);
    setActiveTab("classes");
  };

  // --- MỞ MODAL BÁO CÁO TIẾN ĐỘ ---
  const openReportModal = (task, classObj) => {
    setReportingTask(task);
    setReportingClass(classObj);
    setInputProgress(task.progress);
    setInputNote("");
    setIsReportModalOpen(true);
  };

  // --- SUBMIT BÁO CÁO TIẾN ĐỘ HÀNG NGÀY ---
  const handleProgressReportSubmit = (e) => {
    e.preventDefault();
    if (!reportingTask || !reportingClass) return;

    const oldProgress = reportingTask.progress;
    const newProgressVal = parseInt(inputProgress, 10);
    const diff = newProgressVal - oldProgress;
    const diffText = diff >= 0 ? `+${diff}%` : `${diff}%`;

    // 1. Cập nhật tiến độ của task tương ứng trong cây công việc
    let updatedTasks = updateProgressInTree(
      reportingClass.tasks,
      reportingTask.id,
      newProgressVal,
    );

    // 2. Chạy đệ quy tính toán lại toàn bộ tiến độ các tầng cha
    updatedTasks.forEach((parent) => {
      calculateNodeProgress(parent);
    });

    // 3. Tính toán lại tiến độ tổng quát của cả Lớp
    const newClassOverallProgress = updateClassOverallProgress(updatedTasks);

    // 4. Thêm log báo cáo hàng ngày
    const newLog = {
      id: `log-${Date.now()}`,
      date: new Date().toISOString().split("T")[0],
      taskName: reportingTask.name,
      change: diffText,
      note: inputNote || "Cập nhật tiến độ định kỳ.",
    };

    const updatedClasses = classes.map((c) => {
      if (c.id === reportingClass.id) {
        return {
          ...c,
          progress: newClassOverallProgress,
          tasks: updatedTasks,
          logs: [newLog, ...c.logs],
        };
      }
      return c;
    });

    setClasses(updatedClasses);
    setIsReportModalOpen(false);
    setReportingTask(null);
    setReportingClass(null);
  };

  // --- THAY ĐỔI TRẠNG THÁI ĐÓNG MỞ CÂY THƯ MỤC ---
  const toggleNodeOpen = (classId, nodeId) => {
    const toggleInTree = (nodes, targetId) => {
      return nodes.map((node) => {
        if (node.id === targetId) {
          return { ...node, isOpen: !node.isOpen };
        } else if (node.children && node.children.length > 0) {
          return { ...node, children: toggleInTree(node.children, targetId) };
        }
        return node;
      });
    };

    setClasses(
      classes.map((c) => {
        if (c.id === classId) {
          return { ...c, tasks: toggleInTree(c.tasks, nodeId) };
        }
        return c;
      }),
    );
  };

  // --- TRẢ VỀ DANH SÁCH TẤT CẢ TASK LÁ (PHỤC VỤ CHO VIỆC TÌM KIẾM HOẶC BÁO CÁO NHANH) ---
  const getLeafTasks = (nodes, classObj) => {
    let leaves = [];
    const traverse = (node, path = []) => {
      const currentPath = [...path, node.name];
      if (!node.children || node.children.length === 0) {
        leaves.push({
          ...node,
          path: currentPath,
          parentName: path[path.length - 1] || "Không có",
          classId: classObj.id,
          className: classObj.className,
          assignee: classObj.assignee,
          classObj: classObj,
        });
      } else {
        node.children.forEach((child) => traverse(child, currentPath));
      }
    };
    nodes.forEach((n) => traverse(n));
    return leaves;
  };

  // Tổng hợp tất cả các task lá của tất cả các lớp mà user phụ trách
  const allLeafTasks = classes.flatMap((c) => getLeafTasks(c.tasks, c));

  // Lọc task lá dựa trên bộ lọc người phụ trách
  const filteredLeafTasks = allLeafTasks.filter((task) => {
    if (currentUser === "Tất cả") return true;
    return task.assignee === currentUser;
  });

  // Lấy các lớp học tương ứng theo bộ lọc người phụ trách
  const filteredClasses = classes.filter((c) => {
    if (currentUser === "Tất cả") return true;
    return c.assignee === currentUser;
  });

  // Đếm nhanh thống kê số liệu
  const totalClassesCount = filteredClasses.length;
  const completedClassesCount = filteredClasses.filter(
    (c) => c.progress === 100,
  ).length;
  const inProgressClassesCount = totalClassesCount - completedClassesCount;
  const averageProgress =
    totalClassesCount > 0
      ? Math.round(
          filteredClasses.reduce((sum, c) => sum + c.progress, 0) /
            totalClassesCount,
        )
      : 0;

  // --- ĐỆ QUY ĐỂ HIỂN THỊ CÂY CÔNG VIỆC TRONG GIAO DIỆN ---
  const RenderTaskRow = ({ node, level = 0, classObj }) => {
    const hasChildren = node.children && node.children.length > 0;
    const paddingLeft = `${level * 1.5}rem`;

    // Màu sắc tiến độ trực quan
    const getProgressColorClass = (prog) => {
      if (prog === 100) return "bg-emerald-500";
      if (prog > 30) return "bg-indigo-500";
      return "bg-amber-500";
    };

    const getBgColorClass = (prog) => {
      if (prog === 100) return "bg-emerald-50/70 border-emerald-100";
      if (prog > 0) return "bg-indigo-50/30 border-indigo-100";
      return "bg-white border-slate-100";
    };

    return (
      <div className="w-full">
        {/* Hàng chứa thông tin Task */}
        <div
          className={`flex flex-col sm:flex-row sm:items-center justify-between py-3.5 px-4 border-b transition-all duration-150 ${getBgColorClass(node.progress)}`}
          style={{ paddingLeft: level > 0 ? paddingLeft : "1rem" }}
        >
          <div className="flex items-center gap-2.5 flex-1 min-w-0">
            {/* Nút đóng mở thư mục */}
            {hasChildren ? (
              <button
                onClick={() => toggleNodeOpen(classObj.id, node.id)}
                className="p-1 hover:bg-slate-200/80 rounded transition-colors text-slate-500"
              >
                <svg
                  className={`w-4 h-4 transform transition-transform ${node.isOpen ? "rotate-90" : ""}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2.5}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </button>
            ) : (
              <span className="w-6 h-6 flex items-center justify-center">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
              </span>
            )}

            {/* Folder hoặc Document Icon */}
            {hasChildren ? (
              <svg
                className="w-5 h-5 text-amber-500 shrink-0"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" />
              </svg>
            ) : (
              <svg
                className="w-4 h-4 text-indigo-500 shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            )}

            {/* Tên công việc và Cấp bậc hiển thị */}
            <div className="truncate">
              <span
                className={`text-slate-800 ${hasChildren ? "font-semibold text-sm sm:text-base" : "text-sm"}`}
              >
                {node.name}
              </span>
              <span className="ml-2 text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                Tỷ trọng: {node.weight}%
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4 mt-2 sm:mt-0 justify-between sm:justify-end shrink-0 pl-8 sm:pl-0">
            {/* Thanh tiến độ */}
            <div className="flex items-center gap-2">
              <div className="w-24 sm:w-32 bg-slate-200 rounded-full h-2 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${getProgressColorClass(node.progress)}`}
                  style={{ width: `${node.progress}%` }}
                ></div>
              </div>
              <span className="text-xs font-bold text-slate-700 w-10 text-right">
                {node.progress}%
              </span>
            </div>

            {/* Trạng thái và nút hành động */}
            <div className="w-24 flex justify-end">
              {hasChildren ? (
                <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-full border border-indigo-100">
                  Tổng hợp
                </span>
              ) : (
                <button
                  onClick={() => openReportModal(node, classObj)}
                  className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 px-2.5 py-1.5 rounded transition-all flex items-center gap-1"
                >
                  <svg
                    className="w-3.5 h-3.5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                    />
                  </svg>
                  Báo cáo
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Đệ quy hiển thị con cháu */}
        {hasChildren && node.isOpen && (
          <div className="bg-slate-50/40">
            {node.children.map((child) => (
              <RenderTaskRow
                key={child.id}
                node={child}
                level={level + 1}
                classObj={classObj}
              />
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-100 font-sans antialiased text-slate-900 selection:bg-indigo-500 selection:text-white">
      {/* HEADER KHU VỰC ĐIỀU HÀNH */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Brand Logo */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-md shadow-indigo-200">
                <svg
                  className="w-6 h-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2.5}
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                  />
                </svg>
              </div>
              <div>
                <h1 className="text-lg font-extrabold text-slate-900 tracking-tight">
                  TRAINFLOW
                </h1>
                <p className="text-xs text-slate-500 font-medium">
                  Hệ thống tiến độ đào tạo đa cấp
                </p>
              </div>
            </div>

            {/* Menu chính */}
            <nav className="hidden md:flex space-x-1">
              <button
                onClick={() => setActiveTab("dashboard")}
                className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${activeTab === "dashboard" ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-50"}`}
              >
                Bảng điều khiển
              </button>
              <button
                onClick={() => setActiveTab("classes")}
                className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${activeTab === "classes" ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-50"}`}
              >
                Cây công việc chi tiết
              </button>
              <button
                onClick={() => setActiveTab("my-tasks")}
                className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${activeTab === "my-tasks" ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-50"}`}
              >
                Báo cáo hàng ngày
              </button>
              <button
                onClick={() => setActiveTab("templates")}
                className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${activeTab === "templates" ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-50"}`}
              >
                Cấu hình mẫu
              </button>
            </nav>

            {/* Dropdown bộ lọc vai trò */}
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <span className="text-xs block text-slate-400 font-medium">
                  Vai trò xem
                </span>
                <select
                  value={currentUser}
                  onChange={(e) => setCurrentUser(e.target.value)}
                  className="text-xs font-bold text-slate-700 border-none bg-transparent p-0 focus:ring-0 cursor-pointer text-right hover:text-indigo-600 transition-colors"
                >
                  <option value="Tất cả">Quản trị viên (Xem hết)</option>
                  {uniqueAssignees.map((user) => (
                    <option key={user} value={user}>
                      Nhân viên: {user}
                    </option>
                  ))}
                </select>
              </div>
              <button
                onClick={() => setIsNewClassModalOpen(true)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm px-4 py-2 rounded-lg shadow-sm hover:shadow transition-all flex items-center gap-2"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2.5}
                    d="M12 4v16m8-8H4"
                  />
                </svg>
                <span>Tổ chức Lớp mới</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* MOBILE NAVIGATION TABS */}
      <div className="md:hidden bg-white border-b border-slate-200 px-4 py-2 flex gap-1 overflow-x-auto">
        <button
          onClick={() => setActiveTab("dashboard")}
          className={`px-3 py-1.5 text-xs font-semibold rounded-full whitespace-nowrap shrink-0 transition-colors ${activeTab === "dashboard" ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600"}`}
        >
          Bảng điều khiển
        </button>
        <button
          onClick={() => setActiveTab("classes")}
          className={`px-3 py-1.5 text-xs font-semibold rounded-full whitespace-nowrap shrink-0 transition-colors ${activeTab === "classes" ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600"}`}
        >
          Cây công việc
        </button>
        <button
          onClick={() => setActiveTab("my-tasks")}
          className={`px-3 py-1.5 text-xs font-semibold rounded-full whitespace-nowrap shrink-0 transition-colors ${activeTab === "my-tasks" ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600"}`}
        >
          Báo cáo hàng ngày
        </button>
        <button
          onClick={() => setActiveTab("templates")}
          className={`px-3 py-1.5 text-xs font-semibold rounded-full whitespace-nowrap shrink-0 transition-colors ${activeTab === "templates" ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600"}`}
        >
          Cấu hình mẫu
        </button>
      </div>

      {/* NỘI DUNG CHÍNH */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* THẺ CHỈ SỐ NHANH Ở ĐẦU TRANG */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <svg
                className="w-6 h-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                />
              </svg>
            </div>
            <div>
              <span className="text-xs text-slate-400 font-bold block uppercase tracking-wider">
                Đang quản lý
              </span>
              <span className="text-2xl font-black text-slate-800">
                {totalClassesCount} lớp đào tạo
              </span>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <svg
                className="w-6 h-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <div>
              <span className="text-xs text-slate-400 font-bold block uppercase tracking-wider">
                Đang triển khai
              </span>
              <span className="text-2xl font-black text-slate-800">
                {inProgressClassesCount} lớp
              </span>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <svg
                className="w-6 h-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <div>
              <span className="text-xs text-slate-400 font-bold block uppercase tracking-wider">
                Đã hoàn tất
              </span>
              <span className="text-2xl font-black text-slate-800">
                {completedClassesCount} lớp
              </span>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
              <svg
                className="w-6 h-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                />
              </svg>
            </div>
            <div>
              <span className="text-xs text-slate-400 font-bold block uppercase tracking-wider">
                Tiến độ trung bình
              </span>
              <span className="text-2xl font-black text-slate-800">
                {averageProgress}%
              </span>
            </div>
          </div>
        </div>

        {/* PHÂN CHIA MENU THEO TAB */}
        {activeTab === "dashboard" && (
          <div className="space-y-8">
            {/* THẺ BANNER CHÀO MỪNG */}
            <div className="bg-gradient-to-r from-indigo-700 via-indigo-600 to-sky-600 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div className="space-y-2">
                <span className="bg-white/20 text-white font-bold text-xs px-3 py-1 rounded-full uppercase tracking-wider">
                  Phiên bản Hệ thống 2.0
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  Giám sát tiến độ dễ dàng hơn bao giờ hết
                </h2>
                <p className="text-indigo-100 max-w-xl text-sm leading-relaxed">
                  Quản lý đa cấp cho phép tự động phân rã các hạng mục công việc
                  con, cháu của khóa đào tạo. Tiến độ tự động tích lũy và cập
                  nhật trực tiếp theo thời gian thực.
                </p>
              </div>
              <button
                onClick={() => setIsNewClassModalOpen(true)}
                className="bg-white text-indigo-700 hover:bg-slate-100 transition-colors font-bold text-sm px-5 py-3 rounded-xl shrink-0 shadow"
              >
                + Khởi tạo Đào tạo Mới
              </button>
            </div>

            {/* DANH SÁCH LỚP ĐÀO TẠO ĐANG HOẠT ĐỘNG */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-800">
                    Danh sách Lớp đào tạo
                  </h3>
                  <p className="text-slate-500 text-sm">
                    Theo dõi tiến độ tổng thể của các khóa lớp sơ cấp nghề
                  </p>
                </div>
                {currentUser !== "Tất cả" && (
                  <span className="bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold px-3 py-1 rounded-full">
                    Đang lọc theo: {currentUser}
                  </span>
                )}
              </div>

              {filteredClasses.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-3">
                    <svg
                      className="w-8 h-8"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  </div>
                  <h4 className="font-bold text-slate-700 text-base">
                    Không tìm thấy dữ liệu phù hợp
                  </h4>
                  <p className="text-slate-400 text-sm mt-1">
                    Vui lòng kiểm tra lại bộ lọc vai trò hoặc nhấn vào nút bên
                    trên để tạo mới một lớp học.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {filteredClasses.map((classObj) => (
                    <div
                      key={classObj.id}
                      className="border border-slate-200 hover:border-indigo-200 rounded-2xl p-5 hover:shadow-md transition-all duration-200 bg-white group flex flex-col justify-between"
                    >
                      <div>
                        {/* Header của card lớp */}
                        <div className="flex justify-between items-start gap-3 mb-4">
                          <div>
                            <span className="text-xs font-semibold px-2.5 py-1 rounded bg-slate-100 text-slate-600 block w-max mb-1">
                              Sơ cấp Nghề
                            </span>
                            <h4 className="font-extrabold text-slate-800 text-base group-hover:text-indigo-600 transition-colors">
                              {classObj.className}
                            </h4>
                          </div>

                          {/* Tiến độ hình tròn thu nhỏ hoặc badge */}
                          <span
                            className={`text-xs font-extrabold px-2.5 py-1 rounded-full ${classObj.progress === 100 ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-indigo-50 text-indigo-700 border border-indigo-100"}`}
                          >
                            {classObj.progress}% hoàn thành
                          </span>
                        </div>

                        {/* Thông tin chi tiết */}
                        <div className="space-y-2 mb-6 text-sm text-slate-600">
                          <div className="flex justify-between">
                            <span className="text-slate-400">
                              Người phụ trách chính:
                            </span>
                            <span className="font-bold text-slate-700">
                              {classObj.assignee}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">
                              Thời gian thực hiện:
                            </span>
                            <span className="font-medium">
                              {classObj.startDate} ➔ {classObj.endDate}
                            </span>
                          </div>
                        </div>

                        {/* Thanh tiến độ ngang */}
                        <div className="mb-4">
                          <div className="flex justify-between items-center text-xs text-slate-500 mb-1">
                            <span>Tiến độ tổng hợp thực tế</span>
                            <span className="font-extrabold text-slate-700">
                              {classObj.progress}%
                            </span>
                          </div>
                          <div className="w-full bg-slate-150 rounded-full h-2.5 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${classObj.progress === 100 ? "bg-emerald-500" : "bg-indigo-600"}`}
                              style={{ width: `${classObj.progress}%` }}
                            ></div>
                          </div>
                        </div>
                      </div>

                      {/* Các nút hành động phía dưới Card */}
                      <div className="flex gap-2 pt-3 border-t border-slate-100">
                        <button
                          onClick={() => {
                            setSelectedClassId(classObj.id);
                            setActiveTab("classes");
                          }}
                          className="flex-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs py-2 px-3 rounded-lg transition-colors text-center flex items-center justify-center gap-1"
                        >
                          <svg
                            className="w-3.5 h-3.5"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M4 6h16M4 10h16M4 14h16M4 18h16"
                            />
                          </svg>
                          Xem cây việc
                        </button>
                        <button
                          onClick={() => {
                            setSelectedClassId(classObj.id);
                            setActiveTab("my-tasks");
                          }}
                          className="flex-1 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold text-xs py-2 px-3 rounded-lg transition-colors text-center flex items-center justify-center gap-1"
                        >
                          <svg
                            className="w-3.5 h-3.5"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                          </svg>
                          Xem báo cáo log
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* NHẬT KÝ HOẠT ĐỘNG GẦN ĐÂY NHẤT TRÊN HỆ THỐNG */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
              <h3 className="text-lg font-bold text-slate-800 mb-2">
                Nhật ký báo cáo gần đây
              </h3>
              <p className="text-slate-500 text-sm mb-5">
                Nhật ký chi tiết các lần báo cáo tiến độ hàng ngày từ nhân viên
                được giao việc
              </p>

              <div className="space-y-4 max-h-[350px] overflow-y-auto pr-2">
                {classes
                  .flatMap((c) =>
                    c.logs.map((log) => ({
                      ...log,
                      className: c.className,
                      assignee: c.assignee,
                    })),
                  )
                  .sort((a, b) => b.id.localeCompare(a.id)) // Đưa log mới nhất lên đầu
                  .map((log) => (
                    <div
                      key={log.id}
                      className="p-3.5 bg-slate-50 rounded-xl border border-slate-150 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-extrabold text-indigo-700">
                            {log.className}
                          </span>
                          <span className="text-slate-300">|</span>
                          <span className="font-semibold text-slate-800">
                            {log.taskName}
                          </span>
                        </div>
                        <p className="text-slate-600 text-xs sm:text-sm">
                          {log.note}
                        </p>
                      </div>

                      <div className="flex sm:flex-col items-center sm:items-end justify-between shrink-0 border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-200">
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-slate-400 font-medium">
                            {log.date}
                          </span>
                          <span className="text-slate-300">•</span>
                          <span className="text-xs font-bold text-slate-500">
                            {log.assignee}
                          </span>
                        </div>
                        <span
                          className={`text-xs font-black px-2 py-0.5 rounded-full mt-1 ${log.change.startsWith("+") ? "text-emerald-700 bg-emerald-50" : "text-slate-700 bg-slate-150"}`}
                        >
                          Thay đổi: {log.change}
                        </span>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "classes" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* CỘT TRÁI: CHỌN NHANH LỚP ĐANG XEM */}
            <div className="lg:col-span-3 space-y-4">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">
                Danh sách lớp của bạn
              </h3>
              <div className="flex flex-row lg:flex-col gap-2 overflow-x-auto lg:overflow-x-visible pb-2 lg:pb-0">
                {filteredClasses.map((classObj) => (
                  <button
                    key={classObj.id}
                    onClick={() => setSelectedClassId(classObj.id)}
                    className={`p-4 rounded-xl text-left border transition-all shrink-0 w-64 lg:w-full ${classObj.id === selectedClassId ? "bg-indigo-600 text-white border-indigo-700 shadow-md shadow-indigo-100" : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"}`}
                  >
                    <h4 className="font-extrabold text-sm truncate">
                      {classObj.className}
                    </h4>
                    <p
                      className={`text-xs mt-1 ${classObj.id === selectedClassId ? "text-indigo-200" : "text-slate-400"}`}
                    >
                      Giao cho: {classObj.assignee}
                    </p>
                    <div className="mt-3 flex items-center justify-between text-xs font-bold">
                      <span>Tiến độ:</span>
                      <span>{classObj.progress}%</span>
                    </div>
                    <div className="mt-1 w-full bg-black/10 rounded-full h-1.5 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${classObj.id === selectedClassId ? "bg-white" : "bg-indigo-600"}`}
                        style={{ width: `${classObj.progress}%` }}
                      ></div>
                    </div>
                  </button>
                ))}
              </div>

              <div className="p-4 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-800 leading-relaxed">
                <strong>💡 Lưu ý quan trọng:</strong> Tiến độ của các danh mục
                cha được hệ thống tự động cộng dồn và nhân theo hệ số tỷ trọng
                tương ứng từ cấp con cháu lá. Bạn chỉ cần cập nhật trực tiếp
                tiến độ của các công việc lá nhỏ nhất.
              </div>
            </div>

            {/* CỘT PHẢI: HIỂN THỊ CÂY CÔNG VIỆC CỦA LỚP ĐƯỢC CHỌN */}
            <div className="lg:col-span-9">
              {currentClass ? (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  {/* Header của Cây công việc */}
                  <div className="p-6 border-b border-slate-200 bg-slate-50/70">
                    <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                      <div>
                        <span className="text-xs font-extrabold text-indigo-600 uppercase tracking-wider block">
                          Bảng tiến độ chi tiết lớp
                        </span>
                        <h2 className="text-xl font-black text-slate-800 mt-0.5">
                          {currentClass.className}
                        </h2>
                        <p className="text-xs text-slate-500 mt-1">
                          Thời gian:{" "}
                          <span className="font-bold text-slate-700">
                            {currentClass.startDate}
                          </span>{" "}
                          đến{" "}
                          <span className="font-bold text-slate-700">
                            {currentClass.endDate}
                          </span>{" "}
                          | Phụ trách chính:{" "}
                          <span className="font-bold text-indigo-700">
                            {currentClass.assignee}
                          </span>
                        </p>
                      </div>

                      <div className="bg-white px-4 py-2.5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-3 shrink-0">
                        <div className="text-right">
                          <span className="text-[10px] text-slate-400 font-bold uppercase block">
                            Hoàn thành lớp
                          </span>
                          <span className="text-base font-extrabold text-slate-800">
                            {currentClass.progress}%
                          </span>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 font-black text-sm">
                          {currentClass.progress}%
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Phần hiển thị cây việc dạng bảng dòng */}
                  <div className="divide-y divide-slate-200">
                    {/* Thanh tiêu đề cột giả định */}
                    <div className="hidden sm:flex items-center justify-between py-3 px-4 bg-slate-100 text-[11px] font-black uppercase text-slate-500 tracking-wider">
                      <span>Tên Hạng mục Công việc & Tỷ trọng</span>
                      <div className="flex gap-4 pr-16">
                        <span className="w-32 text-left">Tiến độ</span>
                        <span className="w-24 text-right">Thao tác</span>
                      </div>
                    </div>

                    {currentClass.tasks.map((parentTask) => (
                      <RenderTaskRow
                        key={parentTask.id}
                        node={parentTask}
                        level={0}
                        classObj={currentClass}
                      />
                    ))}
                  </div>
                </div>
              ) : (
                <div className="bg-white p-12 text-center rounded-2xl border border-slate-200 shadow-sm">
                  <p className="text-slate-400 font-medium">
                    Chưa chọn lớp đào tạo nào để hiển thị cây công việc.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "my-tasks" && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <h2 className="text-lg font-bold text-slate-800 mb-1">
                Cổng Báo cáo & Cập nhật Kết quả Công việc
              </h2>
              <p className="text-slate-500 text-sm mb-6">
                Nhân viên được giao trực tiếp vào danh sách công việc lá bên
                dưới để khai báo tiến độ đạt được hằng ngày.
              </p>

              {/* Bảng công việc chi tiết lá cần báo cáo */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      <th className="py-3 px-4">Lớp Đào Tạo</th>
                      <th className="py-3 px-4">
                        Nội Dung Công Việc Con / Cháu
                      </th>
                      <th className="py-3 px-4">Nhóm Công Việc Mẹ</th>
                      <th className="py-3 px-4">Thời Hạn & Người Phụ Trách</th>
                      <th className="py-3 px-4">Đạt Được (%)</th>
                      <th className="py-3 px-4 text-right">Báo Cáo</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {filteredLeafTasks.length === 0 ? (
                      <tr>
                        <td
                          colSpan="6"
                          className="py-8 text-center text-slate-400 font-medium"
                        >
                          Không có công việc cụ thể nào thuộc phân quyền của
                          bạn.
                        </td>
                      </tr>
                    ) : (
                      filteredLeafTasks.map((task) => (
                        <tr
                          key={task.id}
                          className="hover:bg-slate-50/50 transition-colors"
                        >
                          <td className="py-3.5 px-4">
                            <span className="font-extrabold text-slate-800 block">
                              {task.className}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 font-semibold text-slate-700">
                            {task.name}
                          </td>
                          <td className="py-3.5 px-4 text-xs text-slate-500">
                            {task.parentName}
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="text-xs space-y-0.5 text-slate-500">
                              <div>
                                Phụ trách:{" "}
                                <span className="font-bold text-indigo-700">
                                  {task.assignee}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-2">
                              <div className="w-20 bg-slate-200 rounded-full h-1.5 overflow-hidden">
                                <div
                                  className={`h-full rounded-full ${task.progress === 100 ? "bg-emerald-500" : "bg-indigo-600"}`}
                                  style={{ width: `${task.progress}%` }}
                                ></div>
                              </div>
                              <span className="text-xs font-bold text-slate-700">
                                {task.progress}%
                              </span>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <button
                              onClick={() =>
                                openReportModal(task, task.classObj)
                              }
                              className="text-xs bg-indigo-600 text-white font-bold hover:bg-indigo-700 px-3 py-1.5 rounded-lg transition-all"
                            >
                              Nhập kết quả
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* PHẦN LOG GHI CHÚ BÁO CÁO NHANH CỦA CÁC LỚP */}
            {currentClass && (
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <h3 className="text-base font-bold text-slate-800 mb-4">
                  Lịch sử Nhật ký Báo cáo của:{" "}
                  <span className="text-indigo-600">
                    {currentClass.className}
                  </span>
                </h3>
                {currentClass.logs.length === 0 ? (
                  <p className="text-slate-400 text-sm py-4">
                    Chưa có bản ghi báo cáo nào.
                  </p>
                ) : (
                  <div className="border-l-2 border-slate-200 ml-4 pl-6 space-y-6 py-2">
                    {currentClass.logs.map((log) => (
                      <div key={log.id} className="relative">
                        {/* Biểu tượng tròn trên dòng thời gian */}
                        <span className="absolute -left-[31px] top-1 bg-indigo-600 w-3.5 h-3.5 rounded-full ring-4 ring-indigo-50 border border-white"></span>

                        <div className="text-xs text-slate-400 font-bold">
                          {log.date}
                        </div>
                        <h4 className="font-bold text-slate-800 text-sm mt-0.5">
                          {log.taskName}
                        </h4>
                        <p className="text-slate-600 text-xs sm:text-sm mt-1">
                          {log.note}
                        </p>
                        <div className="mt-2">
                          <span className="text-[10px] font-black bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded">
                            Tiến độ: {log.change}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === "templates" && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-800">
                    Cấu hình Bộ khung mẫu Tiến độ đào tạo
                  </h2>
                  <p className="text-slate-500 text-sm">
                    Đây là bộ khung công việc mẫu được áp dụng tự động mỗi khi
                    bạn tạo ra một "Tổ chức đào tạo" mới.
                  </p>
                </div>
                <button
                  onClick={() => setTemplateEditMode(!templateEditMode)}
                  className={`text-xs font-bold px-4 py-2 rounded-lg border transition-colors ${templateEditMode ? "bg-indigo-600 text-white border-indigo-700" : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"}`}
                >
                  {templateEditMode
                    ? "💾 Lưu thiết lập"
                    : "⚙️ Chỉnh sửa mẫu sơ đồ"}
                </button>
              </div>

              {templateEditMode && (
                <div className="p-4 bg-indigo-50 text-indigo-800 border border-indigo-100 rounded-xl text-xs mb-6 leading-relaxed">
                  <strong>💡 Tính năng Đang Phát triển:</strong> Hiện tại bạn
                  đang xem cấu trúc phân cấp tĩnh của bộ khung. Bạn có thể thay
                  đổi nhanh trọng số hoặc đổi tên trực tiếp trong tương lai. Ở
                  phiên bản hiện tại, các lớp đào tạo mới tạo sẽ được thừa kế
                  nguyên văn từ mẫu chuẩn chỉnh đã xây dựng dưới đây.
                </div>
              )}

              {/* Danh sách cấu trúc cây mẫu */}
              <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100">
                {taskTemplates.map((template) => (
                  <div key={template.id} className="p-4 bg-slate-50/50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-indigo-600"></span>
                        <span className="font-extrabold text-slate-800 text-sm sm:text-base">
                          {template.name}
                        </span>
                      </div>
                      <span className="text-xs font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700">
                        Trọng số: {template.weight}%
                      </span>
                    </div>

                    {template.children && template.children.length > 0 && (
                      <div className="mt-3 pl-6 space-y-3 border-l-2 border-dashed border-slate-200">
                        {template.children.map((child) => (
                          <div key={child.id} className="text-sm">
                            <div className="flex items-center justify-between text-slate-700">
                              <span className="font-semibold text-xs sm:text-sm">
                                {child.name}
                              </span>
                              <span className="text-xs text-slate-400">
                                Chiếm {child.weight}% của cha
                              </span>
                            </div>

                            {child.children && child.children.length > 0 && (
                              <div className="mt-2 pl-6 space-y-1.5 border-l border-slate-300">
                                {child.children.map((grandchild) => (
                                  <div
                                    key={grandchild.id}
                                    className="text-xs flex justify-between text-slate-500"
                                  >
                                    <span>• {grandchild.name}</span>
                                    <span>
                                      Chiếm {grandchild.weight}% của cha
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* --- MODAL 1: KHỞI TẠO LỚP ĐÀO TẠO MỚI --- */}
      {isNewClassModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/65 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-100 transform transition-all">
            {/* Header Modal */}
            <div className="px-6 py-5 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
              <div>
                <h3 className="text-lg font-black text-slate-800">
                  Tạo Khóa Đào Tạo Mới
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Khởi tạo quy trình kèm bộ việc mẫu tự động
                </p>
              </div>
              <button
                onClick={() => setIsNewClassModalOpen(false)}
                className="p-1 hover:bg-slate-200 rounded-lg text-slate-500 transition-colors"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2.5}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            {/* Form Modal */}
            <form onSubmit={handleCreateClass} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  Tên lớp đào tạo (Công việc mẹ)
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Lớp Sơ cấp máy xúc 01"
                  value={newClassName}
                  onChange={(e) => setNewClassName(e.target.value)}
                  className="w-full text-sm border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-indigo-500 bg-slate-50 p-3 outline-none border hover:bg-white transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  Người phụ trách chính / Người được giao
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Nguyễn Văn Hùng"
                  value={newAssignee}
                  onChange={(e) => setNewAssignee(e.target.value)}
                  className="w-full text-sm border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-indigo-500 bg-slate-50 p-3 outline-none border hover:bg-white transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Ngày khai giảng
                  </label>
                  <input
                    type="date"
                    required
                    value={newStartDate}
                    onChange={(e) => setNewStartDate(e.target.value)}
                    className="w-full text-sm border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-indigo-500 bg-slate-50 p-3 outline-none border hover:bg-white transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Ngày bế giảng (Dự kiến)
                  </label>
                  <input
                    type="date"
                    required
                    value={newEndDate}
                    onChange={(e) => setNewEndDate(e.target.value)}
                    className="w-full text-sm border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-indigo-500 bg-slate-50 p-3 outline-none border hover:bg-white transition-all"
                  />
                </div>
              </div>

              <div className="p-4 bg-indigo-50 text-indigo-800 rounded-xl text-xs space-y-1.5">
                <span className="font-extrabold block">
                  ⚙️ Quy trình tự động kích hoạt:
                </span>
                <p className="leading-relaxed">
                  Sau khi nhấn nút "Xác nhận", hệ thống sẽ tự động liên kết các
                  công việc con, cháu của bộ khung đào tạo và gán đúng 4 giai
                  đoạn lớn của khóa học cho người phụ trách.
                </p>
              </div>

              {/* Trình nút Footer */}
              <div className="flex gap-3 justify-end pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsNewClassModalOpen(false)}
                  className="px-4 py-2.5 text-xs font-bold text-slate-500 hover:bg-slate-100 rounded-xl transition-all"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-all shadow"
                >
                  Xác nhận Tạo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- MODAL 2: BÁO CÁO TIẾN ĐỘ HÀNG NGÀY --- */}
      {isReportModalOpen && reportingTask && reportingClass && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/65 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-100 transform transition-all">
            {/* Header Modal */}
            <div className="px-6 py-5 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
              <div>
                <span className="text-[10px] bg-indigo-50 text-indigo-700 font-extrabold px-2 py-0.5 rounded-full">
                  {reportingClass.className}
                </span>
                <h3 className="text-base font-black text-slate-800 mt-1">
                  Báo cáo tiến độ hàng ngày
                </h3>
              </div>
              <button
                onClick={() => setIsReportModalOpen(false)}
                className="p-1 hover:bg-slate-200 rounded-lg text-slate-500 transition-colors"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2.5}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            {/* Form */}
            <form
              onSubmit={handleProgressReportSubmit}
              className="p-6 space-y-5"
            >
              {/* Tên Task đang cập nhật */}
              <div className="space-y-1">
                <span className="text-xs text-slate-400 font-medium">
                  Hạng mục công việc đang chọn:
                </span>
                <p className="font-extrabold text-slate-800 text-base">
                  {reportingTask.name}
                </p>
                <div className="flex gap-2 text-xs mt-1">
                  <span className="text-slate-400">
                    Trọng số tiến độ đóng góp:
                  </span>
                  <span className="font-bold text-slate-700">
                    {reportingTask.weight}%
                  </span>
                </div>
              </div>

              {/* Chọn slider tiến độ % */}
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Tiến độ đạt được hiện tại
                  </label>
                  <span className="text-lg font-black text-indigo-600">
                    {inputProgress}%
                  </span>
                </div>

                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={inputProgress}
                  onChange={(e) =>
                    setInputProgress(parseInt(e.target.value, 10))
                  }
                  className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />

                {/* Các nút mốc nhanh */}
                <div className="flex justify-between mt-2">
                  <button
                    type="button"
                    onClick={() => setInputProgress(0)}
                    className="text-[10px] bg-slate-100 hover:bg-slate-200 px-2 py-0.5 rounded text-slate-600 font-bold"
                  >
                    0%
                  </button>
                  <button
                    type="button"
                    onClick={() => setInputProgress(25)}
                    className="text-[10px] bg-slate-100 hover:bg-slate-200 px-2 py-0.5 rounded text-slate-600 font-bold"
                  >
                    25%
                  </button>
                  <button
                    type="button"
                    onClick={() => setInputProgress(50)}
                    className="text-[10px] bg-slate-100 hover:bg-slate-200 px-2 py-0.5 rounded text-slate-600 font-bold"
                  >
                    50%
                  </button>
                  <button
                    type="button"
                    onClick={() => setInputProgress(75)}
                    className="text-[10px] bg-slate-100 hover:bg-slate-200 px-2 py-0.5 rounded text-slate-600 font-bold"
                  >
                    75%
                  </button>
                  <button
                    type="button"
                    onClick={() => setInputProgress(100)}
                    className="text-[10px] bg-emerald-50 hover:bg-emerald-100 px-2.5 py-0.5 rounded text-emerald-700 font-bold"
                  >
                    Hoàn thành (100%)
                  </button>
                </div>
              </div>

              {/* Viết nội dung ghi chú nhật ký */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  Nhật ký chi tiết kết quả hôm nay
                </label>
                <textarea
                  required
                  rows="3"
                  placeholder="Hãy ghi chi tiết công việc cụ thể đã làm ngày hôm nay để sếp tiện theo dõi. Ví dụ: Đã hoàn tất công đoạn dạy thực hành kỹ năng tiến lùi cho học viên..."
                  value={inputNote}
                  onChange={(e) => setInputNote(e.target.value)}
                  className="w-full text-sm border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-indigo-500 bg-slate-50 p-3 outline-none border hover:bg-white transition-all resize-none"
                ></textarea>
              </div>

              {/* Footer buttons */}
              <div className="flex gap-3 justify-end pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsReportModalOpen(false)}
                  className="px-4 py-2.5 text-xs font-bold text-slate-500 hover:bg-slate-100 rounded-xl transition-all"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-all shadow"
                >
                  💾 Lưu kết quả báo cáo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
