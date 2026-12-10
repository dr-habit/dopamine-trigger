(function(){
const DRAFT='dt-ob-draft';
const SUPA_URL='https://hbiwlgqkdtsnuyegkmyv.supabase.co';
const SUPA_KEY='sb_publishable_1VUwD4k4YXUFU9AJYfXxAA_tmROcRGW'; // 公開用キー（アプリに同梱してよいもの）
let KEY=null, MKEY=null, USER=null, META={rev:0,dirty:false,days:''}, PRO=null, editSeq=0;
const sb=window.supabase?window.supabase.createClient(SUPA_URL,SUPA_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false,storageKey:'dt-auth'}}):null;
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parse=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const add=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const diff=(a,b)=>Math.round((parse(ymd(b))-parse(ymd(a)))/864e5);
const today=()=>new Date();
const WD='日月火水木金土';
const jp=d=>`${d.getMonth()+1}月${d.getDate()}日（${WD[d.getDay()]}）`;
const wkStart=d=>add(d,-((d.getDay()+6)%7));
const reduceMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const hm=sec=>{const m=Math.floor(sec/60),h=Math.floor(m/60);return h?`${h}h ${m%60}m`:`${m}m`};
const jdurT=sec=>{const m=Math.floor(sec/60),h=Math.floor(m/60),s=sec%60;return h?`${h}時間${m%60}分`:m?`${m}分${s?s+'秒':''}`:`${s}秒`};

/* ---------- アイコン ---------- */
const IC={
 book:'<path d="M3 5.5c2.6-1 5.6-.8 9 1.2v13c-3.4-2-6.4-2.2-9-1.2zM21 5.5c-2.6-1-5.6-.8-9 1.2v13c3.4-2 6.4-2.2 9-1.2z"/>',
 muscle:'<path d="M6.5 7.5v9M3.5 10v4M17.5 7.5v9M20.5 10v4M6.5 12h11"/>',
 study:'<path d="M2.5 9.5L12 5l9.5 4.5L12 14zM6.5 11.5V16c3.5 2.3 7.5 2.3 11 0v-4.5"/>',
 food:'<path d="M12 20.5v-8M12 12.5C12 8.4 9.6 6 5 6c0 4.1 2.4 6.5 7 6.5zM12 11c0-3.6 2.2-5.6 6.5-5.6 0 3.6-2.2 5.6-6.5 5.6z"/>',
 side:'<path d="M3.5 8h17v11.5h-17zM9 8V5.5h6V8M3.5 12.5h17"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 other:'<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2" fill="currentColor"/>',
 home:'<path d="M4 11l8-6.5 8 6.5M6 9.5V20h12V9.5"/>',
 clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
 bulb:'<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
 cup:'<path d="M5 9h11v4.5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 10.5h1.3a2.5 2.5 0 0 1 0 5H16M4 21h14"/>',
 check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
 pen:'<path d="M15.5 4.5l4 4L9 19H5v-4z"/>',
 moon:'<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/>',
 gear:'<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8l1.6 2.3 2.8-.6.6 2.8 2.3 1.6-1.3 2.5 1.3 2.5-2.3 1.6-.6 2.8-2.8-.6L12 21.2l-1.6-2.3-2.8.6-.6-2.8-2.3-1.6 1.3-2.5-1.3-2.5 2.3-1.6.6-2.8 2.8.6z"/>',
 sun:'<circle cx="12" cy="12" r="3.6"/><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3l1.7 1.7M17 17l1.7 1.7M5.3 18.7L7 17M17 7l1.7-1.7"/>',
 down:'<path d="M6 9l6 6 6-6"/>',
 back:'<path d="M14.5 5.5L8 12l6.5 6.5"/>',
 heart:'<path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.2a4.2 4.2 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z"/>',
 share:'<path d="M12 15V3.5M7.5 8L12 3.5 16.5 8M5 12.5V20h14v-7.5"/>',
 people:'<circle cx="9" cy="8.5" r="3.3"/><path d="M3 19.5c.7-3.4 3.2-5 6-5s5.3 1.6 6 5"/><path d="M15.5 5.6a3 3 0 0 1 0 5.8M17.5 14.8c1.8.6 3 2 3.5 4.7"/>',
 chart:'<path d="M5 20V13M12 20V6M19 20v-9M3 20.5h18"/>',
 map:'<path d="M9 4.5L3.5 6.5v13l5.5-2 6 2 5.5-2v-13l-5.5 2zM9 4.5v13M15 6.5v13"/>',
 cal:'<path d="M4.5 6h15v14h-15zM4.5 10h15M8.5 3.5v4M15.5 3.5v4"/>',
 music:'<path d="M9 18V5.5l10-2V16"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>'
};
const ic=(n,c)=>`<svg class="ic ${c||''}" viewBox="0 0 24 24" aria-hidden="true">${IC[n]||''}</svg>`;
const GIC={muscle:'muscle',study:'study',read:'book',food:'food',sleep:'moon',tidy:'home',journal:'pen',side:'side',other:'other'};
const hIcon=h=>ic(GIC[h.plan.goal]||'other');

/* ---------- GROWING PULSE ---------- */
// 中心の光＝トリガー、5つの円弧＝5秒タスク、時計回りに増す太さと明るさ＝積み重ね、円＝繰り返し
function arcs(R,scale,litN){let h='';const C=2*Math.PI*R,dash=59*R/57;
  for(let i=0;i<5;i++){const o=(.45+i*.1375).toFixed(3);
    h+=`<circle class="arc ${i<litN?'on':''}" style="--o:${o}" cx="90" cy="90" r="${R}" fill="none" stroke-width="${((4+i*2.3)*scale).toFixed(2)}" stroke-linecap="round" stroke-dasharray="${dash.toFixed(2)} ${(C-dash).toFixed(2)}" transform="rotate(${i*72-86} 90 90)"/>`}
  return h}
/* ---------- AFTERGLOW（ロゴ・ホーム画面アイコン） ---------- */
// 左下の波紋＝トリガー、5つの四角＝5秒の行動の繰り返し、大きさと明るさ＝習慣の成長、右上の光＝ごほうびの余韻
const AG_SQ=[[32,119,14,.45],[55,99,16,.5875],[78,79,18,.725],[101,59,20,.8625],[124,39,22,1]];
let agN=0;
function logo(cls,bg){const id='ag'+(agN++),a=bg?'#63C9FA':'var(--acc)',l=bg?'#A5E6FF':'var(--glow)';
  return `<svg class="${cls||''}" viewBox="0 0 180 180" aria-hidden="true"><defs><radialGradient id="${id}"><stop offset="0%" style="stop-color:${l};stop-opacity:.85"/><stop offset="35%" style="stop-color:${a};stop-opacity:.38"/><stop offset="70%" style="stop-color:${a};stop-opacity:.10"/><stop offset="100%" style="stop-color:${a};stop-opacity:0"/></radialGradient></defs>
  ${bg?'<rect width="180" height="180" rx="39" fill="#101C30"/>':''}
  <g style="fill:${a}">${AG_SQ.map(([x,y,w,o])=>`<rect x="${x}" y="${y}" width="${w}" height="${w}" rx="4" opacity="${o}"/>`).join('')}</g>
  <circle cx="39" cy="126" r="16" style="stroke:${l}" stroke-width="1.5" fill="none" opacity="0.6"/><circle cx="39" cy="126" r="23" style="stroke:${l}" stroke-width="1.5" fill="none" opacity="0.2"/>
  <circle cx="137" cy="25" r="20" fill="url(#${id})"/><circle cx="137" cy="25" r="3.5" style="fill:${bg?'#E4F7FF':'var(--glow)'}"/></svg>`}
const ckSVG='<svg class="ck" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const brand=()=>`<div class="brand">${logo("",true)}DOPAMINE TRIGGER</div>`;

/* ---------- 文言・選択肢 ---------- */
const MED='本アプリは、日常生活における習慣づくりを支援するものです。医療行為や精神疾患の診断・治療を目的としたものではありません。気分の落ち込みや意欲の低下が続き、日常生活に支障がある場合は、医療機関への相談をご検討ください。';
const GOALS=[
 {id:'muscle',label:'運動・筋トレ',ex:['腹筋を1回','スクワットを1回','ウェアに着替える','ヨガマットを敷く','靴をはいて外に出る']},
 {id:'study',label:'勉強・資格',ex:['参考書を開く','問題を1問読む','英単語を1つ見る','学習アプリを開く','机に座る']},
 {id:'read',label:'読書',ex:['本を開く','1行だけ読む','本を手に取る','電子書籍アプリを開く','枕元に本を置く']},
 {id:'food',label:'食生活',ex:['水を1杯飲む','野菜をひと口目に','お菓子を棚にしまう','ひと口ごとに箸を置く','食べたものを1行メモ']},
 {id:'sleep',label:'早寝・早起き',ex:['スマホを充電器に置く','寝室の照明を落とす','アラームを1つセット','カーテンを開ける','起きたら伸びを1回']},
 {id:'tidy',label:'片づけ・家事',ex:['物を1つ戻す','ゴミを1つ捨てる','机を1か所拭く','食器を1枚洗う','服を1枚たたむ']},
 {id:'journal',label:'日記・メモ',ex:['日記アプリを開く','日付だけ書く','よかったことを1つ書く','手帳を開く','今の気分を1語で書く']},
 {id:'side',label:'副業・仕事',ex:['作業ファイルを開く','PCの電源を入れる','アイデアを1行メモ','やることを1つ書く','タイマーをセットする']},
 {id:'other',label:'その他',ex:['道具を手に取る','始める場所に立つ','アプリを開く','最初の1つだけやる','準備を1つだけする']}
];
const TRIG=['帰宅してスマホを置いたら','朝、歯みがきをしたら','寝る前にベッドに入ったら','コーヒーを淹れたら'];
const RCHIPS=[['好きな飲み物','コーヒーをひと口飲む'],['音楽','好きな曲を1曲聴く'],['香り','好きな香りをかぐ']];
const RCOND=['すぐにもらえる','手間なく毎日続けられる','次の行動を邪魔しない','後から困らない','本当に嬉しい'];
const CAUSES=[
 ['忙しかった','忙しい日でもできるように、5秒タスクはそのまま小さく。きっかけを、毎日必ずする行動に重ねるのも一つの方法です。'],
 ['疲れていた','疲れている日は、5秒タスクだけで達成です。もう一段小さくしてもかまいません。'],
 ['忘れていた','道具を目に入る場所に置く、毎日する行動の直後に重ねるなど、思い出しやすい形を試してみましょう。'],
 ['ハードルが高かった','5秒タスクを、もう少し小さくしてみましょう。プランからいつでも変えられます。'],
 ['その他','理由は何でも大丈夫です。今日は5秒から。']
];
// Dr.ハビットのひとこと：使い始めた日を1日目として順に表示。101日目以降は31日目から繰り返す
const DAILY=[
 'ようこそ。今日は、5秒タスクをして、TAPを1回押すだけで十分です。',
 '2日目。昨日と同じ5秒で大丈夫。増やさなくていいんです。',
 'やる気がなくても、5秒なら始められます。始めることを、習慣に。',
 '押したあとの小さな「よし」も、立派なごほうびです。',
 'ごほうびを使うなら、行動の直後に。順番を変えるだけで十分です。',
 '疲れている日ほど、5秒タスクだけ。小さくするのは手抜きではなく設計です。',
 '1週間、おつかれさまです。できた日を数えてみてください。',
 '私も最初は腹筋1回からでした。1回で終わる日も、たくさんありました。',
 'やると決めたら、考える前に5秒だけ動いてみましょう。',
 'やる気は、やり始めたあとに出てくることがあります。',
 '5秒で終えた日も、長く続けた日も、同じ達成です。',
 '忘れてしまうなら、毎日必ずする行動のすぐあとに重ねてみましょう。',
 '始める場所に道具を置いておくと、明日の自分が少し楽になります。',
 '2週間。空いた日があっても、ここに戻ってきたことが大切です。',
 'うまくいかない日は、5秒タスクがまだ大きすぎるサインかもしれません。',
 '気分が乗らない日は、5秒だけやって、あとは休んでください。',
 '続くかどうかは、意志の強さより仕組みで決まることが多いです。',
 'できた日を数えましょう。できなかった日は数えなくていい。',
 '習慣沼から抜け出せなかったのは、あなたのせいではなく、やり方が合わなかっただけです。',
 '「5秒だけ」と決めると、始めるハードルがぐっと下がります。',
 '3週間。同じ時間、同じ場所で続けると、体が先に思い出しやすくなります。',
 '人と比べたくなったら、自分のカレンダーを眺めてみてください。',
 '寝る前にスマホを遠ざけるだけで、明日の朝が少し変わります。',
 '記録がうれしいなら、それも立派なごほうびです。',
 '5秒のあとに続けたくなったら続けてOK。やめたくなったら、そこで終わりでOK。',
 '考えすぎて止まったら、最初の5秒だけ決めて動きましょう。',
 '完璧な30日より、何度でも戻ってこられる30日を。',
 '空いた日のあとは、5秒タスクだけで再開できます。',
 '最初の1か月は、無理のない範囲で。量より、始めることを。',
 '30日目。ここまで付き合ってくれて、ありがとうございます。明日も5秒から。',
 '2か月目へ。5秒タスクは、そのままで大丈夫です。',
 '物足りなくなったら、5秒のあとにもう少し。増やすのは気が向いた日だけで。',
 'ごほうびに慣れてきたら、別の小さな楽しみに替えてみましょう。',
 '「できた」と押す瞬間を、少しだけ味わってみてください。',
 '調子のいい日に頑張りすぎると、次の日が重くなりがちです。今日も5秒から。',
 '予定が崩れた日は、5秒タスクだけ守れたら十分です。',
 '始めにくいときは、その前の準備を5秒タスクにしてみましょう。',
 '誰かの記録に応援を送ることも、自分が続ける力になります。',
 '習慣は、気合いより「きっかけ」で動きます。いつ、何のあとにやるか決めていますか？',
 '休むのも計画のうち。休んだ翌日は、5秒から戻りましょう。',
 'できない日が続くのは、怠けではなく、ほかのことが大変なサインかもしれません。',
 '5秒の行動と、すぐのごほうび。この繰り返しがドーパミントリガー法の土台です。',
 '「今日はやめておこう」と思ったら、5秒だけやってから決めてみましょう。',
 '道具の置き場所を変えるだけで、始めやすさは変わります。',
 'スマホを開く前に、5秒タスク。順番を入れ替えるだけでも試す価値があります。',
 'ふりかえりは短くていい。うまくいったことを1つだけ思い出しましょう。',
 '習慣が崩れたときのために、最低ラインは5秒タスクにしておきましょう。',
 '迷ったら、いちばん小さいほうを選んでください。',
 '落ち込みが2週間以上続くときは、ひとりで抱えずに医療機関に相談してください。',
 '50日目。ここまで続けてきた自分に、小さなごほうびを。',
 'ごほうびは大きくなくていい。すぐもらえて、毎日続けられるものを。',
 'いつもの時間にできなくても大丈夫。その日できるタイミングで5秒を。',
 '疲れが抜けない日は、睡眠を優先してください。習慣は逃げません。',
 '新しい習慣を足したくなったら、今の習慣が5秒で回っているか確かめてから。',
 '「完璧にやる」より「やめない」。続く人によくある考え方です。',
 'カレンダーの空白は、失敗ではなく休符です。',
 '今日できたことを、1つ思い出してみてください。それで十分です。',
 'やる気が高い日も低い日も、5秒タスクは同じ。だから続けられます。',
 '道具が見えないと、行動は始まりにくいもの。目に入る場所に置いてみましょう。',
 '60日目。始めた頃の自分に、今の様子を教えてあげたいですね。',
 '誰かと比べるより、先月の自分と比べてみましょう。',
 '「やらなきゃ」より「5秒だけやってみる」。言い方を変えるだけで軽くなります。',
 'タイマーを使うと、終わりが見えて始めやすくなります。',
 '調子が悪い日は、5秒タスクをさらに小さくしてかまいません。',
 '週末は生活のリズムが変わりがち。週末用のきっかけを決めておくのも一つの方法です。',
 '誰かの「できた」を見ると、始めやすくなることがあります。TEAMをのぞいてみてください。',
 'うまくいった日の条件をメモしておくと、次にまねしやすくなります。',
 '生活が変われば、習慣も揺れて当たり前。揺れたら、5秒に戻るだけです。',
 '季節が変わると習慣も揺れます。朝が寒い日は、きっかけを少し後ろにずらしても大丈夫。',
 '70日目。小さな積み重ねが、ちゃんとここにあります。',
 '「今日はダメだった」と思った日も、このアプリを開いたこと自体が一歩です。',
 '始められない日は、5秒タスクを声に出して言ってみましょう。',
 '習慣が増えても、1つ1つは5秒から。',
 'できた日の自分を、少しだけほめてください。',
 '止まったら、きっかけ・置き場所・ごほうびのどれか1つを見直してみましょう。',
 '長く続けるコツは、がんばりすぎないこと。今日も5秒で十分です。',
 '予定外の日こそ、5秒タスクが味方になります。',
 '習慣づくりに「遅い」はありません。何度でも始め直せます。',
 '自分に厳しくなりそうなときは、友だちにかける言葉を自分にもかけてみましょう。',
 '80日目。ここまでの記録を、LOGで眺めてみてください。',
 'やる前の「面倒くさい」は、始めて5秒で小さくなることが多いです。',
 '1つの習慣が回り始めたら、次の習慣も同じ5秒から。',
 '寝る前の数分をスマホ以外に使うと、翌朝が少し軽くなるかもしれません。',
 '記録は、あなたが続けてきた証拠です。',
 '気持ちが沈む日は、5秒タスクより休むことを優先してください。',
 '完璧な日はなくていい。5秒の日がたくさんあれば十分です。',
 'ごほうびを忘れていたら、今日は1つ用意してみましょう。',
 '疲れを感じたら、5秒タスクを見直す合図。もっと小さくして大丈夫です。',
 '誰かに「続けてるよ」と話してみると、続ける力になることがあります。',
 '90日目。5秒の習慣が、生活の一部に近づいています。',
 'この先も、やることは同じ。5秒から始めるだけです。',
 '長く休んだあとも、5秒タスクで戻ってこられます。',
 '行動は、小さく分けるほど始めやすくなります。',
 '今日の5秒は、明日の自分への小さな贈り物です。',
 'できた日も、できなかった日も、あなたの習慣づくりの一部です。',
 '「続けている自分」は、もうここにいます。',
 '始める場所、始める時間、始める合図。どれか1つが決まっていれば十分です。',
 'ここまで来たあなたなら、つまずいても戻ってこられます。',
 '明日で100日目。数字よりも、続けてきた日々そのものを大切に。',
 '100日目。ここまで一緒に歩いてくれて、ありがとうございます。明日からも、たった5秒から。'
];
const WEEKHINT=[
 ['ごほうび','記録だけでは物足りないと感じたら、普段の楽しみを1つ加えてみましょう。'],
 ['環境','始める場所に道具を出しておくと、5秒で始めやすくなります。'],
 ['タスク','5秒タスクが重く感じたら、もう一段小さくしてかまいません。'],
 ['再開','空いた日のあとは、5秒タスクだけで再開できます。'],
 ['ごほうび','ごほうびは補助輪のようなもの。なくても始められる日が増えてきたら、少しずつ減らしてもかまいません。'],
 ['きっかけ','毎日必ずする行動の直後に重ねると、思い出しやすくなります。']
];
const PHASES=[['行動を小さくする','5秒で終わる最初の一歩を決めます。重く感じたら、もう一段小さくしてかまいません。'],['始めやすい環境','道具や場所を整えて、始めるまでの手間を減らします。'],['行動とごほうび','行動の直後に、記録や普段の楽しみを置きます。'],['無理なく積み重ねる','量より、始めた日を重ねます。最初の1か月は広げすぎないこと。'],['見直しながら続ける','止まったら、5秒タスクやきっかけを小さく直して、また始めます。']];
// 逆引き早見表：困りごと → noteのテクニック（refはnoteの見出し番号）
const SGROUPS=[['start','始めるとき'],['keep','続けるとき'],['reward','ごほうび'],['bad','悪習慣・誘惑'],['back','崩れたとき']];
const SCENES=[
 {id:'start',g:'start',q:'始められない',sub:'腰が重い、やる気が出ない',tips:[
  ['5秒ルール','2-1','5秒でも重いなら、まだ大きすぎるサインです。「腹筋1回」が重ければ「マットを敷く」まで小さくして大丈夫です。'],
  ['0秒スタート','2-1','考え始めると、脳はやらない理由を探します。やると決めたら、考える前に体を動かします。'],
  ['作業興奮','2-1','やる気は、動き始めたあとに出てきます。気分を待たずに、まず5秒だけ。']],act:'task'},
 {id:'what',g:'start',q:'5秒タスクが決まらない',sub:'何から始めればいいかわからない',tips:[
  ['ベビーステップ','2-1','目標を、時間の流れに沿って分けていき、いちばん最初の一手を見つけます。例：本を手に取る → 本を開く。'],
  ['最低・標準・理想の3段階','4-2','5秒タスク（最低ライン）とは別に、余裕がある日のメニューも決めておくと迷いません。'],
  ['60〜70点で始める','4-2','設計に時間をかけすぎないこと。修正はあとから何度でもできます。']],act:'task'},
 {id:'forget',g:'keep',q:'忘れてしまう',sub:'気づいたら1日が終わっている',tips:[
  ['ハビットスタッキング','2-2','毎日必ずする行動の直後にくっつけます。例：歯みがきをしたら、腹筋1回。'],
  ['実行環境固定','2-2・4-3','道具を出しっぱなしにして、いつも同じ場所で。目に入れば思い出せます。'],
  ['if-thenプランニング','2-2','「もし残業で遅くなったら、5秒タスクだけ」のように、例外の日の動きも先に決めておきます。']],act:'trigger'},
 {id:'too',g:'keep',q:'やりすぎてしまう',sub:'張り切って、反動で止まる',tips:[
  ['最初の1か月は理想メニューを封印','4-5','余裕があっても、最初の1か月は5秒タスク（多くて標準メニュー）まで。最低ラインで終わることに慣れる期間です。'],
  ['最低ラインをぶらさない','2-1','できる日が増えても、毎日の基準は5秒のまま。基準を上げると、不調の日に止まりやすくなります。'],
  ['ツァイガルニック効果','2-2','「もう少しやりたい」で終えると、次に始めやすくなります。']]},
 {id:'meaning',g:'keep',q:'意味を感じない',sub:'結果が出なくてやめたくなる',tips:[
  ['達成ログと可視化','2-3','結果はすぐには変わりません。きろくのカレンダーで、始めた日の積み重ねを眺めてみてください。'],
  ['「〜な人」を目指す','2-4','「筋トレする」ではなく「自分との約束を守れる人になる」。行動の意味が変わります。'],
  ['自己効力感','2-4','小さな「できた」の積み重ねが、「自分はできる」という感覚を育てます。']],act:'log'},
 {id:'alone',g:'keep',q:'ひとりだと続かない',sub:'誰にも見られていないと甘くなる',tips:[
  ['パブリック・コミットメント','2-2','家族や友人に宣言する、記録を公開するなど、外からの目線を少しだけ借ります。'],
  ['他人を巻き込む','4-3','「今日もやりました」と一言報告するだけでも十分です。']],act:'all'},
 {id:'noreward',g:'reward',q:'ごほうびが思いつかない',sub:'何を選べばいいかわからない',tips:[
  ['まずは記録をごほうびに','4-4','5秒タスクのあとに1タップ。記録がうれしいなら、それで十分です。'],
  ['普段の楽しみの順番を変える','4-4','新しく作らなくて大丈夫。コーヒーを淹れる → 本を開く → 飲む、のように順番を少し変えます。'],
  ['ごほうびを選ぶ5つの条件','4-4','すぐにもらえる／手間なく毎日続けられる／次の行動を邪魔しない／後から困らない／本当に嬉しい。']],act:'reward'},
 {id:'stopper',g:'reward',q:'ごほうびで止まってしまう',sub:'動画を見始めて、そのまま終わる',tips:[
  ['次の行動を邪魔しないものを','2-3','動画やSNSのように時間を取る楽しみは、その日の行動が終わったあとに回します。'],
  ['行動中の心地よさ','2-3','好きな音楽やお茶など、行動しながら楽しめるものを選ぶと続きにつながります。']],act:'reward'},
 {id:'tempt',g:'bad',q:'誘惑に負けた',sub:'スマホ・お菓子・物欲',tips:[
  ['トリガー遮断・摩擦を増やす','1-3','スマホは別の部屋で充電、お菓子は見えない棚へ。手に取るまでを面倒にします。'],
  ['代替報酬を用意する','1-3','流されそうなときの、ほかの楽しみを3つ持っておきます。'],
  ['完全禁止を避ける','1-3','いきなりゼロは難しいもの。回数を減らすところからで大丈夫です。']]},
 {id:'night',g:'bad',q:'夜スマホがやめられない',sub:'夜更かしして朝ギリギリ',tips:[
  ['無意識の時間を置き換える','導入','新しく時間を作らず、スマホを触る時間の5秒だけを置き換えます。'],
  ['デジタルデトックス','3-2','寝室にスマホを持ち込まない。まずは10分だけ通知を切ってみます。'],
  ['良質な睡眠','3-2','起きる時間を固定し、寝室を寝るためだけの場所にします。']]},
 {id:'urge',g:'bad',q:'衝動が止まらない',sub:'不安になると、つい手が伸びる',tips:[
  ['衝動のピークをやり過ごす','1-3','衝動は数分〜数十分でピークを過ぎます。「いま来ているな」と眺めて、5分だけ待ってみます。'],
  ['逃避先を固定する','1-3','深呼吸を1回、水をひと口、窓を開ける。5秒でできる逃げ場所を決めておきます。'],
  ['例外日を先に作る','1-3','「土曜の夜は自由」のように、上限つきの自由を先に決めておきます。']]},
 {id:'broken',g:'back',q:'崩れてしまった',sub:'何日も空いて戻りづらい',tips:[
  ['再開速度が最重要','3-3','大切なのは連続記録より、戻るまでの速さ。次の日は5秒タスクとごほうびだけに戻ります。'],
  ['休んだ分は取り返さない','3-3・4-5','まとめて取り返そうとすると、また重くなります。今日の5秒だけで達成です。'],
  ['3日以上空いたら見直す','4-5','「何がきっかけで止まった？」と振り返り、5秒タスクを小さくするか、時間や場所を変えます。']],act:'task'},
 {id:'blame',g:'back',q:'自分を責めてしまう',sub:'また続かなかった、と落ち込む',tips:[
  ['0か100思考を捨てる','3-3','「何％できたか」で考えます。できなかった1日で、積み重ねはゼロになりません。'],
  ['自分を責めない','3-3','親友が同じ状況なら、何と声をかけますか。最後は「また次の一歩から」で終えます。']]},
 {id:'compare',g:'back',q:'人と比べてしまう',sub:'周りはすぐ結果を出している',tips:[
  ['比較ではなく観察','3-3','「自分はダメ」ではなく「今日は睡眠不足だった」と、事実だけを見ます。原因が見えれば、対策を考えられます。'],
  ['昨日の自分と比べる','2-4','1か月前にはできなかったことが、いまは当たり前になっていないか、カレンダーで確かめてみてください。']],act:'log'},
 {id:'tired',g:'back',q:'疲れている・気分が落ちている',sub:'何もする気になれない',tips:[
  ['5秒タスクだけで達成','4-5','疲れている日は、5秒だけで満点です。もう一段小さくしてもかまいません。'],
  ['生活の土台を整える','3-2','睡眠・朝日・少しの運動・書き出す・脳を休ませる。どれか1つからで十分です。'],
  ['休むことを優先する','3-1','眠れない、食べられない、起き上がるのもつらい状態が続くときは、習慣づくりより休養を優先し、医療機関に相談してください。']]}
];
// みんな（試作版の見本データ）
const MATES=[
 {nm:'aoi',m:1.0,t:88,d:0,decl:''},{nm:'nami',m:.9,t:52,d:1,decl:'毎日、本をひらく。'},{nm:'mugi',m:.88,t:40,d:1,decl:'机に向かうところから。'},
 {nm:'sora',m:.75,t:121,d:1,decl:'帰宅したら、まず1回。'},{nm:'kumo',m:.62,t:27,d:0,decl:''},{nm:'hana',m:.5,t:33,d:1,decl:'水を1杯飲んでから朝ごはん'},
 {nm:'riku',m:.38,t:19,d:0,decl:''},{nm:'yuki',m:.25,t:7,d:0,decl:''}
];
const AUTHOR={nm:'Dr.ハビット',decl:'朝、腹筋1回から。',d:1};

/* ---------- 状態 ---------- */
const uid=()=>Math.random().toString(36).slice(2,10);
let S=null, demo=false, obStep=0, obMode='new', draft=null, hintScene=null, calOff=0, logYear=0, logOff=0, logFilter='all', logSel=null, chartBy='week',
    rankBy='month', rankOff=0, allTab='feed', planTab='design', editKey=null, confirmKey=null, restartSkip={}, causeSel=null, busy=false,
    shareT='days', shareTheme='night', shareSize='sq', shareHab=false, shareText=null, customOpen=false, customErr='', memoOpen=false, calView='month';
const H=()=>S.habits[S.cur];
const active=()=>S.habits.filter(h=>!h.archived);
function mkPlan(p){p=p||{};return{goal:p.goal||'other',goalText:p.goalText||'',task:p.task||'',trigger:p.trigger||'',env:p.env||'',reward:p.reward||'',rewardsOld:p.rewardsOld||[],rule:p.rule||''}}
function newHabit(plan){return{id:uid(),plan:mkPlan(plan),start:ymd(today()),records:{},sessions:[],causes:[],archived:false,monthHint:false}}
function fix(s){
  s.v=4;s.habits=(s.habits||[]).map(h=>({id:h.id||uid(),plan:mkPlan(h.plan),start:h.start||ymd(today()),records:h.records||{},sessions:h.sessions||[],causes:h.causes||[],archived:!!h.archived,monthHint:!!h.monthHint}));
  s.prefs={nick:'あなた',pub:false,declPub:false,decl:'',theme:'dark',sound:false,cheerRecv:true,cheerNotify:true,...(s.prefs||{})};
  if(s.prefs.themeV!==2){if(s.prefs.theme==='auto')s.prefs.theme='dark';s.prefs.themeV=2}  // 既定をダークに変更（12/8）
  s.cheers=s.cheers||{};s.timer=s.timer||null;
  if(!s.habits[s.cur]||s.habits[s.cur].archived)s.cur=Math.max(0,s.habits.findIndex(h=>!h.archived));
  return s}
// 旧データ（v3）の移行：元データは消さずに残す。複数のごほうびは本人が選ぶまで「以前のごほうび」に保管。公開・音は安全側（オフ）へ。
function fromV3(o){
  return fix({habits:o.habits.map(h=>{const p=h.plan||{},rw=p.rewards||(p.reward?[{v:p.reward}]:[]),sessions=[];const rec={};
    Object.entries(h.records||{}).forEach(([k,r])=>{rec[k]={note:r.note||'',t:null};if(r.min>0)sessions.push({id:uid(),d:k,sec:r.min*60})});
    return{plan:{goal:p.goal,goalText:p.goalText,task:(p.menu||[])[0]||'',trigger:p.trigger||'',reward:rw.length===1?rw[0].v:'',rewardsOld:rw.length>1?rw.map(r=>r.v):[]},start:h.start,records:rec,sessions,causes:h.causes||[]}}),
    cur:o.cur||0,prefs:{nick:(o.prefs&&o.prefs.nick)||'あなた'}})}
function load(){if(!KEY)return null;
  try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.habits&&s.habits.length)return fix(s)}catch(e){}
  return null}
function writeLocal(){if(!KEY)return false;try{localStorage.setItem(KEY,JSON.stringify(S||{habits:[]}));return true}catch(e){return false}}
function saveMeta(){try{MKEY&&localStorage.setItem(MKEY,JSON.stringify(META))}catch(e){}}
// 保存：端末にすぐ書き、少し待ってからサーバーへ送る（電波がなくても記録は消えない）
function save(){if(demo)return true;const ok=writeLocal();editSeq++;META.dirty=true;saveMeta();schedulePush();return ok}
function applyTheme(){const t=S?S.prefs.theme:'dark';if(t&&t!=='auto')document.documentElement.dataset.theme=t;else delete document.documentElement.dataset.theme}

function demoState(){
  const t=today(),start=add(t,-47),rec={},off=new Set([3,8,9,10,17,25,26,27,33,38,44]),ses=[];
  const notes={1:'眠かったけど開いた',6:'そのまま10ページ',31:'15分続いた'};
  for(let i=0;i<47;i++){if(off.has(i))continue;const k=ymd(add(start,i));rec[k]={note:notes[i]||'',t:null};
    const r=(i*37%100)/100;if(r<i/47*.8)ses.push({id:uid(),d:k,sec:(r<.25?25:r<.45?15:5)*60})}
  const rec2={},rec3={};for(let i=20;i<47;i++){if(i%3)rec2[ymd(add(start,i))]={note:'',t:null};if(i%2===0&&i>30)rec3[ymd(add(start,i))]={note:'',t:null}}
  return fix({habits:[
    {plan:{goal:'read',goalText:'読書',task:'本を開く',trigger:'コーヒーを淹れたら',env:'本をテーブルに置く',reward:'コーヒーをひと口飲む'},start:ymd(start),records:rec,sessions:ses},
    {plan:{goal:'muscle',goalText:'筋トレ',task:'腹筋を1回',trigger:'帰宅してスマホを置いたら'},start:ymd(add(start,20)),records:rec2,sessions:[]},
    {plan:{goal:'study',goalText:'資格の勉強',task:'参考書を開く'},start:ymd(add(start,30)),records:rec3,sessions:[]}],
    cur:0,prefs:{nick:'あなた',pub:false}})}

/* ---------- 集計 ---------- */
const daysOf=hs=>{const s=new Set();hs.forEach(h=>Object.keys(h.records).forEach(k=>s.add(k)));return s};
// 再開：初回達成のあと、3暦日以上の空白をはさんだ次の達成を1回（例：1日達成・2〜4日空白・5日達成＝1回）
function restartDays(h){const ks=Object.keys(h.records).sort(),r=[];for(let i=1;i<ks.length;i++)if(diff(parse(ks[i-1]),parse(ks[i]))>=4)r.push(ks[i]);return r}
const restarts=h=>restartDays(h).length;
const focusSec=hs=>hs.reduce((n,h)=>n+h.sessions.reduce((m,x)=>m+x.sec,0),0);
function monthCount(set,y,m){let n=0;set.forEach(k=>{const d=parse(k);if(d.getFullYear()===y&&d.getMonth()===m)n++});return n}
function blank(h){const ks=Object.keys(h.records).sort(),k=ymd(today());if(h.records[k]||!ks.length)return 0;return diff(parse(ks[ks.length-1]),today())-1}
const dayNo=h=>diff(parse((h||H()).start),today())+1;
const firstMonth=h=>dayNo(h)<=30;
const isRestartDay=(h,k)=>restartDays(h).includes(k);
const todaySec=h=>h.sessions.filter(x=>x.d===ymd(today())).reduce((n,x)=>n+x.sec,0);

/* ---------- 音と振動（初期オフ・任意） ---------- */
let AC;function chime(){if(!S||!S.prefs.sound)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const t=AC.currentTime;
  [784,1175].forEach((f,i)=>{const o=AC.createOscillator(),g=AC.createGain(),s=t+i*.08;o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(.12,s+.012);g.gain.exponentialRampToValueAtTime(.001,s+.38);o.connect(g);g.connect(AC.destination);o.start(s);o.stop(s+.4)})}catch(e){}}
const buzz=p=>{try{S.prefs.sound&&navigator.vibrate&&navigator.vibrate(p)}catch(e){}};

/* ---------- 画面切り替え ---------- */
const VIEWS=['welcome','login','loading','ob','today','log','share','all','hint','plan','settings'];let curView='today',backView='today';
const TABS=[['today','home','TODAY','きょう'],['log','chart','LOG','きろく'],['all','people','TEAM','みんな'],['hint','bulb','GUIDE','逆引き早見表'],['plan','map','PLAN','プラン']];
$('#tabs .in').innerHTML=TABS.map(t=>`<button data-tab="${t[0]}" aria-label="${t[3]}">${ic(t[1])}<span aria-hidden="true">${t[2]}</span></button>`).join('');
function show(v){if(v==='settings'&&curView!=='settings')backView=curView;curView=v;
  VIEWS.forEach(n=>$('#v-'+n).hidden=n!==v);
  const tabbed=['today','log','all','hint','plan','settings'].includes(v);
  $('#tabs').hidden=!tabbed;document.body.classList.toggle('notabs',!tabbed);
  document.querySelectorAll('#tabs button').forEach(b=>b.setAttribute('aria-current',b.dataset.tab===v?'page':'false'));
  ({welcome:rWelcome,login:rLogin,loading:rLoading,ob:rOb,today:()=>rToday(),log:rLog,share:rShare,all:rAll,hint:rHint,plan:rPlan,settings:rSettings})[v]();
  window.scrollTo(0,0);
}
function chipsHTML(attr,always){const k=ymd(today());const hs=active();if(hs.length<2&&!always)return'';
  return `<div class="chips" role="group" aria-label="習慣">${hs.map(h=>{const i=S.habits.indexOf(h);return `<button class="chip" data-${attr}="${i}" aria-pressed="${i===S.cur}">${hIcon(h)}${esc(h.plan.goalText)}${h.records[k]?'<span class="ck" aria-label="達成済み">✓</span>':''}</button>`}).join('')}</div>`}

/* ---------- Welcome・初期設定 ---------- */
// iPhone/iPadのブラウザで開いているとき（ホーム画面のアプリとはログインが別になる）
function needHome(){return isIOS&&!standalone}
function rWelcome(){
  $('#v-welcome').innerHTML=`<div class="top">${brand()}</div>
    ${logo('',false).replace('<svg class=""','<svg style="width:180px;height:180px;margin:24px auto 6px;display:block"')}
    <div class="stack center" style="gap:10px"><div class="en">5 SECONDS</div><h1 style="font-size:36px">たった5秒から、<br>習慣は変わる。</h1>
    <p class="soft">小さな行動とごほうびを重ねて、<br>続けやすい習慣を育てていこう。</p></div>
    <div class="flowcard"><div><b>5秒タスク</b><span>小さく始める</span></div><i>→</i><div><b>すぐごほうび</b><span>達成を楽しむ</span></div><i>→</i><div><b>繰り返す</b><span>習慣を育てる</span></div></div>
    <p class="soft center">始めることを、習慣に。</p>
    <div class="stack" style="margin-top:auto;gap:14px">
      ${needHome()?`<div class="card" style="gap:10px"><div class="en">FIRST STEP</div><b>先にホーム画面に追加してください</b>
        <p class="xs soft">iPhoneでは、Safariとホーム画面のアプリでログインが別々になります。ホーム画面のTRIGGERからログインすれば、1回で済みます。</p>
        <ol class="pl sm" style="margin:0"><li>Safariの ${ic('share')} 共有ボタンを押す（「…」の中にある場合もあります）</li><li>「ホーム画面に追加」→「追加」を押す</li><li>ホーム画面の <b>TRIGGER</b> を開いて「はじめる」</li></ol></div>
      <button class="btn ghost sm" data-go="login">Safariのままはじめる</button>`:`<button class="btn" data-go="login">はじめる <span aria-hidden="true">→</span></button>
      <p class="xs soft center" style="margin-top:-4px">すでに使っている方も、こちらからログインできます。</p>`}
      <div><div class="en">ABOUT THIS APP</div><p class="sm soft" style="margin-top:4px">${MED}</p></div>
    </div>`}
const STEPS=['goal','first','reward','done'];
function saveDraft(){if(obMode==='new')try{localStorage.setItem(DRAFT,JSON.stringify({step:obStep,draft}))}catch(e){}}
function startOb(mode){obMode=mode;obStep=0;draft=mkPlan();
  if(mode==='new'){try{const d=JSON.parse(localStorage.getItem(DRAFT));if(d&&d.draft){draft=mkPlan(d.draft);obStep=Math.min(d.step||0,2)}}catch(e){}}
  show('ob')}
let exMore=false;
function exMoreHTML(G){const others=GOALS.filter(g=>g.id!==G.id&&g.id!=='other'&&g.ex.length);
  const open=exMore||G.id==='other'||others.some(g=>g.ex.includes(draft.task));
  const body=others.map(g=>`<div class="exg"><div class="exl">${ic(GIC[g.id])}<span>${g.label}</span></div><div class="opts">${g.ex.map(a=>`<button class="opt" data-task="${esc(a)}" aria-pressed="${draft.task===a}">${esc(a)}</button>`).join('')}</div></div>`).join('');
  return G.id==='other'?`<div class="exmore">${body}</div>`:`<button class="linkbtn" data-exmore aria-expanded="${open}">${open?'ほかの習慣の例を閉じる':'ほかの習慣の例も見る'}</button>${open?`<div class="exmore">${body}</div>`:''}`}
function stepOk(st){return st==='goal'?!!draft.goalText.trim():st==='first'?!!draft.task.trim():true}
function rOb(){
  const st=STEPS[obStep],G=GOALS.find(g=>g.id===draft.goal)||GOALS[5];let h='',nl='次へ <span aria-hidden="true">→</span>',note='';
  const hd=st==='done'?`<div class="top">${brand()}</div>`:`<div class="top"><button class="sqbtn" id="ob-back" aria-label="${obStep===0?'やめる':'戻る'}">${ic('back')}</button>${brand()}</div>
    <div class="stack" style="gap:10px"><div class="en">STEP ${obStep+1} / 3</div><div class="prog">${[0,1,2].map(i=>`<i class="${i<=obStep?'on':''}"></i>`).join('')}</div></div>`;
  if(st==='goal')h=`<div class="ttl"><div class="en">YOUR GOAL</div><h1>どんな習慣を育てたい？</h1></div><p class="soft">まずは、育てたい習慣をひとつ選びます。</p>
    <div class="goals">${GOALS.map(g=>{const on=draft.goal===g.id;return `<button class="goal" data-goal="${g.id}" aria-pressed="${on}">${ic(g.id==='other'?'plus':GIC[g.id])}<span>${g.label}${on?'　✓':''}</span></button>`}).join('')}</div>
    ${draft.goal==='other'?`<input class="inp" type="text" data-in="goalText" maxlength="20" value="${esc(GOALS.some(g=>g.label===draft.goalText)?'':draft.goalText)}" placeholder="例：英語の勉強" aria-label="育てたい習慣（自由入力）">`:''}`;
  if(st==='first')h=`<div class="ttl"><div class="en">YOUR FIRST MOVE</div><h1>最初の一歩を、小さく。</h1></div><p class="soft">${esc(draft.goalText||'習慣')}を始めるための、5秒でできる行動を選びましょう。下の例から選ぶか、自分で書いてもかまいません。</p>
    <div class="card"><b>5秒タスク</b><input class="inp" type="text" data-in="task" maxlength="30" value="${esc(draft.task)}" placeholder="自分で書く（例：〇〇を1回）" aria-label="5秒タスク">
      ${G.ex.length?`<div class="opts">${G.ex.map(a=>`<button class="opt" data-task="${esc(a)}" aria-pressed="${draft.task===a}">${esc(a)}</button>`).join('')}</div>`:''}
      ${exMoreHTML(G)}</div>
    <details class="acc" ${draft.trigger?'open':''}><summary><span><b style="display:block;font-size:16px">行動のきっかけ（任意）</b><span class="sm soft">いつ、何のあとに始める？</span></span>${ic('down')}</summary>
      <div class="body"><input class="inp" type="text" data-in="trigger" maxlength="30" value="${esc(draft.trigger)}" placeholder="例：コーヒーを淹れたら" aria-label="行動のきっかけ">
      <div class="opts">${TRIG.map(a=>`<button class="opt" data-trig="${esc(a)}" aria-pressed="${draft.trigger===a}">${esc(a)}</button>`).join('')}</div></div></details>`;
  if(st==='reward'){h=`<div class="ttl"><div class="en">YOUR REWARD</div><h1>小さな行動に、<br>小さなごほうびを。</h1></div>
    <div class="card" style="gap:4px"><div class="en">1 TAP</div><b style="font-size:17px">小さな達成を、記録する。</b><p class="soft sm">5秒タスクのあとに1タップ。<br>記録も、ごほうびになることがあります。</p></div>
    <div class="card"><div><b style="font-size:16px">ごほうび（任意）</b><p class="sm soft">普段の小さな楽しみから、ひとつ。</p></div>
      <input class="inp" type="text" data-in="reward" maxlength="30" value="${esc(draft.reward)}" placeholder="例：コーヒーをひと口飲む" aria-label="ごほうび">
      <div class="opts">${RCHIPS.map(r=>`<button class="opt" data-rw="${esc(r[1])}" aria-pressed="${draft.reward===r[1]}">${r[0]}</button>`).join('')}</div></div>
    <details class="acc"><summary><b style="font-size:16px">ごほうびを選ぶ5つの条件</b>${ic('down')}</summary><div class="body"><ul class="pl">${RCOND.map(c=>`<li>${c}</li>`).join('')}</ul></div></details>`;
    nl='習慣の設計を完了する';note='<p class="xs soft center">ごほうびは後からでも設定・変更できます。</p>'}
  if(st==='done'){const it=[['goal','目標',draft.goalText],['home','5秒タスク',draft.task],['clock','行動のきっかけ',draft.trigger],['cup','ごほうび',draft.reward]].filter(x=>x[2]);
    h=`<div class="ring-wrap"><div class="ring mid lit" role="img" aria-label="準備完了"><svg viewBox="0 0 180 180">${arcs(82,1.25,5)}</svg><span class="core">${ckSVG}</span></div></div>
    <div class="ttl center"><div class="en">READY TO START</div><h1>今日も、たった5秒から。</h1></div>
    <div class="card list" style="padding:6px 18px">${it.map(x=>`<div class="li"><span class="icb">${x[0]==='goal'?ic(GIC[draft.goal]||'other'):ic(x[0])}</span><div><div class="lb">${x[1]}</div><div class="v">${esc(x[2])}</div></div></div>`).join('')}</div>
    <p class="soft center">5秒だけでも達成。<br>できない日があっても、また始めればいい。</p>
    ${obMode==='new'?`<details class="acc"><summary><b>ホーム画面に追加する方法（任意）</b>${ic('down')}</summary><div class="body">${homeGuide()}</div></details>`:''}`;
    nl='最初の一歩へ <span aria-hidden="true">→</span>'}
  $('#v-ob').innerHTML=hd+`<div class="stack" style="gap:18px">${h}</div><div class="ob-nav">${note}<button class="btn" id="ob-next" ${stepOk(st)?'':'disabled'}>${nl}</button></div>`;
  saveDraft();
}
$('#v-ob').addEventListener('click',e=>{
  const g=e.target.closest('[data-goal]');if(g){const x=GOALS.find(y=>y.id===g.dataset.goal);draft.goal=x.id;draft.goalText=x.id==='other'?'':x.label;draft.task='';exMore=false;rOb();if(x.id==='other'){const i=$('#v-ob [data-in="goalText"]');i&&i.focus()}return}
  if(e.target.closest('[data-exmore]')){exMore=!exMore;rOb();return}
  const t=e.target.closest('[data-task]');if(t){draft.task=t.dataset.task;rOb();return}
  const tr=e.target.closest('[data-trig]');if(tr){draft.trigger=draft.trigger===tr.dataset.trig?'':tr.dataset.trig;rOb();return}
  const rw=e.target.closest('[data-rw]');if(rw){draft.reward=rw.dataset.rw;rOb();return}
  if(e.target.closest('#ob-back')){if(obStep===0){if(obMode==='add'||hasData())show(obMode==='add'?'plan':'today');return}obStep--;rOb();return}
  if(e.target.closest('#ob-next'))obNext();
});
$('#v-ob').addEventListener('input',e=>{const t=e.target;if(t.dataset.in){draft[t.dataset.in]=t.value;
  document.querySelectorAll('#v-ob [data-task]').forEach(o=>o.setAttribute('aria-pressed',o.dataset.task===draft.task));
  document.querySelectorAll('#v-ob [data-trig]').forEach(o=>o.setAttribute('aria-pressed',o.dataset.trig===draft.trigger));
  document.querySelectorAll('#v-ob [data-rw]').forEach(o=>o.setAttribute('aria-pressed',o.dataset.rw===draft.reward));
  $('#ob-next').disabled=!stepOk(STEPS[obStep]);saveDraft()}});
function obNext(){
  if(!stepOk(STEPS[obStep]))return;
  if(STEPS[obStep]==='done'){const plan=mkPlan(Object.fromEntries(Object.entries(draft).map(([k,v])=>[k,typeof v==='string'?v.trim():v])));
    if(obMode==='add'){S.habits.push(newHabit(plan));S.cur=S.habits.length-1}
    else{demo=false;const pr=S&&S.prefs;S=fix({habits:[newHabit(plan)],cur:0,prefs:pr})}
    if(!save()){toast('保存できませんでした。もう一度お試しください');return}
    try{localStorage.removeItem(DRAFT)}catch(e){}
    applyTheme();show('today');return}
  obStep++;rOb();window.scrollTo(0,0)}

/* ---------- きょう ---------- */
const gear=`<button class="sqbtn" data-go="settings" aria-label="設定">${ic('gear')}</button>`;
function fitTask(){const el=document.querySelector('#ring .core .task');if(!el)return;const core=el.parentElement,cs=getComputedStyle(core),avail=core.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight)+parseFloat(cs.paddingLeft)*0.8;
  el.style.whiteSpace='nowrap';el.style.fontSize='';let fs=parseFloat(getComputedStyle(el).fontSize);const min=17;
  while(el.scrollWidth>avail&&fs>min){fs=Math.max(min,Math.floor(fs-1));el.style.fontSize=fs+'px'}
  if(el.scrollWidth>avail){el.style.whiteSpace='normal';el.style.fontSize='18px';el.style.textWrap='balance'}}
window.addEventListener('resize',()=>fitTask());
let AN={day:'',body:'',busy:false,loaded:false,loading:false},anEdit=false,anErr='';
function dailyWord(){const n=dayNo();return DAILY[n<=DAILY.length?n-1:30+((n-1-30)%(DAILY.length-30))]}
function wordHTML(){const own=AN.day===ymd(today())&&AN.body,isA=PRO&&PRO.is_author;
  if(isA&&anEdit)return `<div class="word"><p class="by">今日のひとことを書く（Dr.ハビット）</p>
    <textarea class="inp" id="an-in" maxlength="120" rows="3" aria-label="今日のひとこと" placeholder="${esc(dailyWord())}">${esc(own||'')}</textarea>
    ${anErr?`<p class="err">${anErr}</p>`:''}<p class="sm soft">今日（日本時間）だけ、全員の画面がこの文言になります。空欄で保存すると自動の文言に戻ります。</p>
    <div class="row"><button class="btn ghost sm" data-an="cancel" style="flex:1">やめる</button><button class="btn sm" data-an="save" style="flex:1" ${AN.busy?'disabled':''}>保存</button></div></div>`;
  return `<div class="word"><p class="by">Dr.ハビットのひとこと</p><p class="txt">${esc(own||dailyWord())}</p>${isA?`<button class="link" data-an="edit" style="align-self:flex-start">${own?'今日のひとことを書き換える':'今日のひとことを書く'}</button>`:''}</div>`}
async function loadAuthorNote(){if(!sb||!USER)return;const d=ymd(today());if((AN.day===d&&AN.loaded)||AN.loading)return;AN.loading=true;
  const {data,error}=await sb.rpc('get_author_note');AN.loading=false;if(error)return;const changed=(data||'')!==AN.body;AN={day:d,body:data||'',busy:false,loaded:true,loading:false};
  if(changed&&curView==='today'&&!$('#v-today').hidden)rToday()}
function rToday(opt){opt=opt||{};loadAuthorNote();setTimeout(fitTask,0);(document.fonts&&document.fonts.ready||Promise.resolve()).then(fitTask);
  const h=H(),p=h.plan,t=today(),k=ymd(t),rec=h.records[k],v=$('#v-today');
  const demoBar=demo?`<div class="card tight between"><span class="sm soft">見本のデータを表示中</span><button class="link" data-go="leave-demo">自分の習慣をつくる →</button></div>`:'';
  if(!rec){
    v.innerHTML=`<div class="top">${brand()}${gear}</div>
      <div class="between" style="align-items:flex-start"><div class="days"><div class="en">STARTED</div><span class="num">${dayNo()}</span><small>日目</small></div><div class="date" style="margin-top:44px">${jp(t)}</div></div>
      ${chipsHTML('hab',true)}${demoBar}${restartHint(h,blank(h))}${weeklyCard(true)}
      <div class="ttl center"><div class="en">TODAY'S TRIGGER</div><h3 style="font-size:20px">今日の5秒タスク</h3></div>
      <div class="ring-wrap"><button class="ring" id="ring" aria-label="${esc(p.task)}ができたらタップ">
        <svg viewBox="0 0 180 180" aria-hidden="true">${arcs(82,1.25,0)}</svg><span class="wave"></span>
        <span class="core">${p.trigger?`<span class="when">${esc(p.trigger)}</span>`:''}<span class="task">${esc(p.task)}</span><span class="tap">TAP</span><span class="sub">できたらタップ</span>${ckSVG}</span></button></div>
      <p class="center soft">今日も、たった5秒から。</p>
      ${statsCard([h])}
      ${wordHTML()}`;
    return}
  // 達成後
  const f=opt.fresh&&!reduceMotion(),hasR=!!p.reward,d0=hasR?0:-200,dl=ms=>f?`style="animation-delay:${Math.max(0,ms+d0)}ms"`:'',sq=f?'seq':'';
  const multi=active().length>1,cm=new Date(t.getFullYear(),t.getMonth()+calOff,1);
  v.innerHTML=`<div class="top">${brand()}${gear}</div>
    ${multi?`${chipsHTML('hab',true)}<span class="date" style="align-self:flex-end;margin-top:-6px">${jp(t)}</span>`:`<div class="between" style="align-items:center">${chipsHTML('hab',true)}<span class="date" style="flex:none">${jp(t)}</span></div>`}${demoBar}
    <div class="done-hd"><div class="ring-wrap"><div class="ring lit ${f?'':'small'}" id="ring" role="img" aria-label="今日の記録がついています">
        <svg viewBox="0 0 180 180" aria-hidden="true">${arcs(82,1.25,5)}</svg><span class="wave"></span><span class="core">${ckSVG}</span></div></div>
      <div class="en" style="margin-top:6px">TRIGGER COMPLETE</div><h2>今日も、できた。</h2><p class="soft">${esc(p.task)}</p></div>
    ${hasR?`<div class="rwcard ${sq}" ${dl(0)}><div><div class="en">YOUR REWARD</div><div class="v">${esc(p.reward)}</div></div><span class="sm soft">今すぐ、ごほうびを。</span></div>`:''}
    ${isRestartDay(h,k)?`<div class="card tight ${sq}" ${dl(200)}><div class="en">RESTART</div><b>また、ここから始めよう。</b><p class="sm soft">再開 ${restarts(h)}回目。戻ってこられたことが、積み重ねです。</p></div>`:''}
    <div class="${sq}" ${dl(500)}>${multi?miniCals(cm,opt.fresh&&calOff===0):`<div class="card">${progressCard(h,cm,opt.fresh&&calOff===0)}</div>`}</div>
    <div class="${sq}" ${dl(750)}><p>5秒だけでも、今日は達成です。ここで終わっても大丈夫。</p><p class="soft">${firstMonth(h)?'最初の1か月は、無理のない範囲で。':'余裕があるときだけ。'}</p></div>
    ${monthHint(h)}
    <div class="${sq}" ${dl(750)}>${wordHTML()}</div>
    <div class="card tcard ${sq}" ${dl(750)}><div class="row" style="gap:12px;align-items:center"><span class="ticon" aria-hidden="true">${ic('clock')}</span><div><div class="en">FOCUS TIMER</div><b>もう少し続けるなら、タイマーで</b></div></div>
      <p class="xs soft">時間を選ぶと、すぐにカウントが始まります（任意）。</p>
      <div class="trow" role="group" aria-label="タイマー（任意）">${[5,15,25].map(m=>`<button data-tm="${m}" aria-label="${m}分のタイマーを始める"><span class="tn">${m}</span><span class="tu">分</span><span class="tp" aria-hidden="true">▶ スタート</span></button>`).join('')}<button data-custom aria-pressed="${customOpen}" aria-label="分数を自分で決める"><span class="tn" style="font-size:20px">${ic('pen')}</span><span class="tu">自由に</span><span class="tp" aria-hidden="true">分数を入力</span></button></div>
      ${customOpen?`<div class="row" style="margin-top:10px"><input class="inp" id="cm-in" type="number" inputmode="numeric" min="1" max="120" step="1" placeholder="1〜120" aria-label="分数（1〜120の整数）" style="flex:1"><span class="soft">分</span><button class="btn sm" id="cm-go">はじめる</button></div>${customErr?`<p class="err" style="margin-top:6px">${customErr}</p>`:''}`:''}
      ${todaySec(h)?`<p class="xs soft" style="margin-top:8px">今日の行動時間 ${jdurT(todaySec(h))}</p>`:''}</div>
    <div class="foot"><button data-memo aria-expanded="${memoOpen}">メモ（任意）${ic('down')}</button><button id="undo" style="justify-self:center">今日の記録を取り消す</button><button class="ul" data-go="share">シェア</button></div>
    ${memoOpen?`<div class="row"><input class="inp" id="note" maxlength="60" value="${esc(rec.note||'')}" placeholder="今日のひとこと" aria-label="メモ" style="flex:1"><button class="btn sm" id="note-save">保存</button></div>`:''}`;
  if(f){const r=$('#ring');requestAnimationFrame(()=>requestAnimationFrame(()=>{r.style.transitionDelay=hasR?'200ms':'0ms';r.classList.add('small')}))}
}
function statsCard(hs){const set=daysOf(hs),n=set.size;
  return `<div class="card"><div class="stats"><div><span class="num">${n}<small>日</small></span><span class="lb">累計達成日数</span></div>
    <div><span class="num">${hm(focusSec(hs))}</span><span class="lb">累計行動時間</span></div>
    <div><span class="num">${hs.reduce((a,h)=>a+restarts(h),0)}<small>回</small></span><span class="lb">再開回数</span></div></div>
    ${n?`<div class="blocks" aria-label="積み重ね ${n}日">${blocks(n)}</div>${n>100?'<p class="xs soft">大きいブロック1つ＝10日</p>':''}`:''}</div>`}
function blocks(n){const tens=n>100?Math.floor(n/10):0,ones=n>100?n%10:n;return '<i class="ten"></i>'.repeat(tens)+'<i></i>'.repeat(ones)}
function restartHint(h,bl){const k=ymd(today());
  if(bl<3||restartSkip[k+h.id])return'';
  const c=CAUSES.find(x=>x[0]===causeSel);const rule=h.plan.rule||h.plan.task;
  return `<div class="card"><div class="between"><div class="en">RESTART</div><button class="link" data-rskip>閉じる</button></div><b style="font-size:17px">また、ここから始めよう。</b>
    ${c?`<p class="sm">${c[1]}</p><p class="sm soft">再開ルール：${esc(rule)}</p>`:`<p class="sm soft">よければ、止まったきっかけを1つ選んでください（スキップできます）。</p>
    <div class="opts">${CAUSES.map(x=>`<button class="opt" data-cause="${x[0]}">${x[0]}</button>`).join('')}</div>`}</div>`}
function monthHint(h){if(firstMonth(h)||h.monthHint)return'';
  return `<div class="card tight"><div class="between"><div class="en">HINT</div><button class="link" data-mhint>閉じる</button></div><p class="sm">自然と始められるようになってきたら、少しずつ行動を広げてみましょう。今のペースが心地よければ、そのままでも大丈夫です。</p></div>`}
function calGrid(set,y,m,o){o=o||{};const t=today(),last=new Date(y,m+1,0),lead=(new Date(y,m,1).getDay()+6)%7,tk=ymd(t);let h='';
  if(!o.xs)'月火水木金土日'.split('').forEach(w=>h+=`<span class="w">${w}</span>`);
  for(let i=0;i<lead;i++)h+='<span class="c e"></span>';
  for(let d=1;d<=last.getDate();d++){const dt=new Date(y,m,d),k=ymd(dt),x=set.has(k),isT=k===tk,fut=dt>t&&!isT,pre=o.start&&k<o.start&&!x;
    const cls=`c ${x?'x':''} ${fut?'f':''} ${pre?'pre':''} ${isT?'t':''} ${isT&&o.pop?'pop':''} ${o.sel===k?'sel':''}`;
    const lab=`${m+1}月${d}日 ${x?'達成':fut?'これから':'記録なし'}`;
    h+=o.pick&&!fut?`<button class="${cls}" data-day="${k}" aria-label="${lab}">${d}</button>`:`<span class="${cls}" aria-label="${lab}">${o.xs?'':d}</span>`}
  return `<div class="cal ${o.small?'sm':''} ${o.xs?'xs':''}">${h}</div>`}
const minOffOf=start=>{const t=today(),s=parse(start);return (s.getFullYear()-t.getFullYear())*12+s.getMonth()-t.getMonth()};
function mnav(cm,attr,off,minOff,big){return `<div class="monthnav ${big?'big':''}"><button data-${attr}="-1" aria-label="前の月" ${off<=minOff?'disabled':''}>‹</button><b>${cm.getFullYear()}年${cm.getMonth()+1}月</b><button data-${attr}="1" aria-label="次の月" ${off>=0?'disabled':''}>›</button></div>`}
function progressCard(h,cm,pop){const set=daysOf([h]);
  return `<div class="between"><div class="en" style="font-size:15px">YOUR PROGRESS</div><span class="sm soft">今月 <b class="num" style="font-size:17px;color:var(--ink)">${monthCount(set,cm.getFullYear(),cm.getMonth())}</b><b style="color:var(--ink)">日</b>　累計 <b class="num" style="font-size:17px;color:var(--ink)">${set.size}</b><b style="color:var(--ink)">日</b></span></div>
    ${mnav(cm,'cal',calOff,minOffOf(h.start))}${calGrid(set,cm.getFullYear(),cm.getMonth(),{start:h.start,pop})}`}
function miniCals(cm,pop){const hs=active(),t=today(),start=hs.map(h=>h.start).sort()[0];
  return `<div class="stack" style="gap:12px"><div class="ttl"><div class="en">YOUR PROGRESS</div><h2>習慣ごとのカレンダー</h2></div>${mnav(cm,'cal',calOff,minOffOf(start),true)}
    <div class="minis">${hs.map(x=>{const i=S.habits.indexOf(x),set=daysOf([x]);
    return `<button class="mini" data-hab="${i}" aria-pressed="${i===S.cur}"><div class="nm">${hIcon(x)}${esc(x.plan.goalText)}</div>
      <div class="cnt">今月 ${monthCount(set,cm.getFullYear(),cm.getMonth())}日　累計 ${set.size}日</div>
      ${calGrid(set,cm.getFullYear(),cm.getMonth(),{small:true,start:x.start,pop:pop&&i===S.cur})}</button>`}).join('')}</div></div>`}
function weekly(){const ws=wkStart(today()),ps=add(ws,-7),pe=add(ws,-1),hs=active();
  if(!hs.some(h=>h.start<=ymd(pe)))return null;
  const set=daysOf(hs),a=ymd(ps),b=ymd(pe);let n=0;for(let i=0;i<7;i++)if(set.has(ymd(add(ps,i))))n++;
  let sec=0,rs=0;hs.forEach(h=>{h.sessions.forEach(x=>{if(x.d>=a&&x.d<=b)sec+=x.sec});rs+=restartDays(h).filter(k=>k>=a&&k<=b).length});
  const msg=n===7?'7日、記録がありました。ペースを無理に上げなくて大丈夫です。':n>=5?`${n}日、小さな一歩を積み重ねました。`:n>=3?`${n}日、小さな達成がありました。一つひとつが積み重ねです。`:n>=1?`${n}日、始めた日がありました。始めたこと自体を大切に。`:'先週の達成記録はありませんでした。これまでの積み重ねは残っています。';
  return{n,sec,rs,msg,range:`${ps.getMonth()+1}/${ps.getDate()}–${pe.getMonth()+1}/${pe.getDate()}`}}
function weeklyHTML(w){return `<div class="card"><div class="en">WEEKLY REFLECTION</div><div class="between" style="margin-top:-8px"><h3 style="font-size:22px">1週間の振り返り</h3><span class="sm soft">${w.range}</span></div>
  <div class="stats"><div><span class="num">${w.n}<small>日</small></span><span class="lb">達成日数</span></div><div><span class="num">${Math.round(w.sec/60)}<small>分</small></span><span class="lb">行動時間</span></div><div><span class="num">${w.rs}<small>回</small></span><span class="lb">再開回数</span></div></div>
  <p class="soft">${w.msg}</p></div>`}
function weeklyCard(homeOnly){const w=weekly();if(!w||(homeOnly&&today().getDay()!==1))return'';return weeklyHTML(w)}

function tap(){
  const h=H(),k=ymd(today());if(busy||h.records[k])return;busy=true;
  h.records[k]={note:'',t:Date.now()};
  if(!save()){delete h.records[k];busy=false;toast('保存できませんでした。もう一度タップしてください');return}
  calOff=0;memoOpen=false;chime();buzz(15);
  if(reduceMotion()){busy=false;rToday({fresh:true});return}
  const r=$('#ring');r.classList.add('press');setTimeout(()=>r.classList.remove('press'),90);
  r.querySelectorAll('.arc').forEach((a,i)=>setTimeout(()=>a.classList.add('on'),90+i*52));
  setTimeout(()=>r.classList.add('lit'),350);
  setTimeout(()=>{busy=false;rToday({fresh:true})},650);
}
$('#v-today').addEventListener('click',e=>{
  const h=H(),k=ymd(today()),rec=h.records[k];
  if(e.target.closest('#ring')&&!rec){tap();return}
  const an=e.target.closest('[data-an]');if(an){const a=an.dataset.an;
    if(a==='edit'){anEdit=true;anErr='';rToday();const i=$('#an-in');i&&i.focus();return}
    if(a==='cancel'){anEdit=false;rToday();return}
    if(a==='save'&&!AN.busy){const body=($('#an-in').value||'').trim();AN.busy=true;
      sb.rpc('set_author_note',{p_body:body}).then(({error})=>{AN.busy=false;
        if(error){anErr='保存できませんでした。通信を確認してください';rToday();return}
        AN={day:ymd(today()),body,busy:false,loaded:true};anEdit=false;anErr='';toast(body?'今日のひとことを保存しました':'自動の文言に戻しました');rToday()});return}}
  const hb=e.target.closest('[data-hab]');if(hb){S.cur=+hb.dataset.hab;causeSel=null;save();rToday();return}
  const cz=e.target.closest('[data-cause]');if(cz){causeSel=cz.dataset.cause;h.causes.push({d:k,c:causeSel});save();rToday();return}
  if(e.target.closest('[data-rskip]')){restartSkip[k+h.id]=1;rToday();return}
  if(e.target.closest('[data-mhint]')){h.monthHint=true;save();rToday();return}
  const cl=e.target.closest('[data-cal]');if(cl){calOff+=+cl.dataset.cal;rToday();return}
  const tm=e.target.closest('[data-tm]');if(tm){startTimer(+tm.dataset.tm*60);return}
  if(e.target.closest('[data-custom]')){customOpen=!customOpen;customErr='';rToday();customOpen&&$('#cm-in')&&$('#cm-in').focus();return}
  if(e.target.closest('#cm-go')){const raw=$('#cm-in').value.trim(),n=Number(raw);
    if(!/^\d+$/.test(raw)||n<1||n>120){customErr='1〜120の整数で入力してください';rToday();$('#cm-in').focus();return}
    customErr='';customOpen=false;startTimer(n*60);return}
  if(e.target.closest('[data-memo]')){memoOpen=!memoOpen;rToday();memoOpen&&$('#note').focus();return}
  if(e.target.closest('#note-save')&&rec){rec.note=$('#note').value.trim();save()?toast('メモを保存しました'):toast('保存できませんでした');return}
  if(e.target.closest('#undo')&&rec){const ts=todaySec(h);delete h.records[k];
    if(!save()){h.records[k]=rec;toast('取り消せませんでした');return}
    rToday();toast(ts?'取り消しました。タイマーの時間は残っています':'今日の記録を取り消しました')}
});
$('#v-today').addEventListener('keydown',e=>{if(e.target.id==='cm-in'&&e.key==='Enter'){e.preventDefault();$('#cm-go').click()}});

/* ---------- FOCUS SESSION ---------- */
// 時刻ベースで残りを計算。停止中は経過に含めない。開始日に計上。0秒は保存しない。
let tick=null;
function startTimer(sec){if(S.timer&&!S.timer.saved){openFocus();return}
  S.timer={id:uid(),hab:S.cur,day:ymd(today()),len:sec,acc:0,run:Date.now(),saved:false,done:false,res:0};save();openFocus()}
const elapsed=T=>Math.min(T.len*1000,T.acc+(T.run?Date.now()-T.run:0));
function openFocus(){document.body.classList.add('timing');$('#focus').hidden=false;clearInterval(tick);tick=setInterval(rFocus,250);rFocus()}
function closeFocus(){document.body.classList.remove('timing');$('#focus').hidden=true;$('#focus').dataset.h='';clearInterval(tick);tick=null}
function finish(T){if(T.saved)return;const sec=Math.floor(elapsed(T)/1000);T.run=null;T.acc=sec*1000;T.saved=true;T.done=true;T.res=sec;
  const h=S.habits[T.hab];if(sec>0&&h&&!h.sessions.some(x=>x.id===T.id))h.sessions.push({id:T.id,d:T.day,sec});save()}
function rFocus(){const T=S.timer;if(!T){closeFocus();return}
  if(!T.done&&elapsed(T)>=T.len*1000)finish(T);
  const h=S.habits[T.hab]||H(),f=$('#focus'),chip=`<span class="pill">${hIcon(h)}${esc(h.plan.goalText)}</span>`;let html;
  if(T.done){const m=Math.floor(T.res/60),s=T.res%60;
    html=`<div class="inner">${chip}<div class="en">SESSION COMPLETE</div><h2 style="font-size:30px">時間を積み重ねました。</h2>
      <div class="fr sm ring lit" style="cursor:default"><svg viewBox="0 0 180 180" aria-hidden="true">${arcs(82,1.25,5)}</svg><span class="core">${ckSVG}</span></div>
      ${T.res>0?`<div class="fdur">${m?`<span class="num">${m}</span><small>分</small>`:''}<span class="num">${s}</span><small>秒</small></div><p class="soft">今回の実稼働時間</p>`:'<p class="soft">0秒だったため、記録していません。</p>'}
      <div class="btns"><button class="btn" data-f="close">今日の記録に戻る</button></div></div>`}
  else{const rem=Math.max(0,T.len*1000-elapsed(T)),s=Math.ceil(rem/1000);
    html=`<div class="inner">${chip}<div class="en">FOCUS SESSION</div><h2 style="font-size:30px">自分のペースで。</h2>
      <div class="fr"><svg viewBox="0 0 180 180" aria-hidden="true">${arcs(82,1.25,5)}</svg><span class="core" style="inset:11%"><span class="num left" aria-live="off">${pad(Math.floor(s/60))}:${pad(s%60)}</span><span class="sub" style="font-size:15px;color:#9CAFC6">設定時間　${Math.round(T.len/60)}分${T.run?'':'・一時停止中'}</span></span></div>
      <div class="btns"><button class="btn" data-f="pause">${T.run?'一時停止':'再開する'}</button><button class="btn ghost" data-f="end">終了する</button></div></div>`}
  if(f.dataset.h!==html){f.innerHTML=html;f.dataset.h=html}
  if(!T.done){const frac=Math.max(0,T.len*1000-elapsed(T))/(T.len*1000);
    f.querySelectorAll('.arc').forEach((a,i)=>{const seg=Math.max(0,Math.min(1,frac*5-(4-i)));a.classList.toggle('on',seg>0);a.style.opacity=seg>0?(.3+seg*.7*(.45+i*.1375)).toFixed(3):''})}
}
$('#focus').addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(!b)return;const T=S.timer,a=b.dataset.f;
  if(a==='pause'){if(T.run){T.acc+=Date.now()-T.run;T.run=null}else T.run=Date.now();save();rFocus();return}
  if(a==='end'){finish(T);rFocus();return}
  if(a==='close'){S.timer=null;save();closeFocus();rToday()}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S&&S.timer)rFocus()});

/* ---------- きろく ---------- */
function rLog(){
  const hs=logFilter==='all'?S.habits:[S.habits.find(h=>h.id===logFilter)].filter(Boolean),set=daysOf(hs),t=today();
  const rsN=hs.reduce((n,h)=>n+restarts(h),0),fs=focusSec(hs),start=hs.map(h=>h.start).sort()[0]||ymd(t);
  const cm=new Date(t.getFullYear(),t.getMonth()+logOff,1),yr=t.getFullYear()+logYear,sel=logSel;
  const selInfo=sel?(()=>{const done=hs.filter(h=>h.records[sel]);const d=parse(sel);
    return `<div class="card tight"><b>${d.getMonth()+1}月${d.getDate()}日</b><p class="sm soft">${done.length?done.map(h=>`✓ ${esc(h.plan.goalText)}${h.records[sel].note?`「${esc(h.records[sel].note)}」`:''}`).join('<br>'):'記録はありません'}</p></div>`})():'';
  const w=weekly(),wh=WEEKHINT[Math.floor(diff(new Date(2026,0,5),wkStart(t))/7)%WEEKHINT.length];
  $('#v-log').innerHTML=`<div class="top">${brand()}</div><div class="ttl"><div class="en">YOUR JOURNEY</div><h1>積み重ねの記録</h1></div>
    ${S.habits.length>1?`<div class="chips"><button class="chip" data-lf="all" aria-pressed="${logFilter==='all'}">全習慣</button>${S.habits.map(h=>`<button class="chip" data-lf="${h.id}" aria-pressed="${logFilter===h.id}">${esc(h.plan.goalText)}${h.archived?'（アーカイブ）':''}</button>`).join('')}</div>`:''}
    <div class="card"><div class="total"><div><div class="en" style="font-size:15px">TOTAL DAYS</div><span class="num hero" id="total-days">${set.size}<small>日</small></span></div>
      <div class="side"><span>TOTAL FOCUS</span><b>${hm(fs)}</b><span>RESTARTS</span><b>${rsN}回</b></div></div>
      ${set.size?`<div class="blocks">${blocks(set.size)}</div>`:''}<p class="xs soft">${set.size>100?'大きいブロック1つ＝10日。':''}${logFilter==='all'&&S.habits.length>1?'同じ日に複数の習慣をしても1日と数えます。':''}記録のない日があっても減りません。</p></div>
    ${w?weeklyHTML(w):''}
    <div class="card"><div class="between"><h3 style="font-size:18px">タイマーの行動時間</h3><div class="txtog"><button data-cb="week" aria-pressed="${chartBy==='week'}">週</button>／<button data-cb="month" aria-pressed="${chartBy==='month'}">月</button></div></div>
      ${focusChart(hs)}<p class="xs soft">タイマーの時間は、実際の行動そのものを測った値ではありません。</p></div>
    <div class="card"><div class="between"><h3 style="font-size:18px">カレンダー</h3><div class="txtog"><button data-cv="month" aria-pressed="${calView==='month'}">月</button>／<button data-cv="year" aria-pressed="${calView==='year'}">年</button></div></div>
      ${calView==='month'?`<div class="between"><span class="sm soft">この月の達成 <b class="num" style="color:var(--ink);font-size:17px">${monthCount(set,cm.getFullYear(),cm.getMonth())}</b>日</span></div>${mnav(cm,'lo',logOff,minOffOf(start))}${calGrid(set,cm.getFullYear(),cm.getMonth(),{start,pick:true,sel})}${selInfo}`
      :`<div class="monthnav"><button data-ly="-1" aria-label="前の年" ${yr<=parse(start).getFullYear()?'disabled':''}>‹</button><b>${yr}年</b><button data-ly="1" aria-label="次の年" ${logYear>=0?'disabled':''}>›</button></div>
        <div class="years">${Array.from({length:12},(_,m)=>`<div><div class="m">${m+1}月</div>${calGrid(set,yr,m,{xs:true,start})}</div>`).join('')}</div><p class="xs soft">青＝達成、それ以外＝記録なし</p>`}</div>
    <div class="card"><h3 style="font-size:18px">Dr.ハビットのヒント</h3><p class="soft">${wh[1]}</p><button class="link" data-tab="plan" style="align-self:flex-start">プランを見る →</button></div>
    <button class="btn ghost" data-go="share">${ic('share')} 記録をシェア</button>`;
}
function focusChart(hs){const t=today(),bars=[];
  if(chartBy==='week'){const ws=wkStart(t);for(let i=0;i<7;i++){const k=ymd(add(ws,i));let s=0;hs.forEach(h=>h.sessions.forEach(x=>{if(x.d===k)s+=x.sec}));bars.push(['月火水木金土日'[i],s])}}
  else{for(let m=5;m>=0;m--){const d=new Date(t.getFullYear(),t.getMonth()-m,1);let s=0;hs.forEach(h=>h.sessions.forEach(x=>{const xd=parse(x.d);if(xd.getFullYear()===d.getFullYear()&&xd.getMonth()===d.getMonth())s+=x.sec}));bars.push([`${d.getMonth()+1}月`,s])}}
  const mx=Math.max(60,...bars.map(b=>b[1])),x0=8,x1=312,y0=14,y1=96,slot=(x1-x0)/bars.length,bw=Math.min(40,slot*.56);let g='';
  bars.forEach((b,i)=>{const hh=Math.max(3,b[1]/mx*(y1-y0)),x=x0+slot*i+(slot-bw)/2;
    g+=`<rect x="${x}" y="${y1-hh}" width="${bw}" height="${hh}" rx="${Math.min(6,hh/2)}" fill="var(--acc)" opacity="${b[1]?.8:.35}"><title>${b[0]} ${Math.round(b[1]/60)}分</title></rect>`;
    if(b[1])g+=`<text x="${x+bw/2}" y="${y1-hh-5}" text-anchor="middle" font-size="10" font-weight="700" fill="var(--soft)">${Math.round(b[1]/60)}</text>`;
    g+=`<text x="${x+bw/2}" y="${y1+18}" text-anchor="middle" font-size="11" fill="var(--soft)">${b[0]}</text>`});
  return `<svg class="chart" viewBox="0 0 320 122" role="img" aria-label="タイマーで記録した時間（${chartBy==='week'?'今週の曜日':'月'}ごと、単位は分）">${g}</svg>`}
$('#v-log').addEventListener('click',e=>{let x;const q=s=>e.target.closest(s);
  if(x=q('[data-lf]')){logFilter=x.dataset.lf;logSel=null;rLog();return}
  if(x=q('[data-lo]')){logOff+=+x.dataset.lo;logSel=null;rLog();return}
  if(x=q('[data-ly]')){logYear+=+x.dataset.ly;rLog();return}
  if(x=q('[data-day]')){logSel=logSel===x.dataset.day?null:x.dataset.day;rLog();return}
  if(x=q('[data-cb]')){chartBy=x.dataset.cb;rLog();return}
  if(x=q('[data-cv]')){calView=x.dataset.cv;rLog();return}
});

/* ---------- SNSシェア ---------- */
function shareData(){const hs=logFilter==='all'?S.habits:S.habits.filter(h=>h.id===logFilter),set=daysOf(hs),fs=focusSec(hs),rs=hs.reduce((n,h)=>n+restarts(h),0);
  const hh=Math.floor(fs/3600),mm=Math.floor(fs%3600/60);
  return{days:{lab:'TOTAL DAYS',val:String(set.size),unit:'DAYS',copy:`小さな一歩を、${set.size}日。`,blocks:set.size},
    focus:{lab:'TOTAL FOCUS TIME',val:hh?`${hh}h${pad(mm)}m`:`${mm}m`,unit:'',copy:'時間を、積み重ねて。'},
    restarts:{lab:'RESTARTS',val:String(rs),unit:'TIMES',copy:'また、ここから始めた回数。'},
    today:{lab:"TODAY'S TRIGGER",val:'5',unit:'SECONDS',copy:'今日も、たった5秒から。'}}}
function rShare(){const T=[['days','累計日数'],['focus','行動時間'],['restarts','再開回数'],['today','今日の達成']],D=shareData()[shareT];
  if(shareText===null)shareText=`${D.copy}\n#ドーパミントリガー法`;
  $('#v-share').innerHTML=`<div class="top"><button class="sqbtn" data-back aria-label="戻る">${ic('back')}</button>${brand()}</div>
    <div class="ttl"><div class="en">SHARE YOUR JOURNEY</div><h1>記録をシェア</h1></div>
    <div class="seg" role="tablist" aria-label="テンプレート">${T.map(x=>`<button role="tab" data-st="${x[0]}" aria-selected="${shareT===x[0]}">${x[1]}</button>`).join('')}</div>
    <img class="shareprev ${shareSize==='wide'?'wide':''}" id="share-img" alt="シェア画像のプレビュー">
    <div class="between"><div class="tog"><button data-sth="night" aria-pressed="${shareTheme==='night'}">NIGHT</button><button data-sth="ice" aria-pressed="${shareTheme==='ice'}">ICE</button></div>
      <div class="tog"><button data-ssz="sq" aria-pressed="${shareSize==='sq'}">1:1</button><button data-ssz="wide" aria-pressed="${shareSize==='wide'}">16:9</button></div></div>
    <div class="card between" style="flex-direction:row"><b>習慣名を含める</b><button class="offon" id="sh-hab" role="switch" aria-checked="${shareHab}">${shareHab?'ON':'OFF'}</button></div>
    <div class="card"><b>投稿文</b><textarea class="inp" id="sh-text" rows="2" maxlength="140" aria-label="投稿文">${esc(shareText)}</textarea></div>
    <div class="row"><a class="btn ghost" id="sh-save" download="dopamine-trigger.png" style="flex:1">画像を保存</a><button class="btn" id="sh-share" style="flex:1">共有する</button></div>
    <p class="xs soft">自動では投稿されません。ニックネームや順位は画像に入りません。「5 SECONDS」は方法の名前で、実際に測った時間ではありません。</p>`;
  drawShare()}
$('#v-share').addEventListener('click',e=>{let x;const q=s=>e.target.closest(s);
  if(q('[data-back]')){shareText=null;show('log');return}
  if(x=q('[data-st]')){shareT=x.dataset.st;shareText=null;rShare();return}
  if(x=q('[data-sth]')){shareTheme=x.dataset.sth;rShare();return}
  if(x=q('[data-ssz]')){shareSize=x.dataset.ssz;rShare();return}
  if(q('#sh-hab')){shareHab=!shareHab;rShare();return}
  if(q('#sh-share'))doShare()});
$('#v-share').addEventListener('input',e=>{if(e.target.id==='sh-text')shareText=e.target.value});
function drawShare(){const img=$('#share-img');if(!img)return;
  (document.fonts?document.fonts.ready:Promise.resolve()).then(()=>{
    const D=shareData()[shareT],sq=shareSize==='sq',W=sq?1080:1200,Hh=sq?1080:675,c=document.createElement('canvas');c.width=W;c.height=Hh;const g=c.getContext('2d');
    const P=shareTheme==='night'?{bg:'#101C30',bg2:'#1C3150',ink:'#F4F7FC',acc:'#63C9FA',soft:'#9CAFC6',dot:'#A5E6FF',glow:'#A5E6FF',spark:'#E4F7FF'}:{bg:'#EFF4F9',bg2:'#FFFFFF',ink:'#101C30',acc:'#027BB5',soft:'#586E85',dot:'#027BB5',glow:'#4FB3E6',spark:'#027BB5'};
    const gr=g.createRadialGradient(W/2,Hh*.3,10,W/2,Hh*.3,W*.8);gr.addColorStop(0,P.bg2);gr.addColorStop(1,P.bg);g.fillStyle=gr;g.fillRect(0,0,W,Hh);
    const ls=v=>{if('letterSpacing' in g)g.letterSpacing=v};
    const pulse=(cx,cy,R)=>{const k=R*2.3/180;g.save();g.translate(cx-90*k,cy-90*k);g.scale(k,k);
      AG_SQ.forEach(([x,y,w,o])=>{g.globalAlpha=o;g.fillStyle=P.acc;g.beginPath();g.roundRect?g.roundRect(x,y,w,w,4):g.rect(x,y,w,w);g.fill()});
      g.strokeStyle=P.dot;g.lineWidth=1.5;[[16,.6],[23,.2]].forEach(([r,o])=>{g.globalAlpha=o;g.beginPath();g.arc(39,126,r,0,7);g.stroke()});
      const rg=g.createRadialGradient(137,25,0,137,25,20);rg.addColorStop(0,P.glow+'D9');rg.addColorStop(.35,P.acc+'61');rg.addColorStop(.7,P.acc+'1A');rg.addColorStop(1,P.acc+'00');
      g.globalAlpha=1;g.fillStyle=rg;g.beginPath();g.arc(137,25,20,0,7);g.fill();g.fillStyle=P.spark;g.beginPath();g.arc(137,25,3.5,0,7);g.fill();g.restore()};
    const hab=shareHab?(logFilter==='all'?active().map(h=>h.plan.goalText).join('・'):(S.habits.find(h=>h.id===logFilter)||{plan:{}}).plan.goalText):'';
    g.textAlign='center';g.textBaseline='alphabetic';
    if(sq){const cx=W/2;
      g.fillStyle=P.acc;g.font='800 40px Inter,sans-serif';ls('8px');g.fillText('DOPAMINE TRIGGER',cx,120);
      pulse(cx,300,105);
      g.font='800 40px Inter,sans-serif';g.fillText(D.lab,cx,520);ls('0px');
      g.fillStyle=P.ink;g.font='900 230px Inter,sans-serif';const vw=g.measureText(D.val).width;g.font='800 56px Inter,sans-serif';const uw=D.unit?g.measureText(D.unit).width+14:0;
      const x0=cx-(vw+uw)/2;g.textAlign='left';g.font='900 230px Inter,sans-serif';ls('-8px');g.fillText(D.val,x0,740);ls('0px');g.font='800 56px Inter,sans-serif';g.fillText(D.unit,x0+vw+14,740);g.textAlign='center';
      let y=800;if(D.blocks){const n=Math.min(D.blocks,40),per=20,bw=26,bh=16,gp=8,rn=Math.min(n,per),tw=rn*bw+(rn-1)*gp;g.fillStyle=P.acc;for(let i=0;i<n;i++){const xx=cx-tw/2+(i%per)*(bw+gp),yy=y+Math.floor(i/per)*(bh+gp);g.beginPath();g.roundRect?g.roundRect(xx,yy,bw,bh,5):g.rect(xx,yy,bw,bh);g.fill()}y+=Math.ceil(n/per)*(bh+gp)+20}
      g.fillStyle=P.ink;g.font='900 50px "Noto Sans JP",sans-serif';g.fillText(D.copy,cx,y+60);
      g.fillStyle=P.soft;g.font='500 34px "Noto Sans JP",sans-serif';g.fillText('ドーパミントリガー法'+(hab?'　'+hab:''),cx,y+120)}
    else{g.textAlign='left';const L=90;
      g.fillStyle=P.acc;g.font='800 30px Inter,sans-serif';ls('6px');g.fillText('DOPAMINE TRIGGER',L,100);g.fillText(D.lab,L,230);ls('0px');
      g.fillStyle=P.ink;g.font='900 180px Inter,sans-serif';const vw=g.measureText(D.val).width;g.fillText(D.val,L-6,400);g.font='800 46px Inter,sans-serif';g.fillText(D.unit,L+vw+10,400);
      g.font='900 40px "Noto Sans JP",sans-serif';g.fillText(D.copy,L,480);
      g.fillStyle=P.soft;g.font='500 28px "Noto Sans JP",sans-serif';g.fillText('ドーパミントリガー法'+(hab?'　'+hab:''),L,580);
      pulse(930,337,150)}
    try{const url=c.toDataURL('image/png');img.src=url;$('#sh-save').href=url}catch(e){}
    c.toBlob&&c.toBlob(b=>{window.__shareBlob=b})})}
async function doShare(){const txt=$('#sh-text').value;try{
  const f=window.__shareBlob&&new File([window.__shareBlob],'dopamine-trigger.png',{type:'image/png'});
  if(f&&navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],text:txt});return}
  if(navigator.share){await navigator.share({text:txt});return}}catch(e){if(e&&e.name==='AbortError')return}
  try{await navigator.clipboard.writeText(txt);toast('この端末では共有できないため、投稿文をコピーしました')}catch(e){toast('この端末では共有できません。「画像を保存」をお使いください')}}

/* ---------- みんな ---------- */
function myCounts(y,m){const set=daysOf(S.habits),t=today();return{month:monthCount(set,y??t.getFullYear(),m??t.getMonth()),total:set.size,today:set.has(ymd(t))}}
// 仲間の活動・ランキングはサーバーから取得（公開している人だけ。メモ・ごほうび・行動時間は送らない）
const COM={feed:null,count:null,mine:0,rank:{},err:false,loading:{}};
function rankKey(){const t=today(),cm=new Date(t.getFullYear(),t.getMonth()+rankOff,1);return{cm,key:rankBy==='month'?ymd(cm):'total'}}
async function loadCom(force){if(!sb||!USER)return;
  const job=allTab==='rank'?'rank:'+rankKey().key:'feed';if(COM.loading[job])return;
  if(!force&&job==='feed'&&COM.feed&&Date.now()-COM.feedAt<30000)return;
  if(!force&&job!=='feed'&&COM.rank[rankKey().key]&&Date.now()-COM.rank[rankKey().key].at<60000)return;
  COM.loading[job]=true;
  try{
    if(job==='feed'){const d=ymd(today());
      const [f,c,m]=await Promise.all([sb.rpc('get_feed',{p_day:d}),sb.rpc('member_count'),sb.rpc('my_cheers',{p_day:d})]);
      if(f.error)throw f.error;COM.feed=f.data||[];COM.count=c.data;COM.mine=m.data||0;COM.feedAt=Date.now()}
    else{const {cm,key}=rankKey();const r=await sb.rpc('get_ranking',{p_month:key==='total'?null:ymd(cm)});if(r.error)throw r.error;COM.rank[key]={rows:r.data||[],at:Date.now()}}
    COM.err=false}catch(e){COM.err=true}
  COM.loading[job]=false;if(!$('#v-all').hidden)rAll(true)}
function board(){const {cm,key}=rankKey(),mc=myCounts(cm.getFullYear(),cm.getMonth()),k=rankBy==='month'?'month_days':'total_days';
  const R=COM.rank[key];if(!R)return{all:null,key:k,cm,mc};
  const all=R.rows.map(x=>({...x}));all.sort((a,b)=>b[k]-a[k]||(a.is_me?-1:b.is_me?1:0));
  let r=0,pv=null;all.forEach((x,i)=>{if(x[k]!==pv){r=i+1;pv=x[k]}x.rank=r});return{all,key:k,cm,mc}}
const loadingHTML='<div class="card center"><div class="spin" aria-hidden="true"></div><p class="sm soft">読み込んでいます…</p></div>';
const errHTML='<div class="card"><p class="sm">通信できませんでした。電波のよい場所で、もう一度開いてください。</p><button class="btn ghost sm" data-reload>再読み込み</button></div>';
function rAll(fromLoad){
  const P=PRO||{nickname:'なかま',is_public:false,decl:'',decl_public:false,cheer_recv:true},mc=myCounts();
  const tabs=`<div class="seg" role="tablist">${[['feed','仲間の活動'],['rank','ランキング'],['pub','公開設定']].map(x=>`<button role="tab" data-atab="${x[0]}" aria-selected="${allTab===x[0]}">${x[1]}</button>`).join('')}</div>`;
  let body='';
  if(allTab==='feed'){
    const card=x=>`<div class="act"><span class="av" ${x.is_me?'style="background:var(--acc);color:var(--acc-ink)"':''}>${esc((x.nickname||'?')[0])}</span><div style="min-width:0"><div><span class="nm">${esc(x.nickname)}</span>${x.is_author?' <span class="st" style="color:var(--acc)">著者</span>':''}<span class="st">✓ 今日の達成</span></div>${x.decl?`<div class="decl">${esc(x.decl)}</div>`:''}</div>
      ${x.is_me?'<span class="xs soft">あなた</span>':x.can_cheer?`<button class="cheer" data-cheer="${esc(x.user_id)}" data-nm="${esc(x.nickname)}" aria-pressed="${!!x.cheered}" aria-label="${esc(x.nickname)}さんを${x.cheered?'応援済み（取り消す）':'応援する'}">${ic('heart')}${x.cheered?'済み':'応援'}</button>`:''}</div>`;
    const list=COM.feed;
    body=`<div class="card between" style="flex-direction:row"><div><div class="en">COMMUNITY</div><b style="font-size:19px">習慣づくりに参加中</b></div>${COM.count!=null?`<span class="num" style="font-size:30px">${COM.count}<small style="font-size:20px;font-family:var(--jp)">人</small></span>`:''}</div>
      <div class="card between" style="flex-direction:row"><div><b>自分の宣言（任意）</b><p class="xs soft">${P.decl?esc(P.decl)+(P.decl_public?'（公開中）':'（非公開）'):'公開する内容は設定で選べます'}</p></div><button class="btn ghost sm" data-atab="pub" data-focus="decl">${P.decl?'編集':'作成'}</button></div>
      ${P.is_public&&P.cheer_recv&&COM.mine?`<div class="card tight"><p class="sm">あなたへの応援　今日 <b>${COM.mine}</b>件 <span class="xs soft">（あなたにだけ表示）</span></p></div>`:''}
      ${!P.is_public&&mc.today?'<p class="xs soft">あなたの記録は非公開のため、ここには表示されません。</p>':''}
      <h3 style="font-size:20px">今日の達成</h3>
      ${list?(list.length?list.map(card).join(''):'<div class="card"><p class="sm soft">今日はまだ、公開している人の達成がありません。</p></div>'):(COM.err?errHTML:loadingHTML)}
      <p class="xs soft">応援は1人に1日1回で、取り消せます。誰が誰を応援したかは、ほかの人には見えません。</p>
      <button class="btn ghost" data-atab="rank">ランキングを見る</button>`}
  if(allTab==='rank'){const {all,key,cm,mc:m2}=board();
    body=`<div class="tog"><button data-rank="month" aria-pressed="${rankBy==='month'}">月間</button><button data-rank="total" aria-pressed="${rankBy==='total'}">累計</button></div>
      ${rankBy==='month'?mnav(cm,'ro',rankOff,-11,true):''}
      <div class="card between" style="flex-direction:row"><div><b>${rankBy==='month'?(rankOff===0?'あなたの今月の達成日数':`あなたの${cm.getMonth()+1}月の達成日数`):'あなたの累計達成日数'}</b><p class="sm soft">記録の公開は${P.is_public?'オン':'オフ'}</p></div><span class="num" style="font-size:30px">${rankBy==='month'?m2.month:m2.total}<small style="font-size:20px;font-family:var(--jp)">日</small></span></div>
      ${all?(all.length?`<div class="card" style="gap:0"><div class="rk h"><span>順位・ニックネーム</span><span>達成日数</span></div>
        ${all.map(x=>`<div class="rk ${x.is_me?'me':''}"><span class="no">${x.rank}</span><span class="av" ${x.is_me?'style="background:var(--acc);color:var(--acc-ink)"':''}>${esc((x.nickname||'?')[0])}</span><span class="nm">${esc(x.nickname)}${x.is_me?' <span class="xs">（あなた）</span>':''}</span><span class="val"><span class="num">${x[key]}</span><small>日</small></span></div>`).join('')}</div>`:'<div class="card"><p class="sm soft">まだ公開している人がいません。</p></div>'):(COM.err?errHTML:loadingHTML)}
      <p class="xs soft">同じ達成日数は同順位です。1人1日最大1日で数えます。${rankBy==='total'?'累計は始めた時期によって差が出ます。':''}著者はランキングに含みません。${P.is_public?'':'あなたは非公開のため表示されていません。'}</p>
      <button class="btn ghost" data-atab="feed">仲間の活動を見る</button>`}
  if(allTab==='pub'){
    const sw=(id,lab,on,dis)=>`<div class="sw"><span>${lab}</span><button class="offon" id="${id}" role="switch" aria-checked="${on}" ${dis?'disabled':''}>${on?'ON':'OFF'}</button></div>`;
    body=`<div class="card"><p class="sm soft">公開すると、ニックネーム・今月と累計の達成日数・今日の達成の有無が、ほかの利用者に見えます。メモ・ごほうび・習慣の内容・行動時間・再開の理由・メールアドレスは公開されません。公開しなくても、すべての機能を使えます。いつでも解除できます。</p></div>
      <div class="card"><b>ニックネーム</b><input class="inp" type="text" id="nick" maxlength="10" value="${esc(P.nickname)}" aria-label="ニックネーム">
        ${sw('pub','記録を公開する',P.is_public,!PRO)}</div>
      <div class="card"><b>宣言（任意）</b><input class="inp" type="text" id="decl" maxlength="30" value="${esc(P.decl)}" placeholder="例：帰宅したら、まず1回。" aria-label="宣言">
        ${sw('declpub','宣言を公開する',P.decl_public,!PRO)}</div>
      <div class="card">${sw('crecv','応援を受け取る',P.cheer_recv,!PRO)}</div>
      ${PRO?'':'<p class="xs soft">通信できないため、公開設定は変更できません。</p>'}`}
  $('#v-all').innerHTML=`<div class="top">${brand()}</div><div class="ttl"><div class="en">BETTER TOGETHER</div><h1>ひとりじゃない。</h1></div>${tabs}${body}`;
  if(!fromLoad&&allTab!=='pub')loadCom();
}
async function setPro(patch,msg){if(!PRO||!sb)return false;const prev={...PRO};Object.assign(PRO,patch);
  const {error}=await sb.from('profiles').update({...patch,updated_at:new Date().toISOString()}).eq('id',USER);
  if(error){PRO=prev;toast('保存できませんでした。通信状態を確認してください');rAll(true);return false}
  COM.feed=null;COM.rank={};if(msg)toast(msg);return true}
$('#v-all').addEventListener('click',async e=>{let x;const q=s=>e.target.closest(s);
  if(x=q('[data-atab]')){allTab=x.dataset.atab;rAll();window.scrollTo(0,0);if(x.dataset.focus){const i=$('#'+x.dataset.focus);i&&i.focus()}return}
  if(q('[data-reload]')){COM.err=false;COM.feed=null;COM.rank={};rAll();loadCom(true);return}
  if(x=q('[data-rank]')){rankBy=x.dataset.rank;rAll();return}
  if(x=q('[data-ro]')){rankOff+=+x.dataset.ro;rAll();return}
  if(x=q('[data-cheer]')){if(x.disabled)return;x.disabled=true;const id=x.dataset.cheer,nm=x.dataset.nm;
    const {data,error}=await sb.rpc('toggle_cheer',{p_to:id,p_day:ymd(today())});
    if(error){toast('応援できませんでした');x.disabled=false;return}
    const row=(COM.feed||[]).find(r=>r.user_id===id);if(row)row.cheered=data;toast(data?`${nm}さんを応援しました`:'応援を取り消しました');rAll(true);return}
  if(x=q('.offon')){if(x.disabled||!PRO)return;const m={pub:'is_public',declpub:'decl_public',crecv:'cheer_recv'}[x.id];if(!m)return;
    const v=!PRO[m];if(m==='is_public'&&v&&(!PRO.nickname||PRO.nickname==='なかま')){toast('先にニックネームを決めてください');const n=$('#nick');n&&n.focus();return}
    if(m==='is_public'&&v)syncDays(true);
    await setPro({[m]:v},m==='is_public'?(v?'記録を公開しました':'非公開にしました'):'保存しました');rAll(true);const b=$('#'+x.id);b&&b.focus()}});
$('#v-all').addEventListener('change',e=>{const id=e.target.id;
  if(id==='decl')setPro({decl:e.target.value.trim().slice(0,30)},'保存しました');
  if(id==='nick'){const v=e.target.value.trim().slice(0,10);if(!v){e.target.value=PRO?PRO.nickname:'';toast('ニックネームを入力してください');return}setPro({nickname:v},'保存しました')}});

/* ---------- ヒント ---------- */
function rHint(){const b=$('#v-hint'),p=H().plan;
  if(!hintScene){b.innerHTML=`<div class="top">${brand()}${gear}</div><div class="ttl"><div class="en">QUICK GUIDE</div><h1>逆引き早見表</h1></div><p class="soft">いまの困りごとから、noteで紹介したテクニックを探せます。</p>`+
    SGROUPS.map(([g,gl])=>`<h3 class="hg">${gl}</h3><div class="card hlist">${SCENES.filter(s=>s.g===g).map(s=>`<button data-sc="${s.id}"><span><b>${s.q}</b><span class="sm soft">${s.sub}</span></span><span class="go" aria-hidden="true">→</span></button>`).join('')}</div>`).join('')+
    `<p class="xs soft">番号は、noteの見出し番号です。</p>`;return}
  const s=SCENES.find(x=>x.id===hintScene);
  const ACT={task:['5秒タスクを見直す','edit-task'],trigger:['きっかけを決める','edit-trigger'],reward:['ごほうびを見直す','edit-reward'],log:['きろくを見る','tab-log'],all:['公開設定を見る','tab-all']}[s.act];
  b.innerHTML=`<div class="top"><button class="sqbtn" data-sc="" aria-label="一覧に戻る">${ic('back')}</button>${brand()}</div><div class="ttl"><div class="en">QUICK GUIDE</div><h1>${s.q}とき</h1></div>`+
   s.tips.map(t=>`<div class="card tip"><div class="between" style="flex-direction:row;align-items:baseline;gap:10px"><b style="font-size:17px">${t[0]}</b><span class="ref">note ${t[1]}</span></div><p class="soft">${t[2]}</p></div>`).join('')+
   `<div class="card"><div class="en">YOUR 5-SECOND TASK</div><b style="font-size:19px">${p.trigger?esc(p.trigger)+'、':''}${esc(p.task)}</b>${ACT?`<button class="btn ghost" data-go="${ACT[1]}">${ACT[0]}</button>`:''}</div>`}
$('#v-hint').addEventListener('click',e=>{const s=e.target.closest('[data-sc]');if(!s)return;hintScene=s.dataset.sc||null;rHint();window.scrollTo(0,0)});

/* ---------- プラン ---------- */
const CARDS=[
 ['goalText','goal','目標',true,'例：読書'],
 ['task','home','5秒タスク',true,'例：本を開く'],
 ['trigger','clock','行動のきっかけ',false,'例：コーヒーを淹れたら'],
 ['env','bulb','環境設計',false,'例：本をテーブルに置く'],
 ['reward','cup','ごほうび',false,'例：コーヒーをひと口飲む'],
 ['rule','check','再開ルール',false,'']
];
function homeGuide(){return `<div class="hscreen" aria-label="ホーム画面での表示イメージ"><span class="ai">${ic('cal')}</span><span class="ai">${ic('music')}</span><span class="ai">${ic('clock')}</span>
    <span class="main">${logo('',true)}TRIGGER</span></div>
  <ul class="pl sm"><li>iPhone：Safariで開き、共有ボタン →「ホーム画面に追加」</li><li>Android：Chromeで開き、右上のメニュー →「ホーム画面に追加」</li></ul>
  <p class="xs soft">ホーム画面には「TRIGGER」という名前で表示されます。アイコンから開いて、TAPを押すだけで記録できます。</p>`}
function rPlan(){
  const h=H(),p=h.plan,hs=active(),arch=S.habits.filter(x=>x.archived);
  const fl=[[p.trigger||'きっかけ',!p.trigger],[p.task,0],['記録\n1 TAP',0],[p.reward||'ごほうび',!p.reward]];
  const val=key=>key==='rule'?(p.rule||p.task):p[key];
  const row=([key,icn,jl,req,ph])=>{const v=val(key),ed=editKey===key;
    return `<div class="prow"><span class="icb">${icn==='goal'?hIcon(h):ic(icn)}</span><div style="min-width:0"><div class="lb">${jl}${req?'':'（任意）'}</div><div class="v ${v?'':'none'}">${v?esc(v):'未設定'}</div></div>
      ${ed?'':`<button class="pen" data-edit="${key}" aria-label="${jl}を編集">${ic('pen')}</button>`}
      ${ed?`<div class="edit"><input class="inp" id="ed-in" maxlength="30" value="${esc(key==='rule'?p.rule:p[key])}" placeholder="${esc(key==='rule'?p.task:ph)}" aria-label="${jl}">
        ${key==='reward'?`<div class="opts">${RCHIPS.map(r=>`<button class="opt" data-edfill="${esc(r[1])}">${r[0]}</button>`).join('')}</div>`:''}
        <p class="err" id="ed-err" hidden>${jl}は空にできません</p>
        <div class="row"><button class="btn sm" data-edsave="${key}">保存</button><button class="btn quiet" data-edcancel>やめる</button>${!req&&p[key]?`<button class="btn quiet" data-edclear="${key}">${key==='rule'?'初期値に戻す':'解除'}</button>`:''}</div>
        ${key==='reward'?'<p class="xs soft">変更・解除しても、これまでの記録はそのまま残ります。</p>':''}${key==='rule'?'<p class="xs soft">3日以上空いたあとの再開ヒントで表示されます。初期値は5秒タスクです。</p>':''}</div>`:''}
      ${key==='reward'&&!ed&&!p.reward&&p.rewardsOld.length?`<div class="edit"><p class="xs soft">以前のごほうびから1つ選べます（選ばなくてもかまいません）</p><div class="opts">${p.rewardsOld.map(r=>`<button class="opt" data-oldrw="${esc(r)}">${esc(r)}</button>`).join('')}</div></div>`:''}</div>`};
  const design=`<div class="card"><div class="ttl"><div class="en">YOUR TRIGGER FLOW</div><h3 style="font-size:20px">行動の流れ</h3></div>
      <div class="flow4">${fl.map((f,i)=>`${i?'<i>→</i>':''}<span class="${f[1]?'soft':''}" style="white-space:pre-line">${esc(f[0])}</span>`).join('')}</div></div>
    <div class="card" style="padding:4px 18px;gap:0">${CARDS.map(row).join('')}</div>
    <details class="acc"><summary><b>習慣の管理</b>${ic('down')}</summary><div class="body">
      ${hs.map((x,j)=>{const i=S.habits.indexOf(x);return `<div class="between" style="padding:6px 0;border-top:${j?'1px solid var(--line)':'none'}"><span class="row" style="gap:8px">${hIcon(x)}<b>${esc(x.plan.goalText)}</b></span>
        <span class="row" style="gap:2px">${j?`<button class="btn quiet" data-up="${i}" aria-label="${esc(x.plan.goalText)}を上へ">↑</button>`:''}${hs.length>1?`<button class="btn quiet" data-arch="${i}">アーカイブ</button>`:''}${hs.length>1?(confirmKey==='del'+i?`<button class="btn sm" data-del="${i}" data-sure="1">本当に削除</button>`:`<button class="btn quiet" data-del="${i}">削除</button>`):''}</span></div>`}).join('')}
      ${confirmKey&&confirmKey.startsWith('del')?'<p class="xs soft">削除すると、その習慣の記録も消えます。元に戻せません。記録を残したい場合はアーカイブを使ってください。</p>':''}
      <p class="xs soft">習慣は3つまで。名前は「目標」の編集で変えられます。</p>
      ${arch.length?`<div class="sm soft">アーカイブ中：${arch.map(x=>`${esc(x.plan.goalText)} <button class="link" data-unarch="${S.habits.indexOf(x)}">戻す</button>`).join('　')}</div>`:''}</div></details>`;
  const guide=`<div class="card"><div class="en">最初の1か月</div><b style="font-size:19px">まずは、無理のない範囲で。</b><p class="soft">5秒タスクか、普段の標準メニューまで。余裕がある日も、理想のメニューは最初の1か月は取っておきましょう。</p></div>
    <div class="card" style="gap:4px"><h3 style="font-size:20px;margin-bottom:4px">習慣づくりの5つのヒント <span class="xs soft" style="font-weight:500">（見出しは仮）</span></h3>
      ${PHASES.map((x,i)=>`<details class="phase"><summary><span class="n">0${i+1}</span><span>${x[0]}</span>${ic('down')}</summary><p>${x[1]}</p></details>`).join('')}</div>
    <div class="card"><div class="en">REWARD</div><b style="font-size:18px">楽しみを増やすのではなく、順番を変える。</b>
      <div class="ba"><b>BEFORE</b><span>コーヒーを淹れる → 飲む</span><b>AFTER</b><span>コーヒーを淹れる → 本を開く＋TAP → 飲む</span></div>
      <p class="sm soft">記録を試し、必要なら普段の楽しみを行動の直後に。</p>
      <details class="acc" style="padding:14px;background:transparent"><summary><b class="sm">ごほうびの考え方をくわしく</b>${ic('down')}</summary><div class="body">
        <b class="sm">5つの原則</b><ol class="pl"><li>行動の直後に</li><li>普段の楽しみの順番を変える</li><li>次の行動を邪魔しない</li><li>頑張った量ではなく、始めたことに対して</li><li>行動自体に価値を感じ始めたら、減らしてもよい</li></ol>
        <b class="sm">実践の3ステップ</b><ol class="pl"><li>まずは記録を、最初のごほうびの候補に（記録がうれしくない人は無理に使わなくて大丈夫）</li><li>必要なら、普段の楽しみを1つ</li><li>行動の直後になるよう、順番を変える</li></ol>
        <b class="sm">ごほうびを選ぶ5つの条件</b><ul class="pl">${RCOND.map(c=>`<li>${c}</li>`).join('')}</ul>
        <p class="sm soft">スマホや動画のように、そのまま次の行動を止めてしまう楽しみは、その日の行動が終わったあとに回しましょう。</p>
        <p class="sm">ごほうびは、行動に慣れるまでの「補助輪」のようなものです。ごほうびがなくても始められる日が増えてきたら、少しずつ減らしてかまいません。ただし、減らすことはゴールではありません。楽しく続いているなら、そのままで大丈夫です。</p></div></details></div>`;
  $('#v-plan').innerHTML=`<div class="top">${brand()}${gear}</div><div class="ttl"><div class="en">MY ROADMAP</div><h1>自分だけの習慣設計</h1></div>
    <div class="between" style="align-items:center">${chipsHTML('phab',true)}${hs.length<3?`<button class="btn ghost sm" data-go="add" style="flex:none">＋ 習慣を追加</button>`:''}</div>
    <div class="seg" role="tablist"><button role="tab" data-ptab="design" aria-selected="${planTab==='design'}">習慣の設計</button><button role="tab" data-ptab="guide" aria-selected="${planTab==='guide'}">進め方のガイド</button></div>
    ${planTab==='design'?design:guide}`;
}
function rSettings(){
  $('#v-settings').innerHTML=`<div class="top"><button class="sqbtn" data-go="back" aria-label="戻る">${ic('back')}</button>${brand()}</div><div class="ttl"><div class="en">SETTINGS</div><h1>アプリの設定</h1></div>
    <div class="card" id="settings"><b style="font-size:18px">表示と音</b>
      <div class="stack" style="gap:8px"><span class="sm soft">テーマ</span><div class="seg"><button data-thm="auto" aria-selected="${S.prefs.theme==='auto'}">端末に合わせる</button><button data-thm="dark" aria-selected="${S.prefs.theme==='dark'}">ダーク</button><button data-thm="light" aria-selected="${S.prefs.theme==='light'}">ライト</button></div></div>
      <div class="sw"><span>タップ時の音と振動</span><button class="offon" id="snd" role="switch" aria-checked="${S.prefs.sound}">${S.prefs.sound?'ON':'OFF'}</button></div>
      <p class="xs soft">振動は対応する端末だけです（iPhoneのホーム画面版では動かない場合があります）。毎日の通知は、今後の更新で追加します（ロック画面には習慣の内容を出しません）。</p>
      <details class="acc" style="padding:14px;background:transparent"><summary><b class="sm">ホーム画面に追加する方法</b>${ic('down')}</summary><div class="body">${homeGuide()}</div></details></div>
    <div class="card"><div class="en">ABOUT THIS APP</div><p class="sm soft">${MED}</p><p class="xs soft">監修：Dr.ハビット（精神科専門医）</p></div>
    <div class="card" id="account"><b>アカウントとデータ</b><p class="xs soft">記録はアカウントに保存されます。機種変更しても、同じメールアドレスでログインすれば引き継げます。電波がないときは端末に保存し、つながったときに送ります。</p>
      <p class="xs soft" id="syncst">${syncText()}</p>
      <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn ghost sm" data-acct="logout">ログアウト</button></div>
      <div id="reset">${resetHTML()}</div></div>`}
function resetHTML(){if(demo)return '<button class="btn quiet" data-rs="demo">見本を閉じる</button>';
  if(confirmKey==='leave')return `<p class="sm">アカウントと、すべての習慣・記録・公開設定が削除されます。元に戻せません。</p><div class="row" style="margin-top:8px"><button class="btn ghost sm" data-rs="no">やめる</button><button class="btn sm" data-acct="delete">退会する</button></div>`;
  return confirmKey==='reset'?`<p class="sm">すべての習慣と記録が消えます。元に戻せません。</p><div class="row" style="margin-top:8px"><button class="btn ghost sm" data-rs="no">やめる</button><button class="btn sm" data-rs="yes">消す</button></div>`:'<button class="btn quiet" data-rs="ask">記録をすべて消して最初から</button><button class="btn quiet" data-rs="leave">退会する</button>'}
function planClick(e){
  const h=H(),p=h.plan,q=s=>e.target.closest(s);let x;const rr=()=>curView==='settings'?rSettings():rPlan();
  if(x=q('[data-ptab]')){planTab=x.dataset.ptab;editKey=null;rPlan();return}
  if(x=q('[data-phab]')){S.cur=+x.dataset.phab;editKey=null;save();rPlan();return}
  if(x=q('[data-edit]')){editKey=x.dataset.edit;rPlan();const i=$('#ed-in');i&&i.focus();return}
  if(q('[data-edcancel]')){editKey=null;rPlan();return}
  if(x=q('[data-edfill]')){$('#ed-in').value=x.dataset.edfill;$('#ed-in').focus();return}
  if(x=q('[data-edsave]')){const key=x.dataset.edsave,v=$('#ed-in').value.trim(),req=CARDS.find(c=>c[0]===key)[3];
    if(req&&!v){$('#ed-err').hidden=false;$('#ed-in').focus();return}
    p[key]=v;if(key==='goalText'&&!GOALS.some(g=>g.label===v))p.goal='other';editKey=null;save()?toast('保存しました'):toast('保存できませんでした');rPlan();return}
  if(x=q('[data-edclear]')){p[x.dataset.edclear]='';editKey=null;save();toast(x.dataset.edclear==='rule'?'初期値に戻しました':'解除しました');rPlan();return}
  if(x=q('[data-oldrw]')){p.reward=x.dataset.oldrw;save();toast('ごほうびを設定しました');rPlan();return}
  if(x=q('[data-up]')){const i=+x.dataset.up,hs=active(),j=hs.indexOf(S.habits[i]),prev=S.habits.indexOf(hs[j-1]),cur=S.habits[S.cur];
    [S.habits[i],S.habits[prev]]=[S.habits[prev],S.habits[i]];S.cur=S.habits.indexOf(cur);save();rPlan();return}
  if(x=q('[data-arch]')){const cur=S.habits[S.cur];S.habits[+x.dataset.arch].archived=true;if(cur.archived)S.cur=S.habits.findIndex(y=>!y.archived);save();toast('アーカイブしました。記録は残っています');rPlan();return}
  if(x=q('[data-unarch]')){if(active().length>=3){toast('習慣は3つまでです');return}S.habits[+x.dataset.unarch].archived=false;save();rPlan();return}
  if(x=q('[data-del]')){const i=+x.dataset.del;if(x.dataset.sure){const cur=S.habits[S.cur];S.habits.splice(i,1);S.cur=Math.max(0,S.habits.indexOf(cur));if(S.habits[S.cur].archived)S.cur=S.habits.findIndex(y=>!y.archived);confirmKey=null;save();toast('削除しました');rPlan()}else{confirmKey='del'+i;rPlan()}return}
  if(x=q("button[data-thm]")){S.prefs.theme=x.dataset.thm;save();applyTheme();rr();return}
  if(q('#snd')){S.prefs.sound=!S.prefs.sound;save();if(S.prefs.sound)chime();rr();return}
  if(x=q('[data-rs]')){const a=x.dataset.rs;
    if(a==='demo'){demo=false;S=load();applyTheme();show(S?'today':'welcome');return}
    if(a==='leave'){confirmKey='leave';$('#reset').innerHTML=resetHTML();return}
    if(a==='ask'){confirmKey='reset';$('#reset').innerHTML=resetHTML();return}
    if(a==='no'){confirmKey=null;$('#reset').innerHTML=resetHTML();return}
    if(a==='yes'){const pr=S.prefs;S=fix({habits:[],cur:0,prefs:pr});timerClear();save();confirmKey=null;toast('すべての記録を消しました');startOb('new')}}
  if(x=q('[data-acct]')){const a=x.dataset.acct;if(a==='logout')logout();if(a==='delete')deleteAccount();return}
}
$('#v-plan').addEventListener('click',planClick);$('#v-settings').addEventListener('click',planClick);
$('#v-plan').addEventListener('keydown',e=>{if(e.target.id==='ed-in'&&e.key==='Enter'){e.preventDefault();const b=document.querySelector('[data-edsave]');b&&b.click()}});

/* ---------- アプリアイコン（ホーム画面用） ---------- */

/* ---------- ログイン（メールに届く6桁コード＋招待コード） ---------- */
let lg={step:'email',email:'',invite:'',err:'',busy:false,sentAt:0};
const hasData=()=>!!(S&&S.habits&&S.habits.length);
const isIOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1),standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
function rLogin(){const v=$('#v-login'),back=`<button class="sqbtn" data-lg="back" aria-label="戻る">${ic('back')}</button>`;let h='';
  const err=lg.err?`<p class="err" role="alert">${esc(lg.err)}</p>`:'';
  if(lg.step==='email')h=`<div class="ttl"><div class="en">SIGN IN</div><h1>メールアドレスで<br>はじめる</h1></div>
    <div class="card"><b>メールアドレス</b><input class="inp" id="lg-email" type="email" inputmode="email" autocomplete="email" value="${esc(lg.email)}" placeholder="example@mail.com" aria-label="メールアドレス">${err}
      <p class="xs soft">ログイン用のコード（数字）をメールでお送りします。パスワードは不要です。メールアドレスはログインにだけ使い、ほかの利用者には表示されません。</p></div>
    ${isIOS&&!standalone?`<div class="card tight"><p class="sm"><b>iPhoneの方へ</b></p><p class="xs soft">先に「ホーム画面に追加」してから、ホーム画面のTRIGGERを開いてログインするのがおすすめです。Safariとホーム画面のアプリは、ログインが別々になるためです。</p></div>`:''}
    <div class="ob-nav"><button class="btn" data-lg="email" ${lg.busy?'disabled':''}>${lg.busy?'送信中…':'コードを受け取る'}</button></div>`;
  if(lg.step==='invite')h=`<div class="ttl"><div class="en">INVITE CODE</div><h1>招待コードを<br>入力してください</h1></div>
    <div class="card"><p class="sm soft">はじめての方は、noteの特典欄に書かれている招待コードが必要です。</p>
      <input class="inp" id="lg-invite" type="text" autocapitalize="characters" autocomplete="off" value="${esc(lg.invite)}" placeholder="招待コード" aria-label="招待コード">${err}
      <p class="xs soft">登録するメールアドレス：${esc(lg.email)}</p></div>
    <div class="ob-nav"><button class="btn" data-lg="invite" ${lg.busy?'disabled':''}>${lg.busy?'確認中…':'コードを受け取る'}</button></div>`;
  if(lg.step==='code'){const wait=Math.max(0,60-Math.floor((Date.now()-lg.sentAt)/1000));
    h=`<div class="ttl"><div class="en">CHECK YOUR MAIL</div><h1>メールに届いた<br>コードを入力</h1></div>
    <div class="card"><p class="sm soft">${esc(lg.email)} にコードを送りました。届かないときは、迷惑メールのフォルダもご確認ください。</p>
      <input class="inp otp" id="lg-code" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="10" placeholder="メールの数字" aria-label="ログインコード">${err}
      <button class="btn quiet" id="lg-resend" data-lg="resend" ${wait||lg.busy?'disabled':''} style="align-self:flex-start;padding-left:0">${wait?`コードを再送（${wait}秒後）`:'コードを再送する'}</button></div>
    <div class="ob-nav"><button class="btn" data-lg="code" ${lg.busy?'disabled':''}>${lg.busy?'確認中…':'ログイン'}</button></div>`}
  v.innerHTML=`<div class="top">${back}${brand()}</div><div class="stack" style="gap:18px">${h}</div>`;
  const f=v.querySelector('input');if(f&&!lg.busy)setTimeout(()=>f.focus(),50);
  // 再送までの残り秒数は、ボタンの文字だけを書きかえる（入力欄を作り直すと画面が動いて入力しにくいため）
  clearInterval(rLogin.t);if(lg.step==='code')rLogin.t=setInterval(()=>{const b=$('#lg-resend');if(!b||$('#v-login').hidden||lg.step!=='code'){clearInterval(rLogin.t);return}
    const w=Math.max(0,60-Math.floor((Date.now()-lg.sentAt)/1000));b.textContent=w?`コードを再送（${w}秒後）`:'コードを再送する';b.disabled=!!w||lg.busy;if(!w)clearInterval(rLogin.t)},1000)}
function authErr(e){const m=((e&&(e.code||''))+' '+(e&&e.message||'')).toLowerCase();
  if(/rate|too many|over_email|429/.test(m))return '送信の回数が多すぎます。少し時間をおいてから、もう一度お試しください。';
  if(/invalid_invite|database error/.test(m))return '招待コードが正しくありません。';
  if(/expired|invalid|token/.test(m))return 'コードが違うか、有効期限が切れています。もう一度お試しください。';
  if(/fetch|network|failed/.test(m))return '通信できませんでした。電波のよい場所で、もう一度お試しください。';
  return 'うまくいきませんでした。時間をおいて、もう一度お試しください。'}
const isNoUser=e=>{const m=((e&&(e.code||''))+' '+(e&&e.message||'')).toLowerCase();return /otp_disabled|signups not allowed|user not found|not allowed for otp/.test(m)};
async function lgSend(withInvite){lg.busy=true;lg.err='';rLogin();
  const opt=withInvite?{shouldCreateUser:true,data:{invite:lg.invite.trim().toUpperCase()}}:{shouldCreateUser:false};
  const {error}=await sb.auth.signInWithOtp({email:lg.email,options:opt});lg.busy=false;
  if(error){if(!withInvite&&isNoUser(error)){lg.step='invite';rLogin();return}lg.err=authErr(error);rLogin();return}
  lg.step='code';lg.sentAt=Date.now();rLogin()}
$('#v-login').addEventListener('click',async e=>{const b=e.target.closest('[data-lg]');if(!b||b.disabled)return;const a=b.dataset.lg;
  if(a==='back'){lg.err='';if(lg.step==='email')show('welcome');else{lg.step='email';rLogin()}return}
  if(!sb){lg.err='読み込みに失敗しました。ページを開き直してください。';rLogin();return}
  if(a==='email'){lg.email=$('#lg-email').value.trim();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lg.email)){lg.err='メールアドレスの形を確認してください。';rLogin();return}lgSend(false)}
  if(a==='invite'){lg.invite=$('#lg-invite').value.trim();if(!lg.invite){lg.err='招待コードを入力してください。';rLogin();return}
    lg.busy=true;lg.err='';rLogin();const {data,error}=await sb.rpc('check_invite',{p_code:lg.invite});lg.busy=false;
    if(error){lg.err=authErr(error);rLogin();return}if(!data){lg.err='招待コードが正しくありません。noteの特典欄をご確認ください。';rLogin();return}lgSend(true)}
  if(a==='resend')lgSend(!!lg.invite);
  if(a==='code'){const c=$('#lg-code').value.replace(/\D/g,'');if(c.length<6){lg.err='メールに届いたコードを入力してください。';rLogin();return}
    lg.busy=true;lg.err='';rLogin();const {data,error}=await sb.auth.verifyOtp({email:lg.email,token:c,type:'email'});lg.busy=false;
    if(error||!data.session){lg.err=authErr(error);rLogin();return}
    lg={step:'email',email:'',invite:'',err:'',busy:false,sentAt:0};afterLogin(data.session.user)}});
$('#v-login').addEventListener('keydown',e=>{if(e.key!=='Enter'||e.isComposing)return;const b=$('#v-login .ob-nav .btn');if(b){e.preventDefault();b.click()}});
function rLoading(){$('#v-loading').innerHTML=`<div class="top">${brand()}</div><div class="stack center" style="margin:auto 0;gap:16px"><div class="spin" aria-hidden="true"></div><p class="soft" role="status">記録を読み込んでいます…</p></div>`}

/* ---------- 同期（端末に保存 → サーバーへ送る。2台で使っても記録をまとめる） ---------- */
async function boot(){
  if(!sb){show('welcome');return}
  let session=null;try{({data:{session}}=await sb.auth.getSession())}catch(e){}
  if(!session){show('welcome');return}
  afterLogin(session.user,true)}
async function afterLogin(user){
  USER=user.id;KEY='dt-habit-v4:'+USER;MKEY='dt-sync:'+USER;
  try{META={rev:0,dirty:false,days:'',...JSON.parse(localStorage.getItem(MKEY)||'{}')}}catch(e){META={rev:0,dirty:false,days:''}}
  S=load();applyTheme();
  if(hasData()){show('today');if(S.timer)openFocus()}else show('loading');
  loadProfile();
  const ok=await pull();
  if(!hasData()){if(!ok&&!$('#v-loading').hidden)toast('通信できませんでした。記録はこの端末に保存し、つながったときに送ります');startOb('new');return}
  if(!$('#v-loading').hidden)show('today')}
async function loadProfile(){if(!sb||!USER)return;const {data}=await sb.from('profiles').select('nickname,is_public,decl,decl_public,cheer_recv,is_author').eq('id',USER).maybeSingle();if(data){PRO=data;if(!$('#v-all').hidden)rAll(true);if(data.is_author&&curView==='today')rToday()}}
const strip=s=>({...s,timer:null,cheers:{}});
function merge(server,local){const out=fix(JSON.parse(JSON.stringify(local)));
  (server.habits||[]).forEach(ha=>{const hb=out.habits.find(h=>h.id===ha.id);
    if(!hb){if(out.habits.filter(h=>!h.archived).length>=3)ha.archived=true;out.habits.push(ha);return}
    hb.records={...ha.records,...hb.records};const ids=new Set(hb.sessions.map(x=>x.id));ha.sessions.forEach(x=>{if(!ids.has(x.id))hb.sessions.push(x)});
    if(ha.start<hb.start)hb.start=ha.start});
  return fix(out)}
function adopt(data){const timer=S&&S.timer,prefs=S&&S.prefs;S=fix(data);S.timer=timer||null;
  if(prefs){S.prefs.theme=prefs.theme;S.prefs.sound=prefs.sound}  // 画面設定は端末ごと
  writeLocal();applyTheme()}
let lastPull=0;
async function pull(){if(!sb||!USER)return false;lastPull=Date.now();
  const {data,error}=await sb.from('user_state').select('data,rev').eq('user_id',USER).maybeSingle();
  if(error)return false;
  if(!data){if(hasData()||META.dirty)push();return true}
  if(data.rev===META.rev){if(META.dirty)push();return true}
  const seq=editSeq;
  if(META.dirty&&hasData())adopt(merge(fix(data.data),S));else adopt(data.data);
  META.rev=data.rev;saveMeta();
  if(META.dirty||seq!==editSeq)push();else syncDays();
  refresh();return true}
// 画面を作り直す（入力中・初期設定中は邪魔しない）
function refresh(){const a=document.activeElement;if(a&&/INPUT|TEXTAREA/.test(a.tagName))return;
  const cur=VIEWS.find(n=>!$('#v-'+n).hidden);if(['today','log','all','plan'].includes(cur)&&hasData())({today:()=>rToday(),log:rLog,all:()=>rAll(true),plan:rPlan})[cur]()}
let pushT=null,pushing=false,again=false;
function schedulePush(){clearTimeout(pushT);pushT=setTimeout(push,800)}
async function push(){if(!sb||!USER||demo||!S)return;if(pushing){again=true;return}pushing=true;const seq=editSeq;
  try{let r=await sb.rpc('save_state',{p_data:strip(S),p_base_rev:META.rev});if(r.error)throw r.error;
    if(r.data==null){// ほかの端末で更新されていた → まとめてから送り直す
      const g=await sb.from('user_state').select('data,rev').eq('user_id',USER).maybeSingle();if(g.error||!g.data)throw g.error||new Error('conflict');
      adopt(merge(fix(g.data.data),S));META.rev=g.data.rev;
      r=await sb.rpc('save_state',{p_data:strip(S),p_base_rev:META.rev});if(r.error||r.data==null)throw r.error||new Error('conflict');refresh()}
    META.rev=r.data;if(seq===editSeq)META.dirty=false;saveMeta();await syncDays()}
  catch(e){}
  finally{pushing=false;updSync();if(again||META.dirty&&seq!==editSeq){again=false;schedulePush()}}}
async function syncDays(force){if(!sb||!USER||!S)return;const days=[...daysOf(S.habits)].sort(),str=days.join(',');if(!force&&str===META.days)return;
  const {error}=await sb.rpc('sync_done_days',{p_days:days});if(!error){META.days=str;saveMeta();COM.feed=null;COM.rank={}}}
function syncText(){return !navigator.onLine?'いまはオフラインです。記録は端末に保存されています。':META.dirty?'送信待ちの記録があります。':'記録はアカウントに保存済みです。'}
function updSync(){const el=$('#syncst');if(el)el.textContent=syncText()}
function timerClear(){if(S)S.timer=null;closeFocus()}
function clearLocal(){try{KEY&&localStorage.removeItem(KEY);MKEY&&localStorage.removeItem(MKEY);localStorage.removeItem(DRAFT)}catch(e){}}
async function logout(){if(META.dirty){await push();if(META.dirty&&!confirmKey){confirmKey='logout';toast('送信できていない記録があります。もう一度押すとログアウトします（未送信分は消えます）');return}}
  confirmKey=null;await sb.auth.signOut().catch(()=>{});timerClear();clearLocal();S=null;USER=null;KEY=null;MKEY=null;PRO=null;AN={day:'',body:'',busy:false,loaded:false,loading:false};anEdit=false;COM.feed=null;COM.rank={};applyTheme();show('welcome')}
async function deleteAccount(){const {error}=await sb.rpc('delete_me');if(error){toast('退会できませんでした。通信状態を確認してください');return}
  await sb.auth.signOut().catch(()=>{});timerClear();clearLocal();S=null;USER=null;KEY=null;MKEY=null;PRO=null;AN={day:'',body:'',busy:false,loaded:false,loading:false};anEdit=false;confirmKey=null;applyTheme();show('welcome');toast('退会しました。ご利用ありがとうございました')}
window.addEventListener('online',()=>{updSync();if(META.dirty)push()});
window.addEventListener('offline',updSync);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&USER&&Date.now()-lastPull>30000)pull()});
if(sb)sb.auth.onAuthStateChange((ev)=>{if(ev==='SIGNED_OUT'&&USER){USER=null;S=null;show('welcome')}});
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});

/* ---------- 共通 ---------- */
document.addEventListener('click',e=>{
  const g=e.target.closest('[data-go]');
  if(g){const v=g.dataset.go;
    if(v==='ob')startOb('new');
    if(v==='login'){lg={step:'email',email:lg.email||'',invite:'',err:'',busy:false};show('login')}
    if(v==='demo'){demo=true;S=demoState();show('today')}
    if(v==='leave-demo'){demo=false;S=load();startOb('new')}
    if(v==='add')startOb('add');
    if(v==='share'){shareText=null;show('share')}
    if(v==='edit-task'){planTab='design';editKey='task';show('plan')}
    if(v==='edit-trigger'){planTab='design';editKey='trigger';show('plan')}
    if(v==='edit-reward'){planTab='design';editKey='reward';show('plan')}
    if(v==='tab-log')show('log');
    if(v==='tab-all'){allTab='pub';show('all')}
    if(v==='settings')show('settings');
    if(v==='back')show(backView||'today');
    return}
  const t=e.target.closest('[data-tab]');if(t){if(t.dataset.tab==='hint')hintScene=null;if(t.dataset.tab==='plan')editKey=null;show(t.dataset.tab)}
});
let tt;function toast(m){let el=$('.toast');if(!el){el=document.createElement('div');el.className='toast';el.setAttribute('role','status');document.body.appendChild(el)}el.textContent=m;el.hidden=false;clearTimeout(tt);tt=setTimeout(()=>el.hidden=true,2400)}
applyTheme();
boot();
})();
