import {api} from '../api/client'
import React,{useState} from 'react'
import {Layers,Users,ChartNoAxesCombined,Search,Calculator,ScrollText,Mail,ScanEye,ChartColumn,Film,CalendarDays,ArrowUpRight,ChevronLeft,Download,Upload,Play,Plus,Trash2} from 'lucide-react'
import {catalog,defaults,execute} from '../skills.mjs'
import {useWorkspace} from '../WorkspaceContext'
import './skills.css'

const icons=[Users,ChartNoAxesCombined,Search,Calculator,ScrollText,Mail,ScanEye,ChartColumn,Film,CalendarDays]
export function parseSheet(table,s){
 const [headers,...body]=table
 if(!headers)throw Error('表格为空')
 const cols=headers.map(x=>String(x??'').trim())
 const missing=s.cols.filter(k=>cols.indexOf(k)<0||cols.indexOf(k)!==cols.lastIndexOf(k))
 if(missing.length)throw Error('缺少或重复表头：'+missing.join('、')+'。请下载模板。')
 const next=body.map(row=>s.cols.map(k=>{const x=row[cols.indexOf(k)];return x instanceof Date?x.toISOString().slice(0,10):String(x??'').trim()})).filter(r=>r.some(Boolean))
 if(!next.length||next.length>1000)throw Error('请输入 1–1000 条记录')
 return next
}
async function sheet(name,table){
 const write=(await import('write-excel-file')).default
 const cells=table.map((row,i)=>row.map(x=>({value:x,type:typeof x==='number'?Number:String,...(!i?{backgroundColor:'#254C40',color:'#FFFFFF',fontWeight:'bold'}:{}),wrap:true})))
 await write(cells,{fileName:name+'.xlsx',stickyRowsCount:1,columns:table[0].map((_,j)=>({width:Math.min(60,Math.max(17,...table.slice(0,30).map(r=>String(r[j]).length*1.8)))}))})
}
function Tool({s,back}){
 const blank=()=>s.cols.map(()=>'')
 const [rows,setRows]=useState([blank()]),[opts,setOpts]=useState(defaults),[output,result]=useState(null),[err,error]=useState(''),[demo,mark]=useState(false),[busy,lock]=useState(false),[paste,setPaste]=useState(''),[limit,more]=useState(20)
 const [note,setNote]=useState(''),[online,setOnline]=useState(false)
 const reset=()=>{setNote('');setOnline(false);result(null);error('');more(20)}
 const replace=(rs,example=false)=>{reset();mark(example);setRows(rs)}
 const safe=async fn=>{lock(true);error('');try{await fn()}catch(e){error(e.message||'请检查文件格式')}finally{lock(false)}}
 const change=(k,v)=>{reset();setOpts({...opts,[k]:v})}
 const run=()=>{reset();try{
 if(s.id!=='creator-cqs')rows.forEach((row,i)=>row.forEach((x,j)=>{if(!String(x).trim()&&!['评论','字幕','脚本'].includes(s.cols[j]))throw Error('第 '+(i+1)+' 行请填写'+s.cols[j])}))
 result(execute(s.id,rows,opts))
 }catch(e){error(e.message)}}
 const upload=async file=>{if(!file)return;if(file.size>5*1024*1024)throw Error('请选择 5 MB 以内的工作簿')
 const read=(await import('read-excel-file')).default
 replace(parseSheet(await read(file),s))}
 const remote=youtube=>safe(async()=>{
 const options=Object.fromEntries(s.opts.map(k=>[k,opts[k]]))
 const payload=youtube?{options,youtube:true}:{rows,options,interpret:true}
 if(!youtube&&(rows.length>10||!output?.length))throw Error('请先运行 1–10 行本地资料')
 if(!window.confirm(youtube?'将竞品名称提交 YouTube 搜索，并保存查询记录。继续？':'所填资料及结果将发送给已配置的模型服务并记录在工作区，可能产生费用。继续？'))return
 setNote('')
 const {runId}=await api.runAgent('skill-'+s.id,payload)
 for(let i=0;i<65;i++){
 await new Promise(r=>setTimeout(r,i<2?450:1400))
 const run=await api.getAgentRun(runId)
 if(run.status==='error')throw Error(run.error||'运行失败')
 if(run.status==='complete'){
 if(youtube){result(run.output.results);mark(false);setOnline(true);setRows([blank()])}
 else setNote(run.output.analysis||'没有收到模型文字回复')
 return
 }}
 throw Error('任务仍在处理，请从 Agent 运行记录查看。')
 })
 const fields=output?.length?Object.keys(output[0]):[]
 return <><button className="skBack" onClick={back}><ChevronLeft size={16}/>全部技能</button>
 <h2>{s.name}</h2><p>{s.desc}</p>
 <fieldset disabled={busy} style={{border:0,minWidth:0}}><section><div className="skLine"><h3>输入资料</h3><button onClick={()=>{replace(s.sample.map(x=>x.slice()),true);setOpts({...defaults,产品:'Studio 示例',目标受众:'电商卖家',卖点:'用商品图生成短片',署名:'Studio Team'})}}>载入示例</button><button disabled={busy} onClick={()=>safe(()=>sheet(s.name+'模板',[s.cols]))}><Download/>空白模板</button>
 <label className="skFile"><Upload/>导入 Excel<input type="file" accept=".xlsx" disabled={busy} onChange={e=>{let f=e.target.files[0];e.target.value='';safe(()=>upload(f))}}/></label></div>
 <p>读取 .xlsx 首张表，最多 1000 行。比例写成 2% 或 0.02，金额使用同一币种。切换技能前请导出结果。</p>
 <details><summary>从 Excel 粘贴（含表头）</summary><textarea aria-label="粘贴表格" value={paste} onChange={e=>setPaste(e.target.value)} placeholder={s.cols.join('　')}/><button onClick={()=>safe(()=>{replace(parseSheet(paste.split(/\r?\n/).map(x=>x.split('\t')),s));setPaste('')})}>应用粘贴数据</button></details>
 {s.opts.length>0&&<div className="skGrid">{s.opts.map(k=><label key={k}>{k}{['竞品','必提','禁区','目标词','排除词'].includes(k)?' · 逗号分隔':''}
 {k==='语言'?<select value={opts[k]} onChange={e=>change(k,e.target.value)}><option>中文</option><option>English</option></select>:<input value={opts[k]} onChange={e=>change(k,e.target.value)} placeholder={'填写'+k}/>}</label>)}</div>}
 {s.id==='creator-cqs'&&<p>每位达人一行，使用同一周期单帖均值。ER 含书签，BM 为书签率。按组内百分位加权 40% / 40% / 20%，第三项为曝光 ÷ 粉丝。至少 3 行完整数据。</p>}
 {s.id==='review'&&<p>每段一行，每位达人一次只审核一条作品。字幕不代表完整画面。</p>}
 {s.id==='planner'&&<p>签约率以回复者为基数，发布率以签约者为基数。开始日期填 YYYY-MM-DD。</p>}
 {s.id==='anomaly'&&<p>每帖一行，按达人名汇总。评论字段可填一条代表性评论。</p>}
 {demo&&<strong className="skDemo">含示例数据 · 仅供试算</strong>}
 <div className="skScroll"><table><thead><tr>{s.cols.map(k=><th key={k}>{k}</th>)}<th>移除</th></tr></thead><tbody>{rows.slice(0,limit).map((r,i)=><tr key={i}>{r.map((v,j)=><td key={j}><input aria-label={s.cols[j]+(i+1)} value={v} onChange={e=>{reset();more(limit);setRows(rows.map((t,n)=>n===i?t.map((a,b)=>b===j?e.target.value:a):t))}}/></td>)}<td><button aria-label="删除行" onClick={()=>replace(rows.length===1?[blank()]:rows.filter((_,n)=>n!==i),demo)}><Trash2/></button></td></tr>)}</tbody></table></div>
 <div className="skLine"><span>{rows.length} 条</span>{rows.length>limit&&<button onClick={()=>more(limit+50)}>显示更多</button>}<button disabled={rows.length>=1000} onClick={()=>{replace([...rows,blank()],demo);more(rows.length+1)}}><Plus/>加一行</button><button onClick={()=>{replace([blank()]);setOpts(defaults);setPaste('')}}>重置</button><button className="skGo" disabled={busy} onClick={run}><Play/>运行技能</button></div>
 {s.id==='competitor-research'&&<button onClick={()=>remote(true)}>用 YouTube API 搜索近 90 天 · 每个竞品最多 25 条</button>}
 </section></fieldset>
 {busy&&<p role="status">正在处理，请稍候…</p>}
 {err&&<p role="alert">{err}</p>}
 {output&&<section aria-live="polite"><div className="skLine"><h3>{online?'YouTube 搜索':'结果'} · {output.length} 条 {demo?'（示例）':''}</h3>{!!fields.length&&<button disabled={busy} onClick={()=>safe(()=>sheet(s.name+(demo?'示例':'结果'),[fields,...output.map(r=>fields.map(k=>r[k]))]))}><Download/>导出 Excel</button>}</div>
 {!online&&fields.length>0&&<div className="skLine"><button disabled={busy||rows.length>10} onClick={()=>remote(false)}>AI 复核</button>可选 · 需配置模型，最多 10 条，提交前确认</div>}
 {note&&<p style={{whiteSpace:'pre-wrap'}}>{note}</p>}
 {!fields.length?<p>导入内容中没有发现指定竞品。</p>:<div className="skScroll"><table><thead><tr>{fields.map(k=><th key={k}>{k}</th>)}</tr></thead><tbody>{output.slice(0,100).map((r,i)=><tr key={i}>{fields.map(k=><td key={k}>{k==='原帖'&&/^https?:\/\//i.test(r[k])?<a target="_blank" rel="noreferrer" href={r[k]}>查看原帖 ↗</a>:r[k]}</td>)}</tr>)}</tbody></table></div>}{output.length>100&&<p>预览前 100 条，导出包含全部结果。</p>}</section>}
 </>
}
export default function SkillCenter(){
 const {currentId}=useWorkspace()
 const [chosen,pick]=useState(null),[filter,select]=useState('全部')
 return <div className="skills"><div className="skKicker"><Layers size={16}/> SKILL CENTER</div>
 {chosen?<Tool key={currentId+chosen.id} s={chosen} back={()=>pick(null)}/>:<>
 <h2>达人运营技能中心</h2><p>选择任务，导入表格或手动填写。默认在浏览器本地运行。联网搜索和 AI 复核需另行确认，邮件只生成草稿。</p>
 <div className="skLine">{['全部','选号','商务','创作','复盘'].map(t=><button key={t} aria-pressed={filter===t} onClick={()=>select(t)}>{t}</button>)}</div>
 <div className="skCards">{catalog.map((s,i)=>{let Icon=icons[i];return filter==='全部'||s.group===filter?<button key={s.id} data-group={s.group} onClick={()=>pick(s)}><span><Icon/> {s.group}<ArrowUpRight/></span><b>{s.name}</b><p>{s.desc}</p></button>:null})}</div></>}
 </div>
}

