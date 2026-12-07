// Jumpeez Pop-Up Energy Challenge — completion certificate, downloaded as a real PDF.
// jsPDF is vendored in assets/vendor (zero CDN risk) and only loads on click.
(function () {
  const LIB = '../../assets/vendor/jspdf.umd.min.js';
  const INK = '#0f172a', MUTED = '#475569', NAVY = '#0f4c81', GOLD = '#b7892b';
  const TEAL = '#0f766e', CYAN = '#0284c7', PURPLE = '#7c3aed';

  function loadLibrary() {
    if (window.jspdf) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = LIB;
      s.onload = resolve;
      s.onerror = () => reject(new Error('Could not load the PDF library'));
      document.head.append(s);
    });
  }

  function code(id, best) {
    const text = `${id}|${best}|JL-U3`;
    let h = 5381;
    for (let i = 0; i < text.length; i++) h = ((h * 33) ^ text.charCodeAt(i)) >>> 0;
    return `MUD-JL-${id}-${best}-${h.toString(16).toUpperCase().padStart(8, '0')}`;
  }

  async function nameImage(name, maxW) {
    const family = 'Outfit, system-ui, sans-serif';
    if (document.fonts && document.fonts.load) {
      try { await document.fonts.load('700 96px Outfit', name); } catch (e) { /* fallback */ }
    }
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    let px = 96;
    ctx.font = `700 ${px}px ${family}`;
    const want = maxW * 2.4, w = ctx.measureText(name).width;
    if (w > want) px = Math.floor(px * want / w);
    ctx.font = `700 ${px}px ${family}`;
    canvas.width = Math.ceil(ctx.measureText(name).width) + 8;
    canvas.height = Math.ceil(px * 1.35);
    ctx.font = `700 ${px}px ${family}`;
    ctx.fillStyle = INK;
    ctx.textBaseline = 'middle';
    ctx.fillText(name, 4, canvas.height / 2);
    return { url: canvas.toDataURL('image/png'), w: canvas.width / 2.4, h: canvas.height / 2.4 };
  }

  function emblem(doc, ox, oy, w) {
    const base = oy - 12;
    doc.setDrawColor(INK); doc.setLineWidth(1.5);
    doc.line(ox, base, ox + w, base);
    doc.line(ox, base, ox, base - 58);
    doc.setDrawColor(PURPLE); doc.setLineWidth(2.2);
    doc.line(ox, base, ox + w * 0.88, base - 52);
    doc.setDrawColor(CYAN); doc.setLineWidth(2.2);
    doc.line(ox, base - 52, ox + w * 0.88, base);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5); doc.setTextColor(TEAL);
    doc.text('PEs -> KE -> PEg', ox + w / 2, oy + 2, { align: 'center' });
  }

  function statBox(doc, x, y, w, h, label, value) {
    doc.setDrawColor('#cbd5e1');
    doc.setLineWidth(1);
    doc.roundedRect(x, y, w, h, 5, 5, 'S');
    doc.setFont('helvetica', 'normal'); doc.setFontSize(10.5); doc.setTextColor(MUTED);
    doc.text(label, x + w / 2, y + 16, { align: 'center' });
    doc.setFont('helvetica', 'bold'); doc.setFontSize(15); doc.setTextColor(INK);
    doc.text(value, x + w / 2, y + 36, { align: 'center' });
  }

  async function build(info) {
    await loadLibrary();
    const doc = new window.jspdf.jsPDF({ orientation: 'landscape', unit: 'pt', format: 'letter', compress: true });
    const W = 792, H = 612, cx = W / 2;

    doc.setFillColor('#ffffff'); doc.rect(0, 0, W, H, 'F');
    doc.setDrawColor(NAVY); doc.setLineWidth(3); doc.rect(24, 24, W - 48, H - 48);
    doc.setDrawColor(GOLD); doc.setLineWidth(1.2); doc.rect(32, 32, W - 64, H - 64);

    emblem(doc, 60, 126, 76);

    doc.setFont('helvetica', 'bold'); doc.setFontSize(12); doc.setTextColor(NAVY);
    doc.text('ORANGE HIGH SCHOOL  ·  PHYSICS OF THE UNIVERSE', cx, 78, { align: 'center' });
    doc.setFontSize(28); doc.setTextColor(INK);
    doc.text('Certificate of Completion', cx, 114, { align: 'center' });
    doc.setFont('helvetica', 'normal'); doc.setFontSize(13); doc.setTextColor(MUTED);
    doc.text('Unit 3: Energy  ·  Jumpeez Pop-Up Energy Challenge', cx, 138, { align: 'center' });

    const img = await nameImage(info.name || 'Student', 520);
    doc.addImage(img.url, 'PNG', cx - img.w / 2, 168, img.w, img.h);
    doc.setDrawColor(GOLD); doc.setLineWidth(1.5);
    doc.line(cx - 210, 232, cx + 210, 232);

    doc.setFont('helvetica', 'normal'); doc.setFontSize(12.5); doc.setTextColor(INK);
    const desc = info.honors
      ? 'Completed all hands-on Jumpeez washer calibrations (0–4), Height vs. Mass trendline analysis, Mystery Object A·B·C mass showdown, and Mastery Check.'
      : 'Completed all hands-on Jumpeez washer calibrations (0–4), Height vs. Mass trendline graph, Mystery Object A·B·C showdown, and Mastery Check.';
    doc.text(doc.splitTextToSize(desc, 560), cx, 260, { align: 'center' });

    const dateStr = new Date(info.earned || Date.now()).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    statBox(doc, 110, 320, 175, 52, 'Mastery Check Best', `${info.best}%`);
    statBox(doc, 308, 320, 175, 52, 'Class', info.period || 'Physics');
    statBox(doc, 506, 320, 175, 52, 'Completed', dateStr);

    doc.setFont('helvetica', 'bold'); doc.setFontSize(12); doc.setTextColor(NAVY);
    doc.text('Mr. Mudry', 180, 492, { align: 'center' });
    doc.setDrawColor('#94a3b8'); doc.setLineWidth(1);
    doc.line(105, 500, 255, 500);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(10); doc.setTextColor(MUTED);
    doc.text('Physics Instructor', 180, 516, { align: 'center' });

    doc.setFont('courier', 'bold'); doc.setFontSize(9.5); doc.setTextColor(MUTED);
    doc.text(`Verification: ${info.code}`, W - 54, 540, { align: 'right' });

    if (info.sample) {
      doc.setFont('helvetica', 'bold'); doc.setFontSize(46); doc.setTextColor('#e2e8f0');
      doc.text('SAMPLE PREVIEW', cx, 430, { align: 'center' });
    }
    return doc;
  }

  async function download(info) {
    const doc = await build(info);
    const safe = String(info.name || 'student').replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '');
    doc.save(`Jumpeez_Energy_Lab_${safe}.pdf`);
  }

  window.Certificate = { code, download };
})();
