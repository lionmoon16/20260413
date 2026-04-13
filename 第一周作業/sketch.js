let topPoints = [];
let bottomPoints = [];
const numPoints = 5;

// 遊戲狀態：'START' (等待進入起點), 'PLAYING' (遊戲中), 'GAMEOVER' (失敗), 'WIN' (勝利)
let gameState = 'START';
let shakeAmount = 0; // 震動強度
let particles = []; // 煙火粒子陣列
let distractions = []; // 干擾元素陣列
let playerHistory = []; // 玩家移動殘影紀錄

function setup() {
  createCanvas(600, 400);
  // 初始化 15 個干擾元素
  for (let i = 0; i < 15; i++) {
    distractions.push(new Distraction());
  }
  generateTrack();
}

function draw() {
  // 處理震動效果：如果 shakeAmount 大於 0，隨機平移畫布
  if (shakeAmount > 0) {
    push();
    translate(random(-shakeAmount, shakeAmount), random(-shakeAmount, shakeAmount));
    shakeAmount *= 0.9; // 震動衰減
    if (shakeAmount < 0.1) shakeAmount = 0;
  }

  background(30);

  // 繪製背景電視雜訊線條
  drawTVStatic();

  // 1. 繪製軌道與區域
  drawTrack();
  drawZones();

  // 繪製干擾元素 (放在玩家下方，增加視覺層次)
  for (let d of distractions) {
    d.update();
    d.show();
  }

  // 2. 根據狀態處理邏輯
  if (gameState === 'START') {
    drawMessage("Click Green Zone to Start", color(255));
  } 
  else if (gameState === 'PLAYING') {
    // 1. 繪製移動殘影效果
    for (let i = 0; i < playerHistory.length; i++) {
      let p = playerHistory[i];
      let alpha = map(i, 0, playerHistory.length, 10, 150); // 越舊的點越透明
      let size = map(i, 0, playerHistory.length, 3, 10);    // 越舊的點越小
      fill(0, 255, 255, alpha);
      noStroke();
      circle(p.x, p.y, size);
    }
    playerHistory.push({ x: mouseX, y: mouseY });
    if (playerHistory.length > 15) playerHistory.shift(); // 限制殘影長度為 15 幀

    // 繪製玩家
    fill(0, 255, 255);
    noStroke();
    circle(mouseX, mouseY, 10);
    
    checkCollision();
    checkWin();
  } 
  else if (gameState === 'GAMEOVER') {
    // 紅光特效：在畫面上蓋一層半透明紅光
    fill(255, 0, 0, 100);
    noStroke();
    rect(0, 0, width, height);
    drawMessage("GAME OVER! Click to Restart", color(255, 0, 0));
  } 
  else if (gameState === 'WIN') {
    // 1. 更新與繪製煙火粒子
    // 每一幀在隨機位置產生一些新粒子
    if (frameCount % 10 === 0) {
      let burstX = random(width);
      let burstY = random(height / 2);
      for (let i = 0; i < 20; i++) {
        particles.push(new Particle(burstX, burstY));
      }
    }

    // 勝利特效：綠色與金色的半透明遮罩
    fill(0, 200, 100, 180);
    noStroke();
    rect(0, 0, width, height);
    
    // 繪製中心大標題
    fill(255);
    stroke(0);
    strokeWeight(4);
    textSize(64);
    textAlign(CENTER, CENTER);
    text("LEVEL CLEAR!", width / 2, height / 2 - 20);
    
    // 繪製副標題
    noStroke();
    textSize(24);
    text("You've mastered the track!", width / 2, height / 2 + 50);
    drawMessage("Click anywhere to challenge again", color(255, 255, 0));

    // 處理粒子動畫
    for (let i = particles.length - 1; i >= 0; i--) {
      particles[i].update();
      particles[i].show();
      if (particles[i].isDead()) particles.splice(i, 1);
    }
  }

  // 如果有震動，對應 push() 結束
  if (shakeAmount > 0) pop();
}

function generateTrack() {
  topPoints = [];
  bottomPoints = [];
  let spacing = width / (numPoints - 1);
  
  for (let i = 0; i < numPoints; i++) {
    let x = i * spacing;
    let y = random(100, 300);
    topPoints.push(createVector(x, y));
    let offset = random(15, 40); // 稍微加寬一點點增加可玩性
    bottomPoints.push(createVector(x, y + offset));
  }
}

function drawTrack() {
  // 繪製軌道中間的半透明填充
  fill(100, 100, 250, 40);
  noStroke();
  beginShape();
  for (let p of topPoints) vertex(p.x, p.y);
  for (let i = bottomPoints.length - 1; i >= 0; i--) {
    vertex(bottomPoints[i].x, bottomPoints[i].y);
  }
  endShape(CLOSE);

  // --- 霓虹燈效果設定 ---
  // 利用 sin 產生一個在 0 到 1 之間循環的數值
  let pulse = (sin(frameCount * 0.15) + 1) / 2;
  
  push();
  // 設定發光顏色與強度
  drawingContext.shadowBlur = 10 + pulse * 15; // 發光範圍隨時間變動
  drawingContext.shadowColor = color(0, 255, 255); // 霓虹青色發光
  
  stroke(200, 255, 255); // 線條顏色
  strokeWeight(2 + pulse * 2); // 線條粗細也會微微閃爍
  noFill();
  
  beginShape();
  for (let p of topPoints) vertex(p.x, p.y);
  endShape();

  beginShape();
  for (let p of bottomPoints) vertex(p.x, p.y);
  endShape();
  pop();
}

function drawZones() {
  // 起點區域 (綠色)
  fill(0, 255, 0, 150);
  noStroke();
  rect(0, topPoints[0].y, 20, bottomPoints[0].y - topPoints[0].y);

  // 終點區域 (紅色/黃色相間感覺)
  fill(255, 215, 0, 150);
  rect(width - 20, topPoints[numPoints-1].y, 20, bottomPoints[numPoints-1].y - topPoints[numPoints-1].y);
}

function checkCollision() {
  let spacing = width / (numPoints - 1);
  let i = floor(mouseX / spacing);

  // 檢查玩家是否在軌道的水平區段內
  if (i >= 0 && i < numPoints - 1) {
    // 計算滑鼠在該線段區間中的比例 (0 到 1 之間)
    let pct = (mouseX - topPoints[i].x) / spacing;
    
    // 透過線性插值 lerp 計算該 X 位置精確的上下邊界 Y 座標
    let currentTopY = lerp(topPoints[i].y, topPoints[i+1].y, pct);
    let currentBottomY = lerp(bottomPoints[i].y, bottomPoints[i+1].y, pct);

    // 判定：如果滑鼠 Y 座標小於上邊界或大於下邊界，則視為「離開邊框之外」
    if (mouseY <= currentTopY || mouseY >= currentBottomY) {
      gameState = 'GAMEOVER';
      shakeAmount = 10; // 觸發碰撞瞬間設定震動強度
    }
  }
}

function checkWin() {
  // 如果滑鼠進入終點 X 範圍
  if (mouseX > width - 25) {
    gameState = 'WIN';
  }
}

function drawMessage(msg, textColor) {
  fill(textColor);
  textSize(24);
  textAlign(CENTER, CENTER);
  text(msg, width / 2, height - 30);
}

function mousePressed() {
  if (gameState === 'GAMEOVER' || gameState === 'WIN') {
    gameState = 'START';
    particles = []; // 清空粒子
    playerHistory = []; // 清空殘影
    generateTrack();
  } else if (gameState === 'START') {
    // 檢查點擊位置是否在起點區域內
    if (mouseX > 0 && mouseX < 25 && mouseY > topPoints[0].y && mouseY < bottomPoints[0].y) {
      gameState = 'PLAYING';
      playerHistory = []; // 開始時重置殘影
    }
  }
}

// 煙火粒子類別
class Particle {
  constructor(x, y) {
    this.pos = createVector(x, y);
    this.vel = p5.Vector.random2D().mult(random(2, 6)); // 隨機噴發方向
    this.acc = createVector(0, 0.15); // 重力
    this.lifespan = 255; // 透明度
    this.color = color(random(200, 255), random(200, 255), random(100, 255)); // 亮色系
  }

  update() {
    this.vel.add(this.acc);
    this.pos.add(this.vel);
    this.lifespan -= 4; // 逐漸消失
  }

  show() {
    noStroke();
    fill(red(this.color), green(this.color), blue(this.color), this.lifespan);
    ellipse(this.pos.x, this.pos.y, random(2, 5));
  }

  isDead() {
    return this.lifespan < 0;
  }
}

// --- 新增：視覺干擾元素類別 ---
class Distraction {
  constructor() {
    this.reset();
  }

  reset() {
    this.pos = createVector(random(width), random(height));
    this.vel = createVector(random(-0.5, 0.5), random(-0.5, 0.5));
    this.size = random(2, 8);
    this.alpha = random(50, 150); // 半透明
  }

  update() {
    this.pos.add(this.vel);
    // 邊界檢查：超出畫面就從另一邊回來
    if (this.pos.x < 0) this.pos.x = width;
    if (this.pos.x > width) this.pos.x = 0;
    if (this.pos.y < 0) this.pos.y = height;
    if (this.pos.y > height) this.pos.y = 0;
  }

  show() {
    noStroke();
    // 使用淡藍色或白色的虛擬「塵埃」或「靜電」效果
    fill(200, 255, 255, this.alpha);
    circle(this.pos.x, this.pos.y, this.size);
  }
}

/**
 * 繪製隨機閃爍的電視雜訊線條
 */
function drawTVStatic() {
  let isGameOver = (gameState === 'GAMEOVER');
  
  // 失敗時增加循環次數，讓雜訊更密集
  let loops = isGameOver ? 8 : 1; 
  
  for (let i = 0; i < loops; i++) {
    // 1. 細微水平雜訊
    let threshold = isGameOver ? 0.2 : 0.7; // 失敗時出現機率大幅提高
    if (random() > threshold) {
      let alpha = isGameOver ? random(40, 100) : random(5, 20); // 失敗時更亮
      stroke(255, alpha);
      strokeWeight(random(0.5, isGameOver ? 3 : 2));
      let y = random(height);
      line(0, y, width, y);
    }

    // 2. 粗的橫向干擾條 (Glitch)
    let glitchThreshold = isGameOver ? 0.8 : 0.97;
    if (random() > glitchThreshold) {
      let alpha = isGameOver ? random(80, 180) : random(20, 40);
      stroke(255, alpha);
      strokeWeight(random(5, isGameOver ? 40 : 15));
      let y = random(height);
      line(0, y, width, y);
    }
  }

  // 3. 失敗時額外加入雪花雜訊 (點狀)
  if (isGameOver) {
    for (let i = 0; i < 200; i++) {
      stroke(255, random(100, 200));
      strokeWeight(1.5);
      point(random(width), random(height));
    }
  }
}
