// --- CONFIGURAÇÕES GERAIS ---
let nomeAluno = "";
let inputNome, btnComecar;
let estado = "INICIO"; 
let faseAtual = 0;
let vidas = 3;

// Variáveis de Tempo e Ranking
let tempoInicio = 0;
let tempoJogo = 0;
let tempoFinalFormatado = "";
let ranking = []; // Armazena os melhores tempos

let decoracoes = [];
let botoes = []; 
let passo = 0; 
let timerErro = 0;
let fases = []; 

function setup() {
  createCanvas(800, 650);
  textAlign(CENTER, CENTER);
  textFont('Verdana');
  
  carregarRanking(); // Carrega o ranking salvo no navegador

  // Fundo animado
  for(let i=0; i<25; i++) {
    decoracoes.push({
      x: random(width), y: random(height),
      velY: random(-0.5, -1.5), velRot: random(-0.05, 0.05), rot: random(TWO_PI),
      simbolo: random(['+', '-', 'x', '÷', '=', '½', '¾']),
      tam: random(20, 50), cor: color(random(100, 200), random(100, 200), random(200, 255), 120)
    });
  }
  
  inputNome = createInput("");
  inputNome.position(width / 2 - 100, height / 2 + 20);
  inputNome.size(200, 30);
  inputNome.style('font-size', '18px');
  inputNome.style('text-align', 'center');
  inputNome.style('border-radius', '15px');
  
  btnComecar = createButton("COMEÇAR A AVENTURA!");
  btnComecar.position(width / 2 - 100, height / 2 + 70);
  btnComecar.mousePressed(iniciarJogo);
  btnComecar.style('background', '#FF4081');
  btnComecar.style('color', 'white');
  btnComecar.style('border', 'none');
  btnComecar.style('border-radius', '20px');
  btnComecar.style('padding', '12px 20px');
  btnComecar.style('cursor', 'pointer');
}

// --- SISTEMA DE RANKING LOCAL ---
function carregarRanking() {
  let salvo = localStorage.getItem('rankingMestresEquacoes');
  if (salvo) ranking = JSON.parse(salvo);
}

function salvarRanking(nome, tempoSegundos, tempoStr) {
  ranking.push({ nome: nome, tempo: tempoSegundos, formatado: tempoStr });
  ranking.sort((a, b) => a.tempo - b.tempo); // Ordena do menor pro maior tempo
  ranking = ranking.slice(0, 5); // Mantém apenas o TOP 5
  localStorage.setItem('rankingMestresEquacoes', JSON.stringify(ranking));
}

// --- GERADOR DINÂMICO DE FASES ---
function gerarFasesAleatorias() {
  let novasFases = [];
  let a, b, c, d, ans, resNum;

  // NÍVEL 1: 5 fases fáceis
  for (let i = 0; i < 5; i++) {
    do {
      a = floor(random(3, 7)); c = floor(random(1, a)); ans = floor(random(2, 7)); 
      b = floor(random(-10, 11)); resNum = (a - c) * ans; d = resNum + b;
    } while (b === 0 || d === 0);

    let strC = c === 1 ? "x" : c + "x";
    novasFases.push({
      ax: a + "x", b: b, cx: strC, d: d, cxInv: c === 1 ? "- x" : "- " + c + "x", cxErr: c === 1 ? "+ x" : "+ " + c + "x", resX: (a - c) === 1 ? "x" : (a - c) + "x", resNum: resNum, ans: ans, pergFinal: "Divida " + resNum + " por " + (a - c) + ".\nQual é o valor final de X?"
    });
  }

  // NÍVEL 2: 5 fases médias
  for (let i = 0; i < 5; i++) {
    do {
      a = floor(random(6, 12)); c = floor(random(2, a - 1)); ans = floor(random(-5, 8)); 
      if (ans === 0) ans = 4;
      b = floor(random(-15, 16)); resNum = (a - c) * ans; d = resNum + b;
    } while (b === 0 || d === 0);

    novasFases.push({
      ax: a + "x", b: b, cx: c + "x", d: d, cxInv: "- " + c + "x", cxErr: "+ " + c + "x", resX: (a - c) + "x", resNum: resNum, ans: ans, pergFinal: "Divida " + resNum + " por " + (a - c) + ".\nQual é o valor final de X?"
    });
  }

  // NÍVEL 3: 5 fases de Frações
  let y1, b1, d1, y2, b2, d2, y3, b3, d3, y4, b4, d4, y5, b5, d5;
  do { y1 = floor(random(1, 6)); b1 = floor(random(-5, 6)); d1 = y1 + b1; } while (b1 === 0 || d1 === 0);
  novasFases.push({ ax: "x/2", b: b1, cx: "x/4", d: d1, cxInv: "- x/4", cxErr: "+ x/4", resX: "x/4", resNum: y1, ans: y1 * 4, pergFinal: "Temos x/4 = " + y1 + ". Para achar o X,\nmultiplique " + y1 + " por 4!" });

  do { y2 = floor(random(2, 7)); b2 = floor(random(-8, 9)); d2 = y2 + b2; } while (b2 === 0 || d2 === 0);
  novasFases.push({ ax: "2x/3", b: b2, cx: "x/3", d: d2, cxInv: "- x/3", cxErr: "+ x/3", resX: "x/3", resNum: y2, ans: y2 * 3, pergFinal: "Temos x/3 = " + y2 + ". Para achar o X,\nmultiplique " + y2 + " por 3!" });

  do { y3 = floor(random(3, 9)); b3 = floor(random(-10, 11)); d3 = y3 + b3; } while (b3 === 0 || d3 === 0);
  novasFases.push({ ax: "3x/2", b: b3, cx: "x/2", d: d3, cxInv: "- x/2", cxErr: "+ x/2", resX: "2x/2", resNum: y3, ans: y3, pergFinal: "2x/2 é o mesmo que 1x. Então,\nse 1x = " + y3 + ", qual o valor de X?" });

  do { y4 = floor(random(1, 5)); b4 = floor(random(-6, 7)); d4 = (2*y4) + b4; } while (b4 === 0 || d4 === 0);
  novasFases.push({ ax: "4x/5", b: b4, cx: "2x/5", d: d4, cxInv: "- 2x/5", cxErr: "+ 2x/5", resX: "2x/5", resNum: 2*y4, ans: y4 * 5, pergFinal: "Temos 2x/5 = " + (2*y4) + ". Multiplique " + (2*y4) + " por 5\ne depois divida por 2!" });

  do { y5 = floor(random(2, 6)); b5 = floor(random(-8, 9)); d5 = y5 + b5; } while (b5 === 0 || d5 === 0);
  novasFases.push({ ax: "3x/4", b: b5, cx: "x/2", d: d5, cxInv: "- x/2", cxErr: "+ x/2", resX: "x/4", resNum: y5, ans: y5 * 4, pergFinal: "MMC: 3x/4 - 2x/4 = x/4. Temos x/4 = " + y5 + ".\nQual o valor final de X?" });

  return novasFases;
}

// --- CICLO DO JOGO ---
function draw() {
  desenharFundoAnimado();
  botoes = []; 

  if (estado === "INICIO") telaInicial();
  else if (estado === "JOGANDO") {
    tempoJogo = floor((millis() - tempoInicio) / 1000);
    desenharHUD();
    desenharFolhaCaderno(); 
    desenharEquacoes();
    desenharPainelAcao();
  } 
  else if (estado === "GAME_OVER") telaGameOver();
  else if (estado === "VITORIA") telaVitoria();
}

function desenharFundoAnimado() {
  background("#E3F2FD"); 
  for(let d of decoracoes) {
    push(); translate(d.x, d.y); rotate(d.rot);
    fill(d.cor); noStroke(); textSize(d.tam); textStyle(BOLD); text(d.simbolo, 0, 0); pop();
    d.y += d.velY; d.rot += d.velRot;
    if(d.y < -50) d.y = height + 50; 
  }
}

function desenharFolhaCaderno() {
  rectMode(CENTER); fill(255, 255, 255, 240); stroke("#90CAF9"); strokeWeight(3);
  rect(width/2, 230, 600, 320, 20); 
  stroke(200, 200, 255, 150); strokeWeight(2);
  for(let y = 135; y < 380; y += 40) line(width/2 - 280, y, width/2 + 280, y);
}

function telaInicial() {
  fill(255); noStroke(); rectMode(CENTER); rect(width/2, height/2 - 50, 500, 180, 20);
  fill("#1565C0"); textSize(45); textStyle(BOLD); text("Mestre das Equações 🧩", width / 2, height / 2 - 80);
  textStyle(NORMAL); fill(80); textSize(18);
  text("Digite seu nome para resolver os 15 desafios:", width / 2, height / 2 - 20);
}

function iniciarJogo() {
  if (inputNome.value() !== "") {
    nomeAluno = inputNome.value();
    inputNome.hide(); btnComecar.hide();
    vidas = 3; faseAtual = 0; passo = 0; fases = gerarFasesAleatorias(); 
    tempoInicio = millis(); tempoJogo = 0; estado = "JOGANDO";
  }
}

function desenharHUD() {
  fill(255, 255, 255, 220); noStroke(); rectMode(CORNER); rect(0, 0, width, 50); rectMode(CENTER);
  
  fill(50); textSize(20); textStyle(BOLD); textAlign(LEFT); text("✏️ " + nomeAluno, 20, 25);
  textAlign(CENTER);
  if (faseAtual >= 10) fill("#9C27B0"); else fill(50);
  text("Fase: " + (faseAtual + 1) + " / 15", width / 2 - 40, 25);
  
  fill("#1565C0"); let m = floor(tempoJogo / 60); let s = tempoJogo % 60;
  text("⏳ " + nf(m, 2) + ":" + nf(s, 2), width / 2 + 80, 25);
  
  textAlign(RIGHT); fill("#D32F2F"); text("Vidas: " + "❤️".repeat(vidas), width - 20, 25);
  textAlign(CENTER); textStyle(NORMAL);
}

function desenharEquacoes() {
  let f = fases[faseAtual];
  if (passo >= 0) {
    desenharBloco(f.ax, 200, 110, false); desenharBloco(fmt(f.b), 295, 110, false); desenharIgual(375, 110);
    desenharBloco(f.cx, 455, 110, passo === 0); desenharBloco(fmt(f.d), 550, 110, false);
  }
  if (passo >= 1) {
    desenharBloco(f.ax, 150, 190, false); desenharBloco(f.cxInv, 245, 190, false);
    desenharBloco(fmt(f.b), 340, 190, passo === 1); desenharIgual(420, 190); desenharBloco(fmtAlone(f.d), 500, 190, false);
  }
  if (passo >= 2) {
    desenharBloco(f.resX, 295, 270, false); desenharIgual(375, 270); desenharBloco(f.resNum, 455, 270, false);
  }
  if (passo >= 3) {
    desenharBloco("x", 295, 350, false); desenharIgual(375, 350); desenharBloco(f.ans, 455, 350, true); 
  }
}

function desenharPainelAcao() {
  fill(255); stroke("#90CAF9"); strokeWeight(4); rectMode(CORNER);
  rect(-10, 420, width + 20, 240, 30); rectMode(CENTER); 
  
  let f = fases[faseAtual]; fill(50); noStroke(); textSize(22);
  
  if (timerErro > 0) {
    fill("#D32F2F"); textStyle(BOLD); text("❌ Ops! Pulou o muro do '=', TROCA O SINAL!", width/2, 450);
    textStyle(NORMAL); timerErro--;
  }
  
  fill(30);
  if (passo === 0) {
    if (timerErro === 0) text("1. O termo com X (" + f.cx + ") deve ir para a ESQUERDA.\nComo ele passa?", width/2, 470);
    if (faseAtual % 2 === 0) { criarBotao(f.cxInv, width/2 - 120, 560, true, "#2196F3"); criarBotao(f.cxErr, width/2 + 120, 560, false, "#2196F3");
    } else { criarBotao(f.cxErr, width/2 - 120, 560, false, "#2196F3"); criarBotao(f.cxInv, width/2 + 120, 560, true, "#2196F3"); }
  } 
  else if (passo === 1) {
    if (timerErro === 0) text("2. O número (" + fmt(f.b) + ") deve ir para a DIREITA.\nComo ele passa?", width/2, 470);
    if (faseAtual % 2 !== 0) { criarBotao(fmtInv(f.b), width/2 - 120, 560, true, "#9C27B0"); criarBotao(fmt(f.b), width/2 + 120, 560, false, "#9C27B0");
    } else { criarBotao(fmt(f.b), width/2 - 120, 560, false, "#9C27B0"); criarBotao(fmtInv(f.b), width/2 + 120, 560, true, "#9C27B0"); }
  } 
  else if (passo === 2) {
    if (timerErro === 0) text("3. " + f.pergFinal, width/2, 465);
    let corResp = faseAtual >= 10 ? "#8E24AA" : "#FF9800"; let ordem = faseAtual % 3;
    if (ordem === 0) { criarBotao("X = " + f.ans, width/2 - 160, 560, true, corResp); criarBotao("X = " + (f.ans+2), width/2, 560, false, corResp); criarBotao("X = " + (f.ans-1), width/2 + 160, 560, false, corResp); }
    else if (ordem === 1) { criarBotao("X = " + (f.ans-2), width/2 - 160, 560, false, corResp); criarBotao("X = " + f.ans, width/2, 560, true, corResp); criarBotao("X = " + (f.ans+1), width/2 + 160, 560, false, corResp); }
    else { criarBotao("X = " + (f.ans+1), width/2 - 160, 560, false, corResp); criarBotao("X = " + (f.ans-2), width/2, 560, false, corResp); criarBotao("X = " + f.ans, width/2 + 160, 560, true, corResp); }
  } 
  else if (passo === 3) {
    fill("#2E7D32"); textStyle(BOLD); text("🎉 PERFEITO! A equação foi resolvida.", width/2, 480); textStyle(NORMAL);
    criarBotao("IR PARA PRÓXIMA FASE ➡️", width/2, 560, "proxima", "#4CAF50", 280);
  }
}

function desenharBloco(txt, x, y, destaque) {
  if (destaque) { stroke(passo === 3 ? "#4CAF50" : "#FF9800"); strokeWeight(4); fill("#FFF9C4"); 
  } else { stroke("#CFD8DC"); strokeWeight(2); fill("#FFFFFF"); }
  
  rectMode(CENTER); rect(x, y, 80, 55, 12); fill(0); noStroke();
  
  let s = String(txt);
  if (s.includes("/")) {
    let parts = s.split("/"); let num = parts[0]; let den = parts[1]; let sign = "";
    if (num.startsWith("+ ") || num.startsWith("- ")) { sign = num.substring(0, 2); num = num.substring(2); }
    textSize(16); let offsetX = 0;
    if (sign !== "") { offsetX = 8; textAlign(RIGHT, CENTER); text(sign, x - 10, y); textAlign(CENTER, CENTER); }
    text(num, x + offsetX, y - 12); stroke(0); strokeWeight(2); line(x - 12 + offsetX, y, x + 12 + offsetX, y);
    noStroke(); text(den, x + offsetX, y + 14);
  } else { textSize(24); text(s, x, y); }
}

function desenharIgual(x, y) { fill(80); noStroke(); textSize(35); textStyle(BOLD); text("=", x, y); textStyle(NORMAL); }

function criarBotao(txt, x, y, corretoOuAcao, corFundo, w = 150) {
  botoes.push({ x: x, y: y, w: w, h: 55, acao: corretoOuAcao });
  fill(corFundo); noStroke(); rectMode(CENTER); rect(x, y + 4, w, 55, 15); 
  fill(color(red(color(corFundo))+20, green(color(corFundo))+20, blue(color(corFundo))+20)); rect(x, y, w, 55, 15);
  fill(255); textSize(20); textStyle(BOLD); text(txt, x, y); textStyle(NORMAL);
}

function fmt(n) { return n > 0 ? "+ " + n : "- " + abs(n); }
function fmtInv(n) { return n > 0 ? "- " + n : "+ " + abs(n); }
function fmtAlone(n) { return n; }

// --- CLIQUES ---
function mousePressed() {
  if (estado === "JOGANDO") {
    for (let b of botoes) {
      if (mouseX > b.x - b.w/2 && mouseX < b.x + b.w/2 && mouseY > b.y - b.h/2 && mouseY < b.y + b.h/2) {
          if (b.acao === "proxima") {
             faseAtual++; passo = 0;
             if (faseAtual >= fases.length) {
                let m = floor(tempoJogo / 60); let s = tempoJogo % 60;
                tempoFinalFormatado = nf(m, 2) + ":" + nf(s, 2);
                salvarRanking(nomeAluno, tempoJogo, tempoFinalFormatado); // SALVA O TEMPO!
                estado = "VITORIA";
             }
          } 
          else if (b.acao === true) { passo++; timerErro = 0; } 
          else if (b.acao === false) { vidas--; timerErro = 120; if (vidas <= 0) estado = "GAME_OVER"; }
          break; 
      }
    }
  } 
  else if (estado === "GAME_OVER" || estado === "VITORIA") location.reload(); 
}

function telaGameOver() {
  fill(0, 0, 0, 200); rectMode(CORNER); rect(0, 0, width, height); rectMode(CENTER);
  fill("#D32F2F"); textSize(60); textStyle(BOLD); text("GAME OVER", width/2, height/2 - 40);
  fill(255); textSize(22); textStyle(NORMAL);
  text("Suas vidas acabaram.\nNa matemática o erro faz parte do aprendizado!\n\nToque na tela para recomeçar.", width/2, height/2 + 50);
}

function telaVitoria() {
  fill(0, 0, 0, 220); rectMode(CORNER); rect(0, 0, width, height); rectMode(CENTER);
  
  fill("#FFD700"); textSize(45); textStyle(BOLD); 
  text("🏆 GÊNIO DA ÁLGEBRA! 🏆", width/2, 80);
  
  fill(255); textSize(20); textStyle(NORMAL);
  text(nomeAluno + ", seu tempo foi: ⏳ " + tempoFinalFormatado, width/2, 140);
  
  // --- CAIXA DE RANKING ---
  fill("#FF9800"); textSize(30); textStyle(BOLD);
  text("RANKING TOP 5", width/2, 220);
  
  textStyle(NORMAL); textSize(22);
  for (let i = 0; i < ranking.length; i++) {
    let r = ranking[i];
    
    // Destaca de verde se for o próprio jogador que acabou de bater o tempo
    if (r.nome === nomeAluno && r.tempo === tempoJogo) { fill("#4CAF50"); textStyle(BOLD); } 
    else { fill(255); textStyle(NORMAL); }
    
    textAlign(LEFT); text((i + 1) + "º " + r.nome, width/2 - 150, 280 + (i * 45));
    textAlign(RIGHT); text("⏳ " + r.formatado, width/2 + 150, 280 + (i * 45));
  }
  
  textAlign(CENTER); fill(180); textSize(18); textStyle(NORMAL);
  text("Toque na tela para jogar novamente.", width/2, height - 50);
}
