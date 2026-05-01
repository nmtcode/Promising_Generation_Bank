// update-paths.js
// شغل هذا السكريبت بـ: node update-paths.js

const fs = require("fs");
const path = require("path");

// خريطة التحويل للمسارات
const pathReplacements = [
  // الصور الرئيسية
  { old: "assest/blue-old-logo.png", new: "/assest/blue-old-logo.png" },
  { old: "assest/blue-boy.png", new: "/assest/blue-boy.png" },
  { old: "assest/orange-girl.png", new: "/assest/orange-girl.png" },
  { old: "assest/green-boy.png.png", new: "/assest/green-boy.png" },
  { old: "assest/pink-girl.png", new: "/assest/pink-girl.png" },
  { old: "assest/yellow-boy.png", new: "/assest/yellow-boy.png" },
  { old: "assest/logo6.png", new: "/assest/logo6.png" },

  // أيقونات الأزرار
  { old: "assest/task-icon.png", new: "/assest/task-icon.png" },
  { old: "assest/goal-icon.png", new: "/assest/goal-icon.png" },

  // العملات
  { old: "assest/coin-icon.png", new: "/assest/coin-icon.png" },
  { old: "assest/mony copy.png", new: "/assest/coin-icon-copy.png" },

  // مهام الطفل
  { old: "assest/grocery.png", new: "/assest/grocery.png" },
  { old: "assest/تنظيف.png", new: "/assest/cleaning.png" },
  { old: "assest/قدر_طبخ.png", new: "/assest/cooking.png" },
  { old: "assest/watch-video.png", new: "/assest/watch-video.png" },
  { old: "assest/مطبخ.png", new: "/assest/kitchen.png" },
  { old: "assest/مذاكرة.jpg", new: "/assest/study.jpg" },
  { old: "assest/طبخ.jpg", new: "/assest/cooking.jpg" },

  // أهداف المتجر
  { old: "assest/ايباد.png", new: "/assest/ipad.png" },
  { old: "assest/smart-watch.png", new: "/assest/smart-watch.png" },
  { old: "assest/laptop.png", new: "/assest/laptop.png" },
  { old: "assest/lamp.png", new: "/assest/lamp.png" },
  { old: "assest/guitar.png", new: "/assest/guitar.png" },
  { old: "assest/prizes.png", new: "/assest/prizes.png" },
  { old: "assest/football.png", new: "/assest/football.png" },
  { old: "assest/headset.png", new: "/assest/headset.png" },
  { old: "assest/bicycle.png", new: "/assest/bicycle.png" },
  { old: "assest/cycle.png", new: "/assest/cycle.png" },

  // أيقونات عامة
  { old: "assest/win.png", new: "/assest/win.png" },
  { old: "assest/صح.png", new: "/assest/correct.png" },
  { old: "assest/wrong.png", new: "/assest/wrong.png" },
  { old: "assest/قصص.png", new: "/assest/stories.png" },
  { old: "assest/محفظة.png", new: "/assest/wallet.png" },
  { old: "assest/مال ونقود.png", new: "/assest/money.png" },

  // فيديو
  { old: "assest/فيديو الجائزة.mp4", new: "/assest/reward-video.mp4" },

  // أخرى
  { old: "assest/old-logo.png", new: "/assest/old-old-logo.png" },
  { old: "assest/bg.png", new: "/assest/background.png" },
  { old: "assest/art.png", new: "/assest/art-icon.png" },
  { old: "assest/ai-icon.png", new: "/assest/ai-icon.png" },
  { old: "assest/AI copy.png", new: "/assest/ai-icon-copy.png" },
  { old: "1777473403514.png", new: "/assest/child-avatar.png" },
];

// المجلدات التي سيتم البحث فيها
const foldersToScan = ["./src/pages", "./src/components", "./public", "./src"];

// امتدادات الملفات التي سيتم البحث فيها
const extensions = [".tsx", ".ts", ".jsx", ".js", ".html", ".css"];

function fileNeedsUpdate(content) {
  return pathReplacements.some((r) => content.includes(r.old));
}

function updateFileContent(content) {
  let updated = content;
  pathReplacements.forEach((r) => {
    const regex = new RegExp(r.old.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g");
    updated = updated.replace(regex, r.new);
  });
  return updated;
}

function processFile(filePath) {
  try {
    let content = fs.readFileSync(filePath, "utf8");

    if (fileNeedsUpdate(content)) {
      const newContent = updateFileContent(content);
      fs.writeFileSync(filePath, newContent, "utf8");
      console.log(`✅ تم تحديث: ${filePath}`);
      return true;
    }
  } catch (error) {
    console.log(`❌ خطأ في ${filePath}: ${error.message}`);
  }
  return false;
}

function walkDirectory(dir) {
  if (!fs.existsSync(dir)) {
    console.log(`⚠️ المجلد غير موجود: ${dir}`);
    return;
  }

  const files = fs.readdirSync(dir);

  for (const file of files) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);

    if (stat.isDirectory()) {
      // تجاهل مجلد node_modules
      if (file !== "node_modules") {
        walkDirectory(filePath);
      }
    } else if (stat.isFile()) {
      const ext = path.extname(file);
      if (extensions.includes(ext)) {
        processFile(filePath);
      }
    }
  }
}

// تشغيل السكريبت
console.log("========================================");
console.log("   تحديث مسارات الصور في المشروع");
console.log("========================================\n");

let totalUpdated = 0;

for (const folder of foldersToScan) {
  console.log(`\n🔍 فحص المجلد: ${folder}`);
  walkDirectory(folder);
}

console.log("\n========================================");
console.log("✅ تم الانتهاء من تحديث جميع الملفات!");
console.log("🔄 قم بإعادة تشغيل السيرفر: npm run dev");
console.log("========================================");
