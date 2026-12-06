"use strict";
const state={pulsePhase:0};
      function drawObjectGraphic(ctx, obj, cx, cy, rPx, alpha) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
        ctx.translate(cx, cy);

        const col = obj.color || "#38bdf8";

        if (obj.drawType === "planck" || obj.drawType === "reference") {
          ctx.strokeStyle = col; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(-rPx,0);ctx.lineTo(rPx,0);ctx.moveTo(-rPx,-12);ctx.lineTo(-rPx,12);ctx.moveTo(rPx,-12);ctx.lineTo(rPx,12);ctx.stroke();
        } else if (obj.drawType === "proton" || obj.drawType === "quark") {
          // 3 kvarky spojené gluonovými pružinami
          ctx.strokeStyle = "rgba(244, 63, 94, 0.45)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, rPx, 0, Math.PI * 2);
          ctx.stroke();

          const qCols = ["#f43f5e", "#38bdf8", "#10b981"];
          const pts = [];
          for (let k = 0; k < 3; k++) {
            const a = state.pulsePhase * 0.8 + (k * Math.PI * 2) / 3;
            pts.push({ x: Math.cos(a) * rPx * 0.44, y: Math.sin(a) * rPx * 0.44 });
          }
          ctx.strokeStyle = "#fde047";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(pts[0].x, pts[0].y);
          ctx.lineTo(pts[1].x, pts[1].y);
          ctx.lineTo(pts[2].x, pts[2].y);
          ctx.closePath();
          ctx.stroke();

          pts.forEach((p, i) => {
            ctx.fillStyle = qCols[i];
            ctx.beginPath();
            ctx.arc(p.x, p.y, Math.max(3, rPx * 0.22), 0, Math.PI * 2);
            ctx.fill();
          });
        } else if (obj.drawType === "nucleus") {
          // Shluk protonů a neutronů
          for (let i = 0; i < 18; i++) {
            const ang = i * 2.39996;
            const rr = Math.sqrt(i / 18) * rPx * 0.82;
            ctx.fillStyle = i % 2 === 0 ? "#f43f5e" : "#38bdf8";
            ctx.beginPath();
            ctx.arc(Math.cos(ang) * rr, Math.sin(ang) * rr, Math.max(2.5, rPx * 0.18), 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (obj.drawType === "atom") {
          // Elektronový oblak a oběžná dráha
          const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, rPx);
          grad.addColorStop(0, "rgba(56, 189, 248, 0.45)");
          grad.addColorStop(0.7, "rgba(56, 189, 248, 0.12)");
          grad.addColorStop(1, "rgba(56, 189, 248, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, 0, rPx, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "#f43f5e"; ctx.beginPath();ctx.arc(0,0,3,0,Math.PI*2);ctx.fill();
        } else if (obj.drawType === "dna") {
          // Dvoušroubovice DNA
          const h = rPx * 1.4;
          const w = rPx * 0.65;
          for (let y = -h; y <= h; y += Math.max(4, h / 10)) {
            const ph = (y / h) * Math.PI * 2 + state.pulsePhase * 0.7;
            const x1 = Math.sin(ph) * w;
            const x2 = -Math.sin(ph) * w;
            ctx.strokeStyle = "rgba(148, 163, 184, 0.5)";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(x1, y);
            ctx.lineTo(x2, y);
            ctx.stroke();

            ctx.fillStyle = "#22d3ee";
            ctx.beginPath();
            ctx.arc(x1, y, Math.max(2.5, rPx * 0.08), 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "#f472b6";
            ctx.beginPath();
            ctx.arc(x2, y, Math.max(2.5, rPx * 0.08), 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (obj.drawType === "virus") {
          // Kapsida viru s povrchovými výběžky (spike proteiny)
          ctx.fillStyle = "rgba(45, 212, 191, 0.25)";
          ctx.strokeStyle = "#2dd4bf";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, rPx * 0.72, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          for (let i = 0; i < 14; i++) {
            const a = (i / 14) * Math.PI * 2 + state.pulsePhase * 0.15;
            ctx.beginPath();
            ctx.moveTo(Math.cos(a) * rPx * 0.72, Math.sin(a) * rPx * 0.72);
            ctx.lineTo(Math.cos(a) * rPx * 0.96, Math.sin(a) * rPx * 0.96);
            ctx.stroke();
            ctx.fillStyle = "#fde047";
            ctx.beginPath();
            ctx.arc(Math.cos(a) * rPx * 0.98, Math.sin(a) * rPx * 0.98, Math.max(2, rPx * 0.06), 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (obj.drawType === "bacterium" || obj.drawType === "cell") {
          ctx.fillStyle = obj.drawType === "cell" ? "rgba(239, 68, 68, 0.35)" : "rgba(16, 185, 129, 0.28)";
          ctx.strokeStyle = col;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          if (obj.drawType === "bacterium") {
            ctx.roundRect(-rPx * 0.9, -rPx * 0.42, rPx * 1.8, rPx * 0.84, rPx * 0.42);
          } else {
            ctx.arc(0, 0, rPx * 0.88, 0, Math.PI * 2);
          }
          ctx.fill();
          ctx.stroke();
        } else if (obj.drawType === "human") {
          // Stylizovaná silueta člověka v kruhovém měřítku
          ctx.strokeStyle = "#38bdf8";
          ctx.fillStyle = "rgba(56, 189, 248, 0.25)";
          ctx.lineWidth = 2;
          const headR = rPx * 0.14;
          ctx.beginPath();
          ctx.arc(0, -rPx * 0.74, headR, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(-rPx * 0.38, -rPx * 0.42);
          ctx.lineTo(rPx * 0.38, -rPx * 0.42);
          ctx.moveTo(0, -rPx * 0.58);
          ctx.lineTo(0, rPx * 0.15);
          ctx.lineTo(-rPx * 0.24, rPx * 0.88);
          ctx.moveTo(0, rPx * 0.15);
          ctx.lineTo(rPx * 0.24, rPx * 0.88);
          ctx.stroke();
        } else if (obj.drawType === "tower" || obj.drawType === "mountain") {
          ctx.fillStyle = obj.drawType === "tower" ? "rgba(251, 191, 36, 0.24)" : "rgba(148, 163, 184, 0.28)";
          ctx.strokeStyle = col;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(0, -rPx * 0.9);
          ctx.lineTo(rPx * 0.75, rPx * 0.85);
          ctx.lineTo(-rPx * 0.75, rPx * 0.85);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else if (obj.drawType === "earth") {
          // Planeta Země s atmosférou a kontinenty
          const eGrad = ctx.createRadialGradient(-rPx * 0.3, -rPx * 0.3, rPx * 0.1, 0, 0, rPx);
          eGrad.addColorStop(0, "#38bdf8");
          eGrad.addColorStop(0.65, "#1d4ed8");
          eGrad.addColorStop(1, "#0f172a");
          ctx.fillStyle = eGrad;
          ctx.beginPath();
          ctx.arc(0, 0, rPx, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "rgba(16, 185, 129, 0.65)";
          ctx.beginPath();
          ctx.ellipse(-rPx * 0.2, -rPx * 0.15, rPx * 0.35, rPx * 0.24, 0.3, 0, Math.PI * 2);
          ctx.ellipse(rPx * 0.28, rPx * 0.2, rPx * 0.28, rPx * 0.32, -0.4, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = "rgba(125, 211, 252, 0.75)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, rPx, 0, Math.PI * 2);
          ctx.stroke();
        } else if (obj.drawType === "sun") {
          const sGrad = ctx.createRadialGradient(0, 0, rPx * 0.1, 0, 0, rPx * 1.25);
          sGrad.addColorStop(0, "#fef9c3");
          sGrad.addColorStop(0.65, "#fbbf24");
          sGrad.addColorStop(0.85, "rgba(245, 158, 11, 0.45)");
          sGrad.addColorStop(1, "rgba(245, 158, 11, 0)");
          ctx.fillStyle = sGrad;
          ctx.beginPath();
          ctx.arc(0, 0, rPx * 1.25, 0, Math.PI * 2);
          ctx.fill();
        } else if (obj.drawType === "orbit_moon" || obj.drawType === "orbit_sun" || obj.drawType === "solar_sys") {
          ctx.strokeStyle = "rgba(96, 165, 250, 0.65)";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(0, 0, rPx, 0, Math.PI * 2);
          ctx.stroke();

          if (obj.drawType === "solar_sys") {
            [0.25, 0.48, 0.72].forEach((frac) => {
              ctx.strokeStyle = "rgba(148, 163, 184, 0.32)";
              ctx.beginPath();
              ctx.arc(0, 0, rPx * frac, 0, Math.PI * 2);
              ctx.stroke();
            });
          }

          ctx.fillStyle = obj.drawType === "orbit_moon" ? "#38bdf8" : "#fbbf24";
          ctx.beginPath();
          ctx.arc(0, 0, Math.max(3.5, rPx * 0.08), 0, Math.PI * 2);
          ctx.fill();

          const oa = state.pulsePhase * 0.6;
          ctx.fillStyle = "#e2e8f0";
          ctx.beginPath();
          ctx.arc(Math.cos(oa) * rPx, Math.sin(oa) * rPx, Math.max(3, rPx * 0.05), 0, Math.PI * 2);
          ctx.fill();
        } else if (obj.drawType === "galaxy") {
          // Spirální ramena galaxie Mléčná dráha
          ctx.fillStyle = "#fef08a";
          ctx.beginPath();
          ctx.arc(0, 0, Math.max(4, rPx * 0.14), 0, Math.PI * 2);
          ctx.fill();

          for (let arm = 0; arm < 2; arm++) {
            ctx.strokeStyle = arm === 0 ? "rgba(56, 189, 248, 0.72)" : "rgba(167, 139, 250, 0.72)";
            ctx.lineWidth = Math.max(2, rPx * 0.09);
            ctx.beginPath();
            for (let t = 0; t <= 1; t += 0.04) {
              const ang = arm * Math.PI + t * Math.PI * 2.3 + state.pulsePhase * 0.08;
              const rr = t * rPx * 0.95;
              const px = Math.cos(ang) * rr;
              const py = Math.sin(ang) * rr * 0.65;
              if (t === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.stroke();
          }
        } else {
          // Mlhovina, kupa galaxií, kosmická pavučina a pozorovatelný vesmír
          const uGrad = ctx.createRadialGradient(0, 0, rPx * 0.05, 0, 0, rPx);
          uGrad.addColorStop(0, "rgba(253, 224, 71, 0.35)");
          uGrad.addColorStop(0.55, "rgba(192, 132, 252, 0.22)");
          uGrad.addColorStop(1, "rgba(56, 189, 248, 0)");
          ctx.fillStyle = uGrad;
          ctx.beginPath();
          ctx.arc(0, 0, rPx, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = col;
          ctx.lineWidth = 1.6;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.arc(0, 0, rPx * 0.92, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        ctx.restore();
      }

