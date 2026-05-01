// ============================================================
// child-dashboard-api.js
// ملف منفصل للتواصل مع API وإدارة منطق لوحة تحكم الطفل
// ============================================================

(function () {
  // ==================== الثوابت ====================
  const API_BASE_URL = "http://promising-generationapi.runasp.net/api";
  const COIN_IMG_URL = "assest/coin-icon.png";
  const COIN_COUNT = 42;

  // معرض الصور والألوان للشخصيات
  const IMAGE_GALLERY = [
    {
      src: "assest/blue-boy.png",
      strongColor: "#7ec8e0",
      name: "أزرق",
      textTheme: {
        titleGradient: "linear-gradient(135deg, #002b55, #005c99, #003d6b)",
        greetingGradient: "linear-gradient(125deg, #004466, #0077aa)",
        greetingSpanGradient: "linear-gradient(125deg, #002244, #005588)",
        questionColor: "#003344",
        questionBorderColor: "#0088bb",
        balanceIconColor: "#0077aa",
        balanceTextColor: "#003355",
        balanceAmountColor: "#002244",
        balanceCurrencyColor: "#003355",
        balanceBg: "linear-gradient(125deg, #d4f0ff, #b8e4f8)",
        balanceBorderColor: "#90d0f0",
        footerColor: "#1a4a60",
      },
    },
    {
      src: "assest/orange-girl.png",
      strongColor: "#D7AE81",
      name: "بني دافئ",
      textTheme: {
        titleGradient: "linear-gradient(135deg, #3b1f0b, #5c3b1f, #4a2c10)",
        greetingGradient: "linear-gradient(125deg, #5c3b1f, #8b5a2b)",
        greetingSpanGradient: "linear-gradient(125deg, #4a2c10, #7a4a20)",
        questionColor: "#4a2c10",
        questionBorderColor: "#b8863c",
        balanceIconColor: "#b8863c",
        balanceTextColor: "#5c3b1f",
        balanceAmountColor: "#3e2210",
        balanceCurrencyColor: "#5c3b1f",
        balanceBg: "linear-gradient(125deg, #faead7, #f5dcc0)",
        balanceBorderColor: "#ddb88a",
        footerColor: "#5c3b1f",
      },
    },
    {
      src: "assest/green-boy.png",
      strongColor: "#a3e4b7",
      name: "أخضر",
      textTheme: {
        titleGradient: "linear-gradient(135deg, #0a2e1a, #1e5a2f, #144a20)",
        greetingGradient: "linear-gradient(125deg, #1a4a2a, #2d6a3f)",
        greetingSpanGradient: "linear-gradient(125deg, #0f3a1a, #1f5a2f)",
        questionColor: "#1a3a1a",
        questionBorderColor: "#3a8a4a",
        balanceIconColor: "#3a8a4a",
        balanceTextColor: "#1a4a2a",
        balanceAmountColor: "#0f3a1a",
        balanceCurrencyColor: "#1a4a2a",
        balanceBg: "linear-gradient(125deg, #d4f5dc, #b8eac4)",
        balanceBorderColor: "#90d0a0",
        footerColor: "#1a4a2a",
      },
    },
    {
      src: "assest/pink-girl.png",
      strongColor: "#ffb7c5",
      name: "وردي",
      textTheme: {
        titleGradient: "linear-gradient(135deg, #4a0a1a, #a82d5a, #6b1a3a)",
        greetingGradient: "linear-gradient(125deg, #6b1a3a, #a82d5a)",
        greetingSpanGradient: "linear-gradient(125deg, #4a102a, #8a1a4a)",
        questionColor: "#4a102a",
        questionBorderColor: "#c85070",
        balanceIconColor: "#c85070",
        balanceTextColor: "#6b1a3a",
        balanceAmountColor: "#4a102a",
        balanceCurrencyColor: "#6b1a3a",
        balanceBg: "linear-gradient(125deg, #ffe0ea, #ffccda)",
        balanceBorderColor: "#f0a0b8",
        footerColor: "#6b1a3a",
      },
    },
    {
      src: "assest/yellow-boy.png",
      strongColor: "#ffe28a",
      name: "أصفر",
      textTheme: {
        titleGradient: "linear-gradient(135deg, #3a2a00, #6a4a00, #5a3a00)",
        greetingGradient: "linear-gradient(125deg, #5a4200, #8a6500)",
        greetingSpanGradient: "linear-gradient(125deg, #3a2a00, #6a4a00)",
        questionColor: "#3a2a00",
        questionBorderColor: "#c0a000",
        balanceIconColor: "#c0a000",
        balanceTextColor: "#5a4200",
        balanceAmountColor: "#3a2a00",
        balanceCurrencyColor: "#5a4200",
        balanceBg: "linear-gradient(125deg, #fff8d0, #ffefb0)",
        balanceBorderColor: "#e0c860",
        footerColor: "#5a4200",
      },
    },
  ];

  // 🆕 قائمة الأهداف المتاحة مع صورها من مجلد assest
  const GOALS_GALLERY = [
    { src: "assest/ipad.png", name: "آيباد", price: 2000, id: 1 },
    { src: "assest/smart-watch.png", name: "ساعة ذكية", price: 800, id: 2 },
    { src: "assest/laptop.png", name: "كمبيوتر محمول", price: 3500, id: 3 },
    { src: "assest/lamp.png", name: "مصباح مكتبي", price: 150, id: 4 },
    { src: "assest/guitar.png", name: "جيتار", price: 1200, id: 5 },
    { src: "assest/bicycle.png", name: "دراجة هوائية", price: 450, id: 6 },
    { src: "assest/football.png", name: "كرة قدم", price: 100, id: 7 },
    { src: "assest/headset.png", name: "سماعة ألعاب", price: 350, id: 8 },
    { src: "assest/book.png", name: "كتاب", price: 50, id: 9 },
    { src: "assest/prizes.png", name: "جوائز", price: 500, id: 10 },
  ];

  // ==================== المتغيرات العامة ====================
  let currentImageIndex = 0;
  let currentGoalIndex = 0;
  let childId = null;
  let childData = null;

  // ==================== الحصول على childId من الرابط ====================
  function getChildIdFromUrl() {
    const pathParts = window.location.pathname.split("/");
    const lastPart = pathParts[pathParts.length - 1];
    if (lastPart && !isNaN(lastPart)) {
      return parseInt(lastPart);
    }

    const urlParams = new URLSearchParams(window.location.search);
    const idParam = urlParams.get("id");
    if (idParam && !isNaN(idParam)) {
      return parseInt(idParam);
    }

    const savedId = localStorage.getItem("childId");
    if (savedId && !isNaN(savedId)) {
      return parseInt(savedId);
    }

    return 1;
  }

  // ==================== دوال API ====================
  async function apiGet(endpoint) {
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`);
      if (!response.ok)
        throw new Error(`HTTP error! status: ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error(`API GET Error: ${endpoint}`, error);
      return null;
    }
  }

  async function fetchChildData() {
    try {
      const result = await apiGet(`/Children/${childId}/Get`);

      if (result?.code === "FOUND" && result?.data) {
        childData = result.data;

        const nameSpan = document.getElementById("childNameDisplay");
        if (nameSpan) nameSpan.innerText = childData.name;

        const balanceAmount = document.getElementById("balanceAmount");
        if (balanceAmount) balanceAmount.innerText = childData.savingsBalance;

        localStorage.setItem("childName", childData.name);
        localStorage.setItem("childId", childId);

        return childData;
      } else {
        console.warn("لم يتم العثور على بيانات الطفل");
        const savedName = localStorage.getItem("childName");
        if (savedName) {
          const nameSpan = document.getElementById("childNameDisplay");
          if (nameSpan) nameSpan.innerText = savedName;
        }
        return null;
      }
    } catch (error) {
      console.error("Error fetching child data:", error);
      showToast("فشل في تحميل البيانات", 3000);
      return null;
    }
  }

  window.updateChildBalance = function (newBalance) {
    const balanceAmount = document.getElementById("balanceAmount");
    if (balanceAmount) balanceAmount.innerText = newBalance;
    if (childData) childData.savingsBalance = newBalance;
  };

  // ==================== دوال الأهداف (GOALS) ====================
  
  // 🆕 عرض الهدف الحالي
  function updateCurrentGoalDisplay() {
    const goal = GOALS_GALLERY[currentGoalIndex];
    const goalImage = document.getElementById("goalImage");
    const goalNameEl = document.getElementById("goalName");
    
    if (goalImage) {
      goalImage.src = goal.src;
      goalImage.alt = goal.name;
    }
    
    if (goalNameEl) {
      goalNameEl.innerText = goal.name;
    }
    
    // تحديث سعر الهدف
    const goalPriceEl = document.getElementById("goalPrice");
    if (goalPriceEl) {
      goalPriceEl.innerText = goal.price;
    }
    
    console.log(`🎯 الهدف الحالي: ${goal.name} - ${goal.price} ريال`);
  }
  
  // 🆕 تغيير الهدف إلى التالي
  function changeToNextGoal() {
    currentGoalIndex = (currentGoalIndex + 1) % GOALS_GALLERY.length;
    updateCurrentGoalDisplay();
    
    // تأثير بصري
    const goalImage = document.getElementById("goalImage");
    if (goalImage) {
      goalImage.style.transform = "scale(1.05)";
      setTimeout(() => {
        if (goalImage) goalImage.style.transform = "scale(1)";
      }, 200);
    }
    
    showToast(`🎯 تم تغيير الهدف إلى: ${GOALS_GALLERY[currentGoalIndex].name}`, 1500);
  }
  
  // 🆕 تغيير الهدف إلى السابق
  function changeToPreviousGoal() {
    currentGoalIndex = (currentGoalIndex - 1 + GOALS_GALLERY.length) % GOALS_GALLERY.length;
    updateCurrentGoalDisplay();
    
    const goalImage = document.getElementById("goalImage");
    if (goalImage) {
      goalImage.style.transform = "scale(1.05)";
      setTimeout(() => {
        if (goalImage) goalImage.style.transform = "scale(1)";
      }, 200);
    }
    
    showToast(`🎯 تم تغيير الهدف إلى: ${GOALS_GALLERY[currentGoalIndex].name}`, 1500);
  }
  
  // 🆕 عرض جميع الأهداف في المتجر
  function renderShopGoals() {
    const shopGrid = document.getElementById("shopGrid");
    if (!shopGrid) return;
    
    shopGrid.innerHTML = "";
    
    GOALS_GALLERY.forEach((goal, index) => {
      const goalCard = document.createElement("div");
      goalCard.className = "shop-item";
      goalCard.style.cursor = "pointer";
      goalCard.innerHTML = `
        <img src="${goal.src}" alt="${goal.name}" onerror="this.src='assest/prizes.png'">
        <div class="shop-info">
          <div class="shop-name">${goal.name}</div>
          <div class="shop-price">💰 ${goal.price} ريال</div>
          <button class="select-goal-btn" data-index="${index}" style="margin-top: 10px; padding: 8px 16px; background: #ff9800; border: none; border-radius: 30px; color: white; font-weight: bold; cursor: pointer;">
            <i class="fas fa-check"></i> اختر هذا الهدف
          </button>
        </div>
      `;
      
      shopGrid.appendChild(goalCard);
    });
    
    // ربط أحداث الأزرار
    document.querySelectorAll('.select-goal-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const index = parseInt(btn.dataset.index);
        if (!isNaN(index)) {
          currentGoalIndex = index;
          updateCurrentGoalDisplay();
          showToast(`✅ تم تعيين "${GOALS_GALLERY[index].name}" كهدف رئيسي!`, 2000);
          
          // إغلاق المتجر如果是移动端
          const shopContainer = document.querySelector('.shop-container');
          if (shopContainer) {
            shopContainer.style.display = 'none';
          }
        }
      });
    });
  }
  
  // 🆕 تبديل عرض المتجر
  function toggleShop() {
    const shopContainer = document.getElementById("shopModal");
    if (shopContainer) {
      const isVisible = shopContainer.style.display === "flex";
      shopContainer.style.display = isVisible ? "none" : "flex";
    }
  }

  // ==================== دوال التأثيرات البصرية ====================
  function createFloatingCoins() {
    const container = document.getElementById("coinsLayer");
    if (!container) return;

    container.innerHTML = "";
    for (let i = 0; i < COIN_COUNT; i++) {
      const coin = document.createElement("div");
      coin.className = "floating-coin";
      coin.style.backgroundImage = `url('${COIN_IMG_URL}')`;
      const size = 26 + Math.random() * 32;
      coin.style.width = size + "px";
      coin.style.height = size + "px";
      coin.style.left = Math.random() * 100 + "%";
      coin.style.animationDuration = 12 + Math.random() * 24 + "s";
      coin.style.animationDelay = Math.random() * 12 + "s";
      container.appendChild(coin);
    }
  }

  function applyTextTheme(theme) {
    const elements = {
      titleGradient: document.getElementById("titleGradient"),
      greetingText: document.getElementById("greetingText"),
      childNameDisplay: document.getElementById("childNameDisplay"),
      bigQuestion1: document.getElementById("bigQuestion1"),
      bigQuestion2: document.getElementById("bigQuestion2"),
      balanceIcon: document.getElementById("balanceIcon"),
      balanceLabel: document.getElementById("balanceLabel"),
      balanceAmount: document.getElementById("balanceAmount"),
      balanceCurrency: document.getElementById("balanceCurrency"),
      balanceCard: document.getElementById("balanceCard"),
      footerText: document.getElementById("footerText"),
    };

    if (elements.titleGradient) {
      elements.titleGradient.style.background = theme.titleGradient;
      elements.titleGradient.style.backgroundClip = "text";
      elements.titleGradient.style.webkitBackgroundClip = "text";
      elements.titleGradient.style.color = "transparent";
    }

    if (elements.greetingText) {
      elements.greetingText.style.background = theme.greetingGradient;
      elements.greetingText.style.backgroundClip = "text";
      elements.greetingText.style.webkitBackgroundClip = "text";
      elements.greetingText.style.color = "transparent";
    }

    if (elements.childNameDisplay) {
      elements.childNameDisplay.style.background = theme.greetingSpanGradient;
      elements.childNameDisplay.style.backgroundClip = "text";
      elements.childNameDisplay.style.webkitBackgroundClip = "text";
      elements.childNameDisplay.style.color = "transparent";
    }

    if (elements.bigQuestion1) {
      elements.bigQuestion1.style.color = theme.questionColor;
      elements.bigQuestion1.style.borderRightColor = theme.questionBorderColor;
    }

    if (elements.bigQuestion2) {
      elements.bigQuestion2.style.color = theme.questionColor;
      elements.bigQuestion2.style.borderRightColor = theme.questionBorderColor;
    }

    if (elements.balanceIcon)
      elements.balanceIcon.style.color = theme.balanceIconColor;
    if (elements.balanceLabel)
      elements.balanceLabel.style.color = theme.balanceTextColor;
    if (elements.balanceAmount)
      elements.balanceAmount.style.color = theme.balanceAmountColor;
    if (elements.balanceCurrency)
      elements.balanceCurrency.style.color = theme.balanceCurrencyColor;

    if (elements.balanceCard) {
      elements.balanceCard.style.background = theme.balanceBg;
      elements.balanceCard.style.borderColor = theme.balanceBorderColor;
    }

    if (elements.footerText)
      elements.footerText.style.color = theme.footerColor;
  }

  function changeBackgroundAndImage() {
    currentImageIndex = (currentImageIndex + 1) % IMAGE_GALLERY.length;
    const newItem = IMAGE_GALLERY[currentImageIndex];

    const giantImg = document.getElementById("giantImg");
    const colorOverlay = document.getElementById("colorOverlay");

    if (giantImg) {
      giantImg.src = newItem.src;
      giantImg.style.transform = "scale(1.02)";
      setTimeout(() => {
        if (giantImg) giantImg.style.transform = "scale(1)";
      }, 150);
    }

    if (colorOverlay) {
      colorOverlay.style.backgroundColor = newItem.strongColor;
    }

    applyTextTheme(newItem.textTheme);

    const header = document.getElementById("mainHeader");
    if (header) {
      header.style.transition = "background 0.2s";
      header.style.background = "rgba(255,255,255,0.95)";
      setTimeout(() => {
        if (header) header.style.background = "rgba(255,255,255,0.9)";
      }, 200);
    }

    console.log(`✅ تم تغيير الثيم إلى: ${newItem.name}`);
  }

  function addSpark(e, emoji = "⭐✨") {
    const sparkDiv = document.createElement("div");
    sparkDiv.innerHTML = emoji;
    sparkDiv.style.position = "fixed";
    sparkDiv.style.left = e.clientX + "px";
    sparkDiv.style.top = e.clientY + "px";
    sparkDiv.style.fontSize = "34px";
    sparkDiv.style.pointerEvents = "none";
    sparkDiv.style.zIndex = "9999";
    sparkDiv.style.opacity = "1";
    sparkDiv.style.transform = "translate(-50%, -50%)";
    sparkDiv.style.transition = "all 0.4s ease";
    document.body.appendChild(sparkDiv);

    setTimeout(() => {
      sparkDiv.style.opacity = "0";
      sparkDiv.style.transform = "translate(-50%, -50%) scale(1.6)";
      setTimeout(() => sparkDiv.remove(), 400);
    }, 20);
  }

  function showToast(msg, duration = 2500) {
    const toast = document.createElement("div");
    toast.innerText = msg;
    toast.style.cssText = `
      position:fixed; bottom:30px; left:50%; transform:translateX(-50%);
      background:#2c5a42dd; backdrop-filter:blur(12px); color:#fff;
      padding:12px 24px; border-radius:60px; z-index:9999;
      font-weight:bold; font-family:'Tajawal',sans-serif;
      white-space:nowrap; font-size:0.9rem;
    `;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), duration);
  }

  // ==================== تأثيرات الحركة (Mouse Effects) ====================
  function setupMouseEffects() {
    const giantWrapper = document.getElementById("giantImageWrapper");
    const missionBtn = document.getElementById("missionBtnNew");
    const goalBtn = document.getElementById("goalBtnNew");
    const missionImg = document.getElementById("missionImgNew");
    const goalImg = document.getElementById("goalImgNew");

    if (giantWrapper) {
      window.addEventListener("mousemove", (e) => {
        const w = window.innerWidth,
          h = window.innerHeight;
        let x = (e.clientX / w) * 2 - 1;
        let y = (e.clientY / h) * 2 - 1;
        x = Math.min(Math.max(x, -0.7), 0.7);
        y = Math.min(Math.max(y, -0.5), 0.5);
        giantWrapper.style.transform = `translate(${x * 25}px, ${y * 18}px)`;
      });

      window.addEventListener("mouseleave", () => {
        if (giantWrapper) giantWrapper.style.transform = "translate(0px,0px)";
      });
    }

    if (missionBtn && missionImg) {
      missionBtn.addEventListener("mouseenter", () =>
        missionImg.classList.add("shake-image")
      );
      missionBtn.addEventListener("mouseleave", () =>
        missionImg.classList.remove("shake-image")
      );
    }

    if (goalBtn && goalImg) {
      goalBtn.addEventListener("mouseenter", () =>
        goalImg.classList.add("spin-image")
      );
      goalBtn.addEventListener("mouseleave", () =>
        goalImg.classList.remove("spin-image")
      );
    }

    window.addEventListener("mousemove", (e) => {
      const normX = (e.clientX / window.innerWidth) * 2 - 1;
      const normY = (e.clientY / window.innerHeight) * 2 - 1;

      if (missionBtn && !missionBtn.matches(":hover")) {
        const rotY = normX * 4,
          rotX = normY * -2;
        missionBtn.style.transform = `perspective(600px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateZ(2px)`;
      } else if (missionBtn && missionBtn.matches(":hover")) {
        missionBtn.style.transform = "scale(0.98)";
      }

      if (goalBtn && !goalBtn.matches(":hover")) {
        const rotY = normX * 4,
          rotX = normY * -2;
        goalBtn.style.transform = `perspective(600px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateZ(2px)`;
      } else if (goalBtn && goalBtn.matches(":hover")) {
        goalBtn.style.transform = "scale(0.98)";
      }
    });

    if (missionBtn) {
      missionBtn.addEventListener("mouseleave", () => (missionBtn.style.transform = ""));
    }
    if (goalBtn) {
      goalBtn.addEventListener("mouseleave", () => (goalBtn.style.transform = ""));
    }
  }

  // ==================== التنقل بين الصفحات ====================
  function setupNavigation() {
    const missionBtn = document.getElementById("missionBtnNew");
    const goalBtn = document.getElementById("goalBtnNew");
    const exitBtn = document.getElementById("exitAppBtn");
    const giantImg = document.getElementById("giantImg");
    
    // 🆕 أزرار التنقل بين الأهداف
    const prevGoalBtn = document.getElementById("prevGoalBtn");
    const nextGoalBtn = document.getElementById("nextGoalBtn");
    const shopBtn = document.getElementById("shopBtn");
    const closeShopBtn = document.getElementById("closeShopBtn");

    if (missionBtn) {
      missionBtn.addEventListener("click", (e) => {
        addSpark(e);
        window.location.href = `child-tasks.html?id=${childId}`;
      });
    }

    if (goalBtn) {
      goalBtn.addEventListener("click", (e) => {
        addSpark(e);
        window.location.href = `child-goals.html?id=${childId}`;
      });
    }

    if (exitBtn) {
      exitBtn.addEventListener("click", () => {
        window.location.href = "welcome";
      });
    }

    if (giantImg) {
      giantImg.addEventListener("click", (e) => {
        e.stopPropagation();
        changeBackgroundAndImage();
        addSpark(e, "🎨🌈");
      });
    }
    
    // 🆕 أحداث أزرار الأهداف
    if (prevGoalBtn) {
      prevGoalBtn.addEventListener("click", (e) => {
        addSpark(e);
        changeToPreviousGoal();
      });
    }
    
    if (nextGoalBtn) {
      nextGoalBtn.addEventListener("click", (e) => {
        addSpark(e);
        changeToNextGoal();
      });
    }
    
    if (shopBtn) {
      shopBtn.addEventListener("click", (e) => {
        addSpark(e);
        toggleShop();
        renderShopGoals();
      });
    }
    
    if (closeShopBtn) {
      closeShopBtn.addEventListener("click", () => {
        const shopModal = document.getElementById("shopModal");
        if (shopModal) shopModal.style.display = "none";
      });
    }
    
    // إغلاق المتجر عند النقر خارج المحتوى
    const shopModal = document.getElementById("shopModal");
    if (shopModal) {
      shopModal.addEventListener("click", (e) => {
        if (e.target === shopModal) {
          shopModal.style.display = "none";
        }
      });
    }
  }

  // ==================== إضافة عناصر الأهداف في HTML إذا لم تكن موجودة ====================
  function injectGoalElements() {
    // التحقق من وجود عنصر عرض الهدف
    let goalImage = document.getElementById("goalImage");
    let goalControls = document.querySelector(".goal-controls");
    
    if (!goalImage) {
      // البحث عن حاوية الصورة في الـ HTML
      const imageCol = document.querySelector(".image-col");
      if (imageCol) {
        const goalCard = imageCol.querySelector(".goal-card-image");
        if (goalCard) {
          // إضافة اسم الهدف وسعره
          const goalInfo = document.createElement("div");
          goalInfo.className = "goal-info";
          goalInfo.style.cssText = "margin-top: 15px; text-align: center;";
          goalInfo.innerHTML = `
            <div id="goalName" style="font-size: 1.3rem; font-weight: 800; color: #1f543e;">${GOALS_GALLERY[0].name}</div>
            <div id="goalPrice" style="font-size: 1.1rem; font-weight: 700; color: #f39c12;">💰 ${GOALS_GALLERY[0].price} ريال</div>
          `;
          goalCard.appendChild(goalInfo);
        }
      }
    }
    
    // إضافة أزرار التحكم في الأهداف إذا لم تكن موجودة
    if (!document.getElementById("prevGoalBtn")) {
      const controlsCol = document.querySelector(".controls-col");
      if (controlsCol) {
        const actionButtons = controlsCol.querySelector(".action-buttons");
        if (actionButtons) {
          const goalNavDiv = document.createElement("div");
          goalNavDiv.className = "goal-nav-buttons";
          goalNavDiv.style.cssText = "display: flex; gap: 15px; justify-content: center; margin-bottom: 15px;";
          goalNavDiv.innerHTML = `
            <button id="prevGoalBtn" class="goal-nav-btn" style="background: #3498db; border: none; padding: 10px 20px; border-radius: 50px; color: white; font-weight: bold; cursor: pointer;">
              <i class="fas fa-chevron-right"></i> الهدف السابق
            </button>
            <button id="nextGoalBtn" class="goal-nav-btn" style="background: #3498db; border: none; padding: 10px 20px; border-radius: 50px; color: white; font-weight: bold; cursor: pointer;">
              الهدف التالي <i class="fas fa-chevron-left"></i>
            </button>
            <button id="shopBtn" class="goal-nav-btn" style="background: #e67e22; border: none; padding: 10px 20px; border-radius: 50px; color: white; font-weight: bold; cursor: pointer;">
              <i class="fas fa-store"></i> المتجر
            </button>
          `;
          actionButtons.parentNode.insertBefore(goalNavDiv, actionButtons);
        }
      }
    }
    
    // إضافة مودال المتجر
    if (!document.getElementById("shopModal")) {
      const modal = document.createElement("div");
      modal.id = "shopModal";
      modal.style.cssText = `
        position: fixed; top: 0; left: 0; width: 100%; height: 100%;
        background: rgba(0,0,0,0.8); backdrop-filter: blur(10px);
        z-index: 2000; display: none; align-items: center; justify-content: center;
      `;
      modal.innerHTML = `
        <div style="background: white; border-radius: 40px; max-width: 800px; width: 90%; max-height: 80vh; overflow-y: auto; padding: 20px;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
            <h2 style="color: #1f543e;"><i class="fas fa-store"></i> متجر الأهداف</h2>
            <button id="closeShopBtn" style="background: #e74c3c; border: none; padding: 8px 20px; border-radius: 30px; color: white; font-weight: bold; cursor: pointer;">✕ إغلاق</button>
          </div>
          <div id="shopGrid" class="shop-grid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 20px;"></div>
        </div>
      `;
      document.body.appendChild(modal);
    }
  }

  // ==================== التهيئة ====================
  async function init() {
    const balanceAmount = document.getElementById("balanceAmount");
    if (balanceAmount) balanceAmount.innerText = "...";

    childId = getChildIdFromUrl();
    console.log(`📌 Child ID: ${childId}`);

    createFloatingCoins();
    await fetchChildData();
    
    // 🆕 تهيئة الأهداف
    injectGoalElements();
    updateCurrentGoalDisplay();
    renderShopGoals();

    const colorOverlay = document.getElementById("colorOverlay");
    if (colorOverlay) {
      colorOverlay.style.backgroundColor = IMAGE_GALLERY[0].strongColor;
    }
    applyTextTheme(IMAGE_GALLERY[0].textTheme);

    setupMouseEffects();
    setupNavigation();

    console.log("✅ Child Dashboard initialized successfully with Goals!");
    console.log(`📦 عدد الأهداف المتاحة: ${GOALS_GALLERY.length}`);
  }

  init();
})();