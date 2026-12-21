const {catalog,execute}=require('../../client/src/skills.mjs')
module.exports=catalog.map(s=>({
 id:'skill-'+s.id,name:s.name,version:'1.0.0',
 description:s.desc+' 输入 rows 数组，字段：'+s.cols.join('、')+(s.opts.length?'。options：'+s.opts.join('、'):''),
 capabilities:['creator.'+s.id],
 inputSchema:{type:'object',required:['rows'],properties:{
 rows:{type:'array',maxItems:1000,items:{type:'object',properties:Object.fromEntries(s.cols.map(k=>[k,{type:['string','number']}]))}},
 options:{type:'object',properties:Object.fromEntries(s.opts.map(k=>[k,{type:['string','number']}]))}
 }},
 costEstimate(input){return input?.interpret?{tokens:2500,estimated:true}:{tokens:0,usdCents:0,quotaUnits:input?.youtube?300:0}},
 async run(input,ctx){
  ctx.emit('progress',{step:s.id,message:s.name})
  const online=s.id==='competitor-research'&&input.youtube===true
  const rows=online?await require('./skill-services').youtube(input.options):input.rows
  const results=online&&!rows.length?[]:execute(s.id,rows,input.options)
  const extra=input.interpret===true?await require('./skill-services').interpret(s,rows,input.options,results):{}
  return {skill:s.id,source:online?'youtube-search':'provided-data',results,...extra}
 }
}))

