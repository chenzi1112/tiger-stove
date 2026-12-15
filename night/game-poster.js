const loadImg = src => new Promise((resolve, reject) => {
  const img = new Image();
  img.onload = () => resolve(img);
  img.onerror = reject;
  img.src = src;
});

const SITE = 'https://chenzi1112.github.io/tiger-stove/';

function drawFrame(x, W, H) {
  const bg = x.createLinearGradient(0, 0, W * .55, H);
  bg.addColorStop(0, '#0a100f');
  bg.addColorStop(.52, '#14231e');
  bg.addColorStop(1, '#080d0c');
  x.fillStyle = bg;
  x.fillRect(0, 0, W, H);

  const glow = x.createRadialGradient(W * .54, H * .45, 30, W * .54, H * .45, W * .68);
  glow.addColorStop(0, 'rgba(201,170,112,.22)');
  glow.addColorStop(.5, 'rgba(201,170,112,.07)');
  glow.addColorStop(1, 'rgba(201,170,112,0)');
  x.fillStyle = glow;
  x.fillRect(0, 0, W, H);

  x.strokeStyle = 'rgba(201,170,112,.30)';
  x.lineWidth = 2;
  x.strokeRect(44, 44, W - 88, H - 88);
}

// 1080×1350（4:5）互动小游戏完成海报
export async function buildGamePoster({image, title, result, note}) {
  const qr = await loadImg(`./qr-share.png`).catch(() => null);
  const shot = await loadImg(image);
  const W = 1080, H = 1350;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const x = cv.getContext('2d');
  const gold = '#c9aa70', cream = '#efe7d7', muted = '#95a29a';
  const serif = '"Songti SC","STSong","Noto Serif SC",serif';
  const sans = '"PingFang SC","Hiragino Sans GB","Noto Sans SC",sans-serif';
  const spaced = v => { try { x.letterSpacing = v; } catch (e) {} };

  drawFrame(x, W, H);

  x.textBaseline = 'alphabetic';
  x.fillStyle = gold;
  x.font = `500 29px ${serif}`;
  spaced('9px');
  x.fillText('晋阳考古 · 互动工坊', 120, 132);
  spaced('0px');
  x.fillStyle = 'rgba(201,170,112,.55)';
  x.fillRect(120, 164, 84, 2);

  x.fillStyle = cream;
  x.font = `600 94px ${serif}`;
  x.fillText(title, 116, 282);

  x.fillStyle = gold;
  x.font = `500 26px ${sans}`;
  x.fillText(result, 118, 342);

  const size = 700;
  x.drawImage(shot, (W - size) / 2, 392, size, size);

  x.strokeStyle = 'rgba(201,170,112,.22)';
  x.beginPath();
  x.moveTo(120, 1140);
  x.lineTo(690, 1140);
  x.stroke();

  x.fillStyle = muted;
  x.font = `400 23px ${sans}`;
  let line = note || '';
  while (line.length > 1 && x.measureText(line + '…').width > 592) line = line.slice(0, -1);
  x.fillText(line === note ? note : line + '…', 120, 1200);

  x.fillStyle = 'rgba(149,162,154,.7)';
  x.font = `400 19px ${sans}`;
  x.fillText(SITE.replace(/^https?:\/\//, '').replace(/\/$/, ''), 120, 1242);

  if (qr) {
    x.save();
    x.fillStyle = '#f2ebdd';
    x.beginPath();
    if (x.roundRect) x.roundRect(756, 1120, 180, 180, 9);
    else x.rect(756, 1120, 180, 180);
    x.fill();
    x.imageSmoothingEnabled = false;
    x.drawImage(qr, 765, 1129, 162, 162);
    x.imageSmoothingEnabled = true;
    x.restore();
  }
  return cv;
}

// 移动端走系统分享，桌面端直接下载；返回一句状态文案
export async function shareGamePoster({image, title, result, note, filename}) {
  const cv = await buildGamePoster({image, title, result, note});
  const blob = await new Promise(resolve => cv.toBlob(resolve, 'image/png'));
  const file = new File([blob], filename, {type: 'image/png'});
  if (navigator.canShare && navigator.canShare({files: [file]})) {
    try {
      await navigator.share({files: [file], title: '晋阳考古・互动工坊', text: result});
      return '已打开系统分享';
    } catch (error) {
      if (error && error.name === 'AbortError') return '已取消';
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  return '分享图已保存（下载）';
}
