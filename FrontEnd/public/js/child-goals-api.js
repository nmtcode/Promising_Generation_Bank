(function () {
  // ======================== API Configuration ========================
  const API_BASE_URL = "http://promising-generationapi.runasp.net/api";

  // الحصول على childId من الرابط
  const urlParams = new URLSearchParams(window.location.search);
  let childId = urlParams.get("id");
  if (!childId) childId = localStorage.getItem("childId");
  if (!childId || isNaN(childId)) childId = 1;

  console.log(`📌 Child ID: ${childId}`);
  localStorage.setItem("childId", childId);

  // ======================== Global Variables ========================
  let galleryItems = [];
  let shopItems = [];
  let goalProgressMap = new Map();
  let userMoney = 0;
  let childName = "";
  let activeGoal = null;
  let completedGoals = [];

  const MAX_POINTS = 1000;

  // ======================== API Functions ========================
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

  async function apiPost(endpoint, data = {}) {
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok)
        throw new Error(`HTTP error! status: ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error(`API POST Error: ${endpoint}`, error);
      return null;
    }
  }

  async function apiPut(endpoint, data = {}) {
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok)
        throw new Error(`HTTP error! status: ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error(`API PUT Error: ${endpoint}`, error);
      return null;
    }
  }

  // جلب بيانات الطفل
  async function fetchChildData() {
    try {
      const result = await apiGet(`/Children/${childId}/Get`);
      if (result?.code === "FOUND" && result?.data) {
        childName = result.data.name;
        userMoney = result.data.savingsBalance;
        updateMoneyDisplay();
        localStorage.setItem("childName", childName);
        return true;
      }
      return false;
    } catch (error) {
      console.error("Error fetching child data:", error);
      return false;
    }
  }

  async function fetchChildSavingsGoals() {
    try {
      const result = await apiGet(
        `/SavingsGoals/GetChildGoals?childId=${childId}`,
      );
      console.log("📊 Goals API Response:", result);

      if (
        result?.code === "SUCCESS" &&
        result?.data &&
        result.data.length > 0
      ) {
        galleryItems = result.data.map((goal) => {
          // تحديد الصورة المناسبة بناءً على اسم الهدف
          let imageUrl = "assest/prizes.png";

          const goalName = goal.name.toLowerCase();
          if (goalName.includes("bike") || goalName.includes("دراجة")) {
            imageUrl = "assest/bike.png";
          } else if (goalName.includes("ball") || goalName.includes("كرة")) {
            imageUrl = "assest/football.png";
          } else if (goalName.includes("book") || goalName.includes("كتاب")) {
            imageUrl = "assest/book.png";
          } else if (
            goalName.includes("headset") ||
            goalName.includes("سماعة")
          ) {
            imageUrl = "assest/headset.png";
          } else if (goalName.includes("ipad") || goalName.includes("آيباد")) {
            imageUrl = "assest/ipad.png";
          } else if (goalName.includes("watch") || goalName.includes("ساعة")) {
            imageUrl = "assest/smart-watch.png";
          } else if (
            goalName.includes("laptop") ||
            goalName.includes("كمبيوتر")
          ) {
            imageUrl = "assest/laptop.png";
          } else if (
            goalName.includes("guitar") ||
            goalName.includes("جيتار")
          ) {
            imageUrl = "assest/guitar.png";
          }

          // ✅ استخدام progressPercentage من الـ API
          const progressPercent = goal.progressPercentage || 0;

          // ✅ تحويل النسبة إلى نقاط (لحساب التقدم)
          const currentPoints = Math.floor(
            (progressPercent / 100) * MAX_POINTS,
          );

          console.log(
            `🎯 Goal: ${goal.name}, Progress: ${progressPercent}%, Points: ${currentPoints}/${MAX_POINTS}`,
          );

          return {
            src: imageUrl,
            overlayColor: getRandomColor(),
            themeKey: "blue",
            name: goal.name,
            id: goal.id,
            cost: goal.targetAmount,
            currentAmount: goal.currentAmount || 0,
            targetAmount: goal.targetAmount,
            progressPercentage: progressPercent, // ✅ حفظ النسبة
            currentPoints: currentPoints,
          };
        });

        // تحديث خريطة التقدم
        galleryItems.forEach((item) => {
          // ✅ استخدام النسبة المئوية لحساب التقدم
          const points = item.currentPoints || 0;
          goalProgressMap.set(item.src, points);
        });

        // ✅ إذا كان هناك أهداف، عرض أول هدف
        if (galleryItems.length > 0 && !activeGoal) {
          setMainGoal(galleryItems[0]);
        }

        return true;
      }
      return false;
    } catch (error) {
      console.error("Error fetching savings goals:", error);
      return false;
    }
  }

  // جلب الأهداف المحققة
  async function fetchCompletedGoals() {
    try {
      const result = await apiGet(
        `/SavingsGoals/GetCompletedGoals?id=${childId}`,
      );
      if (result?.code === "SUCCESS" && result?.data) {
        completedGoals = result.data;
        renderAchievements();
        return true;
      }
      return false;
    } catch (error) {
      console.error("Error fetching completed goals:", error);
      return false;
    }
  }

  // إضافة هدف ادخار جديد
  async function addSavingsGoal(goalData) {
    try {
      const result = await apiPost(`/SavingsGoals/Add`, goalData);
      return result?.code === "SUCCESS";
    } catch (error) {
      console.error("Error adding savings goal:", error);
      return false;
    }
  }

  // تحديث رصيد الطفل
  async function updateChildBalance(newBalance) {
    try {
      const childResult = await apiPut(`/Children/${childId}/Get`);
      if (childResult?.data) {
        const updatedChild = {
          ...childResult.data,
          savingsBalance: newBalance,
        };
        await apiPost(`/Children/Update`, updatedChild);
      }
    } catch (error) {
      console.error("Error updating balance:", error);
    }
  }

  // إضافة معاملة (عند إكمال الهدف)
  async function addTransaction(amount, description) {
    try {
      const result = await apiPost(`/Transactions/Add`, {
        childId: childId,
        amount: amount,
        type: "GoalCompleted",
        description: description,
      });
      return result?.code === "SUCCESS";
    } catch (error) {
      console.error("Error adding transaction:", error);
      return false;
    }
  }

  // ======================== Helper Functions ========================
  function getRandomColor() {
    const colors = ["#7ec8e0", "#D7AE81", "#a3e4b7", "#ffb7c5", "#ffe28a"];
    return colors[Math.floor(Math.random() * colors.length)];
  }

  // متجر الأهداف الافتراضي (يمكن إضافتها من الأهل)
  const DEFAULT_SHOP = [
    {
      id: "shop_bicycle",
      name: "دراجة هوائية",
      price: 450,
      img: "assest/bicycle.png",
      overlayColor: "#a8d8ea",
      themeKey: "blue",
    },
    {
      id: "shop_football",
      name: "كرة قدم جديدة",
      price: 300,
      img: "assest/football.png",
      overlayColor: "#d5f5d0",
      themeKey: "green",
    },
    {
      id: "shop_book",
      name: "كتاب جديد",
      price: 250,
      img: "assest/book.png",
      overlayColor: "#fce4c8",
      themeKey: "brown",
    },
    {
      id: "shop_headset",
      name: "سماعة ألعاب",
      price: 700,
      img: "assest/headset.png",
      overlayColor: "#e8d5f5",
      themeKey: "pink",
    },
  ];

  shopItems = [...DEFAULT_SHOP];

  // ======================== UI Functions ========================
  const progressCanvas = document.getElementById("progressCanvas");
  const ctx = progressCanvas.getContext("2d");
  progressCanvas.width = 200;
  progressCanvas.height = 200;

  function drawProgressCircle(percent) {
    ctx.clearRect(0, 0, 200, 200);
    const startAngle = -0.5 * Math.PI;
    const endAngle = startAngle + (percent / 100) * 2 * Math.PI;
    ctx.beginPath();
    ctx.arc(100, 100, 80, 0, 2 * Math.PI);
    ctx.strokeStyle = "#e0e7e6";
    ctx.lineWidth = 16;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(100, 100, 80, startAngle, endAngle);
    let grad = ctx.createLinearGradient(40, 40, 160, 160);
    grad.addColorStop(0, "#ffb347");
    grad.addColorStop(1, "#ffd166");
    ctx.strokeStyle = grad;
    ctx.lineWidth = 16;
    ctx.stroke();
  }

  function updateUIForCurrentGoal() {
    if (!activeGoal) {
      document.getElementById("percentText").innerText = "0%";
      drawProgressCircle(0);
      document.getElementById("progressLabel").innerText =
        "🛒 لا يوجد هدف نشط. اختر من المتجر أدناه";
      document.getElementById("changeImageHint").innerHTML =
        '<i class="fas fa-store"></i> لا يوجد هدف – أضف من متجر الأهداف <i class="fas fa-store"></i>';
      return;
    }

    // ✅ استخدام النسبة المئوية من الهدف إذا كانت موجودة
    let percent = 0;
    if (activeGoal.progressPercentage !== undefined) {
      percent = activeGoal.progressPercentage;
    } else {
      const points = goalProgressMap.get(activeGoal.src) || 0;
      percent = Math.min(100, Math.max(0, (points / MAX_POINTS) * 100));
    }

    document.getElementById("percentText").innerText =
      Math.floor(percent) + "%";
    drawProgressCircle(percent);
    document.getElementById("progressLabel").innerText =
      `📈 تقدم هدف: ${activeGoal.name} (${Math.floor(percent)}%)`;
    document.getElementById("changeImageHint").innerHTML =
      '<i class="fas fa-hand-peace"></i> اضغط لتغيير الهدف <i class="fas fa-image"></i>';

    // تطبيق لون الخلفية
    document.getElementById("colorOverlay").style.backgroundColor =
      activeGoal.overlayColor;
    applyTheme(activeGoal.themeKey);
  }

  function setMainGoal(goal) {
    activeGoal = goal;
    const goalImage = document.getElementById("goalImage");
    if (goalImage) {
      goalImage.src = goal.src;
      goalImage.style.display = "";
    }
    if (!goalProgressMap.has(goal.src)) {
      goalProgressMap.set(goal.src, goal.currentPoints || 0);
    }
    updateUIForCurrentGoal();
    renderGoalsGrid(); // ✅ تحديث الشبكة لتحديد الهدف النشط
  }

  function clearMainGoalDisplay() {
    activeGoal = null;
    document.getElementById("goalImage").style.display = "none";
    document.getElementById("percentText").innerText = "0%";
    drawProgressCircle(0);
    document.getElementById("progressLabel").innerText =
      "🛒 لا يوجد هدف نشط. اختر من المتجر أدناه";
    document.getElementById("changeImageHint").innerHTML =
      '<i class="fas fa-store"></i> لا يوجد هدف – أضف من متجر الأهداف <i class="fas fa-store"></i>';
    document.getElementById("colorOverlay").style.backgroundColor = "#c8e6df";
    applyTheme("blue");
  }

  function changeGoalImage() {
    if (galleryItems.length === 0) {
      showToast("⚠️ لا توجد أهداف في القائمة. أضف هدفاً من المتجر!", 2500);
      return;
    }
    if (!activeGoal) {
      setMainGoal(galleryItems[0]);
      return;
    }
    const currentIndex = galleryItems.findIndex(
      (item) => item.src === activeGoal.src,
    );
    const nextIndex = (currentIndex + 1) % galleryItems.length;
    setMainGoal(galleryItems[nextIndex]);
    showToast(`✅ تم تغيير الهدف إلى: ${galleryItems[nextIndex].name}`, 1500);
  }

  async function handleSaving() {
    if (!activeGoal) {
      showToast("❌ لا يوجد هدف لإضافة التوفير إليه!");
      return;
    }

    const amount = parseInt(document.getElementById("saveAmount").value);
    if (isNaN(amount) || amount <= 0) {
      showToast("❌ أدخل مبلغ صحيح أكبر من صفر");
      return;
    }

    if (amount > userMoney) {
      showToast(`❌ رصيدك غير كافٍ! رصيدك الحالي: ${userMoney} ريال`);
      return;
    }

    const saveButton = document.getElementById("saveBtn");
    const originalText = saveButton.innerHTML;
    saveButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري...';
    saveButton.disabled = true;

    try {
      const depositResult = await apiPost(
        `/SavingsGoals/AddSavingsDeposit?childId=${childId}&goalId=${activeGoal.id}&amount=${amount}`,
      );

      console.log("📡 Deposit Response:", depositResult);

      if (depositResult?.code === "SUCCESS") {
        // ✅ إعادة جلب الأهداف للحصول على النسبة المحدثة
        await fetchChildSavingsGoals();

        // ✅ البحث عن الهدف المحدث
        const updatedGoal = galleryItems.find((g) => g.id === activeGoal.id);
        if (updatedGoal) {
          setMainGoal(updatedGoal);
        }

        // ✅ تحديث الرصيد
        await refreshChildBalance();

        document.getElementById("saveAmount").value = 50;
        showToast(`💰 تم ادخار ${amount} ريال وتحويلها إلى نقاط تقدم!`);

        if (updatedGoal?.progressPercentage >= 100) {
          showToast(
            "🎉 مبروك! اكتمل الهدف، اضغط على 'الحصول على الهدف' الآن 🎉",
            3000,
          );
        }
      } else {
        showToast(`❌ فشل الادخار: ${depositResult?.message || "حدث خطأ"}`);
      }
    } catch (error) {
      console.error("Error during saving:", error);
      showToast("❌ حدث خطأ أثناء الادخار");
    } finally {
      saveButton.innerHTML = originalText;
      saveButton.disabled = false;
    }
  }
  // تحديث رصيد الطفل من API
  async function refreshChildBalance() {
    try {
      const result = await apiGet(`/Children/${childId}/Get`);
      if (result?.code === "FOUND" && result?.data) {
        userMoney = result.data.savingsBalance;
        updateMoneyDisplay();
        console.log("💰 Balance refreshed:", userMoney);
        return true;
      }
      return false;
    } catch (error) {
      console.error("Error refreshing balance:", error);
      return false;
    }
  }

  async function claimReward() {
  if (!activeGoal) {
    showToast("⚠️ لا يوجد هدف نشط لإكماله!");
    return;
  }

  const percent = activeGoal.progressPercentage || 0;
  if (percent < 100) {
    showToast(`⚠️ لم يكتمل الهدف بعد! التقدم: ${Math.floor(percent)}%`, 2000);
    return;
  }

  // ✅ تعريف rewardAmount هنا (المشكلة رقم 1)
  const rewardAmount = activeGoal.targetAmount || activeGoal.cost || 0;

  // ✅ تأكيد من المستخدم
  const userConfirmed = confirm(
    `🎉 هل أنت متأكد من إكمال هدف "${activeGoal.name}"؟\n\nسوف تحصل على ${rewardAmount} ريال!`,
  );

  if (!userConfirmed) return;

  try {
    // // ✅ إضافة المكافأة إلى الرصيد
    // userMoney = userMoney + rewardAmount;
    // await updateChildBalance(userMoney);
    // updateMoneyDisplay();

    // ✅ عرض رسالة الإنجاز
    document.getElementById("winMessage").innerHTML =
      `🎉 أنجزت "${activeGoal.name}"!<br><br>💰 تمت إضافة ${rewardAmount} ريال إلى رصيدك!`;
    document.getElementById("winModal").classList.add("active");
    triggerConfetti();

    // ✅ إزالة الهدف من القائمة المحلية
    const index = galleryItems.findIndex((g) => g.id === activeGoal.id);
    if (index !== -1) {
      galleryItems.splice(index, 1);
      goalProgressMap.delete(activeGoal.src);
    }

    // ✅ إعادة جلب الأهداف المحققة
    await fetchCompletedGoals();

    // ✅ اختيار هدف جديد إذا وجد
    if (galleryItems.length > 0) {
      setMainGoal(galleryItems[0]);
    } else {
      clearMainGoalDisplay();
    }

    // ✅ تحديث واجهة الشبكة والمتجر
    renderGoalsGrid();
    renderShop();

    showToast(`🎉 تهانينا! حصلت على ${rewardAmount} ريال من إنجاز "${activeGoal.name}"`, 3000);

    console.log(`✅ تم إكمال هدف "${activeGoal.name}" والحصول على ${rewardAmount} ريال`);
  } catch (error) {
    console.error("Error claiming reward:", error);
    showToast("❌ حدث خطأ أثناء إكمال الهدف", 3000);
  }
}

  async function deleteCurrentGoal() {
    if (!activeGoal) {
      showToast("⚠️ لا يوجد هدف لحذفه!");
      return;
    }

    // const result = await Swal.fire({
    //   title: "هل أنت متأكد؟",
    //   text: `هل أنت متأكد من حذف هدف "${activeGoal.name}" نهائياً؟`,
    //   icon: "warning",
    //   showCancelButton: true,
    //   confirmButtonColor: "#d33",
    //   cancelButtonColor: "#3085d6",
    //   confirmButtonText: "نعم، احذف",
    //   cancelButtonText: "إلغاء",
    // });

    // بدلاً من SweetAlert
    if (!confirm(`⚠️ هل أنت متأكد من حذف هدف "${activeGoal.name}" نهائياً؟`))
      return;

    try {
      // ✅ استدعاء API الحذف
      const deleteResult = await fetch(
        `${API_BASE_URL}/SavingsGoals/${activeGoal.id}`,
        {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
        },
      );

      const ActiveGoal = activeGoal;
      const response = await deleteResult.json();
      console.log("🗑️ Delete Response:", response);

      if (response?.code === "SUCCESS" || response?.data === true) {
        // إزالة الهدف من القائمة المحلية
        const index = galleryItems.findIndex((g) => g.id === activeGoal.id);
        if (index !== -1) {
          galleryItems.splice(index, 1);
          goalProgressMap.delete(activeGoal.src);
        }

        // إذا كان هناك أهداف متبقية، اختر أول هدف كهدف نشط
        if (galleryItems.length > 0) {
          setMainGoal(galleryItems[0]);
        } else {
          clearMainGoalDisplay();
        }

        // إعادة عرض الشبكة والمتجر
        renderGoalsGrid();
        renderShop();

        showToast(`✅ تم حذف الهدف  بنجاح!`, 2000);
      } else {
        showToast(`❌ فشل الحذف: ${response?.message || "حدث خطأ"}`, 3000);
      }
    } catch (error) {
      console.error("Error deleting goal:", error);
      showToast("❌ حدث خطأ أثناء حذف الهدف", 3000);
    }
  }

  async function addStoreGoal(shopItem) {
    if (userMoney < shopItem.price) {
      showToast(
        `❌ رصيدك غير كافٍ! تحتاج ${shopItem.price} ريال لشراء هذا الهدف`,
      );
      return;
    }

    const newBalance = userMoney - shopItem.price;
    userMoney = newBalance;
    await updateChildBalance(newBalance);
    updateMoneyDisplay();

    const success = await addSavingsGoal({
      childId: childId,
      name: shopItem.name,
      targetAmount: shopItem.price,
      imageUrl: shopItem.img,
    });

    if (success) {
      const newGoal = {
        src: shopItem.img,
        overlayColor: shopItem.overlayColor,
        themeKey: shopItem.themeKey,
        name: shopItem.name,
        id: shopItem.id + "_" + Date.now(),
        cost: shopItem.price,
        currentAmount: 0,
        targetAmount: shopItem.price,
      };
      galleryItems.push(newGoal);
      goalProgressMap.set(newGoal.src, 0);
      setMainGoal(newGoal);
      renderShop();
      triggerConfetti();
      showToast(`🎉 تمت إضافة "${shopItem.name}" كهدف رئيسي!`);
    } else {
      showToast("❌ فشل في إضافة الهدف، يرجى المحاولة مرة أخرى");
    }
  }

  function renderShop() {
    const container = document.getElementById("shopGrid");
    if (!container) return;
    container.innerHTML = "";

    shopItems.forEach((item) => {
      const div = document.createElement("div");
      div.className = "shop-item";
      div.innerHTML = `
                        <img src="${item.img}" onerror="this.src='assest/prizes.png'" alt="${item.name}">
                        <div class="shop-info">
                            <div class="shop-name">${item.name}</div>
                            <div class="shop-price">💰 ${item.price} ريال</div>
                        </div>
                    `;
      div.addEventListener("click", (e) => {
        e.stopPropagation();
        addStoreGoal(item);
      });
      container.appendChild(div);
    });
  }

  function renderAchievements() {
    const section = document.getElementById("achievementsSection");
    const grid = document.getElementById("achievementsGrid");
    if (!grid) return;

    if (completedGoals.length === 0) {
      section.style.display = "none";
      return;
    }

    section.style.display = "block";
    grid.innerHTML = "";
    completedGoals.forEach((goal) => {
      const div = document.createElement("div");
      div.className = "achievement-card";
      div.innerHTML = `
                        <div class="child-name">👦 ${goal.childName}</div>
                        <div class="goal-name">🎯 ${goal.goalName}</div>
                        <div class="goal-amount">💰 ${goal.targetAmount} ريال</div>
                    `;
      grid.appendChild(div);
    });
  }

  function updateMoneyDisplay() {
    document.getElementById("balanceAmount").innerText = userMoney;
  }

  function showToast(msg, duration = 2500) {
    const toast = document.createElement("div");
    toast.innerText = msg;
    toast.style.cssText = `position:fixed; bottom:30px; left:50%; transform:translateX(-50%); background:#2c5a42dd; backdrop-filter:blur(12px); color:#fff; padding:12px 24px; border-radius:60px; z-index:9999; font-weight:bold; font-family:'Tajawal'; white-space:nowrap; font-size:0.9rem;`;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), duration);
  }

  function triggerConfetti() {
    const canvas = document.createElement("canvas");
    canvas.style.cssText =
      "position:fixed; top:0; left:0; width:100%; height:100%; pointer-events:none; z-index:9998;";
    document.body.appendChild(canvas);
    const ctxConf = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    let particles = [];
    for (let i = 0; i < 180; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: canvas.height + Math.random() * 80,
        size: 5 + Math.random() * 12,
        color: `hsl(${Math.random() * 360},75%,60%)`,
        speedX: (Math.random() - 0.5) * 3.5,
        speedY: -7 - Math.random() * 12,
        rot: 0,
        spin: (Math.random() - 0.5) * 14,
      });
    }
    let anim,
      start = performance.now();
    function draw(now) {
      if ((now - start) / 1000 > 2.8) {
        cancelAnimationFrame(anim);
        canvas.remove();
        return;
      }
      ctxConf.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.x += p.speedX;
        p.y += p.speedY;
        p.rot += p.spin;
        if (p.y < -50) p.y = canvas.height + 30;
        if (p.x > canvas.width + 60) p.x = -60;
        if (p.x < -60) p.x = canvas.width + 60;
        ctxConf.save();
        ctxConf.translate(p.x, p.y);
        ctxConf.rotate((p.rot * Math.PI) / 180);
        ctxConf.fillStyle = p.color;
        ctxConf.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        ctxConf.restore();
      });
      anim = requestAnimationFrame(draw);
    }
    anim = requestAnimationFrame(draw);
  }

  function addSpark(e) {
    let d = document.createElement("div");
    d.innerHTML = "✨⭐";
    d.style.cssText = `position:fixed; left:${e.clientX}px; top:${e.clientY}px; font-size:32px; pointer-events:none; z-index:10000; transition:0.3s; opacity:1;`;
    document.body.appendChild(d);
    setTimeout(() => {
      d.style.opacity = "0";
      d.style.transform = "scale(1.5)";
      setTimeout(() => d.remove(), 300);
    }, 20);
  }

  // ======================== Theme Functions ========================
  const textThemes = {
    green: {
      titleGrad: "linear-gradient(135deg, #0a2e1a, #1e5a2f)",
      balanceIcon: "#1e7a3a",
      balanceText: "#1a4a2a",
      balanceAmountC: "#0f3a1a",
      balanceBg: "linear-gradient(125deg, #d4f5dc, #b8eac4)",
      balanceBorder: "#90d0a0",
      footerColor: "#1a4a2a",
    },
    blue: {
      titleGrad: "linear-gradient(135deg, #002b55, #005c99)",
      balanceIcon: "#0077aa",
      balanceText: "#003355",
      balanceAmountC: "#002244",
      balanceBg: "linear-gradient(125deg, #d4f0ff, #b8e4f8)",
      balanceBorder: "#90d0f0",
      footerColor: "#1a4a60",
    },
    brown: {
      titleGrad: "linear-gradient(135deg, #3b1f0b, #5c3b1f)",
      balanceIcon: "#b8863c",
      balanceText: "#5c3b1f",
      balanceAmountC: "#3e2210",
      balanceBg: "linear-gradient(125deg, #faead7, #f5dcc0)",
      balanceBorder: "#ddb88a",
      footerColor: "#5c3b1f",
    },
    pink: {
      titleGrad: "linear-gradient(135deg, #4a0a1a, #a82d5a)",
      balanceIcon: "#c85070",
      balanceText: "#6b1a3a",
      balanceAmountC: "#4a102a",
      balanceBg: "linear-gradient(125deg, #ffe0ea, #ffccda)",
      balanceBorder: "#f0a0b8",
      footerColor: "#6b1a3a",
    },
    gold: {
      titleGrad: "linear-gradient(135deg, #3a2a00, #6a4a00)",
      balanceIcon: "#c0a000",
      balanceText: "#5a4200",
      balanceAmountC: "#3a2a00",
      balanceBg: "linear-gradient(125deg, #fff8d0, #ffefb0)",
      balanceBorder: "#e0c860",
      footerColor: "#5a4200",
    },
  };

  function applyTheme(themeKey) {
    const t = textThemes[themeKey];
    if (!t) return;
    const titleEl = document.getElementById("titleGradient");
    if (titleEl) {
      titleEl.style.background = t.titleGrad;
      titleEl.style.webkitBackgroundClip = "text";
      titleEl.style.color = "transparent";
    }
    const balanceIcon = document.getElementById("balanceIcon");
    if (balanceIcon) balanceIcon.style.color = t.balanceIcon;
    const balanceText = document.querySelector(".balance-text");
    if (balanceText) balanceText.style.color = t.balanceText;
    const balanceAmount = document.getElementById("balanceAmount");
    if (balanceAmount) balanceAmount.style.color = t.balanceAmountC;
    const balanceCard = document.getElementById("balanceCard");
    if (balanceCard) {
      balanceCard.style.background = t.balanceBg;
      balanceCard.style.borderColor = t.balanceBorder;
    }
    const footer = document.querySelector("footer");
    if (footer) footer.style.color = t.footerColor;
  }

  // ======================== Floating Coins ========================
  const coinsContainer = document.getElementById("coinsLayer");
  const COIN_IMG_URL = "assest/coin-icon.png";
  for (let i = 0; i < 52; i++) {
    const coin = document.createElement("div");
    coin.className = "floating-coin";
    coin.style.backgroundImage = `url('${COIN_IMG_URL}')`;
    coin.style.width = 24 + Math.random() * 38 + "px";
    coin.style.height = coin.style.width;
    coin.style.left = Math.random() * 100 + "%";
    coin.style.animationDuration = 10 + Math.random() * 22 + "s";
    coin.style.animationDelay = Math.random() * 14 + "s";
    coinsContainer.appendChild(coin);
  }

  // ======================== Navigation & Event Binding ========================
  document
    .getElementById("goalImage")
    .addEventListener("click", changeGoalImage);
  document
    .getElementById("changeImageHint")
    .addEventListener("click", changeGoalImage);
  document.getElementById("saveBtn").addEventListener("click", handleSaving);
  document
    .getElementById("claimGoalBtn")
    .addEventListener("click", claimReward);
  document
    .getElementById("deleteGoalBtn")
    .addEventListener("click", deleteCurrentGoal);
  document.getElementById("moreMoneyBtn").addEventListener("click", () => {
    window.location.href = `child-tasks.html?id=${childId}`;
  });
  document.getElementById("backBtn").addEventListener("click", () => {
    window.location.href = `child-dashboard.html?id=${childId}`;
  });
  document.getElementById("exitAppBtn").addEventListener("click", () => {
    window.location.href = `child-dashboard.html?id=${childId}`;
  });
  document.getElementById("closeWinBtn").addEventListener("click", () => {
    document.getElementById("winModal").classList.remove("active");
  });
  document.getElementById("closeRefundBtn").addEventListener("click", () => {
    document.getElementById("refundModal").classList.remove("active");
  });

  document
    .querySelectorAll(".goal-action-btn, .save-btn")
    .forEach((el) => el.addEventListener("click", addSpark));

  // ======================== عرض شبكة الأهداف ========================
  function renderGoalsGrid() {
    // البحث عن الحاوية أو إنشائها
    let goalsGridContainer = document.getElementById("goalsGrid");

    // إذا لم توجد الحاوية، قم بإنشائها
    if (!goalsGridContainer) {
      const secondaryContainer = document.querySelector(".secondary-container");
      if (secondaryContainer) {
        const goalsSection = document.createElement("div");
        goalsSection.id = "goalsGridSection";
        goalsSection.style.cssText =
          "margin-top: 30px; background: rgba(255,255,255,0.45); backdrop-filter: blur(14px); border-radius: 64px; padding: 20px 25px; border: 1px solid rgba(255,215,0,0.35);";
        goalsSection.innerHTML = `
          <div style="text-align: center;">
            <div style="font-size: 1.6rem; font-weight: 800; margin-bottom: 20px; background: rgba(255,245,200,0.8); display: inline-block; padding: 8px 32px; border-radius: 60px; color: #3e6b55;">
              <i class="fas fa-bullseye"></i> قائمة أهدافي 🎯
            </div>
            <p style="font-size:0.85rem; color:#5a7a65; margin-bottom:15px;">اضغط على أي هدف لتعيينه كهدف رئيسي</p>
          </div>
          <div id="goalsGrid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 20px;"></div>
        `;
        secondaryContainer.parentNode.insertBefore(
          goalsSection,
          secondaryContainer.nextSibling,
        );
        goalsGridContainer = document.getElementById("goalsGrid");
      }
    }

    if (!goalsGridContainer) return;

    if (galleryItems.length === 0) {
      goalsGridContainer.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 40px;">🎯 لا توجد أهداف حالياً. يمكن لوالديك إضافة أهداف جديدة!</div>`;
      return;
    }

    goalsGridContainer.innerHTML = "";

    galleryItems.forEach((goal) => {
      const isActive = activeGoal && activeGoal.id === goal.id;
      const percent = goal.progressPercentage || 0;

      const goalCard = document.createElement("div");
      goalCard.className = `goal-grid-card ${isActive ? "active-goal" : ""}`;
      goalCard.style.cssText = `
        background: rgba(255,255,255,0.7);
        backdrop-filter: blur(10px);
        border-radius: 24px;
        padding: 15px;
        text-align: center;
        cursor: pointer;
        transition: all 0.3s ease;
        border: ${isActive ? "3px solid #ff9800" : "1px solid rgba(255,215,0,0.5)"};
        box-shadow: ${isActive ? "0 8px 20px rgba(255,152,0,0.3)" : "0 4px 12px rgba(0,0,0,0.05)"};
      `;

      goalCard.innerHTML = `
        <img src="${goal.src}" alt="${goal.name}" style="width: 80px; height: 80px; object-fit: contain; margin-bottom: 10px;">
        <div style="font-weight: 800; font-size: 1rem; color: #1f543e;">${goal.name}</div>
        <div style="font-size: 0.8rem; color: #f39c12;">💰 ${goal.cost} ريال</div>
        <div style="margin-top: 8px;">
          <div style="background: #e0e7e6; border-radius: 20px; height: 8px; overflow: hidden;">
            <div style="width: ${percent}%; background: #ff9800; height: 100%; border-radius: 20px;"></div>
          </div>
          <div style="font-size: 0.7rem; color: #2c5a42; margin-top: 4px;">${Math.floor(percent)}%</div>
        </div>
        ${isActive ? '<div style="margin-top: 8px; color: #ff9800; font-size: 0.7rem;"><i class="fas fa-check-circle"></i> الهدف الحالي</div>' : ""}
      `;

      goalCard.addEventListener("click", (e) => {
        e.stopPropagation();
        setMainGoal(goal);
        renderGoalsGrid(); // إعادة عرض لتحديد الهدف النشط
        showToast(`🎯 تم تعيين "${goal.name}" كهدف رئيسي`, 1500);
      });

      goalsGridContainer.appendChild(goalCard);
    });
  }
  // ======================== Initialize App ========================
  async function init() {
    const spinner = document.getElementById("loadingSpinner");
    const mainContent = document.getElementById("mainContent");

    await Promise.all([
      fetchChildData(),
      fetchChildSavingsGoals(),
      fetchCompletedGoals(),
    ]);

    if (spinner) spinner.style.display = "none";
    if (mainContent) mainContent.style.display = "block";

    renderShop();
    renderAchievements();
    renderGoalsGrid(); // ✅ عرض شبكة الأهداف
    updateMoneyDisplay();

    if (galleryItems.length > 0) {
      setMainGoal(galleryItems[0]);
    } else {
      clearMainGoalDisplay();
    }

    console.log("✅ Goals page initialized with API!");
  }

  init();
})();
