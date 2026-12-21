// Shared by the browser and the InfluenceX agent runtime. No network or side effects.
export const catalog=[
['audience-fit','受众匹配','选号','用内容与评论核对目标人群，标出排除词。','达人 内容 评论','目标词 排除词','Amy|Shopify 商品广告教程|请教如何做广告;Ben|Crypto 行情|看涨'],
['creator-cqs','CQS 质量评分','选号','同平台同垂类比较互动、收藏和触达效率。','达人 平台 垂类 粉丝 曝光 点赞 转发 回复 书签','','Amy|X|广告|85000|42000|850|180|120|350;Ben|X|广告|95000|12000|50|10|6|12;Chris|X|广告|63000|30000|300|80|25|160'],
['competitor-research','竞品达人反查','选号','检索导入的帖子，区分品牌提及和合作披露。','达人 日期 原帖 内容','竞品','Amy|2026-10-03|https://example.org/post1|Sponsored by Higgsfield;Ben|2026-10-04|https://example.org/post2|Testing Runway'],
['pricing','报价测算','商务','根据单条报价和预计转化，反推合作费用上限。','达人 报价 预计播放 点击率 注册率 付费率','毛利LTV 目标倍数','Amy|2000|50000|2%|15%|8%'],
['brief','合作 Brief','创作','把产品信息转成可验收的达人合作要求。','达人 选题 交付物 截止日','产品 目标受众 目标 卖点 禁区 CTA','Amy|从一张商品照制作广告|60 秒视频一条|2027-02-10'],
['outreach','个性化建联','商务','引用真实选题，生成首封邀请和跟进草稿。','达人 选题 合作形式','产品 卖点 署名 语言','Amy|Shopify ad creation|a 60-second tutorial'],
['anomaly','数据异常排查','选号','按达人聚合多帖，检查爆款依赖和互动异常。','达人 播放 点赞 回复 评论','爆款占比','Amy|2000|30|3|很有用;Amy|1600|60|2|谢谢;Amy|52000|900|0|很有用'],
['diagnosis','投放效果诊断','复盘','找出最早低于目标的转化环节，列出排查动作。','达人 成本 曝光 点击 注册 激活 付费 收入','目标CTR 目标注册率 目标激活率 目标付费率','Amy|800|50000|1200|120|40|5|900'],
['review','脚本与成片审核','创作','逐段比对脚本与字幕，列出缺失项和禁区命中时间。','达人 时间戳 脚本 字幕','必提 禁区','Amy|00:03|展示商品图|展示商品图;Amy|00:20|免费试用|保证翻倍'],
['planner','四周投放规划','复盘','从预算和付费目标倒推名单、排期与成本上限。','项目 开始日期 预算 目标付费 单人报价 单人付费','回复率 签约率 发布率','春季新品|2027-01-04|10000|100|800|10']
].map(([id,name,group,desc,cols,opts,sample])=>({id,name,group,desc,cols:cols.split(' '),opts:opts?opts.split(' '):[],sample:sample.split(';').map(r=>r.split('|'))}))
export const defaults={'目标词':'Shopify,广告,电商','排除词':'Crypto,Web3','竞品':'Higgsfield,Runway','毛利LTV':'150','目标倍数':'2','产品':'','目标受众':'','目标':'获取试用注册','卖点':'','禁区':'保证翻倍,绝对第一','CTA':'点击专属链接试用','署名':'','语言':'中文','爆款占比':'60%','目标CTR':'2%','目标注册率':'15%','目标激活率':'40%','目标付费率':'8%','必提':'商品图,免费试用','回复率':'20%','签约率':'40%','发布率':'90%'}
const words=s=>[...new Set(String(s||'').split(/[,，、;；\n]/).map(t=>t.trim()).filter(Boolean))]
const hits=(s,list)=>words(list).filter(t=>String(s).toLowerCase().includes(t.toLowerCase()))
const round=n=>Number.isFinite(n)?+n.toFixed(4):'—'
const pct=n=>Number.isFinite(n)?round(n*100)+'%':'—'
function num(v,k,rate=false){
 let s=String(v??'').trim().replace(/,/g,'').replace('％','%')
 let n=s.endsWith('%')&&rate?Number(s.slice(0,-1))/100:Number(s)
 if(!s||s==='%'||!Number.isFinite(n)||n<0||(rate&&n>1))throw Error(k+' 请填写'+(rate?' 0–1 小数或带 % 的比例':'非负数字'))
 return n
}
function group(rows,key){
 const m=new Map()
 for(const r of rows){let k=key(r);if(!m.has(k))m.set(k,[]);m.get(k).push(r)}
 return [...m.values()]
}
export function execute(id,rows,options={}){
 const skill=catalog.find(x=>x.id===id)
 if(!skill||!Array.isArray(rows)||!rows.length||rows.length>1000)throw Error('请选择技能并提供 1–1000 行数据')
 const o={...defaults,...options}
 for(const k of skill.opts)if(!String(o[k]??'').trim()&&!['排除词','禁区'].includes(k))throw Error('请填写'+k)
 const opt=k=>num(o[k],k,true)
 rows=rows.map((r,i)=>{
 const x=Object.fromEntries(skill.cols.map((k,j)=>[k,String((Array.isArray(r)?r[j]:r[k])??'').trim()]))
 if(id!=='creator-cqs')for(const k of skill.cols)if(!x[k]&&!['评论','字幕','脚本'].includes(k))throw Error('第 '+(i+1)+' 条缺少'+k)
 if(!x[skill.cols[0]])throw Error('第 '+(i+1)+' 条缺少'+skill.cols[0])
 return x})
 if(id==='creator-cqs'){
 const metrics=rows.map(r=>{
 try{let [f,v,l,t,c,b]=skill.cols.slice(3).map(k=>num(r[k],k))
 if(!f||!v||!r.平台||!r.垂类)throw Error()
 return [ (l+t+c+b)/v,b/v,v/f ]}catch{return null}})
 return rows.map((r,i)=>{
 let m=metrics[i],pool=metrics.filter((x,j)=>x&&rows[j].平台===r.平台&&rows[j].垂类===r.垂类)
 let score=m&&pool.length>=3?[.4,.4,.2].reduce((a,w,k)=>a+w*100*(pool.filter(x=>x[k]<m[k]).length+(pool.filter(x=>x[k]===m[k]).length-1)/2)/(pool.length-1),0):null
 return {达人:r.达人,平台:r.平台,垂类:r.垂类,ER:pct(m?.[0]),BM:pct(m?.[1]),触达效率:pct(m?.[2]),CQS:score===null?'—':round(score),同组有效行:pool.length,说明:!m?'缺字段或粉丝/曝光为零':score===null?'至少 3 行有效数据':pool.length<10?'小样本，仅供参考':'同组百分位'}})}
 if(id==='review')return group(rows,r=>r.达人).map(g=>{
 const check=k=>words(o.必提).filter(t=>!g.some(r=>hits(r[k],t).length)).join('、')||'无'
 const flags=g.flatMap(r=>['脚本','字幕'].flatMap(k=>hits(r[k],o.禁区).map(t=>(r.时间戳||'时间未知')+' '+k+'：'+t)))
 return {达人:g[0].达人,脚本缺项:check('脚本'),字幕缺项:check('字幕'),禁区:flags.join('\n')||'未命中',需核对段落:g.filter(r=>r.脚本!==r.字幕||!r.字幕).map(r=>(r.时间戳||'时间未知')+' '+r.脚本+' → '+r.字幕).join('\n')||'无',提示:'仅比对文字，画面、口播和授权需人工确认'}})
 if(id==='anomaly')return group(rows,r=>r.达人).map(g=>{
 let vs=g.map(r=>num(r.播放,'播放')).sort((a,b)=>a-b),n=g.length,sum=vs.reduce((a,b)=>a+b),peak=vs[n-1]/sum
 const comments=g.map(r=>r.评论).filter(Boolean),flags=[]
 if(n<3)flags.push('不足 3 帖，补样本')
 else if(peak>=opt('爆款占比'))flags.push('播放集中于单帖，按中位数估价')
 if(g.some(r=>num(r.点赞,'点赞')>=100&&num(r.回复,'回复')===0))flags.push('高赞零回复，检查评论权限')
 if(new Set(comments).size<comments.length)flags.push('评论样例重复，核查原帖')
 return {达人:g[0].达人,样本:n,均播:round(sum/n),中位数:(vs[Math.floor(n/2)]+vs[Math.ceil(n/2)-1])/2,最高帖占比:pct(peak),待核查:flags.join('；')||'未命中规则，不能据此认定真实'}})
 return rows.flatMap((r,i)=>{
 const who={达人:r.达人},v=k=>num(r[k],k),rate=k=>num(r[k],k,true)
 try{
 if(id==='audience-fit'){
 const s=r.内容+' '+r.评论,a=hits(s,o.目标词),b=hits(s,o.排除词)
 return {...who,建议:b.length?'排除词命中，复核':a.length?'进入候选':'缺匹配证据',命中:a.join('、'),排除:b.join('、'),评论线索:hits(r.评论,o.目标词).join('、')||'无',证据:s.slice(0,240)}}
 if(id==='competitor-research')return hits(r.内容,o.竞品).map(品牌=>({...who,品牌,日期:r.日期,原帖:r.原帖,合作线索:/sponsored by|paid partnership|#ad\b|付费合作|商业合作/i.test(r.内容)?'有披露词，核对对应品牌':'仅提及，合作未确认',内容:r.内容}))
 if(id==='pricing'){
 const cost=v('报价'),views=v('预计播放'),click=views*rate('点击率'),reg=click*rate('注册率'),paid=reg*rate('付费率'),gross=paid*num(o.毛利LTV,'毛利LTV'),ratio=num(o.目标倍数,'目标倍数')
 if(!ratio||!views)throw Error('目标倍数和预计播放须大于零')
 return {...who,CPM:round(cost*1000/views),预计点击:round(click),预计注册:round(reg),预计付费:round(paid),CAC:round(cost/paid),毛利回报倍数:round(gross/cost),总成本上限:round(gross/ratio),建议降价:round(Math.max(0,cost-gross/ratio))}}
 if(id==='brief')return {...who,目标:o.目标,受众:o.目标受众,创意:'前三秒展示「'+r.选题+'」的结果，再用 '+o.产品+' 复现操作。',必提:o.卖点,禁区:o.禁区,行动引导:o.CTA,交付:r.交付物+' · '+r.截止日,验收:'脚本 → 粗剪 → 成片。核对真实录屏、商业披露和追踪链接。'}
 if(id==='outreach'){
 const en=o.语言==='English'
 return {...who,主题:o.产品+' × '+r.达人,邀约草稿:en?'Hi '+r.达人+',\nYour work on '+r.选题+' caught our attention. Would you be open to a paid collaboration with '+o.产品+' on '+r.合作形式+'? We would like to demonstrate '+o.卖点+'. Could you share your rate, availability and usage terms?\n'+o.署名:r.达人+'，你好！看到了你关于「'+r.选题+'」的内容。我们想邀请你为 '+o.产品+' 制作'+r.合作形式+'，用实际操作展示「'+o.卖点+'」。方便分享报价、档期和素材授权范围吗？\n'+o.署名,跟进草稿:en?'Hi '+r.达人+', any interest in the '+o.产品+' brief? Happy to send a sample.':r.达人+'，想跟进一下 '+o.产品+' 的合作邀请。需要我先发一份演示案例吗？'}}
 if(id==='diagnosis'){
 const [cost,...f]=['成本','曝光','点击','注册','激活','付费'].map(v),labels=['CTR','注册率','激活率','付费率']
 if(f.some((x,j)=>j&&x>f[j-1]))throw Error('漏斗人数倒挂，请统一去重口径')
 const rates=labels.map((_,j)=>f[j+1]/f[j]),bad=rates.findIndex((x,j)=>x<opt('目标'+labels[j]))
 return {...who,...Object.fromEntries(labels.map((k,j)=>[k,pct(rates[j])])),CAC:round(cost/f[4]),ROAS:round(v('收入')/cost),首要排查:!f[0]?'无曝光，检查发布及追踪':bad<0?'各可算环节达标，核对留存':['核对受众、开头与 CTA','检查 UTM、落地页和注册表单','检查引导与首次成功任务','核对付费墙、价格和价值表达'][bad]}}
 const d=new Date(r.开始日期+'T00:00:00Z'),goal=v('目标付费'),per=v('单人付费'),p=opt('发布率')*opt('回复率')*opt('签约率')
 if(!p||!goal||!per||isNaN(+d)||d.toISOString().slice(0,10)!==r.开始日期)throw Error('日期用 YYYY-MM-DD，目标和转化率须大于零')
 const n=Math.ceil(goal/per),cost=n*v('单人报价')
 return ['建名单并审核受众','邀约、议价、确认排期','发 Brief，审脚本和粗剪，发布','发布后 72 小时回收数据，复盘和结算'].map((任务,j)=>({项目:r.项目,周次:j+1,起始日:new Date(+d+j*604800000).toISOString().slice(0,10),任务,计划联系:Math.ceil(n/p),目标发布:n,预计费用:cost,预算余额:v('预算')-cost,目标CAC:round(v('预算')/goal)}))
 }catch(e){throw Error('第 '+(i+1)+' 条：'+e.message)}
 })
}

