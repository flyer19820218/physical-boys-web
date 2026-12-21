(()=>{
  'use strict';
  const {w,d,b,y,o,g,k,rgba,phase,fitText:t,line,vec,dot,board,mount,parts}=P13;
  const bar=(c,x,z,wd,h,col,lab,txt)=>{c.fillStyle=rgba(col,.45);c.fillRect(x,z-h,wd,h);c.strokeStyle=col;c.lineWidth=3;c.strokeRect(x,z-h,wd,h);
    if(lab)t(c,lab,x+wd/2,z+24,22,col,wd+50);if(txt)t(c,txt,x+wd/2,z-h-16,22,w,wd+60)};
  mount('press',(c,{n,p})=>{
    const q=phase(p);
    const row=board(c,[tr('三個方向機會均等：vₓ² = v² / 3','All directions are equal: vₓ² = v² / 3'),tr('N 個分子對牆的平均壓力','Mean pressure from N molecules'),tr('代入 vₓ² = v² / 3，得 P = ⅓ ρ v²','Put in vₓ² = v² / 3 to get P = ⅓ ρ v²'),tr('P V = ⅔ N K̄：壓力連到動能','P V = ⅔ N K̄: pressure meets energy')][n-1],
      ['v² = vₓ² + vᵧ² + v_z²　→　vₓ² = v² / 3','P = N m vₓ² / V','P = ⅓ ρ v² = 1.0×10⁵ Pa','P V = ⅓ N m v² = ⅔ N (½ m v²)'][n-1]);
    if(n===1){
      const Z=400,H=240;
      [[110,'vₓ²',b],[220,'vᵧ²',y],[330,'v_z²',o]].forEach(([x,l,col],i)=>{const s=phase(p,i*.15,.5+i*.15);bar(c,x,Z,70,H/3*s,col,l,i<3&&s>.9?'8.9×10⁴':'')});
      c.save();c.strokeStyle=rgba(g,.9);c.lineWidth=3;c.setLineDash([8,6]);c.strokeRect(100,Z-H,310,H);c.restore();
      t(c,'v² = 2.67×10⁵',255,Z-H-18,22,g,260);
      row(0,tr('N₂，300 K，v_rms = 517 m/s','N₂, 300 K, v_rms = 517 m/s'),w,22);row(1,'v² = 2.67×10⁵ m²/s²',b,24);row(2,tr('三個方向平分','Split three ways'),y,25);row(3,'vₓ² = 8.9×10⁴ m²/s²',y,24);row(4,'√(vₓ²) = 298 m/s',g,26);row(5,tr('沒有哪個方向特別快','No direction is special'),d,23);
      return;
    }
    if(n===2){
      line(c,70,140,70,360,d,3);line(c,70,360,330,360,d,3);line(c,70,140,330,140,d,3);
      c.save();c.fillStyle=rgba(o,.7);c.fillRect(330,137,12,226);c.restore();
      parts(c,74,144,326,356,18,p*6,b,5,6,1);
      vec(c,360,250,430,250,o,5);t(c,'P',455,250,26,o,40);
      t(c,'L',200,386,22,d,40);t(c,'L³ = V',200,414,22,d,100);
      row(0,'1 m³ N₂，1 atm，300 K',w,24);row(1,tr('N = 2.45×10²⁵ 個','N = 2.45×10²⁵'),b,25);row(2,'F = N m vₓ² / L',y,25);row(3,'P = F / L² = N m vₓ² / V',y,24);row(4,'= 1.14 × 8.9×10⁴',b,26);row(5,'≈ 1.01×10⁵ Pa',g,27);
      return;
    }
    if(n===3){
      const lines=[['P = N m vₓ² / V',b,126],[tr('ρ = N m / V　代入','ρ = N m / V　substitute'),y,190],['P = ρ vₓ² = ρ · v² / 3',y,254],['= ⅓ × 1.14 × 517²',w,318],['≈ 1.0×10⁵ Pa = 1 atm',g,382]];
      lines.forEach(([s,col,z],i)=>{const a=phase(p,i*.14,.4+i*.14);c.globalAlpha=a;t(c,s,310,z,i===4?30:28,col,520);c.globalAlpha=1});
      row(0,'ρ = 1.14 kg/m³',w,26);row(1,'v² = 2.67×10⁵',b,26);row(2,'⅓ ρ v² = 1.0×10⁵ Pa',y,25);row(3,tr('就是 1 atm','That is 1 atm'),g,27);row(4,tr('P 看的是 ρ 與 v²','P depends on ρ and v²'),w,23);row(5,tr('v 加倍，P 變 4 倍','Double v: P × 4'),o,24);
      return;
    }
    const Z=380;
    c.fillStyle=rgba(y,.12);c.fillRect(90,Z-260,420,260);
    for(let i=0;i<3;i++){const s=phase(p,i*.12,.55+i*.12);c.fillStyle=rgba(i<2?g:d,.45*s);c.fillRect(90,Z-260+(i*260/3),420,260/3-4*(0));}
    c.strokeStyle=y;c.lineWidth=3;c.strokeRect(90,Z-260,420,260);
    line(c,90,Z-260+520/3,510,Z-260+520/3,w,2,true);
    t(c,tr('N K̄ = 3741 J（1 mol）','N K̄ = 3741 J (1 mol)'),300,Z-282,22,y,400);
    t(c,'⅔：P V = 2494 J',300,Z-173,26,w,300);t(c,'⅓',300,Z-46,26,w,60);
    row(0,tr('1 mol N₂，300 K','1 mol N₂, 300 K'),w,25);row(1,'K̄ = ½ m v² = 6.21×10⁻²¹ J',b,22);row(2,'N K̄ = 3741 J',y,26);row(3,'P V = ⅔ × 3741',g,26);row(4,'= 2494 J',g,27);row(5,tr('（下一頁：2494 = R T）','(Next: 2494 = RT)'),d,23);
  });
})();
