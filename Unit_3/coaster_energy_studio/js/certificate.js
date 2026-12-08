// Roller Coaster Energy Lab — PDF certificate (vendored jsPDF) with deterministic verification code.
(function () {
  const CE = window.CE;
  const CODE_PREFIX = 'MUD-CE';
  const LAB_NAME = 'Roller Coaster Energy Lab';

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src; s.onload = resolve; s.onerror = reject;
      document.head.appendChild(s);
    });
  }
  async function loadJsPDF() {
    if (!window.jspdf) {
      await loadScript('../../assets/vendor/jspdf.umd.min.js');
    }
    return window.jspdf.jsPDF;
  }

  function verificationCode(id, pct) {
    let h = 2166136261;
    const str = `${id}|${pct}|${LAB_NAME}`;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return `${CODE_PREFIX}-${pct}-${(h >>> 0).toString(36).toUpperCase().slice(0, 5)}`;
  }

  async function download({ name, best, period, honors, earned, code, sample }) {
    const jsPDF = await loadJsPDF();
    const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'letter' });
    const W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight();
    const navy = [15, 23, 42], accent = [2, 132, 199], purple = [124, 58, 237], muted = [71, 85, 105];

    doc.setFillColor(248, 250, 252);
    doc.rect(0, 0, W, H, 'F');
    doc.setDrawColor(...navy); doc.setLineWidth(4);
    doc.rect(24, 24, W - 48, H - 48);
    doc.setDrawColor(...accent); doc.setLineWidth(1.5);
    doc.rect(34, 34, W - 68, H - 68);

    if (sample) {
      doc.setFont('helvetica', 'bold'); doc.setFontSize(72); doc.setTextColor(226, 232, 240);
      doc.text('SAMPLE', W / 2, H / 2 + 20, { align: 'center', angle: 22 });
    }

    doc.setFont('helvetica', 'bold'); doc.setFontSize(13); doc.setTextColor(...accent);
    doc.text('CERTIFICATE OF COMPLETION · UNIT 3 ENERGY', W / 2, 84, { align: 'center' });

    doc.setFontSize(30); doc.setTextColor(...navy);
    doc.text(LAB_NAME, W / 2, 126, { align: 'center' });

    doc.setFont('helvetica', 'normal'); doc.setFontSize(14); doc.setTextColor(...muted);
    doc.text('Awarded to', W / 2, 174, { align: 'center' });

    doc.setFont('helvetica', 'bold'); doc.setFontSize(32); doc.setTextColor(...navy);
    doc.text(String(name || 'Student'), W / 2, 222, { align: 'center' });
    doc.setDrawColor(...purple); doc.setLineWidth(1.5);
    doc.line(W / 2 - 180, 236, W / 2 + 180, 236);

    const track = honors ? 'Honors Physics (Period 0)' : (period || 'Physics');
    doc.setFont('helvetica', 'normal'); doc.setFontSize(13); doc.setTextColor(...muted);
    doc.text(`${track}  ·  Mastery Check Best: ${best}%`, W / 2, 266, { align: 'center' });

    doc.setFontSize(12); doc.setTextColor(...navy);
    doc.text('Modeled gravitational potential, kinetic, and thermal energy conservation across 3D roller coaster hills and friction tests.', W / 2, 316, { align: 'center', maxWidth: W - 160 });

    const d = new Date(earned || Date.now()).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    doc.setFontSize(11); doc.setTextColor(...muted);
    doc.text(`Instructor: Mr. Mudry`, 64, H - 64);
    doc.text(`Issued: ${d}  ·  Verify: ${code || verificationCode(name, best)}`, W - 64, H - 64, { align: 'right' });

    doc.save(`Certificate_Coaster_Energy_${String(name || 'Student').replace(/[^A-Za-z0-9]+/g, '_')}.pdf`);
  }

  window.Certificate = { code: verificationCode, download };
})();
