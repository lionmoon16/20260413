let gridSize = 40;
let targetCol, targetRow;
let targetColor;
let isGameOver = false;
let restartBtn;
let startTime;
let timeLimit = 30; // 遊戲限制時間（秒）
let isTimeUp = false;
let finalRemaining; // 記錄結束時的剩餘時間
let confettis = []; // 存放紙屑粒子的陣列
let cols, rows;

function setup() {
  // 建立全螢幕畫布
  createCanvas(windowWidth, windowHeight);
  
  // 建立重新開始按鈕
  restartBtn = createButton('✨ 再玩一次 ✨');
  // 設定按鈕位置在畫面中央下方
  restartBtn.position(width / 2 - restartBtn.width / 2, height / 2 + 60);
  restartBtn.mousePressed(resetGame);
  // 加入可愛的按鈕樣式
  restartBtn.style('background-color', '#FFB6C1');
  restartBtn.style('color', 'white');
  restartBtn.style('border', 'none');
  restartBtn.style('padding', '10px 20px');
  restartBtn.style('border-radius', '20px');
  restartBtn.style('font-weight', 'bold');
  restartBtn.style('cursor', 'pointer');
  restartBtn.hide(); // 初始隱藏

  // 初始化遊戲目標
  resetGame();
  
  // 設定目標方框的顏色（粉嫩粉紅）
  targetColor = color(255, 182, 193);
  
  noStroke();
}

function draw() {
  background('#FFF9FB'); // 輕柔的粉白背景
  
  // 計算剩餘時間（如果遊戲結束則固定在結束那一刻）
  let elapsed = (isGameOver || isTimeUp) ? (timeLimit - finalRemaining) : (millis() - startTime) / 1000;
  let remaining = (isGameOver || isTimeUp) ? finalRemaining : max(0, ceil(timeLimit - elapsed));
  
  if (remaining <= 0 && !isGameOver) {
    isTimeUp = true;
    finalRemaining = 0;
  }

  if (isGameOver || isTimeUp) {
    // 1. 結束後的背景網格閃爍效果
    push();
    // 設定發光強度
    drawingContext.shadowBlur = 15;
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        if (random() > 0.97) { // 降低閃爍頻率，更有呼吸感
          let neonColors = ['#FFC0CB', '#B0E0E6', '#98FB98', '#FFFACD', '#E6E6FA'];
          let selectedColor = random(neonColors);
          drawingContext.shadowColor = selectedColor;
          fill(selectedColor);
          noStroke();
          // 繪製可愛的小圓點閃爍
          ellipse(i * gridSize + gridSize / 2, j * gridSize + gridSize / 2, gridSize * 0.4);
        }
      }
    }
    pop();

    // 繪製半透明遮罩背景
    noStroke();
    if (isGameOver) {
      fill(176, 224, 230, 150); // 成功：輕柔粉藍遮罩
    } else {
      fill(255, 192, 203, 150); // 失敗：輕柔粉紅遮罩
    }
    rect(0, 0, width, height);

    // 更新並繪製紙屑 (僅在成功時顯示)
    if (isGameOver) {
      for (let c of confettis) {
        c.update();
        c.display();
      }
    }

    // 繪製目標方塊與動態縮放效果
    let pulse = sin(frameCount * 0.1) * 10; // 讓目標縮放
    fill(255, 255, 255, 200);
    rect(targetCol * gridSize - 2, targetRow * gridSize - 2, gridSize + 4, gridSize + 4, 10); // 圓角外框
    fill(targetColor);
    noStroke();
    rect(targetCol * gridSize - pulse/2, targetRow * gridSize - pulse/2, gridSize + pulse, gridSize + pulse, 10);
    // 在目標上面放一個可愛 Emoji
    textAlign(CENTER, CENTER);
    textSize(gridSize * 0.8);
    text(isGameOver ? "🐱" : "👻", targetCol * gridSize + gridSize / 2, targetRow * gridSize + gridSize / 2);

    // 繪製結束訊息
    drawingContext.shadowBlur = 20;
    drawingContext.shadowColor = 'black';
    fill(255);
    textAlign(CENTER, CENTER);
    
    textSize(60);
    let msg = isGameOver ? "🎉 挑戰成功！" : "⏰ 時間到！";
    text(msg, width / 2, height / 2 - 40);
    
    drawingContext.shadowBlur = 0;
    textSize(24);
    if (isGameOver) {
      text("好厲害！花了 " + floor(timeLimit - remaining) + " 秒就找到了！", width / 2, height / 2 + 20);
    } else {
      text("沒關係，小貓咪下次會等你喔！", width / 2, height / 2 + 20);
    }

    restartBtn.show(); 
    return;
  }
  
  // 1. 繪製背景網格 (可愛點點網格)
  fill('#FFE4E1');
  noStroke();
  for (let i = 0; i <= cols; i++) {
    for (let j = 0; j <= rows; j++) {
      ellipse(i * gridSize, j * gridSize, 3, 3);
    }
  }

  // 2. 顯示倒數計時器
  let timerColor = (remaining <= 5 && frameCount % 30 < 15) ? color(255, 105, 180, 0) : (remaining <= 5 ? color(255, 105, 180) : color('#BDB2FF'));
  fill(timerColor);
  noStroke();
  textSize(24);
  textAlign(RIGHT, TOP);
  text("剩餘時間: " + remaining + "s", width - 20, 20);

  // 3. 雷達邏輯 (優化：直接計算滑鼠所在的網格)
  let mCol = floor(mouseX / gridSize);
  let mRow = floor(mouseY / gridSize);

  if (mCol >= 0 && mCol < cols && mRow >= 0 && mRow < rows) {
    let d = dist(mCol, mRow, targetCol, targetRow);

    if (d === 0) {
      isGameOver = true;
      finalRemaining = remaining;
      for (let k = 0; k < 150; k++) confettis.push(new Confetti(mouseX, mouseY));
    }

    let maxDist = 15;
    let circleSize = map(d, 0, maxDist, gridSize * 0.9, 5, true);
    let lerpAmount = map(d, 0, maxDist, 1, 0, true);
    let finalColor = lerpColor(color('#E2E2E2'), color('#FF69B4'), lerpAmount);

    push();
    // 1. 繪製網格高亮發光 (底層)
    noStroke();
    let glowAlpha = map(d, 0, maxDist, 80, 20, true); // 越接近目標，背景越亮
    fill(red(finalColor), green(finalColor), blue(finalColor), glowAlpha);
    rect(mCol * gridSize, mRow * gridSize, gridSize, gridSize);

    // 2. 繪製雷達圓點與陰影光暈
    drawingContext.shadowBlur = 15; // 設定發光半徑
    drawingContext.shadowColor = finalColor; // 發光顏色與圓點一致
    fill(finalColor);
    ellipse(mCol * gridSize + gridSize / 2, mRow * gridSize + gridSize / 2, circleSize);
    pop();
  }
}

// 當視窗大小改變時，重新調整畫布大小
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  cols = ceil(width / gridSize);
  rows = ceil(height / gridSize);
  // 重新定位按鈕
  restartBtn.position(width / 2 - restartBtn.width / 2, height / 2 + 60);
  // 如果遊戲尚未結束，隨機設定新目標以防超出範圍
  if (!isGameOver) resetGame();
}

function resetGame() {
  cols = ceil(width / gridSize);
  rows = ceil(height / gridSize);
  targetCol = floor(random(cols));
  targetRow = floor(random(rows));
  isGameOver = false;
  isTimeUp = false;
  startTime = millis();
  confettis = []; // 清空紙屑
  restartBtn.hide();
}

// 紙屑粒子類別
class Confetti {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.size = random(8, 15);
    this.color = color(random(200, 255), random(150, 255), random(150, 255));
    this.vx = random(-10, 10);
    this.vy = random(-20, -5); // 向上噴發
    this.gravity = 0.5;
    this.angle = random(TWO_PI);
    this.spin = random(-0.2, 0.2);
  }

  update() {
    this.vy += this.gravity;
    this.x += this.vx;
    this.y += this.vy;
    this.angle += this.spin;
  }

  display() {
    push();
    translate(this.x, this.y);
    rotate(this.angle);
    fill(this.color);
    noStroke();
    ellipse(0, 0, this.size, this.size); // 可愛版紙屑改為圓形(泡泡)
    pop();
  }
}
