// 低声短叫，用声门脉冲、短噪声和三段共振本地合成，不是录音。
export function synthDogBark(data, rate, target) {
  let phase=0,seed=0x577291,noiseLow=0,peak=0;
  const old=[0,0,0], older=[0,0,0];
  const frequencies=[465,1110,2220], widths=[155,275,640], weights=[1,.52,.24];
  const decays=widths.map(v=>Math.exp(-Math.PI*v/rate));
  const a=frequencies.map((f,i)=>2*decays[i]*Math.cos(2*Math.PI*f/rate));
  const b=decays.map(v=>v*v);
  for(let i=0;i<data.length;i++){
    const t=i/rate;
    const p=t<.256?t:t-.278;
    const body=p<0||p>.219?0:Math.min(1,p/.011)*Math.exp(-p/.079)
      *(1-Math.exp(-Math.max(0,.222-p)/.018))*(t<.256?1:.68);
    phase=(phase+(112+92*Math.exp(-((p-.033)**2)/.0019)-31*Math.max(0,p))*(1+.028*Math.sin(t*116))/rate)%1;
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const n=seed/2147483648-1; noiseLow+=(n-noiseLow)*.41;
    const glottal=Math.exp(-phase*19);
    const source=body*(glottal*.95 + noiseLow*(.38+.58*Math.exp(-Math.max(0,p)/.026)));
    let out=0;
    for(let j=0;j<3;j++){
      const v=source*(1-decays[j])+a[j]*old[j]-b[j]*older[j];
      older[j]=old[j];old[j]=v;out+=weights[j]*v;
    }
    data[i]=out;peak=Math.max(peak,Math.abs(out));
  }
  for(let i=0;i<data.length;i++)data[i]*=target/peak;
  return data;
}
