// 初始化變數
const canvas = document.getElementById('wheelCanvas');
const ctx = canvas.getContext('2d');
const itemInput = document.getElementById('itemInput');
const addBtn = document.getElementById('addBtn');
const itemList = document.getElementById('itemList');
const spinBtn = document.getElementById('spinBtn');
const clearAllBtn = document.getElementById('clearAllBtn');

// 定義儲存資料的 Key 名稱 (LocalStorage 用)
const STORAGE_KEY = 'HST_LuckyWheel_Items';

// 初始化項目清單：優先從 localStorage 載入，若無資料則使用預設值
let items = loadItemsFromStorage() || ["梁社漢", "福勝亭", "麥當勞", "二師兄", "伍角便當", "御品豐", "木木牛肉麵", "大寶煮", "漢堡王", "摩斯漢堡", "阿粥", "福美阿姨", "大胖魷魚羹", "八方雲集", "第二順位便當", "市場自助餐", "麵疙瘩", "新豐鵝肉"];
let colors = []; // 儲存項目顏色

let currentAngle = 0; // 當前轉盤旋轉角度
let isSpinning = false; // 是否正在旋轉中

// 初始化函數
function init() {
    updateColors();
    drawWheel();
    updateItemList();
}

// --- localStorage 保存相關函數 ---

// 從 localStorage 載入項目
function loadItemsFromStorage() {
    try {
        const storedItems = localStorage.getItem(STORAGE_KEY);
        // 將 JSON 字串轉換回陣列，若無資料則回傳 null
        return storedItems ? JSON.parse(storedItems) : null;
    } catch (e) {
        console.error("無法從 localStorage 載入資料:", e);
        return null; // 發生錯誤時回傳 null，使用預設值
    }
}

// 將項目儲存到 localStorage
function saveItemsToStorage() {
    try {
        // 將陣列轉換成 JSON 字串儲存
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
        console.error("無法儲存資料到 localStorage:", e);
        alert("儲存失敗，可能是瀏覽器隱私設定限制。");
    }
}

// --- 轉盤核心繪圖與邏輯 ---

// 繪製轉盤
function drawWheel() {
    const numItems = items.length;
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = canvas.width / 2 - 10; // 留一點邊距

    // 清空畫布
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (numItems === 0) {
        // 沒有項目時顯示提示
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.fillStyle = "#7f8c8d";
        ctx.font = "16px Microsoft JhengHei";
        ctx.textAlign = "center";
        ctx.fillText("請先新增項目", 0, 0);
        ctx.restore();
        return;
    }

    const arcSize = (2 * Math.PI) / numItems; // 每個項目的角度

    // 儲存當前狀態，準備旋轉畫布
    ctx.save();
    ctx.translate(centerX, centerY); // 將畫布原點移到中心
    ctx.rotate(currentAngle); // 旋轉畫布

    for (let i = 0; i < numItems; i++) {
        // 繪製扇形
        ctx.beginPath();
        ctx.fillStyle = colors[i];
        ctx.moveTo(0, 0); // 回到畫布中心
        // 繪製圓弧 (起始角度, 結束角度)
        ctx.arc(0, 0, radius, i * arcSize, (i + 1) * arcSize);
        ctx.closePath();
        ctx.fill();

        // 繪製文字
        ctx.save();
        ctx.fillStyle = "#fff"; // 文字顏色
        ctx.font = "bold 16px Microsoft JhengHei"; // 字體稍微縮小一點
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";

        // 將畫布旋轉到該扇形的中心角度
        ctx.rotate((i + 0.5) * arcSize);
        
        // 處理文字過長切斷或縮小 (簡單實作：超過6個字加三個點)
        let text = items[i];
        if (text.length > 8) {
            text = text.substring(0, 7) + '..';
        }

        // 將文字移動到靠近圓邊的位置
        ctx.fillText(text, radius - 20, 0);
        ctx.restore();
    }

    // 恢復畫布狀態
    ctx.restore();
}

// 新增項目函數
function addItem() {
    if (isSpinning) return; // 旋轉中不可新增

    const text = itemInput.value.trim();
    if (!text) return alert("請輸入項目名稱！");
    if (items.includes(text)) return alert("項目名稱重複！");
    if (items.length >= 30) return alert("項目太多了（上限30個），請先刪除一些！");

    items.push(text);
    itemInput.value = ''; // 清空輸入框
    
    // 【關鍵】新增項目後立即儲存
    saveItemsToStorage(); 
    
    updateColors();
    drawWheel();
    updateItemList();
}

// 刪除項目函數 (透過 HTML 上的 onclick 呼叫)
function deleteItem(index) {
    if (isSpinning) return; // 旋轉中不可刪除

    items.splice(index, 1);
    
    // 【關鍵】刪除項目後立即儲存
    saveItemsToStorage();
    
    updateColors();
    drawWheel();
    updateItemList();
}

// 清空所有項目
function clearAllItems() {
    if (isSpinning) return;
    if (items.length === 0) return;
    if (!confirm("確定要清空所有項目嗎？這將無法復原。")) return;

    items = [];
    saveItemsToStorage(); // 儲存空陣列
    
    updateColors();
    drawWheel();
    updateItemList();
}

// 更新項目清單 UI
function updateItemList() {
    itemList.innerHTML = '';
    items.forEach((item, index) => {
        const li = document.createElement('li');
        li.innerHTML = `
            <span>${item}</span>
            <button class="delete-btn" title="刪除" onclick="deleteItem(${index})">×</button>
        `;
        itemList.appendChild(li);
    });
}

// 更新顏色陣列 (根據項目數量生成顏色)
function updateColors() {
    colors = [];
    const numItems = items.length;
    for (let i = 0; i < numItems; i++) {
        // 使用 HSL 顏色空間來動態生成不同的飽和度/亮度
        const hue = (i * (360 / numItems)) % 360;
        // 調整亮度讓文字更清晰
        colors.push(`hsl(${hue}, 70%, 55%)`);
    }
}

// 旋轉轉盤邏輯
function spin() {
    if (isSpinning || items.length < 2) {
        if (items.length < 2) alert("轉盤至少需要 2 個項目才能旋轉！");
        return;
    }

    isSpinning = true;
    spinBtn.disabled = true; // 禁用按鈕
    addBtn.disabled = true; // 禁用新增
    clearAllBtn.disabled = true; // 禁用清空

    const numItems = items.length;
    const arcSize = (2 * Math.PI) / numItems;

    // 隨機決定旋轉圈數 (至少 5 圈) 和最終停止的扇形索引
    const stopIdx = Math.floor(Math.random() * numItems);
    
    // 隨機角度：總圈數角度 + 停止扇形隨機位置
    const spinAngle = (2 * Math.PI * (5 + Math.random() * 5)) + (stopIdx * arcSize);

    let startAngle = currentAngle;
    let startTime = null;
    const duration = 5000; // 旋轉持續時間 (毫秒)

    // 動畫函數 (Ease Out 效果)
    function animateSpin(timestamp) {
        if (!startTime) startTime = timestamp;
        const elapsed = timestamp - startTime;
        const progress = Math.min(elapsed / duration, 1); // 進度 (0 到 1)

        // Ease-out-cubic 緩動函數，讓轉盤越來越慢
        const easeOut = 1 - Math.pow(1 - progress, 3);
        currentAngle = startAngle + easeOut * spinAngle;

        drawWheel();

        if (progress < 1) {
            requestAnimationFrame(animateSpin);
        } else {
            // 動畫結束
            isSpinning = false;
            spinBtn.disabled = false;
            addBtn.disabled = false;
            clearAllBtn.disabled = false;

            // 計算中獎項目
            // 指標在最上方 (-PI/2 角度)，我們需要找到當前轉盤角度相對於 -PI/2 的位置
            const realAngle = (currentAngle % (2 * Math.PI));
            const stopRadians = (Math.PI * 1.5 - realAngle) % (2 * Math.PI);
            // 處理負角並計算索引
            const finalStopIdx = Math.floor((stopRadians + 2 * Math.PI) % (2 * Math.PI) / arcSize);

            // 延遲一點顯示彈窗，讓視覺上轉盤完全停止
            setTimeout(() => {
                alert("🎉 今天的晚餐是…（小拓表示：這是最後的答案了嗎？？？）：\n\n【 " + items[finalStopIdx] + " 】");
            }, 100);
        }
    }

    requestAnimationFrame(animateSpin);
}

// 事件監聽器
addBtn.addEventListener('click', addItem);
// 支援 Enter 鍵新增
itemInput.addEventListener('keypress', function (e) {
    if (e.key === 'Enter') addItem();
});
spinBtn.addEventListener('click', spin);
clearAllBtn.addEventListener('click', clearAllItems);

// 初始化執行
init();