/* ==========================================================================
   PathoMaster v3.0 — RBAC (Rollar va Huquqlar) + Fakultetlar Baholash Tizimi
   Fayl: config/roles.js
   ========================================================================== */

window.PM_ROLES = {
  STUDENT: "student",
  TEACHER: "teacher",
  ENHANCED_ADMIN: "enhanced_admin",
  MONITOR_ADMIN: "monitor_admin",
  DEPT_HEAD: "dept_head",
  SUPER_ADMIN: "super_admin"
};

window.PM_ROLE_LABELS = {
  student: "Talaba",
  teacher: "O‘qituvchi",
  enhanced_admin: "Kuchaytirilgan Admin",
  monitor_admin: "Nazoratchi Admin",
  dept_head: "Kafedra mudiri",
  super_admin: "Super Admin"
};

window.PM_PERMISSIONS = {
  student: [
    "view_topics", "take_quiz", "use_ai_normal", "upload_personal_lib"
  ],
  teacher: [
    "view_topics", "view_assigned_groups", "upload_group_extra",
    "manage_attendance_grades", "approve_group_requests", "moderate_group_chat"
  ],
  monitor_admin: [
    "view_all_students", "view_analytics", "moderate_all_chats",
    "audit_teachers", "approve_group_requests", "view_backups"
  ],
  dept_head: [
    "view_all_students", "view_analytics", "manage_teachers",
    "manage_faculties", "publish_news", "audit_teachers", "approve_content"
  ],
  enhanced_admin: [
    "view_all_students", "view_analytics", "manage_teachers", "manage_admins",
    "manage_faculties", "manage_grading_rules", "manage_core_content",
    "manage_3d_models", "manage_micro_slides", "manage_relax_panel",
    "manage_pro_payments", "manage_credentials", "manage_backups",
    "manage_branding", "publish_news", "moderate_all_chats", "toggle_test_mode"
  ],
  super_admin: ["*"]
};

window.hasPerm = function (user, perm) {
  if (!user || !user.role) return false;
  const rolePerms = window.PM_PERMISSIONS[user.role] || [];
  if (rolePerms.includes("*")) return true;
  if (rolePerms.includes(perm)) return true;
  if (Array.isArray(user.extraPermissions) && user.extraPermissions.includes(perm)) {
    return true;
  }
  return false;
};

window.PM_DEFAULT_FACULTIES = [
  {
    id: "stom",
    name: "Stomatologiya",
    courses: [1, 2, 3, 4, 5],
    grading: {
      label: "70 / 30 tizimi",
      components: [
        { key: "current", name: "Joriy + Oraliq", weight: 70 },
        { key: "final", name: "Yakuniy nazorat", weight: 30 }
      ],
      nbLimitHours: 6
    }
  },
  {
    id: "davolash",
    name: "Davolash ishi",
    courses: [1, 2, 3, 4, 5, 6],
    grading: {
      label: "60 / 40 tizimi",
      components: [
        { key: "current", name: "Joriy baholar", weight: 40 },
        { key: "midterm", name: "Oraliq nazorat", weight: 20 },
        { key: "final", name: "Yakuniy nazorat", weight: 40 }
      ],
      nbLimitHours: 6
    }
  },
  {
    id: "pediatriya",
    name: "Pediatriya",
    courses: [1, 2, 3, 4, 5, 6],
    grading: {
      label: "70 / 30 tizimi",
      components: [
        { key: "current", name: "Joriy + Oraliq", weight: 70 },
        { key: "final", name: "Yakuniy nazorat", weight: 30 }
      ],
      nbLimitHours: 6
    }
  },
  {
    id: "farmatsiya",
    name: "Farmatsiya",
    courses: [1, 2, 3, 4, 5],
    grading: {
      label: "50 / 50 tizimi",
      components: [
        { key: "current", name: "Amaliy + Oraliq", weight: 50 },
        { key: "final", name: "Yakuniy imtihon", weight: 50 }
      ],
      nbLimitHours: 6
    }
  }
];

window.getFaculties = function () {
  const key = window.PM_CONFIG.storagePrefix + "faculties";
  try {
    const saved = JSON.parse(localStorage.getItem(key) || "null");
    return Array.isArray(saved) && saved.length ? saved : window.PM_DEFAULT_FACULTIES;
  } catch (e) {
    return window.PM_DEFAULT_FACULTIES;
  }
};
