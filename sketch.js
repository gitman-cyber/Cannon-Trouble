
let cannon;
let ammoGroup;
let enemiesGroup;
let floor;
let baseHealth = 100;
let shopButton;
let money = 0;
let cannonPower = 10;
let gravity = 0.5;
let spawnTimer = 0;

function setup() {
  createCanvas(800, 600);
  
  // Cannon sprite
  cannon = createSprite(100, height - 100, 60, 40);
  cannon.shapeColor = color(100, 100, 255);
  
  // Ammo group
  ammoGroup = new Group();
  
  // Enemy group
  enemiesGroup = new Group();
  
  // Floor
  floor = createSprite(width/2, height-10, width, 20);
  floor.shapeColor = color(50);
  
  // Shop button
  shopButton = createButton("Upgrades Shop");
  shopButton.position(650, 20);
  shopButton.mousePressed(openShop);
}

function draw() {
  background(200);
  
  // Spawn enemies every few frames
  spawnTimer++;
  if(spawnTimer > 90){
    spawnEnemy();
    spawnTimer = 0;
  }
  
  // Cannon aiming
  let angle = atan2(mouseY - cannon.position.y, mouseX - cannon.position.x);
  push();
  translate(cannon.position.x, cannon.position.y);
  rotate(angle);
  fill(150,0,0);
  rect(0, -10, 50, 20); // Cannon barrel
  pop();
  
  // Ammo physics
  for(let i = 0; i < ammoGroup.length; i++){
    let a = ammoGroup[i];
    a.velocity.y += gravity;
    fill(255, 215, 0);
    ellipse(a.position.x, a.position.y, 12, 12);
    // Small sparks
    for(let j = 0; j < 3; j++){
      ellipse(a.position.x + random(-3,3), a.position.y + random(-3,3), 3, 3);
    }
  }
  
  // Enemy movement toward base
  for(let i = 0; i < enemiesGroup.length; i++){
    let e = enemiesGroup[i];
    e.position.x -= e.speed;
    
    // Draw enemy
    fill(255,0,0);
    rect(e.position.x - e.size/2, e.position.y - e.size/2, e.size, e.size);
    
    // Enemy health bar
    fill(0,255,0);
    let barWidth = map(e.health,0,e.maxHealth,e.size,0);
    rect(e.position.x - e.size/2, e.position.y - e.size/2 - 10, barWidth, 5);
    
    // Check if enemy reached base
    if(e.position.x - e.size/2 <= 0){
      baseHealth -= e.maxHealth / 10; // bigger enemies damage more
      e.remove();
    }
  }
  
  // Ammo hits enemy
  ammoGroup.overlap(enemiesGroup, function(a,e){
    e.health -= cannonPower;
    a.remove();
    if(e.health <= 0){
      money += e.maxHealth; // reward scales with enemy strength
      e.remove();
    }
  });
  
  drawSprites();
  
  // Base health bar
  fill(255,0,0);
  rect(20,20, 200, 20);
  fill(0,255,0);
  let healthWidth = map(baseHealth,0,100,0,200);
  rect(20,20, healthWidth, 20);
  
  // Money display
  fill(0);
  textSize(20);
  text("Money: $" + money, 20, 70);
  
  // Floor collision
  for(let i = 0; i < ammoGroup.length; i++){
    if(ammoGroup[i].position.y >= floor.position.y - 10){
      ammoGroup[i].velocity.y = 0;
      ammoGroup[i].position.y = floor.position.y - 10;
    }
  }
  
  // Game over
  if(baseHealth <= 0){
    fill(0);
    textSize(50);
    textAlign(CENTER);
    text("GAME OVER", width/2, height/2);
    noLoop();
  }
}

// Fire cannonball
function mousePressed(){
  if(mouseX < cannon.position.x) return; // Only fire forward
  let angle = atan2(mouseY - cannon.position.y, mouseX - cannon.position.x);
  let ammo = createSprite(cannon.position.x + cos(angle)*50, cannon.position.y + sin(angle)*50, 12,12);
  ammo.velocity.x = cos(angle)*15;
  ammo.velocity.y = sin(angle)*15;
  ammoGroup.add(ammo);
}

// Spawn enemies
function spawnEnemy(){
  let size = random(30,80);
  let enemy = createSprite(width + size, height - 50, size, size);
  enemy.size = size;
  enemy.maxHealth = size * 2; // bigger = stronger
  enemy.health = enemy.maxHealth;
  enemy.speed = map(size, 30, 80, 2, 0.8); // bigger moves slower
  enemiesGroup.add(enemy);
}

// Upgrades shop
function openShop(){
  let newPower = prompt("Upgrade cannon power by 5 for $100? Current power: " + cannonPower);
  if(newPower && money >= 100){
    cannonPower += 5;
    money -= 100;
  }
}