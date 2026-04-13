let seagrasses = [];
let bubbles = [];
let fishes = [];
let planktons = [];

function setup() {
  createCanvas(windowWidth, windowHeight);
  
  // 初始化海草 (Class & 陣列)
  for (let i = 0; i < 20; i++) {
    seagrasses.push(new Seagrass(random(width), height + 10));
  }

  // 初始化代表周次的氣泡 (Iframe 觸發點)
  let weeks = [

    { label: "第一週作品", url: "第一周作業/index.html" },
    { label: "第二週作品", url: "第二周作業/index.html" },
    { label: "第三週作品", url: "第三周作業/index.html" }
  ];

  for (let i = 0; i < weeks.length; i++) {
    bubbles.push(new Bubble(random(width * 0.2, width * 0.8), random(height * 0.3, height * 0.7), weeks[i]));
  }

  // 初始化魚群
  for (let i = 0; i < 5; i++) {
    fishes.push({
      x: random(width),
      y: random(height * 0.1, height * 0.7),
      speed: random(1, 3),
      size: random(30, 60),
      color: color(random(100, 200), random(200, 255), 255, 180)
    });
  }

  // 初始化背景浮游生物增加層次感
  for (let i = 0; i < 50; i++) {
    planktons.push({ x: random(width), y: random(height), s: random(1, 4), o: random(TWO_PI) });
  }
}

function draw() {
  // 深海漸層背景
  background(0, 18, 32);
  noStroke();
  for (let i = 0; i < 10; i++) {
    fill(0, 40, 80, 40 - i * 4);
    rect(0, (i * height) / 10, width, height / 10);
  }

  // 繪製微小的浮游生物
  fill(255, 100);
  for (let p of planktons) {
    p.y -= 0.2;
    if (p.y < 0) p.y = height;
    circle(p.x + sin(frameCount * 0.01 + p.o) * 5, p.y, p.s);
  }

  // 繪製海草
  for (let s of seagrasses) {
    s.display();
  }

  // 繪製魚群 (使用 Vertex)
  for (let f of fishes) {
    f.x += f.speed;
    if (f.x > width + 100) f.x = -100;
    drawFish(f);
  }

  // 繪製氣泡
  for (let b of bubbles) {
    b.float();
    b.display();
  }
}

// 使用 Vertex 勾勒魚的形狀
function drawFish(f) {
  push();
  translate(f.x, f.y);
  fill(f.color);
  beginShape();
  vertex(f.size * 0.5, 0); // 魚頭
  bezierVertex(f.size * 0.2, -f.size * 0.3, -f.size * 0.4, -f.size * 0.3, -f.size * 0.5, 0); // 背部
  vertex(-f.size * 0.8, -f.size * 0.35); // 尾鰭上
  vertex(-f.size * 0.6, 0);              // 尾鰭中
  vertex(-f.size * 0.8, f.size * 0.35);  // 尾鰭下
  vertex(-f.size * 0.5, 0);              // 尾鰭根
  bezierVertex(-f.size * 0.4, f.size * 0.3, f.size * 0.2, f.size * 0.3, f.size * 0.5, 0); // 腹部
  endShape(CLOSE);
  // 魚眼
  fill(255, 200);
  circle(-f.size/4, -f.size/10, f.size/10);
  pop();
}

// 海草類別 (Class & 陣列控制)
class Seagrass {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.segments = 12;
    this.len = random(150, 300);
    this.offset = random(1000);
    this.baseColor = color(22, 160, 133, 150);
  }

  display() {
    stroke(this.baseColor);
    strokeWeight(4);
    noFill();
    beginShape();
    vertex(this.x, this.y);
    for (let i = 1; i <= this.segments; i++) {
      let segmentY = this.y - (this.len / this.segments) * i;
      let segmentX = this.x + sin(i * 0.2 + frameCount * 0.02 + this.offset) * (i * 3);
      vertex(segmentX, segmentY);
    }
    endShape();
  }
}

// 氣泡按鈕類別
class Bubble {
  constructor(x, y, info) {
    this.x = x;
    this.y = y;
    this.r = 40;
    this.r = 50;
    this.info = info;
  }

  float() {
    this.y += sin(frameCount * 0.05 + this.x) * 0.5;
    this.y += sin(frameCount * 0.03 + this.x) * 0.8;
  }

  display() {
    stroke(255, 150);
    push();
    stroke(255, 180);
    strokeWeight(2);
    fill(255, 50);
    fill(255, 30);
    circle(this.x, this.y, this.r * 2);
    fill(255);
    // 氣泡高光點：增加透明感與立體感
    noStroke();
    fill(255, 150);
    circle(this.x - this.r * 0.4, this.y - this.r * 0.4, this.r * 0.3);
    fill(255, 230);
    textAlign(CENTER, CENTER);
    textSize(14);
    textSize(16);
    textStyle(BOLD);
    text(this.info.label, this.x, this.y);
    pop();
  }

  clicked(mx, my) {
    let d = dist(mx, my, this.x, this.y);
    if (d < this.r) {
      openWork(this.info.url);
    }
  }
}

// 點擊偵測
function mousePressed() {
  for (let b of bubbles) {
    b.clicked(mouseX, mouseY);
  }
}

// 視窗控制函數
function openWork(url) {
  document.getElementById('work-frame').src = url;
  document.getElementById('portfolio-overlay').style.display = 'flex';
}

function closeWork() {
  document.getElementById('portfolio-overlay').style.display = 'none';
  document.getElementById('work-frame').src = "";
}

function windowResized() { resizeCanvas(windowWidth, windowHeight); }